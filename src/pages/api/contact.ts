// POST /api/contact – fyrirspurn af „Hafa samband“.
import { asLang, boardEmails, clean, EMAIL_RE, respond, sendMail, verifyTurnstile} from '../../../server/lib';
import { getEnv } from '../../../server/env';
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const env = getEnv();
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 'is', 'contact', false, 'error');
  }
  const lang = asLang(clean(form.get('lang'), 5));
  const fail = (e: string) => respond(request, lang, 'contact', false, e);

  if (clean(form.get('website_hp'))) return respond(request, lang, 'contact', true);

  const ok = await verifyTurnstile(env, clean(form.get('cf-turnstile-response'), 4000), request.headers.get('CF-Connecting-IP'), request.url);
  if (!ok) return fail('captcha');

  const name = clean(form.get('name'), 200);
  const email = clean(form.get('email'), 200).toLowerCase();
  const subject = clean(form.get('subject'), 200);
  const message = clean(form.get('message'), 5000);
  if (!name || !EMAIL_RE.test(email) || !message || clean(form.get('agree_privacy'), 5) !== 'yes') return fail('fields');

  try {
    await env.DB.prepare('INSERT INTO messages (lang, name, email, subject, message) VALUES (?, ?, ?, ?, ?)')
      .bind(lang, name, email, subject || null, message)
      .run();
  } catch (e) {
    console.error('DB villa', e);
    return fail('error');
  }

  await sendMail(env, {
    to: boardEmails(env),
    subject: `Fyrirspurn af vef: ${subject || name}`,
    text: `Frá: ${name} <${email}>\nEfni: ${subject || '–'}\n\n${message}\n\n(Svara beint á þennan póst til að svara sendanda.)`,
    replyTo: email,
  });

  return respond(request, lang, 'contact', true);
};
