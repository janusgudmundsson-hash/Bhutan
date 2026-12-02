# Vefur Íslensk-bútanska félagsins

**Iceland–Bhutan Society · Iceland Bhutan Thuenlam Tshogpa**

Kyrrstæður vefur (Astro) á **Cloudflare Pages** með umsóknarformi, fyrirspurnarformi og lokuðu stjórnarsvæði.
Þarfagreining: [`docs/tharfagreining.md`](docs/tharfagreining.md).

## Uppbygging

| Mappa / skrá | Innihald |
|---|---|
| `src/i18n.ts` | Tungumál, slóðir, heiti, netfang, kennitala, samfélagsmiðlar og fastur texti |
| `src/data/board.ts` | Stjórn – nöfn, hlutverk, myndir og æviágrip |
| `src/data/news.ts` | Fréttir |
| `src/data/events.ts` | Viðburðir |
| `src/data/focus.ts` | Áherslusvið |
| `src/data/bylaws.json` | Samþykktir (íslenska og enska), unnar úr undirrituðu skjali – án kennitalna |
| `src/views/` | Ein skrá fyrir hverja síðu, með texta á báðum málum |
| `src/pages/admin/` | Stjórnarsvæði |
| `functions/api/` | Bakendi: `apply` (umsókn), `contact` (fyrirspurn), `admin/*` |
| `server/lib.ts` | Sameiginleg föll (Turnstile, tölvupóstur, innskráning stjórnar) |
| `migrations/` | Gagnagrunnstöflur (Cloudflare D1) |

Slóðir: `/is/…` og `/en/…`. Dzongkha (`/dz/`) bætist við síðar – sjá athugasemd efst í `src/i18n.ts`.

## Algengar breytingar

- **Kennitala komin:** setja í `SITE.kennitala` í `src/i18n.ts` – birtist sjálfkrafa í fæti, á „Hafa samband“ og í persónuverndarstefnu.
- **Mynd og æviágrip stjórnarmanns:** setja mynd í `public/images/board/<nafn>.jpg` (ferningur, a.m.k. 600×600) og fylla út `photo` og `bio` í `src/data/board.ts`.
- **Ný frétt:** bæta við efst í `src/data/news.ts` (sama `slug` á báðum málum).
- **Nýr viðburður:** bæta við í `src/data/events.ts`. Liðnir viðburðir færast sjálfkrafa neðar.
- **Facebook / LinkedIn:** setja slóðir í `SITE.social` í `src/i18n.ts`.

## Staðbundin keyrsla

```bash
npm install
```

```bash
npm run dev
```

Til að prófa form og stjórnarsvæði með gagnagrunni:

```bash
cp .dev.vars.example .dev.vars
```

```bash
npm run db:migrate:local
```

```bash
npm run build && npm run preview
```

Þá er vefurinn á http://localhost:8788 og stjórnarsvæðið á http://localhost:8788/admin/.

## Uppsetning á Cloudflare (einu sinni)

Allt neðangreint er innan ókeypis þjónustu Cloudflare.

1. **Cloudflare-aðgangur** – helst stofnaður á sameiginlegt netfang félagsins. Bjóða stjórnarmönnum aðgang ef þörf krefur.
2. **Gagnagrunnur (D1):**
   ```bash
   npx wrangler d1 create ibs-db
   ```
   Setja `database_id` sem birtist í `wrangler.toml`, og keyra síðan:
   ```bash
   npm run db:migrate:remote
   ```
3. **Pages-verkefni:** Workers & Pages → Create → Pages → tengja GitHub-geymsluna.
   Build command: `npm run build` · Build output: `dist`.
   Undir *Settings → Bindings* tengja D1-grunninn `ibs-db` sem `DB` (ef það kemur ekki sjálfkrafa úr `wrangler.toml`).
4. **Turnstile (ruslpóstvörn):** Turnstile → Add widget → lén vefsins.
   - Site key → umhverfisbreyta `PUBLIC_TURNSTILE_SITE_KEY` (Build-breyta í Pages).
   - Secret key → leyndarmál `TURNSTILE_SECRET`.
5. **Stjórnarsvæði (Cloudflare Access / Zero Trust):** Access → Applications → Add → Self-hosted.
   - Slóðir: `<lén>/admin/*` og `<lén>/api/admin/*` (líka `*.pages.dev` slóðin).
   - Policy: *Allow* – *Emails* – netföng allra stjórnarmanna. Innskráning með einnota kóða í tölvupósti.
   - Setja `ACCESS_TEAM_DOMAIN` (t.d. `felagid.cloudflareaccess.com`) og `ACCESS_AUD` (Application Audience Tag) í breytur verkefnisins.
6. **Tölvupóstur úr formum (valfrjálst, krefst léns):** stofna aðgang hjá Resend, staðfesta lénið og setja:
   - `RESEND_API_KEY` (leyndarmál), `MAIL_FROM` t.d. `Íslensk-bútanska félagið <info@icelandbhutan.is>`,
   - `BOARD_EMAILS` – netföng stjórnar sem fá tilkynningu um nýjar umsóknir og fyrirspurnir.
   Án þessa vistast umsóknir samt og sjást á stjórnarsvæðinu.
7. **Lén:** Pages → Custom domains → `icelandbhutan.is`. Fyrir `islenskbutanska.is` og `icelandbhutan.org`: bæta lénum við Cloudflare og búa til *Redirect Rules* á `https://icelandbhutan.is/is/` og `/en/`.
8. **Netföng:** Email → Email Routing → `info@`, `stjorn@` o.fl. áframsend á netföng stjórnarmanna.
9. **Vefmælingar:** Web Analytics → kveikja fyrir verkefnið (engar vafrakökur).

## Stjórnarsvæðið

`/admin/` – aðeins fyrir netföng sem skráð eru í Access.

- Umsóknir flokkaðar eftir stöðu: *Ný → Samþykkt → Greitt*, eða *Synjað / Úrsögn*.
- Athugasemd stjórnar við hverja umsókn; skráð er hver breytti stöðu síðast.
- **Félagaskrá** sótt sem CSV (opnast í Excel og Google Sheets).
- Fyrirspurnir af „Hafa samband“ með „Svara“ og „Merkja afgreitt“.
- Hægt er að eyða umsókn eða fyrirspurn varanlega (t.d. að beiðni viðkomandi eða 12 mánuðum eftir úrsögn, sbr. persónuverndarstefnu).
