// Tungumál og slóðir vefsins.
// Til að bæta dzongkha við: bæta 'dz' í LOCALES og slóðum í ROUTES, og texta í src/content/pages.ts.

export const LOCALES = ['is', 'en'] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = 'is';

export const LANG_NAMES: Record<Lang, string> = {
  is: 'Íslenska',
  en: 'English',
};
export const LANG_SHORT: Record<Lang, string> = { is: 'ÍS', en: 'EN' };

/** Lykill hverrar síðu → slóð á hverju máli (án /is/ eða /en/ forskeytis). */
export const ROUTES = {
  home: { is: '', en: '' },
  about: { is: 'um-felagid', en: 'about' },
  board: { is: 'um-felagid/stjorn', en: 'about/board' },
  bylaws: { is: 'um-felagid/samthykktir', en: 'about/articles-of-association' },
  story: { is: 'um-felagid/sagan-okkar', en: 'about/our-story' },
  focus: { is: 'aherslusvid', en: 'focus-areas' },
  countries: { is: 'island-og-butan', en: 'iceland-and-bhutan' },
  join: { is: 'gerast-felagi', en: 'join' },
  events: { is: 'vidburdir', en: 'events' },
  news: { is: 'frettir', en: 'news' },
  contact: { is: 'hafa-samband', en: 'contact' },
  privacy: { is: 'personuvernd', en: 'privacy' },
} as const satisfies Record<string, Record<Lang, string>>;

export type RouteKey = keyof typeof ROUTES;

export function url(lang: Lang, key: RouteKey, extra = ''): string {
  const p = ROUTES[key][lang];
  const tail = [p, extra].filter(Boolean).join('/');
  return `/${lang}/${tail}${tail ? '/' : ''}`;
}

export const SITE = {
  name: {
    is: 'Íslensk-bútanska félagið',
    en: 'Iceland–Bhutan Society',
    dz: 'Iceland Bhutan Thuenlam Tshogpa',
  },
  /** Netfang félagsins – stofnað þegar lén er komið. */
  email: 'info@icelandbhutan.is',
  /** Kennitala – setja inn þegar hún berst frá Skattinum. */
  kennitala: '' as string,
  seat: { is: 'Reykjavík', en: 'Reykjavík, Iceland' },
  founded: '2026-11-25',
  social: {
    facebook: '' as string,
    linkedin: '' as string,
  },
};


const MONTHS: Record<Lang, string[]> = {
  is: ['janúar', 'febrúar', 'mars', 'apríl', 'maí', 'júní', 'júlí', 'ágúst', 'september', 'október', 'nóvember', 'desember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

// Sniðið er smíðað handvirkt því keyrsluumhverfi Cloudflare styður ekki íslensk dagsetningasnið.
export function formatDate(iso: string, lang: Lang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const month = MONTHS[lang]?.[mo - 1] ?? MONTHS.en[mo - 1];
  return lang === 'is' ? `${d}. ${month} ${y}` : `${d} ${month} ${y}`;
}
