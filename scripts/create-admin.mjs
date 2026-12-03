// Býr til fyrsta stjórnanda stjórnborðsins.
// Notkun:  node scripts/create-admin.mjs netfang@dæmi.is "Fullt nafn" [--local]
// Prentar bráðabirgðalykilorð; notandi velur nýtt við fyrstu innskráningu.
import { execFileSync } from 'node:child_process';
import { webcrypto as crypto } from 'node:crypto';

const [email, name, flag] = process.argv.slice(2);
if (!email || !name) {
  console.error('Notkun: node scripts/create-admin.mjs netfang@dæmi.is "Fullt nafn" [--local]');
  process.exit(1);
}
const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
const r = crypto.getRandomValues(new Uint8Array(12));
const s = Array.from(r, (n) => chars[n % chars.length]).join('');
const pw = `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;

const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
const b64 = (b) => Buffer.from(b).toString('base64');
const hash = `pbkdf2$100000$${b64(salt)}$${b64(bits)}`;

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const sql = `INSERT INTO users (email, name, role, password_hash, must_change) VALUES (${q(email.trim().toLowerCase())}, ${q(name)}, 'admin', ${q(hash)}, 1)
  ON CONFLICT(email) DO UPDATE SET role = 'admin', password_hash = excluded.password_hash, must_change = 1;`;

execFileSync('npx', ['wrangler', 'd1', 'execute', 'ibs-db', flag === '--local' ? '--local' : '--remote', '--command', sql], { stdio: ['ignore', 'ignore', 'inherit'] });
console.log(`\nStjórnandi ${email} er tilbúinn.\nBráðabirgðalykilorð: ${pw}\nSkráðu þig inn á /admin og veldu nýtt lykilorð.\n`);
