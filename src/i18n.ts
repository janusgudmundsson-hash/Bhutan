// Tungumál og slóðir vefsins.
// Til að bæta dzongkha við: bæta 'dz' í LOCALES, slóðum í ROUTES og texta í UI.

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

export const UI = {
  is: {
    skip: 'Fara beint í efni',
    menu: 'Valmynd',
    close: 'Loka',
    join: 'Gerast félagi',
    langLabel: 'Tungumál',
    nav: {
      about: 'Um félagið',
      board: 'Stjórn',
      bylaws: 'Samþykktir',
      focus: 'Áherslusvið',
      countries: 'Ísland & Bútan',
      events: 'Viðburðir',
      news: 'Fréttir',
      contact: 'Hafa samband',
    },
    footer: {
      tagline: 'Óháð félag sem eflir tengsl Íslands og Bútans. Ekki rekið í hagnaðarskyni.',
      seat: 'Heimili',
      kt: 'Kennitala',
      email: 'Netfang',
      privacy: 'Persónuverndarstefna',
      bylaws: 'Samþykktir',
      follow: 'Fylgdu okkur',
    },
    readMore: 'Lesa meira',
    allNews: 'Allar fréttir',
    allEvents: 'Allir viðburðir',
    published: 'Birt',
    upcoming: 'Á döfinni',
    past: 'Liðnir viðburðir',
    noEvents: 'Engir viðburðir eru á dagskrá eins og er. Félagsmenn fá tilkynningu þegar næsti viðburður er ákveðinn.',
    backToNews: 'Til baka í fréttir',
    form: {
      required: 'skylda',
      optional: 'valfrjálst',
      submit: 'Senda',
      sending: 'Sendi…',
      errorGeneric: 'Ekki tókst að senda. Reyndu aftur eða sendu okkur tölvupóst.',
      errorCaptcha: 'Staðfesting mistókst. Endurhlaðið síðunni og reynið aftur.',
      errorFields: 'Vinsamlega fylltu út reiti sem eru merktir sem skylda.',
    },
  },
  en: {
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    join: 'Become a member',
    langLabel: 'Language',
    nav: {
      about: 'About',
      board: 'Board',
      bylaws: 'Articles of Association',
      focus: 'Focus areas',
      countries: 'Iceland & Bhutan',
      events: 'Events',
      news: 'News',
      contact: 'Contact',
    },
    footer: {
      tagline: 'An independent association strengthening ties between Iceland and Bhutan. Not for profit.',
      seat: 'Registered seat',
      kt: 'Reg. no.',
      email: 'Email',
      privacy: 'Privacy policy',
      bylaws: 'Articles of Association',
      follow: 'Follow us',
    },
    readMore: 'Read more',
    allNews: 'All news',
    allEvents: 'All events',
    published: 'Published',
    upcoming: 'Upcoming',
    past: 'Past events',
    noEvents: 'There are no events scheduled at the moment. Members are notified as soon as the next event is confirmed.',
    backToNews: 'Back to news',
    form: {
      required: 'required',
      optional: 'optional',
      submit: 'Send',
      sending: 'Sending…',
      errorGeneric: 'Something went wrong. Please try again or email us.',
      errorCaptcha: 'Verification failed. Please reload the page and try again.',
      errorFields: 'Please fill in all fields marked as required.',
    },
  },
} as const;

export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString(lang === 'is' ? 'is-IS' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
