/// <reference types="@cloudflare/workers-types" />
// Sameiginleg föll fyrir Cloudflare Pages Functions.
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { url, type Lang, type RouteKey } from '../src/i18n';

export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  BOARD_EMAILS?: string;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_DEV_BYPASS?: string;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function clean(v: string | File | null, max = 2000): string {
  if (typeof v !== 'string') return '';
  return v.replace(/\u0000/g, '').trim().slice(0, max);
}

export function asLang(v: string): Lang {
  return v === 'en' ? 'en' : 'is';
}

export function wantsJson(req: Request): boolean {
  return (req.headers.get('Accept') || '').includes('application/json');
}

/** Svar eftir því hvort formið var sent með fetch (JSON) eða venjulega (tilvísun). */
export function respond(req: Request, lang: Lang, route: RouteKey, ok: boolean, error?: string, anchor = ''): Response {
  if (wantsJson(req)) {
    return Response.json(ok ? { ok: true } : { ok: false, error }, { status: ok ? 200 : 400 });
  }
  const target = new URL(url(lang, route), req.url);
  target.searchParams.set('status', ok ? 'ok' : error || 'error');
  return Response.redirect(target.href + anchor, 303);
}

export async function verifyTurnstile(env: Env, token: string, ip: string | null, reqUrl?: string): Promise<boolean> {
  // Aðeins fyrir staðbundna prófun án netaðgangs
  if (env.TURNSTILE_SECRET === 'dev-skip' && reqUrl && ['localhost', '127.0.0.1'].includes(new URL(reqUrl).hostname)) return true;
  if (!env.TURNSTILE_SECRET) {
    console.error('TURNSTILE_SECRET er ekki stillt');
    return false;
  }
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch (e) {
    console.error('Turnstile staðfesting mistókst', e);
    return false;
  }
}

/** Sendir tölvupóst með Resend ef það er stillt; annars skráð í log og skilað false. */
export async function sendMail(
  env: Env,
  msg: { to: string[]; subject: string; text: string; replyTo?: string },
): Promise<boolean> {
  const to = msg.to.filter((x) => EMAIL_RE.test(x));
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || to.length === 0) {
    console.log('Tölvupóstur ekki sendur (ekki stillt):', msg.subject);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM, to, subject: msg.subject, text: msg.text, reply_to: msg.replyTo }),
    });
    if (!res.ok) console.error('Resend villa', res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error('Sending mistókst', e);
    return false;
  }
}

export function boardEmails(env: Env): string[] {
  return (env.BOARD_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
}

/**
 * Staðfestir að beiðni komi í gegnum Cloudflare Access og skilar netfangi stjórnarmanns.
 * Access ver /admin/* og /api/admin/* á jaðrinum; þetta er aukavörn.
 */
const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
export async function requireBoard(req: Request, env: Env): Promise<string | null> {
  const host = new URL(req.url).hostname;
  if (env.ADMIN_DEV_BYPASS === 'true' && (host === 'localhost' || host === '127.0.0.1')) return 'dev@localhost';
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const token = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  const issuer = `https://${env.ACCESS_TEAM_DOMAIN}`;
  let jwks = jwksCache.get(issuer);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    jwksCache.set(issuer, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    return typeof payload.email === 'string' ? payload.email : 'unknown';
  } catch {
    return null;
  }
}
