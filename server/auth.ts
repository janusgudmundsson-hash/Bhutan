// Innskráning í stjórnborð: lykilorð (PBKDF2) og setur í D1, geymd í HttpOnly-köku.
import { getEnv } from './env';

export type User = { id: number; email: string; name: string; role: 'admin' | 'editor'; must_change: number };

const COOKIE = 'ibs_session';
const SESSION_DAYS = 14;
const ITERATIONS = 100_000; // hámark sem Workers styðja
const enc = new TextEncoder();

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(hash)}`;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, iter, salt, hash] = stored.split('$');
  if (alg !== 'pbkdf2' || !iter || !salt || !hash) return false;
  const got = new Uint8Array(await pbkdf2(password, unb64(salt), Number(iter)));
  return timingSafeEqual(got, unb64(hash));
}

async function sha256(s: string): Promise<string> {
  return b64(await crypto.subtle.digest('SHA-256', enc.encode(s)));
}

/** Býr til læsilegt bráðabirgðalykilorð, t.d. „kx7m-p2qa-9fdt“. */
export function tempPassword(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  const r = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(r, (n) => chars[n % chars.length]).join('');
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return 'Lykilorð þarf að vera a.m.k. 10 stafir.';
  if (pw.length > 200) return 'Lykilorð er of langt.';
  return null;
}

function readCookie(req: Request): string | null {
  const m = (req.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return m ? m[1] : null;
}

export function sessionCookie(token: string, req: Request): string {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}
export function clearCookie(req: Request): string {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function createSession(userId: number): Promise<string> {
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]!);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString();
  const db = getEnv().DB;
  await db.batch([
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, expires),
    db.prepare("DELETE FROM sessions WHERE expires_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now')"),
    db.prepare('UPDATE users SET last_login = strftime(\'%Y-%m-%dT%H:%M:%SZ\', \'now\') WHERE id = ?').bind(userId),
  ]);
  return token;
}

export async function destroySession(req: Request): Promise<void> {
  const token = readCookie(req);
  if (token) await getEnv().DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
}

export async function destroyUserSessions(userId: number, exceptReq?: Request): Promise<void> {
  const db = getEnv().DB;
  const keep = exceptReq ? readCookie(exceptReq) : null;
  if (keep) await db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(userId, await sha256(keep)).run();
  else await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
}

export async function currentUser(req: Request): Promise<User | null> {
  const token = readCookie(req);
  if (!token) return null;
  const row = await getEnv()
    .DB.prepare(
      `SELECT u.id, u.email, u.name, u.role, u.must_change FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`,
    )
    .bind(await sha256(token))
    .first<User>();
  return row ?? null;
}

/** Takmarkar innskráningartilraunir: hámark 8 misheppnaðar á 15 mínútum á netfang eða IP-tölu. */
export async function tooManyAttempts(keys: string[]): Promise<boolean> {
  const db = getEnv().DB;
  for (const k of keys) {
    const r = await db
      .prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE key = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-15 minutes')")
      .bind(k)
      .first<{ n: number }>();
    if ((r?.n ?? 0) >= 8) return true;
  }
  return false;
}
export async function recordFailure(keys: string[]): Promise<void> {
  const db = getEnv().DB;
  await db.batch([
    ...keys.map((k) => db.prepare('INSERT INTO login_attempts (key) VALUES (?)').bind(k)),
    db.prepare("DELETE FROM login_attempts WHERE created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')"),
  ]);
}

/** Ver gegn CSRF: breytandi beiðnir verða að koma frá sama uppruna. */
export function sameOrigin(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  const origin = req.headers.get('Origin');
  return !!origin && origin === new URL(req.url).origin;
}
