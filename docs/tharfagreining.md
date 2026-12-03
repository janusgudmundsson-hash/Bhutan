# Þarfagreining og skýrsla: vefur Íslensk-bútanska félagsins

**Iceland–Bhutan Society · Iceland Bhutan Thuenlam Tshogpa**
Drög 2 · 2. desember 2026 (uppfært með ákvörðunum formanns)

---

## 0. Ákvarðanir sem liggja fyrir

| # | Atriði | Ákvörðun |
|---|---|---|
| 1 | Tungumál við opnun | **Íslenska og enska.** Dzongkha bætist við síðar (áfangi 3). |
| 2 | Lén | **`icelandbhutan.is`** sem aðallén, **`islenskbutanska.is`** vísar á íslensku útgáfuna og **`icelandbhutan.org`** vísar á ensku útgáfuna. Sjá kafla 9.1. |
| 3 | Félagsgjöld á vefnum | Tekið fram að stjórn ákveði árgjald og að **lægra gjald sé fyrir námsmenn og félagsmenn búsetta erlendis** – **engar fjárhæðir birtar**. Fjárhæð kemur fram í tölvupósti eftir samþykkt umsóknar. |
| 4 | Greiðslur | **Millifærsla** til að byrja með. |
| 5 | Aðgangur | **Allir stjórnarmenn** fá aðgang bæði að efnisumsjón og stjórnarsvæði umsókna. |
| 6 | Samþykktir | **Birtar á vefnum** á íslensku og ensku. |
| 7 | Netfang | Stofnað þegar lén er komið (`info@icelandbhutan.is` o.fl.). |
| 8 | Merki | Ekki til – **verður hannað** (sjá kafla 11.1). |
| 9 | Fyrirspurnarform | **Já** – á „Hafa samband“, vistað á stjórnarsvæði. |
| 10 | Efnisumsjón | Stjórnarmenn fá **ekki GitHub-aðgang** strax. Efni (fréttir, viðburðir, stjórn) er uppfært í gegnum formann. Stjórnarsvæði umsókna notar Cloudflare Access og krefst ekki GitHub. |
| 11 | Samfélagsmiðlar | **Facebook og LinkedIn** – tenglar settir inn þegar síður eru stofnaðar. |
| 12 | Stjórnborð (breytt 3. des.) | **Eigið stjórnborð með valmynd vinstra megin**: allur texti allra síða, fréttir, viðburðir, stjórn (með myndum) og áherslusvið eru uppfærð þar á íslensku og ensku. Stjórnandi bætir við notendum. Innskráning með netfangi og lykilorði; Cloudflare Access er ekki notað. Vefurinn keyrir því á **Cloudflare Workers** (í stað Pages) með efni í D1. Lýsingar á Pages/Access í köflum hér að neðan eiga við upphaflegu tillöguna. |

---

## 1. Samantekt

Lagt er til að vefurinn verði **kyrrstæður (static) vefur á Cloudflare Pages** með einum litlum bakenda (Cloudflare Pages Function) sem tekur á móti **aðildarumsóknum**. Allt efni er til á **þremur tungumálum: íslensku, ensku og dzongkha**, með sömu síðuskipan á öllum málum. Allt nema lénið rúmast innan ókeypis þjónustu Cloudflare.

Helstu niðurstöður:

| Atriði | Tillaga |
|---|---|
| Hýsing | Cloudflare Pages (frítt) |
| Vefsmíði | Astro (static site generator) með innbyggðri tungumálaleiðsögn: `/is/`, `/en/`, `/dz/` |
| Umsóknarform | Pages Function + Cloudflare Turnstile (ruslpóstvörn) + D1 gagnagrunnur (frítt) + tölvupóstur á stjórn |
| Umsjón stjórnar | Lokað stjórnarsvæði varið með Cloudflare Access (frítt allt að 50 notendur) |
| Netfang | Byrja með Cloudflare Email Routing (frítt áframsendi), síðar Google Workspace for Nonprofits þegar kennitala liggur fyrir |
| Lén | `icelandbhutan.is` (aðallén), `islenskbutanska.is` og `icelandbhutan.org` sem tilvísanir |
| Vefmælingar | Cloudflare Web Analytics (engar vafrakökur → enginn kökuborði) |

**Hvað stöðvar okkur ekki:** Hægt er að hefja smíði strax á ókeypis `*.pages.dev` slóð. Kennitala, lén, netfang og bankareikningur eru aðeins nauðsynleg fyrir *opnun*, ekki smíði.

---

## 2. Bakgrunnur og forsendur

Byggt er á stofngögnum félagsins (samþykktum, stofnfundargerð 25. nóv. 2026, eyðublöðum RSK 17.01, 17.28 og 17.62) og kynningarritinu *Iceland & Bhutan – Briefing Dossier, Nov 2026*.

**Heimildir og notkun:** Dossier-ið má nota sem efnivið í fróðleik um löndin tvö (sérstaklega síðuna „Ísland & Bútan“). **Heiti félagsins er hins vegar eingöngu tekið úr 1. gr. samþykktanna** – aldrei úr dossier eða öðrum gögnum.

Atriði úr samþykktum sem hafa bein áhrif á vefinn:

- **1. gr.** – Þrjú opinber heiti: *Íslensk-bútanska félagið*, *Iceland–Bhutan Society*, *Iceland Bhutan Thuenlam Tshogpa*. Íslenskur texti gildir.
- **2.–3. gr.** – Tilgangur og leiðir. 3. gr. i-liður nefnir sérstaklega að miðla upplýsingum „á vefsíðu og samfélagsmiðlum“. Áherslusviðin (viðskipti, ferðaþjónusta/heilsuferðaþjónusta, jarðhiti og endurnýjanleg orka, menntun og rannsóknir, menning og verg þjóðarhamingja) eru eðlileg uppbygging á efni vefsins.
- **5. gr.** – Þrír aðildarflokkar: *almennir félagsmenn* (einstaklingar, atkvæðisréttur), *aðildarfyrirtæki* (tilnefna allt að 2 fulltrúa, ekki atkvæðisrétt) og *heiðursfélagar* (útnefndir af stjórn – ekki sótt um). **Aðild er háð samþykki stjórnar** – umsókn á vefnum er því *umsókn*, ekki sjálfvirk skráning. Stjórn heldur félagaskrá.
- **5. gr. b** – Aðildarfyrirtæki mega ekki nota heiti eða merki félagsins í markaðsskyni án samþykkis stjórnar → setja skilmála í umsóknarform fyrirtækja.
- **6. gr. + stofnfundur** – Árgjald 10.000 kr. (einstaklingar), 100.000 kr. (aðildarfyrirtæki). Stjórn má ákveða lægra gjald fyrir námsmenn og félagsmenn búsetta erlendis → formið þarf að geta greint þá hópa.
- **7. og 9. gr.** – Boðun aðalfundar með tölvupósti og rafræn þátttaka → félagaskrá þarf að innihalda gilt netfang, og vefurinn er góður staður fyrir fundarboð og fundargerðir.
- **10. gr. a** – Ráðgjafarnefnd → eigin kafli undir „Um félagið“ þegar hún hefur verið skipuð.

**Um „tzonga“:** Gengið er út frá því að átt sé við **dzongkha** (རྫོང་ཁ), ríkismál Bútans, sem nefnt er í 1. gr. samþykktanna. (Tsonga er óskylt mál í sunnanverðri Afríku.) Sjá kafla 6 um sérstakar þarfir dzongkha.

---

## 3. Markhópar

1. **Íslendingar með áhuga á Bútan** – ferðalangar, áhugafólk um búddisma, menningu og verga þjóðarhamingju.
2. **Bútanar á Íslandi og í Bútan** – námsmenn (t.d. GRÓ-nemar), fagfólk, fyrirtæki.
3. **Fyrirtæki og stofnanir** – orku- og jarðhitafyrirtæki, ferðaþjónusta, háskólar, sem gætu orðið aðildarfyrirtæki.
4. **Stjórnvöld, sendiráð og systurfélög** – þurfa trúverðuga, formlega ásýnd (stjórn, samþykktir, kennitala).
5. **Fjölmiðlar** – þurfa fljótt yfirlit, tengilið og myndir.

Af þessu leiðir að vefurinn þarf að vera **formlegur og traustvekjandi** (eins og millilandaráðin hjá Viðskiptaráði) en jafnframt **hlýr og myndrænn** (eins og vináttufélög).

---

## 4. Viðmiðunarsíður

Ég náði ekki að opna viðmiðunarsíðurnar úr þessu vinnuumhverfi (netaðgangur lokaður), svo eftirfarandi byggir á almennri þekkingu á slíkum vefjum og þarf að staðfesta:

| Vefur | Hvað má læra af honum |
|---|---|
| iacc.is (Íslensk-ameríska verslunarráðið / Norðurslóð) | Skýr skipting eftir áherslusviðum, viðburðir í forgrunni, aðildarfyrirtæki sýnd með merkjum. |
| norsk-islenska.is | Einföld uppbygging vináttu-/viðskiptafélags: um félagið, stjórn, viðburðir, gerast félagi. |
| chamber.is/international | Millilandaráð Viðskiptaráðs: hvert félag fær stutta kynningu, tengilið og tengil – **gott að félagið fái skráningu þarna** síðar. |

Sameiginleg einkenni sem vert er að taka upp: stjórn með myndum og hlutverkum, viðburðadagatal, „Gerast félagi“ sem áberandi hnappur, merki aðildarfyrirtækja/styrktaraðila og fréttir.
Algengir veikleikar sem má forðast: tungumálaútgáfur sem ekki eru samstíga (ensk síða úrelt), PDF-umsóknir sem þarf að prenta, og fréttasíður sem ekki eru uppfærðar.

---

## 5. Veftré (síðuskipan)

Sama uppbygging á öllum þremur málum. Slóðir eru sýndar á ensku til einföldunar; á íslensku verða þær íslenskar (t.d. `/is/um-felagid`).

### 5.1 Nauðsynlegar síður (útgáfa 1)

| # | Síða | Innihald |
|---|---|---|
| 1 | **Forsíða** | Heiti á 3 málum, stutt lýsing á tilgangi, mynd frá báðum löndum, „Gerast félagi“ hnappur, næstu viðburðir, nýjustu fréttir, áherslusviðin fimm sem flísar. |
| 2 | **Um félagið** | Tilgangur (2. gr.), leiðir (3. gr.), stofnun 25. nóv. 2026, óháð stjórnmálasamtökum og ekki rekið í hagnaðarskyni. |
| 2a | ↳ **Stjórn** | Formaður og meðstjórnendur með mynd, hlutverki og stuttu æviágripi. *Engar kennitölur, fæðingardagar eða heimilisföng.* |
| 2b | ↳ **Samþykktir** | Samþykktir sem HTML-texti á hverju máli + PDF til niðurhals. Taka fram að íslenskur texti gildi. |
| 3 | **Áherslusvið** | Ein yfirlitssíða með undirköflum: Viðskipti og fjárfestingar · Ferðaþjónusta og heilsuferðaþjónusta · Jarðhiti og endurnýjanleg orka · Menntun, rannsóknir og nýsköpun · Menning og verg þjóðarhamingja. |
| 4 | **Ísland & Bútan** | Fróðleikur úr dossier: löndin hlið við hlið, sameiginleg einkenni, tengsl sem þegar eru til (2015 heimsókn forseta, ÍSOR/ESMAP 2024, DHI–Arctic Green 2025, GRÓ 2025), tækifæri til samstarfs. |
| 5 | **Gerast félagi** | Aðildarflokkar, réttindi, ferli, að stjórn ákveði árgjald og að lægra gjald sé fyrir námsmenn og búsetta erlendis (**engar fjárhæðir**) → **umsóknarform** (sjá kafla 7). |
| 6 | **Viðburðir** | Komandi og liðnir viðburðir. Hver viðburður er eigin síða. |
| 7 | **Fréttir** | Stuttar fréttir og tilkynningar (m.a. fundarboð aðalfundar). |
| 8 | **Hafa samband** | Netfang, heimili (Reykjavík), samfélagsmiðlar, kennitala félags (þegar hún er komin). Einfalt fyrirspurnarform (valfrjálst – sama tækni og umsóknarformið). |
| 9 | **Persónuverndarstefna** | Skylda þar sem persónuupplýsingum er safnað (lög nr. 90/2018 / GDPR). |

### 5.2 Síður sem bætast við síðar

- **Aðildarfyrirtæki og samstarfsaðilar** – merki (aðeins með samþykki, sbr. 5. gr. b).
- **Ráðgjafarnefnd** – þegar hún hefur verið skipuð (10. gr. a).
- **Aðalfundir og skjöl** – fundarboð, fundargerðir, ársskýrslur.
- **Myndasafn**.
- **Fyrir fjölmiðla** – merki, myndir, stutt lýsing.
- **Fréttabréf** – skráning á póstlista.

### 5.3 Fastir hlutar á öllum síðum

- **Haus:** merki, valmynd, tungumálaval (ÍS · EN, síðar རྫོང་ཁ), „Gerast félagi“ hnappur.
- **Fótur:** fullt heiti á 3 málum, „Heimili: Reykjavík“, kennitala, netfang, samfélagsmiðlar, tengill á persónuverndarstefnu og samþykktir.

---

## 6. Tungumál

### 6.1 Uppbygging

- Hvert mál fær sitt slóðarforskeyti: `/is/`, `/en/`, `/dz/`. Rótin `/` vísar á mál út frá stillingu vafra (sjálfgefið íslenska).
- Tungumálaval vísar á **sömu síðu** á hinu málinu (ekki forsíðu).
- `hreflang`-merki og `lang`-eigindi (`is`, `en`, `dz`) fyrir leitarvélar og skjálesara.
- Allur fastur texti (valmyndir, hnappar, villuboð í formi) í einni þýðingaskrá á mál; síðuefni í Markdown-skrám, ein á mál.
- Byggingin á að **gefa viðvörun ef síða vantar á einhverju máli**, svo útgáfurnar verði ekki ósamstíga.

### 6.2 Dzongkha – sérstakar þarfir

- **Letur:** dzongkha er ritað með tíbesku letri. Nota þarf vefletur sem styður það, t.d. *Noto Serif Tibetan* eða *Jomolhari* (bæði ókeypis). Línubil þarf að vera rýmra en í latnesku letri.
- **Þýðing:** vélþýðing á dzongkha er óáreiðanleg. Þýðandi sem hefur dzongkha að móðurmáli þarf að fara yfir allan texta – eðlilegast er að leita til Ngawang Gyeltshen eða aðila í Bútan sem hann bendir á.
- **Áfangaskipting (ákveðið):** Opnað er með íslensku og ensku. Uppbyggingin gerir ráð fyrir dzongkha frá upphafi (`/dz/` slóðir, letur, þýðingaskrá), svo dzongkha-útgáfan bætist við án endursmíði um leið og þýðing er tilbúin. Þangað til er dzongkha ekki sýnt í tungumálavali.
- **Heiti félagsins á dzongkha** með tíbesku letri þarf að staðfesta (samþykktir nefna aðeins umritunina *Iceland Bhutan Thuenlam Tshogpa*).

---

## 7. Umsókn um aðild – kröfur

### 7.1 Ferli

```
Umsækjandi fyllir út form
        ↓
Turnstile staðfestir að ekki sé um vélmenni að ræða
        ↓
Umsókn vistuð í gagnagrunn (staða: „Ný“)
        ↓
Tölvupóstur á stjórn  +  staðfesting til umsækjanda („Umsókn móttekin – stjórn tekur afstöðu“)
        ↓
Stjórn samþykkir eða synjar (5. gr.) á lokuðu stjórnarsvæði
        ↓
Samþykkt → greiðsluupplýsingar sendar → staða „Greitt“ → félagaskrá
```

### 7.2 Reitir í umsóknarformi

Formið byrjar á vali: **Einstaklingur** eða **Fyrirtæki / stofnun / félag**. (Heiðursfélagar sækja ekki um.)

**Einstaklingar (almennir félagsmenn)**

| Reitur | Skylda | Athugasemd |
|---|---|---|
| Fullt nafn | ✔ | |
| Netfang | ✔ | Notað til að boða aðalfund (7. gr.) |
| Símanúmer | – | |
| Búsetuland | ✔ | Til að geta veitt lægra gjald fyrir búsetta erlendis (6. gr.) |
| Heimilisfang | – | |
| Kennitala | – | Aðeins ef íslensk; nauðsynleg fyrir greiðsluseðil í heimabanka. Ekki skylda svo erlendir geti sótt um |
| Fæðingarár | – | Í stað kennitölu fyrir erlenda – íhuga hvort þörf sé á |
| Námsmaður? | – | Já/nei + skóli – fyrir mögulegt námsmannagjald |
| Áhugasvið | – | Fjölval: viðskipti · ferðaþjónusta · orka/jarðhiti · menntun · menning · annað |
| Tengsl við Bútan/Ísland | – | Frjáls texti |
| Hvernig heyrðirðu af félaginu? | – | |
| Samþykki samþykkta og tilgangs | ✔ | Gátreitur með tengli á samþykktir |
| Samþykki persónuverndarstefnu | ✔ | Gátreitur |
| Fréttabréf | – | Sérstakt, valfrjálst samþykki |

**Aðildarfyrirtæki**

| Reitur | Skylda | Athugasemd |
|---|---|---|
| Heiti fyrirtækis/stofnunar | ✔ | |
| Kennitala / skráningarnúmer | ✔ | Íslensk kt. eða erlent skráningarnúmer |
| Land | ✔ | |
| Heimilisfang | ✔ | |
| Vefsíða | – | |
| Starfssvið | ✔ | Stutt lýsing |
| Tengiliður (nafn, netfang, sími, starfsheiti) | ✔ | |
| Fulltrúi 1 og fulltrúi 2 (nafn, netfang, starfsheiti) | 1 skylda | Allt að tveir, sbr. 5. gr. b |
| Áhugasvið | – | Sama fjölval og hjá einstaklingum |
| Ósk um framlag í stað félagsgjalds | – | Aðstaða/þjónusta/vinna, sbr. 6. gr. 3. mgr. |
| Samþykki skilmála um notkun heitis og merkis | ✔ | Sbr. 5. gr. b |
| Samþykki samþykkta og persónuverndarstefnu | ✔ | |

### 7.3 Óvirkar kröfur

- Formið virkar á öllum þremur málum; villuboð á viðkomandi máli.
- Virkar í síma.
- Aðgengilegt (merkimiðar, lyklaborðsstýring, villuboð lesin af skjálesara).
- Ruslpóstvörn án pirrandi „finndu umferðarljósin“ – Cloudflare Turnstile er ósýnilegt í flestum tilvikum.
- Gögn send aðeins yfir HTTPS og vistuð í gagnagrunni sem aðeins stjórn hefur aðgang að.

### 7.4 Stjórnarsvæði

- Slóð t.d. `/admin`, varin með **Cloudflare Access** – stjórnarmenn skrá sig inn með netfangi (einnota kóði), ekkert lykilorð að halda utan um.
- Listi yfir umsóknir með stöðu: *Ný · Samþykkt · Synjað · Greitt · Hætt*.
- Hnappar til að samþykkja/synja.
- **Útflutningur í CSV** = félagaskrá (5. gr.) og póstlisti fyrir fundarboð.
- Einfalt í fyrstu útgáfu; má bæta við síðar (t.d. sjálfvirk minning um ógreitt gjald, sbr. tveggja ára regluna í 6. gr.).

### 7.5 Greiðslur

**Ákveðið: millifærsla.** Eftir samþykkt fær félagsmaður tölvupóst með fjárhæð árgjalds (eftir flokki: almennt, námsmaður, búsettur erlendis, fyrirtæki), reikningsnúmeri, kennitölu félagsins og skýringu til að setja með greiðslu. Stjórn merkir umsókn „Greitt“ þegar greiðsla berst. Til þess þarf **bankareikning á kennitölu félagsins**, og fyrir greiðslur frá Bútan einnig IBAN og SWIFT/BIC.

**Á vefnum** stendur aðeins að stjórn ákveði árgjald og að lægra gjald sé fyrir námsmenn og félagsmenn búsetta erlendis – engar fjárhæðir. Fjárhæðir eru geymdar í stillingum stjórnarsvæðisins svo stjórn geti breytt þeim án þess að breyta vefnum.
Kortagreiðslur (t.d. Stripe, sem býður lægri gjöld fyrir félagasamtök) má bæta við síðar ef erlendir félagar verða margir – millifærsla frá Bútan er óhentug.

---

## 8. Tæknileg útfærsla

### 8.1 Arkitektúr

```
GitHub (janusgudmundsson-hash/bhutan)
   │  push
   ▼
Cloudflare Pages ── byggir Astro-vefinn sjálfkrafa við hverja breytingu
   │
   ├── Kyrrstæðar síður: /is/…  /en/…  /dz/…
   ├── Pages Function: POST /api/umsokn
   │        ├── Turnstile-staðfesting
   │        ├── D1 (SQLite) – umsóknir og félagaskrá
   │        └── Tölvupóstur á stjórn og umsækjanda
   └── /admin – varið með Cloudflare Access
```

### 8.2 Af hverju Astro + Cloudflare Pages

- **Frítt:** Pages, Functions (100.000 köll/dag), D1, Turnstile, Access (≤50 notendur), Web Analytics og Email Routing eru öll innan ókeypis leiða.
- **Hraðvirkt og öruggt:** kyrrstæðar síður, ekkert WordPress að uppfæra, lítið árásarflöt.
- **Fjöltyngi innbyggt** í Astro.
- **Forskoðun:** hver breyting fær eigin forskoðunarslóð áður en hún fer í loftið.

### 8.3 Efnisumsjón

Stjórnarmenn sem ekki forrita þurfa að geta bætt við fréttum og viðburðum. Tveir kostir:

1. **Markdown í GitHub** – einfaldast, en krefst smá þjálfunar.
2. **Ókeypis vefviðmót ofan á GitHub** (t.d. Pages CMS eða Decap CMS) – form til að skrifa frétt á hverju máli, engin forritun.

Tillaga: byrja á (1) og bæta (2) við áður en vefurinn er afhentur stjórn.

### 8.4 Tölvupóstur úr forminu

Cloudflare getur sent tilkynningar á staðfest netföng stjórnar án kostnaðar. Til að senda **staðfestingarpóst til umsækjanda** þarf sendiþjónustu – t.d. Resend eða Cloudflare Email Service, sem bjóða ókeypis magn sem dugar vel félagi af þessari stærð. Krefst þess að **lén sé komið** (SPF/DKIM-stillingar).

---

## 9. Lén og netfang

### 9.1 Lén

- Cloudflare selur **ekki** `.is` lén. `.is` lén eru keypt hjá **ISNIC** (isnic.is) og nafnaþjónum svo vísað á Cloudflare (frítt).
- ISNIC skráir lén á kennitölu. Tveir kostir: (a) bíða eftir kennitölu félagsins, eða (b) skrá strax á kennitölu formanns og flytja síðar yfir á félagið. **Mælt er með (b) ef óskaléns gæti verið saknað**, annars (a).
**Ákvörðun:**

| Lén | Hlutverk | Hvar keypt |
|---|---|---|
| **`icelandbhutan.is`** | Aðallén. Allar síður og netföng (`info@icelandbhutan.is`). | ISNIC |
| **`islenskbutanska.is`** | Vísar á `icelandbhutan.is/is/` – íslenska heitið á t.d. bréfsefni og í íslenskri umfjöllun. | ISNIC |
| **`icelandbhutan.org`** | Vísar á `icelandbhutan.is/en/` – þekkt endingu fyrir félagasamtök erlendis, ver heitið. | Cloudflare Registrar (kostnaðarverð) |

**Rökstuðningur:**
- `.is` undirstrikar að félagið er íslenskt með heimili í Reykjavík og er traustvekjandi gagnvart íslenskum stjórnvöldum og fyrirtækjum.
- Enska heitið sem aðallén er skiljanlegt öllum markhópum – líka Bútönum, sem eiga erfitt með *íslensk-bútanska* – og forðast séríslenska stafi í netföngum.
- Eitt aðallén og tilvísanir frá hinum: ein útgáfa af hverri síðu fyrir leitarvélar, netföng á einu léni.
- **Bútanskt lén (`.bt`) er ekki valið:** skráning krefst að jafnaði aðila með skráningu í Bútan og er flóknari og dýrari. Má endurskoða ef samstarfsaðili í Bútan vill halda utan um það.
- `.org` er valfrjálst – ef spara á má sleppa því.

**Varakostir** ef aðallén er ekki laust (framboð hefur **ekki** verið kannað): `iceland-bhutan.is`, `icelandbhutansociety.is`, `icelandbhutan.com`.

**Kostnaður:** árgjöld ISNIC fyrir tvö `.is` lén og um 10 USD á ári fyrir `.org` – eini fasti kostnaðurinn í verkefninu. Staðfesta verð á isnic.is.

**Næsta skref:** kanna framboð á isnic.is og cloudflare.com og kaupa sem fyrst (`.is` á kennitölu formanns ef kennitala félagsins er ekki komin, og flytja síðar).

### 9.2 Netfang

| Áfangi | Lausn | Kostnaður |
|---|---|---|
| Strax (þegar lén er komið) – tillaga: `info@`, `stjorn@`, `formadur@`, `felagar@` | **Cloudflare Email Routing**: `info@`, `stjorn@`, `formadur@` áframsend á persónuleg netföng stjórnarmanna | Frítt |
| Þegar kennitala er komin | **Google Workspace for Nonprofits** (eða Microsoft 365 for Nonprofits): raunveruleg pósthólf, sameiginlegt drif, dagatal | Frítt fyrir viðurkennd félagasamtök – krefst staðfestingar á skráningu |

Athugið: Email Routing tekur aðeins *á móti* pósti. Til að *svara* sem `info@…` þarf annaðhvort Workspace eða SMTP-sendiþjónustu.

---

## 10. Persónuvernd og lagaleg atriði

- **Persónuverndarstefna** á öllum þremur málum: hvaða gögnum er safnað, til hvers (félagaskrá, boðun funda, innheimta), hver hefur aðgang (stjórn), hversu lengi (t.d. eytt 12 mán. eftir úrsögn/synjun) og réttur til aðgangs og eyðingar. Ábyrgðaraðili: Íslensk-bútanska félagið.
- **Safna aðeins því sem þarf** – kennitala valfrjáls.
- **Engar kennitölur, fæðingardagar eða heimilisföng stjórnarmanna á vefnum**, þó þau komi fram í stofnskjölum.
- **Samþykktir (ákveðið að birta):** birtar sem HTML-texti á íslensku og ensku og sem PDF. Undir lokin kemur „Samþykktar á stofnfundi 25. nóvember 2026“ og nöfn stjórnarmanna – **án kennitalna og fæðingardags**. Þó að undirrituð eintök fáist úr fyrirtækjaskrá Skattsins er munur á því að skjal sé fáanlegt þar gegn beiðni og að kennitölur liggi opnar á vef sem leitarvélar lesa. Ekki birta Docusign-eintakið óbreytt.
- **Myndir:** ljósmyndir Hákonar Broder Lund í dossier – fá skriflegt leyfi til notkunar á vef og geta ljósmyndara. Samþykki stjórnarmanna fyrir birtingu mynda af þeim.
- **Vafrakökur:** með Cloudflare Web Analytics og engum þriðja aðila rakningum þarf ekki kökuborða.
- **Merki félagsins** og merki aðildarfyrirtækja – birting með samþykki (5. gr. b).
- **Á vefnum** skal koma fram fullt heiti, heimili (Reykjavík) og kennitala félagsins þegar hún er komin.

---

## 11. Útlit og ásýnd

- Byggja litaspjald á **fánum beggja landa**: gult og appelsínugult (Bútan), blátt og rautt (Ísland), með hvítu sem grunni.
- Félagið hefur ekki merki – sjá 11.1.
- Myndrænt: landslag beggja landa (jöklar, fjöll, jarðhiti, dzong-byggingar), sbr. dossier.
- Kröfur: snjallsímavænt, WCAG 2.1 AA aðgengi, hraðvirkt (stefna á 95+ í Lighthouse).

### 11.1 Hönnunarforsendur fyrir merki

- **Hugmynd:** tengja löndin tvö – t.d. fjall/jökull (bæði fjallalönd), dreki Bútans (Druk) og landvættadrekinn í skjaldarmerki Íslands, eða jarðhiti og vatnsorka.
- **Litir:** úr fánum beggja landa (gult/appelsínugult og blátt/rautt) en þó einfaldaðir – merkið þarf líka að virka í einum lit.
- **Útgáfur:** tákn eitt og sér (fyrir favicon og samfélagsmiðla), tákn + íslenskt heiti, tákn + enskt heiti, og síðar tákn + dzongkha.
- **Snið:** SVG (vefur), PNG í nokkrum stærðum, svart/hvít útgáfa.
- **Varúð:** forðast trúarleg tákn og þjóðartákn Bútans í óbreyttri mynd (t.d. drekann af fánanum) – þau eru viðkvæm og stundum háð reglum. Fá álit Ngawang á tillögum.
- Hægt er að gera einfalt **orðmerki til bráðabirgða** svo hönnun merkis tefji ekki vefinn, og skipta því út síðar.

---

## 12. Áfangaáætlun

| Áfangi | Innihald | Háð |
|---|---|---|
| **0. Undirbúningur** | Ákvarðanir stjórnar (kafli 14), texti á íslensku og ensku, myndir og leyfi | – |
| **1. Grunnur** | Astro-verkefni, Cloudflare Pages á `*.pages.dev`, útlit, fjöltyngisuppbygging, allar síður í 5.1 með íslensku og ensku | Ekkert – má hefjast strax |
| **2. Umsóknarform** | Form, Turnstile, D1, tilkynningapóstur, stjórnarsvæði með Access, CSV-útflutningur, persónuverndarstefna | Netföng stjórnar |
| **3. Dzongkha** (eftir opnun) | Þýðing og prófun á tíbesku letri | Þýðandi |
| **4. Opnun** | Lén tengt, Email Routing, staðfestingarpóstur til umsækjenda, kennitala í fót, greiðsluupplýsingar | Kennitala, lén, bankareikningur |
| **5. Eftir opnun** | Efnisumsjónarviðmót, aðildarfyrirtæki, ráðgjafarnefnd, fréttabréf, skráning á chamber.is | – |

---

## 13. Ytri skilyrði – gátlisti

- [ ] Kennitala félagsins frá Skattinum (umsókn í vinnslu)
- [ ] Kerfiskennitala fyrir Ngawang Gyeltshen (RSK 17.62, í vinnslu)
- [ ] Bankareikningur á kennitölu félagsins (með IBAN/SWIFT)
- [ ] Fjárhæðir lægri gjalda ákveðnar af stjórn (birtast ekki á vef, aðeins í tölvupósti)
- [ ] Lén keypt: `icelandbhutan.is`, `islenskbutanska.is` (ISNIC), `icelandbhutan.org` (valfrjálst) – nafnaþjónum vísað á Cloudflare
- [ ] Cloudflare-aðgangur stofnaður (helst á sameiginlegt netfang félagsins, ekki persónulegt)
- [ ] Netfang/-föng félagsins
- [ ] Merki félagsins (hanna – orðmerki til bráðabirgða dugar fyrir opnun)
- [ ] Texti á íslensku og ensku
- [ ] Dzongkha-þýðandi (ekki nauðsynlegt fyrir opnun)
- [ ] Myndir og leyfi (þ.m.t. Hákon Broder Lund)
- [ ] Myndir og stutt æviágrip stjórnarmanna, verkaskipting stjórnar (ákveðin á fyrsta stjórnarfundi)
- [ ] Samfélagsmiðlar (Facebook, LinkedIn, Instagram?) – stofna aðganga með sama nafni

---

## 14. Opnar spurningar

Öllum spurningum úr fyrri drögum hefur verið svarað (sjá kafla 0). Eftir stendur að afla:

- mynda og æviágripa stjórnarmanna og verkaskiptingar stjórnar,
- slóða á Facebook- og LinkedIn-síður þegar þær hafa verið stofnaðar.

---

*Næsta skref: þegar svör við spurningum í kafla 14 liggja fyrir getum við hafist handa við áfanga 1 strax – hann er óháður kennitölu og léni.*
