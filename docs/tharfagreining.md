# Þarfagreining og skýrsla: vefur Íslensk-bútanska félagsins

**Iceland–Bhutan Society · Iceland Bhutan Thuenlam Tshogpa**
Drög 1 · 2. desember 2026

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
| Lén | `.is` lén hjá ISNIC (aðallén) — hugsanlega `.org` sem tilvísun |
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
| 5 | **Gerast félagi** | Aðildarflokkar, réttindi, árgjöld, ferli → **umsóknarform** (sjá kafla 7). |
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

- **Haus:** merki, valmynd, tungumálaval (ÍS · EN · རྫོང་ཁ), „Gerast félagi“ hnappur.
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
- **Raunhæf áfangaskipting:** Enska er vinnumál flestra Bútana sem vefurinn höfðar til. Ef dzongkha-þýðing tefur má opna með fullri íslensku og ensku og birta dzongkha-útgáfuna um leið og þýðing er tilbúin – uppbyggingin er sú sama og ekkert þarf að endursmíða. **Þetta er ákvörðun fyrir stjórn.**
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

Mælt er með að **byrja einfalt**: eftir samþykkt fær félagsmaður tölvupóst með bankaupplýsingum (millifærsla) eða greiðsluseðil í heimabanka. Til þess þarf **bankareikning á kennitölu félagsins**.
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
- Hugmyndir (framboð **ekki** kannað): `islenskbutanska.is`, `icelandbhutan.is`, `iceland-bhutan.is`, `icelandbhutan.org`.
  - Íhuga að nota **enskt heiti** sem aðallén þar sem markhópurinn er að stórum hluta erlendur, t.d. `icelandbhutan.is`, og láta íslenska heitið vísa þangað.
  - `.org` má kaupa á kostnaðarverði hjá Cloudflare Registrar sem varalén.
- Kostnaður: árgjald ISNIC (nokkur þúsund krónur – staðfesta á isnic.is). Eini fasti kostnaðurinn í verkefninu.

### 9.2 Netfang

| Áfangi | Lausn | Kostnaður |
|---|---|---|
| Strax (þegar lén er komið) | **Cloudflare Email Routing**: `info@`, `stjorn@`, `formadur@` áframsend á persónuleg netföng stjórnarmanna | Frítt |
| Þegar kennitala er komin | **Google Workspace for Nonprofits** (eða Microsoft 365 for Nonprofits): raunveruleg pósthólf, sameiginlegt drif, dagatal | Frítt fyrir viðurkennd félagasamtök – krefst staðfestingar á skráningu |

Athugið: Email Routing tekur aðeins *á móti* pósti. Til að *svara* sem `info@…` þarf annaðhvort Workspace eða SMTP-sendiþjónustu.

---

## 10. Persónuvernd og lagaleg atriði

- **Persónuverndarstefna** á öllum þremur málum: hvaða gögnum er safnað, til hvers (félagaskrá, boðun funda, innheimta), hver hefur aðgang (stjórn), hversu lengi (t.d. eytt 12 mán. eftir úrsögn/synjun) og réttur til aðgangs og eyðingar. Ábyrgðaraðili: Íslensk-bútanska félagið.
- **Safna aðeins því sem þarf** – kennitala valfrjáls.
- **Engar kennitölur, fæðingardagar eða heimilisföng stjórnarmanna á vefnum**, þó þau komi fram í stofnskjölum. Birta á samþykktir án undirritunarsíðu, eða með kennitölum yfirstrikuðum.
- **Myndir:** ljósmyndir Hákonar Broder Lund í dossier – fá skriflegt leyfi til notkunar á vef og geta ljósmyndara. Samþykki stjórnarmanna fyrir birtingu mynda af þeim.
- **Vafrakökur:** með Cloudflare Web Analytics og engum þriðja aðila rakningum þarf ekki kökuborða.
- **Merki félagsins** og merki aðildarfyrirtækja – birting með samþykki (5. gr. b).
- **Á vefnum** skal koma fram fullt heiti, heimili (Reykjavík) og kennitala félagsins þegar hún er komin.

---

## 11. Útlit og ásýnd

- Byggja litaspjald á **fánum beggja landa**: gult og appelsínugult (Bútan), blátt og rautt (Ísland), með hvítu sem grunni.
- Ef félagið hefur ekki merki þarf að gera það, eða að minnsta kosti einfalt orðmerki til bráðabirgða. Merkið þarf að virka með tíbesku letri.
- Myndrænt: landslag beggja landa (jöklar, fjöll, jarðhiti, dzong-byggingar), sbr. dossier.
- Kröfur: snjallsímavænt, WCAG 2.1 AA aðgengi, hraðvirkt (stefna á 95+ í Lighthouse).

---

## 12. Áfangaáætlun

| Áfangi | Innihald | Háð |
|---|---|---|
| **0. Undirbúningur** | Ákvarðanir stjórnar (kafli 14), texti á íslensku og ensku, myndir og leyfi | – |
| **1. Grunnur** | Astro-verkefni, Cloudflare Pages á `*.pages.dev`, útlit, fjöltyngisuppbygging, allar síður í 5.1 með íslensku og ensku | Ekkert – má hefjast strax |
| **2. Umsóknarform** | Form, Turnstile, D1, tilkynningapóstur, stjórnarsvæði með Access, CSV-útflutningur, persónuverndarstefna | Netföng stjórnar |
| **3. Dzongkha** | Þýðing og prófun á tíbesku letri | Þýðandi |
| **4. Opnun** | Lén tengt, Email Routing, staðfestingarpóstur til umsækjenda, kennitala í fót, greiðsluupplýsingar | Kennitala, lén, bankareikningur |
| **5. Eftir opnun** | Efnisumsjónarviðmót, aðildarfyrirtæki, ráðgjafarnefnd, fréttabréf, skráning á chamber.is | – |

---

## 13. Ytri skilyrði – gátlisti

- [ ] Kennitala félagsins frá Skattinum (umsókn í vinnslu)
- [ ] Kerfiskennitala fyrir Ngawang Gyeltshen (RSK 17.62, í vinnslu)
- [ ] Bankareikningur á kennitölu félagsins
- [ ] Lén keypt og nafnaþjónum vísað á Cloudflare
- [ ] Cloudflare-aðgangur stofnaður (helst á sameiginlegt netfang félagsins, ekki persónulegt)
- [ ] Netfang/-föng félagsins
- [ ] Merki félagsins
- [ ] Texti á íslensku og ensku
- [ ] Dzongkha-þýðandi
- [ ] Myndir og leyfi (þ.m.t. Hákon Broder Lund)
- [ ] Myndir og stutt æviágrip stjórnarmanna, verkaskipting stjórnar (ákveðin á fyrsta stjórnarfundi)
- [ ] Samfélagsmiðlar (Facebook, LinkedIn, Instagram?) – stofna aðganga með sama nafni

---

## 14. Opnar spurningar fyrir stjórn

1. **Dzongkha við opnun eða síðar?** Má opna á íslensku og ensku og bæta dzongkha við?
2. **Aðallén:** íslenskt eða enskt heiti? `.is` eða `.org`?
3. **Lægra gjald** fyrir námsmenn og félagsmenn búsetta erlendis – á að birta það strax á vefnum, og hvaða fjárhæð?
4. **Greiðslur:** dugar millifærsla/greiðsluseðill í byrjun, eða þarf kortagreiðslu strax vegna félaga í Bútan?
5. **Hver sér um efni** (fréttir, viðburði) og hver hefur aðgang að stjórnarsvæðinu?
6. **Á að birta samþykktir sem PDF með undirritunum?** (Mælt með: án persónuupplýsinga.)
7. **Fyrirspurnarform** á „Hafa samband“ eða bara netfang?
8. Er til **merki** eða þarf að hanna það?

---

*Næsta skref: þegar svör við spurningum í kafla 14 liggja fyrir getum við hafist handa við áfanga 1 strax – hann er óháður kennitölu og léni.*
