// Áherslusvið félagsins, byggð á 2. og 3. gr. samþykkta.
export type FocusArea = {
  id: string;
  icon: string; // SVG path data (24×24)
  title: { is: string; en: string };
  short: { is: string; en: string };
  body: { is: string[]; en: string[] };
};

export const focusAreas: FocusArea[] = [
  {
    id: 'business',
    icon: 'M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5',
    title: { is: 'Viðskipti og fjárfestingar', en: 'Trade and investment' },
    short: {
      is: 'Við tengjum saman atvinnulíf Íslands og Bútans og sköpum tækifæri til samstarfs.',
      en: 'A forum for companies, investors and entrepreneurs in both countries.',
    },
    body: {
      is: [
        'Félagið vinnur að því að efla tengsl atvinnulífs Íslands og Bútans og greiða fyrir samstarfi fyrirtækja, fjárfesta og frumkvöðla. Með fundum, kynningum og viðskiptasendinefndum viljum við leiða saman fólk sem sér tækifæri í auknum viðskiptum milli landanna.',
      ],
      en: [
        'The Society aims to establish and strengthen links between the business communities of the two countries and to create a forum for companies, investors and entrepreneurs – through meetings, presentations and business delegations.',
      ],
    },
  },
  {
    id: 'energy',
    icon: 'M12 3v4M12 17v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M3 12h4M17 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8M12 9a3 3 0 100 6 3 3 0 000-6z',
    title: { is: 'Jarðhiti og endurnýjanleg orka', en: 'Geothermal and renewable energy' },
    short: {
      is: 'Samstarf um nýtingu jarðhita og vatnsafls og miðlun þekkingar.',
      en: 'Icelandic geothermal know-how and both countries\' experience of hydropower.',
    },
    body: {
      is: [
        'Íslendingar búa yfir áratuga reynslu af nýtingu jarðhita og Bútanar hafa byggt upp öfluga raforkuframleiðslu með vatnsafli. Á þessum sviðum eru góð tækifæri til samstarfs. Félagið vill stuðla að miðlun þekkingar og reynslu og efla samstarf á sviði endurnýjanlegrar orku, sjálfbærni og umhverfismála.',
      ],
      en: [
        'Both countries draw almost all of their electricity from renewable sources. The Society promotes cooperation in geothermal and other renewable energy, sustainability and the environment, and shares Icelandic expertise in these fields.',
      ],
    },
  },
  {
    id: 'tourism',
    icon: 'M3 20l6-10 4 6 3-4 5 8H3zM16 6a2 2 0 100-4 2 2 0 000 4z',
    title: { is: 'Ferðaþjónusta, heilsa og vellíðan', en: 'Tourism and wellness' },
    short: {
      is: 'Samstarf um sjálfbæra ferðaþjónustu og nýtingu náttúruauðlinda í þágu heilsu og vellíðunar.',
      en: 'Sustainable and wellness tourism built on the natural assets of both countries.',
    },
    body: {
      is: [
        'Náttúran er ein helsta auðlind ferðaþjónustunnar í báðum löndum. Á Íslandi hefur byggst upp öflug ferðaþjónusta í kringum jarðhita og baðmenningu en í Bútan er lögð áhersla á verðmætasköpun fremur en fjölda ferðamanna. Félagið vill leiða saman aðila í ferðaþjónustu landanna og stuðla að miðlun reynslu og nýjum samstarfsverkefnum.',
      ],
      en: [
        'The Society promotes cooperation between operators in tourism and wellness tourism – where Iceland\'s bathing culture and geothermal experience meet Bhutan\'s high-value, low-volume approach.',
      ],
    },
  },
  {
    id: 'education',
    icon: 'M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6',
    title: { is: 'Menntun, rannsóknir og nýsköpun', en: 'Education, research and innovation' },
    short: {
      is: 'Samstarf skóla og rannsóknastofnana og aukin samskipti nemenda og fræðimanna.',
      en: 'Student and academic exchange and cooperation between institutions.',
    },
    body: {
      is: [
        'Menntun er ein af meginstoðum samstarfsins. Félagið vill efla tengsl skóla, háskóla og rannsóknastofnana á Íslandi og í Bútan og greiða fyrir því að nemendur og fræðimenn geti stundað nám og rannsóknir í löndunum. Jafnframt viljum við stuðla að samstarfi á sviði nýsköpunar.',
      ],
      en: [
        'The Society strengthens cooperation between educational institutions and centres of knowledge, and promotes student and academic exchanges between schools, universities and research institutions.',
      ],
    },
  },
  {
    id: 'culture',
    icon: 'M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z',
    title: { is: 'Menning og verg þjóðarhamingja', en: 'Culture and Gross National Happiness' },
    short: {
      is: 'Aukin kynni af menningu þjóðanna og hugmyndum Bútana um verga þjóðarhamingju.',
      en: 'Cultural ties, people-to-people exchange and Bhutan\'s philosophy of Gross National Happiness.',
    },
    body: {
      is: [
        'Gagnkvæm kynni af sögu, menningu og hefðum þjóðanna eru mikilvæg forsenda nánari tengsla. Félagið vill efla samskipti fólks og kynna menningararf og andlega arfleifð Bútans, þar á meðal hugmyndafræði landsins um verga þjóðarhamingju (e. Gross National Happiness). Í því skyni hyggst félagið meðal annars standa fyrir menningarviðburðum, fyrirlestrum og námskeiðum.',
      ],
      en: [
        'The Society fosters cultural ties and people-to-people exchange, and presents Bhutan\'s cultural and spiritual heritage and its philosophy of Gross National Happiness – through cultural events, lectures and courses.',
      ],
    },
  },
  {
    id: 'projects',
    icon: 'M12 2l2.9 6.9L22 10l-5.5 4.7L18.2 22 12 18.3 5.8 22l1.7-7.3L2 10l7.1-1.1z',
    title: { is: 'Verkefni í Bútan', en: 'Projects in Bhutan' },
    short: {
      is: 'Stuðningur við verkefni í Bútan í samræmi við markmið félagsins.',
      en: "Support for projects in Bhutan consistent with the Society's purpose.",
    },
    body: {
      is: ['Félaginu er heimilt að styðja verkefni í Bútan sem samræmast tilgangi þess og afla fjár til þeirra. Slík verkefni geta orðið til í samstarfi við félög og stofnanir á Íslandi, í Bútan eða annars staðar.'],
      en: ['The Society may support projects in Bhutan consistent with its purpose and raise funds for them, including in cooperation with institutions and associations in Iceland, Bhutan and elsewhere.'],
    },
  },
];


/** Tákn sem hægt er að velja fyrir áherslusvið (SVG-slóðir, 24×24). */
export const FOCUS_ICONS: Record<string, { label: string; path: string }> = {
  business: { label: 'Bygging (viðskipti)', path: 'M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5' },
  energy: { label: 'Sól (orka)', path: 'M12 3v4M12 17v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M3 12h4M17 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8M12 9a3 3 0 100 6 3 3 0 000-6z' },
  tourism: { label: 'Fjöll (ferðaþjónusta)', path: 'M3 20l6-10 4 6 3-4 5 8H3zM16 6a2 2 0 100-4 2 2 0 000 4z' },
  education: { label: 'Hattur (menntun)', path: 'M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6' },
  culture: { label: 'Hjarta (menning)', path: 'M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z' },
  projects: { label: 'Stjarna (verkefni)', path: 'M12 2l2.9 6.9L22 10l-5.5 4.7L18.2 22 12 18.3 5.8 22l1.7-7.3L2 10l7.1-1.1z' },
  globe: { label: 'Hnöttur', path: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z' },
  leaf: { label: 'Lauf (umhverfi)', path: 'M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7' },
};
