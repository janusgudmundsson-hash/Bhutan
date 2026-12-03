// /api/admin/* – bakendi stjórnborðs.
import type { APIRoute } from 'astro';
import { getEnv } from '../../../../server/env';
import { EMAIL_RE } from '../../../../server/lib';
import {
  clearCookie, createSession, currentUser, destroySession, destroyUserSessions, hashPassword, passwordProblem,
  recordFailure, sameOrigin, sessionCookie, tempPassword, tooManyAttempts, verifyPassword, type User,
} from '../../../../server/auth';
import { getCollection, getPageOverrides, mergeContent, seedCollection } from '../../../../server/content';
import { FIELD_LABELS, PAGE_DEFAULTS, PAGE_META } from '../../../content/pages';
import { COLLECTIONS, type CollectionDef } from '../../../content/collections';
import { LOCALES, ROUTES, url, type RouteKey } from '../../../i18n';

const STATUSES = ['new', 'approved', 'rejected', 'paid', 'resigned'];
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const err = (msg: string, status = 400) => json({ error: msg }, status);

function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? 'já' : '') : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function slugify(s: string): string {
  const map: Record<string, string> = { á: 'a', ð: 'd', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', þ: 'th', æ: 'ae', ö: 'o' };
  return s.toLowerCase().replace(/[áðéíóúýþæö]/g, (c) => map[c]).normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'atridi';
}

/** Hreinsar gögn safnsatriðis eftir skilgreiningu reita. */
function cleanItem(def: CollectionDef, input: Record<string, unknown>): { data?: Record<string, unknown>; error?: string } {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : '');
  const out: Record<string, unknown> = {};
  for (const f of def.fields) {
    const max = f.type === 'markdown' || f.type === 'textarea' ? 20000 : 500;
    if (f.type === 'gallery') {
      const arr = Array.isArray(input[f.key]) ? (input[f.key] as Record<string, unknown>[]) : [];
      out[f.key] = arr
        .filter((g) => g && typeof g.id === 'string' && /^[a-f0-9]{32}$/.test(g.id))
        .slice(0, 40)
        .map((g) => {
          const c = (g.caption ?? {}) as Record<string, unknown>;
          return { id: g.id as string, caption: { is: str(c.is, 400).trim(), en: str(c.en, 400).trim() } };
        });
      continue;
    }
    if (f.bilingual) {
      const v = (input[f.key] ?? {}) as Record<string, unknown>;
      out[f.key] = { is: str(v.is, max).trim(), en: str(v.en, max).trim() };
      if (f.required && !(out[f.key] as { is: string }).is) return { error: `${f.label} (íslenska) vantar.` };
    } else {
      let v = str(input[f.key], max).trim();
      if (f.type === 'date' && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: `${f.label} er ógild.` };
      if (f.type === 'time' && v && !/^\d{1,2}:\d{2}$/.test(v)) return { error: `${f.label} er ógildur.` };
      if (f.type === 'url' && v && !/^https?:\/\//i.test(v)) return { error: `${f.label} þarf að byrja á https://` };
      if (f.type === 'select' && v && !f.options?.some((o) => o.value === v)) v = f.options?.[0]?.value ?? '';
      if (f.type === 'image' && v && !/^[a-f0-9]{32}$/.test(v)) v = '';
      if (f.type === 'slug') v = v ? slugify(v) : '';
      if (f.required && !v) return { error: `${f.label} vantar.` };
      out[f.key] = v;
    }
  }
  for (const f of def.fields) {
    if (f.type === 'slug' && !out[f.key]) {
      const t = out[def.titleField] as { is?: string } | string;
      out[f.key] = slugify(typeof t === 'string' ? t : t?.is || '');
    }
  }
  return { data: out };
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const v = await request.json();
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const handler: APIRoute = async ({ request, params, locals }) => {
  if (!sameOrigin(request)) return err('Beiðni hafnað (uppruni).', 403);
  const env = getEnv();
  const db = env.DB;
  const parts = String(params.path || '').split('/').filter(Boolean);
  const [res, a, b] = parts;
  const method = request.method;

  // ---------- Innskráning ----------
  if (res === 'login' && method === 'POST') {
    const body = await readJson(request);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const password = String(body.password || '').slice(0, 200);
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const keys = [`email:${email}`, `ip:${ip}`];
    if (await tooManyAttempts(keys)) return err('Of margar tilraunir. Reyndu aftur eftir 15 mínútur.', 429);
    const row = await db.prepare('SELECT id, password_hash FROM users WHERE email = ?').bind(email).first<{ id: number; password_hash: string }>();
    const ok = row ? await verifyPassword(password, row.password_hash) : (await hashPassword(password), false);
    if (!row || !ok) {
      await recordFailure(keys);
      return err('Rangt netfang eða lykilorð.', 401);
    }
    const token = await createSession(row.id);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token, request) });
  }
  if (res === 'logout' && method === 'POST') {
    await destroySession(request);
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(request) });
  }

  const user = await currentUser(request);
  if (!user) return err('Ekki innskráð(ur).', 401);
  const who = user.email;

  if (res === 'me' && method === 'GET') return json({ user });

  if (res === 'password' && method === 'POST') {
    const body = await readJson(request);
    const row = await db.prepare('SELECT password_hash FROM users WHERE id = ?').bind(user.id).first<{ password_hash: string }>();
    if (!row || !(await verifyPassword(String(body.current || ''), row.password_hash))) return err('Núverandi lykilorð er rangt.');
    const pw = String(body.password || '');
    const problem = passwordProblem(pw);
    if (problem) return err(problem);
    await db.prepare('UPDATE users SET password_hash = ?, must_change = 0 WHERE id = ?').bind(await hashPassword(pw), user.id).run();
    await destroyUserSessions(user.id, request);
    return json({ ok: true });
  }

  if (user.must_change) return err('Skiptu um lykilorð áður en haldið er áfram.', 403);

  // ---------- Yfirlit ----------
  if (res === 'summary' && method === 'GET') {
    const r = await db.batch([
      db.prepare("SELECT status, COUNT(*) AS n FROM applications GROUP BY status"),
      db.prepare('SELECT COUNT(*) AS n FROM messages WHERE handled = 0'),
    ]);
    const counts: Record<string, number> = {};
    for (const x of r[0].results as { status: string; n: number }[]) counts[x.status] = x.n;
    return json({ applications: counts, messages: (r[1].results[0] as { n: number }).n });
  }

  // ---------- Umsóknir ----------
  if (res === 'applications' && !a && method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM applications ORDER BY created_at DESC LIMIT 2000').all();
    return json({ items: results.map((r) => ({ ...r, data: JSON.parse(String(r.data)) })) });
  }
  if (res === 'applications.csv' && method === 'GET') {
    const status = new URL(request.url).searchParams.get('status');
    const stmt = status && STATUSES.includes(status)
      ? db.prepare('SELECT * FROM applications WHERE status = ? ORDER BY created_at').bind(status)
      : db.prepare('SELECT * FROM applications ORDER BY created_at');
    const { results } = await stmt.all();
    const rows = results.map((r) => ({ ...r, data: JSON.parse(String(r.data)) as Record<string, unknown> }));
    const base = ['id', 'created_at', 'status', 'type', 'name', 'email', 'org_name', 'country', 'newsletter', 'board_note', 'decided_by'];
    const dataKeys = [...new Set(rows.flatMap((r) => Object.keys(r.data)))].filter((k) => !base.includes(k));
    const lines = [
      [...base, ...dataKeys].join(';'),
      ...rows.map((r) => [...base.map((k) => csvCell((r as Record<string, unknown>)[k])), ...dataKeys.map((k) => csvCell(r.data[k]))].join(';')),
    ];
    const date = new Date().toISOString().slice(0, 10);
    return new Response('﻿' + lines.join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="felagaskra-${status || 'allt'}-${date}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }
  if (res === 'applications' && a && method === 'POST') {
    const body = await readJson(request);
    const status = body.status as string | undefined;
    if (status !== undefined && !STATUSES.includes(status)) return err('Ógild staða.');
    const note = typeof body.board_note === 'string' ? body.board_note.slice(0, 5000) : null;
    await db.prepare(
      `UPDATE applications SET status = COALESCE(?, status), board_note = COALESCE(?, board_note),
         decided_by = CASE WHEN ? IS NOT NULL THEN ? ELSE decided_by END, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?`,
    ).bind(status ?? null, note, status ?? null, who, Number(a)).run();
    return json({ ok: true });
  }
  if (res === 'applications' && a && method === 'DELETE') {
    await db.prepare('DELETE FROM applications WHERE id = ?').bind(Number(a)).run();
    return json({ ok: true });
  }

  // ---------- Fyrirspurnir ----------
  if (res === 'messages' && !a && method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM messages ORDER BY created_at DESC LIMIT 1000').all();
    return json({ items: results });
  }
  if (res === 'messages' && a && method === 'POST') {
    const body = await readJson(request);
    await db.prepare('UPDATE messages SET handled = ?, handled_by = ? WHERE id = ?').bind(body.handled ? 1 : 0, body.handled ? who : null, Number(a)).run();
    return json({ ok: true });
  }
  if (res === 'messages' && a && method === 'DELETE') {
    await db.prepare('DELETE FROM messages WHERE id = ?').bind(Number(a)).run();
    return json({ ok: true });
  }

  // ---------- Síður ----------
  if (res === 'pages' && !a && method === 'GET') {
    return json({ pages: Object.entries(PAGE_META).map(([key, m]) => ({ key, label: m.label })), labels: FIELD_LABELS });
  }
  if (res === 'pages' && a && a in PAGE_DEFAULTS) {
    const key = a as keyof typeof PAGE_DEFAULTS;
    const defaults = PAGE_DEFAULTS[key];
    const routeKey = PAGE_META[key].route as RouteKey | undefined;
    if (method === 'GET') {
      const over = await getPageOverrides(key);
      const values = Object.fromEntries(LOCALES.map((l) => [l, mergeContent(defaults[l], over[l])]));
      const row = await db.prepare('SELECT MAX(updated_at) AS t, updated_by FROM page_content WHERE page = ?').bind(key).first<{ t: string | null; updated_by: string | null }>();
      return json({
        key, label: PAGE_META[key].label, defaults, values, edited: !!row?.t, updated_at: row?.t, updated_by: row?.updated_by,
        view: routeKey && routeKey in ROUTES ? url('is', routeKey) : null,
      });
    }
    if (method === 'PUT') {
      const body = await readJson(request);
      const stmts = [];
      for (const l of LOCALES) {
        // Gildin eru sameinuð við sjálfgefna uppbyggingu svo engir nýir eða rangir reitir vistist
        const merged = mergeContent(defaults[l], body[l]);
        const size = JSON.stringify(merged).length;
        if (size > 200_000) return err('Of mikill texti.');
        stmts.push(
          db.prepare(`INSERT INTO page_content (page, lang, data, updated_by) VALUES (?, ?, ?, ?)
             ON CONFLICT (page, lang) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`)
            .bind(key, l, JSON.stringify(merged), who),
        );
      }
      await db.batch(stmts);
      return json({ ok: true });
    }
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM page_content WHERE page = ?').bind(key).run();
      return json({ ok: true });
    }
  }

  // ---------- Söfn ----------
  if (res === 'collections' && !a && method === 'GET') {
    return json({ collections: Object.values(COLLECTIONS).map(({ defaults: _d, ...d }) => d) });
  }
  if (res === 'collections' && a && COLLECTIONS[a]) {
    const def = COLLECTIONS[a];
    await seedCollection(a, who);
    if (method === 'GET' && !b) {
      return json({ items: await getCollection({ locals }, a, { all: true }) });
    }
    if (method === 'POST' && b === 'reorder') {
      const body = await readJson(request);
      const ids = Array.isArray(body.ids) ? body.ids.map(Number).filter(Number.isInteger) : [];
      await db.batch(ids.map((id, i) => db.prepare('UPDATE items SET sort = ? WHERE id = ? AND collection = ?').bind(i, id, a)));
      return json({ ok: true });
    }
    if ((method === 'POST' && !b) || (method === 'PUT' && b)) {
      const body = await readJson(request);
      const { data, error } = cleanItem(def, (body.data ?? {}) as Record<string, unknown>);
      if (error) return err(error);
      const published = body.published === false ? 0 : 1;
      if (method === 'POST') {
        const max = await db.prepare('SELECT COALESCE(MAX(sort), -1) + 1 AS s FROM items WHERE collection = ?').bind(a).first<{ s: number }>();
        const r = await db.prepare('INSERT INTO items (collection, sort, published, data, updated_by) VALUES (?, ?, ?, ?, ?)')
          .bind(a, max?.s ?? 0, published, JSON.stringify(data), who).run();
        return json({ ok: true, id: r.meta.last_row_id });
      }
      await db.prepare("UPDATE items SET data = ?, published = ?, updated_by = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ? AND collection = ?")
        .bind(JSON.stringify(data), published, who, Number(b), a).run();
      return json({ ok: true });
    }
    if (method === 'DELETE' && b) {
      await db.prepare('DELETE FROM items WHERE id = ? AND collection = ?').bind(Number(b), a).run();
      return json({ ok: true });
    }
  }

  // ---------- Myndabanki ----------
  if (res === 'media') {
    const MAX = 1_850_000; // D1 leyfir mest 2 MB í röð
    const mediaId = a && /^[a-f0-9]{32}$/.test(a) ? a : null;
    if (method === 'GET' && !a) {
      const { results } = await db
        .prepare('SELECT id, mime, name, alt_is, alt_en, credit, width, height, size, created_at, created_by FROM media ORDER BY created_at DESC')
        .all<Record<string, unknown>>();
      // Hvar er hver mynd notuð? Leitað í söfnum og texta síðna.
      const used: Record<string, string[]> = {};
      const [items, pagesRows] = await db.batch([
        db.prepare('SELECT collection, data FROM items'),
        db.prepare('SELECT page, data FROM page_content'),
      ]);
      const hay = [
        ...(items.results as { collection: string; data: string }[]).map((x) => [COLLECTIONS[x.collection]?.label || x.collection, x.data]),
        ...(pagesRows.results as { page: string; data: string }[]).map((x) => [PAGE_META[x.page as keyof typeof PAGE_META]?.label || x.page, x.data]),
      ];
      for (const m of results) {
        const id = String(m.id);
        used[id] = [...new Set(hay.filter(([, d]) => d.includes(id)).map(([l]) => l))];
      }
      return json({ items: results.map((m) => ({ ...m, used: used[String(m.id)] })) });
    }
    if (method === 'POST' && !a) {
      let file: File | null = null;
      let thumb: File | null = null;
      const meta: Record<string, string> = {};
      const ctype = (request.headers.get('Content-Type') || '').split(';')[0];
      if (ctype === 'multipart/form-data') {
        const form = await request.formData();
        const f = form.get('file');
        const t = form.get('thumb');
        file = f instanceof File ? f : null;
        thumb = t instanceof File ? t : null;
        for (const k of ['name', 'alt_is', 'alt_en', 'credit', 'width', 'height']) meta[k] = String(form.get(k) ?? '').slice(0, 300);
      } else {
        const buf = await request.arrayBuffer();
        file = new File([buf], 'mynd', { type: ctype });
      }
      if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return err('Aðeins JPEG, PNG eða WebP.');
      const data = await file.arrayBuffer();
      const tdata = thumb && thumb.type === 'image/jpeg' && thumb.size < 150_000 ? await thumb.arrayBuffer() : null;
      if (data.byteLength + (tdata?.byteLength ?? 0) > MAX) return err('Mynd er of stór (hámark um 1,8 MB).');
      const id = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
      const int = (v: string) => (/^\d{1,5}$/.test(v) ? Number(v) : null);
      await db
        .prepare('INSERT INTO media (id, mime, data, thumb, name, alt_is, alt_en, credit, width, height, size, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, file.type, data, tdata, meta.name || null, meta.alt_is || null, meta.alt_en || null, meta.credit || null, int(meta.width || ''), int(meta.height || ''), data.byteLength, who)
        .run();
      return json({ ok: true, id });
    }
    if (mediaId && method === 'PUT') {
      const body = await readJson(request);
      const s = (k: string) => (typeof body[k] === 'string' ? (body[k] as string).trim().slice(0, 300) : null);
      await db.prepare('UPDATE media SET name = ?, alt_is = ?, alt_en = ?, credit = ? WHERE id = ?').bind(s('name'), s('alt_is'), s('alt_en'), s('credit'), mediaId).run();
      return json({ ok: true });
    }
    if (mediaId && method === 'DELETE') {
      const [items, pagesRows] = await db.batch([
        db.prepare("SELECT collection FROM items WHERE data LIKE ?").bind(`%${mediaId}%`),
        db.prepare("SELECT page FROM page_content WHERE data LIKE ?").bind(`%${mediaId}%`),
      ]);
      const where = [
        ...(items.results as { collection: string }[]).map((x) => COLLECTIONS[x.collection]?.label || x.collection),
        ...(pagesRows.results as { page: string }[]).map((x) => x.page),
      ];
      if (where.length) return err(`Myndin er í notkun (${[...new Set(where)].join(', ')}). Fjarlægðu hana þar fyrst.`, 409);
      await db.prepare('DELETE FROM media WHERE id = ?').bind(mediaId).run();
      return json({ ok: true });
    }
  }

  // ---------- Notendur (aðeins stjórnendur) ----------
  if (res === 'users') {
    if (user.role !== 'admin') return err('Aðeins stjórnendur geta haft umsjón með notendum.', 403);
    if (method === 'GET' && !a) {
      const { results } = await db.prepare('SELECT id, email, name, role, must_change, created_at, last_login FROM users ORDER BY name').all();
      return json({ items: results, me: user.id });
    }
    if (method === 'POST' && !a) {
      const body = await readJson(request);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
      const name = String(body.name || '').trim().slice(0, 200);
      const role = body.role === 'admin' ? 'admin' : 'editor';
      if (!EMAIL_RE.test(email) || !name) return err('Nafn og gilt netfang vantar.');
      const pw = tempPassword();
      try {
        await db.prepare('INSERT INTO users (email, name, role, password_hash, must_change) VALUES (?, ?, ?, ?, 1)').bind(email, name, role, await hashPassword(pw)).run();
      } catch {
        return err('Notandi með þetta netfang er þegar til.');
      }
      return json({ ok: true, password: pw });
    }
    const target = a ? await db.prepare('SELECT id, role FROM users WHERE id = ?').bind(Number(a)).first<Pick<User, 'id' | 'role'>>() : null;
    if (a && !target) return err('Notandi fannst ekki.', 404);
    const admins = async () => (await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first<{ n: number }>())?.n ?? 0;
    if (target && method === 'PUT') {
      const body = await readJson(request);
      const role = body.role === 'admin' ? 'admin' : 'editor';
      const name = String(body.name || '').trim().slice(0, 200);
      if (target.role === 'admin' && role !== 'admin' && (await admins()) <= 1) return err('Það verður að vera a.m.k. einn stjórnandi.');
      await db.prepare('UPDATE users SET role = ?, name = COALESCE(NULLIF(?, \'\'), name) WHERE id = ?').bind(role, name, target.id).run();
      return json({ ok: true });
    }
    if (target && method === 'POST' && b === 'reset') {
      const pw = tempPassword();
      await db.prepare('UPDATE users SET password_hash = ?, must_change = 1 WHERE id = ?').bind(await hashPassword(pw), target.id).run();
      await destroyUserSessions(target.id);
      return json({ ok: true, password: pw });
    }
    if (target && method === 'DELETE') {
      if (target.id === user.id) return err('Þú getur ekki eytt eigin aðgangi.');
      if (target.role === 'admin' && (await admins()) <= 1) return err('Það verður að vera a.m.k. einn stjórnandi.');
      await db.prepare('DELETE FROM users WHERE id = ?').bind(target.id).run();
      return json({ ok: true });
    }
  }

  return err('Fannst ekki.', 404);
};

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
