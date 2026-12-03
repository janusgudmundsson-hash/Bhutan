// Les texta síðna og söfn úr gagnagrunni, ofan á sjálfgefinn texta í kóða.
import { Marked } from 'marked';
import { PAGE_DEFAULTS } from '../src/content/pages';
import { COLLECTIONS } from '../src/content/collections';
import type { Lang } from '../src/i18n';
import { getEnv } from './env';

export type PageKey = keyof typeof PAGE_DEFAULTS;
export type PageText<K extends PageKey> = (typeof PAGE_DEFAULTS)[K]['is'];

type Ctx = { locals: unknown };
const memo = (ctx: Ctx): Map<string, unknown> => {
  const l = ctx.locals as { __ibs?: Map<string, unknown> };
  return (l.__ibs ??= new Map());
};

/** Sameinar yfirskrift við sjálfgefin gildi. Aðeins gildi af sömu gerð eru tekin gild. */
export function mergeContent<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (typeof base === 'string') return (typeof over === 'string' ? over : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    const tpl = base[0];
    if (tpl === undefined) return over as T;
    return over.map((o) => mergeContent(tpl, o)) as T;
  }
  if (base && typeof base === 'object') {
    if (typeof over !== 'object' || Array.isArray(over)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(out)) {
      if (k in (over as Record<string, unknown>)) out[k] = mergeContent(out[k], (over as Record<string, unknown>)[k]);
    }
    return out as T;
  }
  return base;
}

export async function getPageOverrides(page: string): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  try {
    const { results } = await getEnv().DB.prepare('SELECT lang, data FROM page_content WHERE page = ?').bind(page).all();
    for (const r of results) out[String(r.lang)] = JSON.parse(String(r.data));
  } catch (e) {
    console.error('Gat ekki lesið texta síðu', page, e);
  }
  return out;
}

export async function getPage<K extends PageKey>(ctx: Ctx, key: K, lang: Lang): Promise<PageText<K>> {
  const m = memo(ctx);
  const id = `page:${key}:${lang}`;
  if (m.has(id)) return m.get(id) as PageText<K>;
  const over = await getPageOverrides(key);
  const merged = mergeContent(PAGE_DEFAULTS[key][lang] as PageText<K>, over[lang]);
  m.set(id, merged);
  return merged;
}

export type Item<T> = T & { _id: number; _published: boolean; _sort: number };

export async function isSeeded(collection: string): Promise<boolean> {
  const r = await getEnv().DB.prepare('SELECT value FROM meta WHERE key = ?').bind(`seeded:${collection}`).first();
  return !!r;
}

/** Flytur sjálfgefin gögn safns í gagnagrunn (einu sinni). */
export async function seedCollection(collection: string, user: string): Promise<void> {
  const def = COLLECTIONS[collection];
  if (!def || (await isSeeded(collection))) return;
  const db = getEnv().DB;
  const stmts = def.defaults().map((d, i) =>
    db.prepare('INSERT INTO items (collection, sort, published, data, updated_by) VALUES (?, ?, 1, ?, ?)').bind(collection, i, JSON.stringify(d), user),
  );
  stmts.push(db.prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)').bind(`seeded:${collection}`, new Date().toISOString()));
  await db.batch(stmts);
}

function sortItems<T>(collection: string, items: Item<T>[]): Item<T>[] {
  const def = COLLECTIONS[collection];
  if (def?.sortByDate) {
    const dir = def.sortByDate === 'desc' ? -1 : 1;
    return items.sort((a, b) => dir * String((a as Record<string, unknown>).date ?? '').localeCompare(String((b as Record<string, unknown>).date ?? '')));
  }
  return items.sort((a, b) => a._sort - b._sort);
}

export async function getCollection<T>(ctx: Ctx, collection: string, opts: { all?: boolean } = {}): Promise<Item<T>[]> {
  const m = memo(ctx);
  const id = `col:${collection}:${opts.all ? 'all' : 'pub'}`;
  if (m.has(id)) return m.get(id) as Item<T>[];
  let items: Item<T>[];
  try {
    if (!(await isSeeded(collection))) {
      items = COLLECTIONS[collection].defaults().map((d, i) => ({ ...(d as T), _id: -(i + 1), _published: true, _sort: i }));
    } else {
      const { results } = await getEnv()
        .DB.prepare(`SELECT id, sort, published, data FROM items WHERE collection = ? ${opts.all ? '' : 'AND published = 1'}`)
        .bind(collection)
        .all();
      items = results.map((r) => ({ ...(JSON.parse(String(r.data)) as T), _id: Number(r.id), _published: !!r.published, _sort: Number(r.sort) }));
    }
  } catch (e) {
    console.error('Gat ekki lesið safn', collection, e);
    items = COLLECTIONS[collection].defaults().map((d, i) => ({ ...(d as T), _id: -(i + 1), _published: true, _sort: i }));
  }
  items = sortItems(collection, items);
  m.set(id, items);
  return items;
}

// ---- Markdown: hrátt HTML er birt sem texti, aðeins öruggir tenglar ----
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = new Marked({ gfm: true, breaks: false, async: false });
md.use({
  renderer: {
    html(token) {
      return esc(token.text);
    },
    link(token) {
      const href = String(token.href || '');
      const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : '#';
      const text = this.parser.parseInline(token.tokens);
      const ext = /^https?:/i.test(safe) ? ' rel="noopener" target="_blank"' : '';
      return `<a href="${esc(safe)}"${ext}>${text}</a>`;
    },
    image(token) {
      return esc(token.text || '');
    },
  },
});
export function markdown(src: string | undefined): string {
  if (!src) return '';
  return md.parse(src) as string;
}

export type MediaMeta = { id: string; alt_is: string | null; alt_en: string | null; credit: string | null; width: number | null; height: number | null };

/** Sækir lýsingu og höfund mynda úr myndabanka (geymt í minni fyrir beiðnina). */
export async function getMedia(ctx: Ctx, id: string | undefined | null): Promise<MediaMeta | null> {
  if (!id || !/^[a-f0-9]{32}$/.test(id)) return null;
  const m = memo(ctx);
  const key = `media:${id}`;
  if (m.has(key)) return m.get(key) as MediaMeta | null;
  let row: MediaMeta | null = null;
  try {
    row = await getEnv().DB.prepare('SELECT id, alt_is, alt_en, credit, width, height FROM media WHERE id = ?').bind(id).first<MediaMeta>();
  } catch (e) {
    console.error('Gat ekki lesið mynd', id, e);
  }
  m.set(key, row);
  return row;
}
