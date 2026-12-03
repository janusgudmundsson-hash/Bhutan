import type { APIRoute } from 'astro';
import { LOCALES, ROUTES, url, type RouteKey } from '../i18n';
import { getCollection } from '../../server/content';
import type { NewsItem } from '../content/collections';

export const GET: APIRoute = async (ctx) => {
  const news = await getCollection<NewsItem>(ctx, 'news');
  const entries: { key: RouteKey; extra: string }[] = [
    ...(Object.keys(ROUTES) as RouteKey[]).map((key) => ({ key, extra: '' })),
    ...news.map((n) => ({ key: 'news' as RouteKey, extra: n.slug })),
  ];
  const site = ctx.site!;
  const urls = entries.flatMap(({ key, extra }) =>
    LOCALES.map((lang) => {
      const alts = LOCALES.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${new URL(url(l, key, extra), site)}"/>`).join('');
      return `<url><loc>${new URL(url(lang, key, extra), site)}</loc>${alts}</url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
