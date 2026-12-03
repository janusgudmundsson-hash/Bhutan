// POST /api/apply – umsókn um aðild.
import { asLang, boardEmails, clean, EMAIL_RE, respond, sendMail, verifyTurnstile} from '../../../server/lib';
import { getEnv } from '../../../server/env';
import type { APIRoute } from 'astro';
import { SITE } from '../../i18n';

const INTEREST_RE = /^[a-z0-9-]{1,60}$/;

export const POST: APIRoute = async ({ request }) => {
  const env = getEnv();
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 'is', 'join', false, 'error', '#umsokn');
  }
  const lang = asLang(clean(form.get('lang'), 5));
  const fail = (e: string) => respond(request, lang, 'join', false, e, '#umsokn');

  // Gildra fyrir vélmenni: falinn reitur sem menn fylla ekki út
  if (clean(form.get('website_hp'))) return respond(request, lang, 'join', true, undefined, '#umsokn');

  const ok = await verifyTurnstile(env, clean(form.get('cf-turnstile-response'), 4000), request.headers.get('CF-Connecting-IP'), request.url);
  if (!ok) return fail('captcha');

  const type = clean(form.get('type'), 20) === 'organization' ? 'organization' : 'individual';
  const g = (k: string, max = 300) => clean(form.get(k), max);
  const yes = (k: string) => g(k, 5) === 'yes';

  const common = {
    name: g('name', 200),
    email: g('email', 200).toLowerCase(),
    phone: g('phone', 50),
    country: g('country', 100),
    address: g('address', 300),
    interests: form.getAll('interests').map(String).filter((x) => INTEREST_RE.test(x)).slice(0, 20),
    connection: g('connection', 2000),
    heard_from: g('heard_from', 300),
    newsletter: yes('newsletter'),
    agree_bylaws: yes('agree_bylaws'),
    agree_privacy: yes('agree_privacy'),
  };

  let data: Record<string, unknown>;
  if (type === 'individual') {
    const kt = g('kennitala', 11).replace(/\D/g, '');
    if (kt && kt.length !== 10) return fail('fields');
    data = { ...common, kennitala: kt ? `${kt.slice(0, 6)}-${kt.slice(6)}` : '', student: yes('student'), school: g('school', 200) };
    if (!common.name || !EMAIL_RE.test(common.email) || !common.country) return fail('fields');
  } else {
    data = {
      ...common,
      org_name: g('org_name', 200),
      org_reg_no: g('org_reg_no', 50),
      org_website: g('org_website', 300),
      org_field: g('org_field', 1000),
      contact_title: g('contact_title', 200),
      rep1_name: g('rep1_name', 200),
      rep1_email: g('rep1_email', 200).toLowerCase(),
      rep1_title: g('rep1_title', 200),
      rep2_name: g('rep2_name', 200),
      rep2_email: g('rep2_email', 200).toLowerCase(),
      rep2_title: g('rep2_title', 200),
      in_kind: yes('in_kind'),
      org_terms: yes('org_terms'),
    };
    if (
      !common.name || !EMAIL_RE.test(common.email) || !common.country || !common.address ||
      !data.org_name || !data.org_reg_no || !data.org_field ||
      !data.rep1_name || !EMAIL_RE.test(String(data.rep1_email)) ||
      (data.rep2_email && !EMAIL_RE.test(String(data.rep2_email))) ||
      !data.org_terms
    ) return fail('fields');
  }
  if (!common.agree_bylaws || !common.agree_privacy) return fail('fields');

  try {
    await env.DB.prepare(
      `INSERT INTO applications (lang, type, name, email, org_name, country, newsletter, data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(lang, type, common.name, common.email, (data.org_name as string) || null, common.country, common.newsletter ? 1 : 0, JSON.stringify(data))
      .run();
  } catch (e) {
    console.error('DB villa', e);
    return fail('error');
  }

  const who = type === 'organization' ? `${data.org_name} (${common.name})` : common.name;
  const origin = new URL(request.url).origin;
  await Promise.all([
    sendMail(env, {
      to: boardEmails(env),
      subject: `Ný umsókn um aðild: ${who}`,
      text: `Ný umsókn hefur borist á vefnum.\n\nTegund: ${type === 'organization' ? 'Aðildarfyrirtæki' : 'Einstaklingur'}\nNafn: ${who}\nNetfang: ${common.email}\nLand: ${common.country}\n\nFarðu yfir umsóknina á stjórnarsvæðinu:\n${origin}/admin/`,
      replyTo: common.email,
    }),
    sendMail(env, {
      to: [common.email],
      subject: lang === 'is' ? `Umsókn móttekin – ${SITE.name.is}` : `Application received – ${SITE.name.en}`,
      text:
        lang === 'is'
          ? `Sæl/l ${common.name},\n\nTakk fyrir umsókn þína um aðild að ${SITE.name.is}. Stjórn fer yfir umsóknina og hefur samband við þig. Þegar umsókn hefur verið samþykkt færðu upplýsingar um árgjald og greiðslu.\n\nBestu kveðjur,\nstjórn ${SITE.name.is}\n${SITE.email}`
          : `Dear ${common.name},\n\nThank you for applying for membership of the ${SITE.name.en}. The board will review your application and get back to you. Once approved, you will receive details of the annual fee and how to pay.\n\nKind regards,\nThe Board, ${SITE.name.en}\n${SITE.email}`,
    }),
  ]);

  return respond(request, lang, 'join', true, undefined, '#umsokn');
};
