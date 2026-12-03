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
      is: 'Íslensk-bútanska félagið var stofnað 25. nóvember 2026. Félaginu er ætlað að efla tengsl þjóðanna og skapa ný tækifæri til samstarfs.',
      en: 'The Iceland–Bhutan Society was founded on 25 November 2026 to strengthen ties between the two nations and create new opportunities for cooperation.',
    },
    body: {
      is: [
        'Íslensk-bútanska félagið var stofnað miðvikudaginn 25. nóvember 2026. Stofnfundurinn fór fram með fjarfundarbúnaði og sátu hann fjórir stofnendur félagsins. Á fundinum var gengið frá samþykktum félagsins á íslensku og ensku og fyrsta stjórn þess kjörin.',
        'Markmið félagsins er að efla tengsl Íslands og Bútans og skapa vettvang fyrir aukið samstarf þjóðanna, ekki síst á sviði viðskipta og menntunar. Þá verður lögð áhersla á samstarf á sviði orkumála, ferðaþjónustu, menningar, rannsókna og nýsköpunar.',
        'Janus Arn Guðmundsson var kjörinn formaður stjórnar félagsins. Með honum í stjórn sitja Ngawang Gyeltshen, Valgeir Guðmundur Magnússon og Þengill Björnsson.',
        'Félagið er óháð stjórnmálasamtökum og ekki rekið í hagnaðarskyni. Einstaklingar, fyrirtæki og stofnanir sem vilja taka þátt í starfi þess geta sótt um aðild hér á vefnum.',
      ],
      en: [
        'The Iceland–Bhutan Society was founded on Wednesday, 25 November 2026. Its four founders met online, adopted the Articles of Association in Icelandic and English and elected the first board.',
        'The Society aims to strengthen ties between Iceland and Bhutan and create a platform for closer cooperation, particularly in business and education. Other areas of focus include energy, tourism, culture, research and innovation.',
        'Janus Arn Guðmundsson was elected chair, joined on the board by Ngawang Gyeltshen, Valgeir Guðmundur Magnússon and Þengill Björnsson.',
        'The Society is independent of political organisations and operates on a not-for-profit basis. Individuals, companies and institutions wishing to participate may apply for membership on this website.',
      ],
    },
  },
];
