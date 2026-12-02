// /api/admin/* – stjórnarsvæði. Varið með Cloudflare Access (sjá README).
import { requireBoard, type Env } from '../../../server/lib';

const STATUSES = ['new', 'approved', 'rejected', 'paid', 'resigned'];

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? 'já' : '') : String(v);
  // Verja gegn formúluinnspýtingu í töflureiknum
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  const user = await requireBoard(request, env);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const parts = ((params.path as string[] | undefined) || []).filter(Boolean);
  const method = request.method;
  const [resource, idStr, action] = parts;
  const id = idStr ? Number(idStr) : NaN;

  if (resource === 'me' && method === 'GET') return json({ email: user });

  // ---- Umsóknir ----
  if (resource === 'applications' && !idStr && method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM applications ORDER BY created_at DESC LIMIT 2000').all();
    return json({ items: results.map((r) => ({ ...r, data: JSON.parse(String(r.data)) })) });
  }

  if (resource === 'applications.csv' && method === 'GET') {
    const status = new URL(request.url).searchParams.get('status');
    const stmt = status && STATUSES.includes(status)
      ? env.DB.prepare('SELECT * FROM applications WHERE status = ? ORDER BY created_at').bind(status)
      : env.DB.prepare('SELECT * FROM applications ORDER BY created_at');
    const { results } = await stmt.all();
    const rows = results.map((r) => ({ ...r, data: JSON.parse(String(r.data)) as Record<string, unknown> }));
    const base = ['id', 'created_at', 'status', 'type', 'name', 'email', 'org_name', 'country', 'newsletter', 'board_note', 'decided_by'];
    const dataKeys = [...new Set(rows.flatMap((r) => Object.keys(r.data)))].filter((k) => !base.includes(k));
    const lines = [
      [...base, ...dataKeys].join(';'),
      ...rows.map((r) =>
        [...base.map((k) => csvCell((r as Record<string, unknown>)[k])), ...dataKeys.map((k) => csvCell(r.data[k]))].join(';'),
      ),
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

  if (resource === 'applications' && Number.isInteger(id) && method === 'POST' && !action) {
    const body = (await request.json().catch(() => ({}))) as { status?: string; board_note?: string };
    if (body.status !== undefined && !STATUSES.includes(body.status)) return json({ error: 'bad status' }, 400);
    await env.DB.prepare(
      `UPDATE applications SET
         status = COALESCE(?, status),
         board_note = COALESCE(?, board_note),
         decided_by = CASE WHEN ? IS NOT NULL THEN ? ELSE decided_by END,
         updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
       WHERE id = ?`,
    )
      .bind(body.status ?? null, body.board_note ?? null, body.status ?? null, user, id)
      .run();
    return json({ ok: true });
  }

  if (resource === 'applications' && Number.isInteger(id) && method === 'DELETE') {
    await env.DB.prepare('DELETE FROM applications WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }

  // ---- Fyrirspurnir ----
  if (resource === 'messages' && !idStr && method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM messages ORDER BY created_at DESC LIMIT 1000').all();
    return json({ items: results });
  }

  if (resource === 'messages' && Number.isInteger(id) && method === 'POST') {
    const body = (await request.json().catch(() => ({}))) as { handled?: boolean };
    await env.DB.prepare('UPDATE messages SET handled = ?, handled_by = ? WHERE id = ?')
      .bind(body.handled ? 1 : 0, body.handled ? user : null, id)
      .run();
    return json({ ok: true });
  }

  if (resource === 'messages' && Number.isInteger(id) && method === 'DELETE') {
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }

  return json({ error: 'not found' }, 404);
};
