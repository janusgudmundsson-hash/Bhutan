// Fréttir. Nýjasta efst. `slug` er sama á báðum málum.
// `body` er listi af málsgreinum.

export type NewsItem = {
  slug: string;
  date: string; // YYYY-MM-DD
  title: { is: string; en: string };
  summary: { is: string; en: string };
  body: { is: string[]; en: string[] };
};

export const news: NewsItem[] = [
  {
    slug: 'felagid-stofnad',
    date: '2026-11-25',
    title: {
      is: 'Íslensk-bútanska félagið stofnað',
      en: 'Iceland–Bhutan Society founded',
    },
    summary: {
      is: 'Stofnfundur félagsins var haldinn 25. nóvember 2026. Samþykktir voru samþykktar og fyrsta stjórn kjörin.',
      en: 'The Society held its founding meeting on 25 November 2026, adopting its Articles of Association and electing its first board.',
    },
    body: {
      is: [
        'Stofnfundur Íslensk-bútanska félagsins var haldinn miðvikudaginn 25. nóvember 2026 sem fjarfundur, með þátttakendum á Íslandi, í Bútan og víðar.',
        'Á fundinum voru samþykktir félagsins samþykktar á íslensku og ensku. Tilgangur félagsins er að efla tengsl Íslands og Bútans, einkum á sviði viðskipta og menntunar, og rækta vináttu og samskipti milli þjóðanna tveggja.',
        'Í fyrstu stjórn voru kjörin Janus Arn Guðmundsson formaður og meðstjórnendurnir Ngawang Gyeltshen, Valgeir Guðmundur Magnússon og Þengill Björnsson.',
        'Félagið er opið öllum sem styðja tilgang þess, jafnt einstaklingum sem fyrirtækjum og stofnunum. Hægt er að sækja um aðild hér á vefnum.',
      ],
      en: [
        'The founding meeting of the Iceland–Bhutan Society was held online on Wednesday, 25 November 2026, with participants in Iceland, Bhutan and elsewhere.',
        'The meeting adopted the Society\'s Articles of Association in Icelandic and English. The purpose of the Society is to strengthen ties between Iceland and Bhutan, particularly in trade and education, and to foster friendship and exchange between the two nations.',
        'The first board was elected: Janus Arn Guðmundsson as chair, with Ngawang Gyeltshen, Valgeir Guðmundur Magnússon and Þengill Björnsson as board members.',
        'Membership is open to everyone who supports the Society\'s purpose, individuals as well as companies and institutions. You can apply for membership on this website.',
      ],
    },
  },
];
