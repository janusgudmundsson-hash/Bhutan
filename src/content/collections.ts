// Söfn sem stjórn getur bætt við og breytt í stjórnborðinu.
// Sjálfgefin gögn eru notuð þar til safnið hefur verið opnað í stjórnborðinu í fyrsta sinn.
import { board } from '../data/board';
import { news } from '../data/news';
import { events } from '../data/events';
import { focusAreas, FOCUS_ICONS } from '../data/focus';

export type Bi = { is: string; en: string };
export type FieldType = 'text' | 'textarea' | 'markdown' | 'date' | 'time' | 'url' | 'select' | 'image' | 'gallery' | 'slug';
export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  bilingual?: boolean;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
};
export type CollectionDef = {
  key: string;
  label: string;
  itemLabel: string;
  /** Reitur sem birtist sem heiti í lista */
  titleField: string;
  /** Raða eftir dagsetningu (nýjast efst) í stað handvirkrar röðunar */
  sortByDate?: 'asc' | 'desc';
  fields: FieldDef[];
  defaults: () => Record<string, unknown>[];
};

export type GalleryItem = { id: string; caption: Bi };
export type NewsItem = { slug: string; date: string; title: Bi; summary: Bi; body: Bi; image?: string; gallery?: GalleryItem[] };
export type EventItem = { date: string; time?: string; title: Bi; location: Bi; description: Bi; link?: string };
export type BoardItem = { name: string; role: Bi; country: 'IS' | 'BT'; bio?: Bi; photo?: string };
export type FocusItem = { slug: string; icon: string; title: Bi; short: Bi; body: Bi };
export type HeroItem = { image: string; alt: Bi; caption?: Bi; credit?: string; position?: string };

export const COLLECTIONS: Record<string, CollectionDef> = {
  hero: {
    key: 'hero',
    label: 'Forsíðumyndir',
    itemLabel: 'forsíðumynd',
    titleField: 'alt',
    fields: [
      { key: 'image', label: 'Mynd', type: 'image', required: true, help: 'Breið landslagsmynd, helst a.m.k. 2000 px á breidd.' },
      { key: 'alt', label: 'Lýsing myndar', type: 'text', bilingual: true, required: true, help: 'Fyrir skjálesara, t.d. „Taktsang-klaustrið í Paro-dal“.' },
      { key: 'caption', label: 'Myndatexti', type: 'text', bilingual: true, help: 'Valfrjálst – birtist smátt neðst á myndinni.' },
      { key: 'credit', label: 'Ljósmyndari / heimild', type: 'text', help: 'T.d. „Ljósmynd: Hákon …“. Skylt ef ljósmyndari eða leyfi krefst þess.' },
      {
        key: 'position',
        label: 'Fókus myndar',
        type: 'select',
        help: 'Hvaða hluti myndarinnar á að sjást ef hún er skorin.',
        options: [
          { value: 'center', label: 'Miðja' },
          { value: 'top', label: 'Efri hluti' },
          { value: 'bottom', label: 'Neðri hluti' },
          { value: 'left', label: 'Vinstri' },
          { value: 'right', label: 'Hægri' },
        ],
      },
    ],
    defaults: () => [],
  },
  news: {
    key: 'news',
    label: 'Fréttir',
    itemLabel: 'frétt',
    titleField: 'title',
    sortByDate: 'desc',
    fields: [
      { key: 'title', label: 'Fyrirsögn', type: 'text', bilingual: true, required: true },
      { key: 'date', label: 'Dagsetning', type: 'date', required: true },
      { key: 'slug', label: 'Slóð', type: 'slug', help: 'Myndast sjálfkrafa úr íslensku fyrirsögninni ef autt.' },
      { key: 'summary', label: 'Inngangur', type: 'textarea', bilingual: true, required: true },
      { key: 'body', label: 'Meginmál', type: 'markdown', bilingual: true },
      { key: 'image', label: 'Aðalmynd', type: 'image', help: 'Birtist efst í fréttinni og í fréttalistanum. Lýsing og höfundur koma úr myndabankanum.' },
      { key: 'gallery', label: 'Myndir með fréttinni', type: 'gallery', help: 'Birtast neðst í fréttinni. Hægt er að skrifa myndatexta á íslensku og ensku við hverja mynd.' },
    ],
    defaults: () => news.map((n) => ({ ...n, body: { is: n.body.is.join('\n\n'), en: n.body.en.join('\n\n') } })),
  },
  events: {
    key: 'events',
    label: 'Viðburðir',
    itemLabel: 'viðburð',
    titleField: 'title',
    sortByDate: 'desc',
    fields: [
      { key: 'title', label: 'Heiti', type: 'text', bilingual: true, required: true },
      { key: 'date', label: 'Dagsetning', type: 'date', required: true },
      { key: 'time', label: 'Tími', type: 'time' },
      { key: 'location', label: 'Staður', type: 'text', bilingual: true },
      { key: 'description', label: 'Lýsing', type: 'markdown', bilingual: true },
      { key: 'link', label: 'Tengill (skráning o.fl.)', type: 'url' },
    ],
    defaults: () => events,
  },
  board: {
    key: 'board',
    label: 'Stjórn',
    itemLabel: 'stjórnarmann',
    titleField: 'name',
    fields: [
      { key: 'name', label: 'Nafn', type: 'text', required: true },
      { key: 'role', label: 'Hlutverk', type: 'text', bilingual: true, required: true },
      {
        key: 'country',
        label: 'Land',
        type: 'select',
        options: [
          { value: 'IS', label: 'Ísland' },
          { value: 'BT', label: 'Bútan' },
        ],
      },
      { key: 'photo', label: 'Mynd', type: 'image', help: 'Ferningsmynd kemur best út. Myndin er minnkuð sjálfkrafa.' },
      { key: 'bio', label: 'Æviágrip', type: 'textarea', bilingual: true },
    ],
    defaults: () => board.map(({ id: _id, ...m }) => m),
  },
  focus: {
    key: 'focus',
    label: 'Áherslusvið',
    itemLabel: 'áherslusvið',
    titleField: 'title',
    fields: [
      { key: 'title', label: 'Heiti', type: 'text', bilingual: true, required: true },
      { key: 'slug', label: 'Auðkenni (í slóð)', type: 'slug', help: 'Myndast sjálfkrafa ef autt.' },
      { key: 'icon', label: 'Tákn', type: 'select', options: Object.keys(FOCUS_ICONS).map((k) => ({ value: k, label: FOCUS_ICONS[k].label })) },
      { key: 'short', label: 'Stutt lýsing (forsíða)', type: 'textarea', bilingual: true, required: true },
      { key: 'body', label: 'Lýsing (síðan Áherslusvið)', type: 'markdown', bilingual: true },
    ],
    defaults: () =>
      focusAreas.map((f) => ({
        slug: f.id,
        icon: f.id,
        title: f.title,
        short: f.short,
        body: { is: f.body.is.join('\n\n'), en: f.body.en.join('\n\n') },
      })),
  },
};
