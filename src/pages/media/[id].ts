// Birtir myndir úr gagnagrunni (t.d. af stjórnarmönnum).
import type { APIRoute } from 'astro';
import { getEnv } from '../../../server/env';

export const GET: APIRoute = async ({ params }) => {
  const id = String(params.id || '');
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response('Not found', { status: 404 });
  const row = await getEnv().DB.prepare('SELECT mime, data FROM media WHERE id = ?').bind(id).first<{ mime: string; data: ArrayBuffer | number[] }>();
  if (!row) return new Response('Not found', { status: 404 });
  const body = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  return new Response(body, {
    headers: { 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
};
