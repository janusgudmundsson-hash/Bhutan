// Stjórn félagsins.
// Myndir: setja í public/images/board/<id>.jpg (ferningur, a.m.k. 600×600) og fylla út `photo`.
// Æviágrip: 2–4 setningar á hvoru máli.
// ATH: Aldrei birta kennitölur, fæðingardaga eða heimilisföng.

export type BoardMember = {
  id: string;
  name: string;
  role: { is: string; en: string };
  photo?: string;
  bio?: { is: string; en: string };
  country: 'IS' | 'BT';
};

export const board: BoardMember[] = [
  {
    id: 'janus',
    name: 'Janus Arn Guðmundsson',
    role: { is: 'Formaður', en: 'Chair' },
    country: 'IS',
  },
  {
    id: 'ngawang',
    name: 'Ngawang Gyeltshen',
    role: { is: 'Meðstjórnandi', en: 'Board member' },
    country: 'BT',
  },
  {
    id: 'valgeir',
    name: 'Valgeir Guðmundur Magnússon',
    role: { is: 'Meðstjórnandi', en: 'Board member' },
    country: 'IS',
  },
  {
    id: 'thengill',
    name: 'Þengill Björnsson',
    role: { is: 'Meðstjórnandi', en: 'Board member' },
    country: 'IS',
  },
];
