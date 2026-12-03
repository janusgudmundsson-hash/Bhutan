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


export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString(lang === 'is' ? 'is-IS' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
