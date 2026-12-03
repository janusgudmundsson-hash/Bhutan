// Birtir myndir úr myndabanka. ?s=t skilar smámynd ef hún er til.
import type { APIRoute } from 'astro';
import { getEnv } from '../../../server/env';

export const GET: APIRoute = async ({ params, url }) => {
  const id = String(params.id || '');
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response('Not found', { status: 404 });
  const thumb = url.searchParams.get('s') === 't';
  const row = await getEnv()
    .DB.prepare(thumb ? 'SELECT mime, COALESCE(thumb, data) AS data, thumb IS NOT NULL AS t FROM media WHERE id = ?' : 'SELECT mime, data FROM media WHERE id = ?')
    .bind(id)
    .first<{ mime: string; data: ArrayBuffer | number[]; t?: number }>();
  if (!row) return new Response('Not found', { status: 404 });
  const body = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  return new Response(body, {
    headers: {
      'Content-Type': row.t ? 'image/jpeg' : row.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
