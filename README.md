# Vefur Íslensk-bútanska félagsins

**Iceland–Bhutan Society · Iceland Bhutan Thuenlam Tshogpa**

Vefur (Astro) á **Cloudflare Workers** með gagnagrunni (D1), umsóknarformi, fyrirspurnarformi og stjórnborði þar sem stjórn breytir öllum texta og efni.
Þarfagreining: [`docs/tharfagreining.md`](docs/tharfagreining.md).

## Uppbygging

| Mappa / skrá | Innihald |
|---|---|
| `src/content/pages.ts` | Sjálfgefinn texti allra síðna (íslenska og enska). Breytingar í stjórnborði vistast í D1 ofan á þennan texta. |
| `src/content/collections.ts` | Fréttir, viðburðir, stjórn og áherslusvið – reitir og upphafsgögn |
| `src/data/` | Upphafsgögn og samþykktir (`bylaws.json`, án kennitalna) |
| `src/i18n.ts` | Tungumál, slóðir, netfang, kennitala, samfélagsmiðlar |
| `src/views/` | Útlit hverrar síðu |
| `src/pages/admin/`, `src/admin/app.ts` | Stjórnborð |
| `src/pages/api/` | Bakendi: `apply`, `contact`, `admin/*` |
| `server/` | Innskráning (`auth.ts`), efni úr gagnagrunni (`content.ts`), Turnstile og tölvupóstur (`lib.ts`) |
| `migrations/` | Gagnagrunnstöflur (Cloudflare D1) |
| `scripts/create-admin.mjs` | Býr til fyrsta stjórnanda |

Slóðir: `/is/…` og `/en/…`. Dzongkha (`/dz/`) bætist við síðar – sjá athugasemd efst í `src/i18n.ts`.

## Stjórnborðið – `/admin`

Innskráning með netfangi og lykilorði. Valmynd vinstra megin:

- **Yfirlit** – fjöldi nýrra umsókna, félaga og fyrirspurna.
- **Umsóknir** – *Ný → Samþykkt → Greitt*, eða *Synjað / Úrsögn*; athugasemd stjórnar; félagaskrá sem CSV.
- **Fyrirspurnir** – af „Hafa samband“, með „Svara“ og „Merkja afgreitt“.
- **Efni** – Forsíðumyndir, Fréttir, Viðburðir, Stjórn (með myndum) og Áherslusvið: bæta við, breyta, fela, raða og eyða.
- **Myndabanki** – hlaða upp mörgum myndum í einu (minnkaðar sjálfkrafa í mest 2000 px), skrá ljósmyndara/heimild og lýsingu, og eyða. Mynd sem er í notkun verður ekki eytt.
- **Texti á síðum** – allur texti allra síðna, íslenska og enska hlið við hlið. „Færa aftur í upphaflegan texta“ afturkallar breytingar.
- **Notendur** (aðeins stjórnendur) – bæta við stjórnarmönnum; þeir fá bráðabirgðalykilorð og velja sér nýtt við fyrstu innskráningu. Gleymt lykilorð: stjórnandi smellir á „Nýtt lykilorð“.
- **Aðgangurinn minn** – skipta um lykilorð.

Hlutverk: *Stjórnandi* getur allt; *Ritstjóri* getur allt nema haft umsjón með notendum.

## Staðbundin keyrsla

```bash
npm install
```

```bash
cp .dev.vars.example .dev.vars
```

```bash
npm run db:migrate:local
```

```bash
node scripts/create-admin.mjs netfang@daemi.is "Nafn" --local
```

```bash
npm run preview
```

Vefurinn er þá á http://localhost:8787 og stjórnborðið á http://localhost:8787/admin.

## Uppsetning á Cloudflare (einu sinni)

Allt neðangreint er innan ókeypis þjónustu Cloudflare.

1. **Gagnagrunnur (D1)** `ibs-db` er til (Vestur-Evrópa); auðkenni hans er í `wrangler.jsonc`. Eftir nýjar töflur:
   ```bash
   npm run db:migrate:remote
   ```
2. **Fyrsti stjórnandi:**
   ```bash
   node scripts/create-admin.mjs netfang@daemi.is "Nafn"
   ```
3. **Worker tengdur GitHub (Workers Builds):** Workers & Pages → Create → Import a repository → þessi geymsla.
   Build command `npm run build`, deploy command `npx wrangler deploy`. Hver ný útgáfa á framleiðslugreininni fer sjálfkrafa í loftið.
   Ekki kveikja á „Protect with Cloudflare Access“ – stjórnborðið hefur eigin innskráningu.
4. **Turnstile (ruslpóstvörn):** widget „icelandbhutan“ er til (workers.dev-slóðin, icelandbhutan.is, islenskbutanska.is, icelandbhutan.org, localhost).
   Opinberi lykillinn er í `src/components/Turnstile.astro`; leynilykillinn er leyndarmálið `TURNSTILE_SECRET` á Worker-num.
   Nýtt lén? Bæta því við undir Turnstile → icelandbhutan → Hostnames.
5. **Tölvupóstur úr formum (valfrjálst, krefst léns):** Resend-aðgangur, staðfest lén og:
   - `RESEND_API_KEY` (leyndarmál), `MAIL_FROM` t.d. `Íslensk-bútanska félagið <info@icelandbhutan.is>`,
   - `BOARD_EMAILS` – netföng stjórnar sem fá tilkynningu um nýjar umsóknir og fyrirspurnir.
   Án þessa vistast umsóknir samt og sjást í stjórnborðinu.
6. **Lén:** Worker → Settings → Domains & Routes → `icelandbhutan.is`. Fyrir `islenskbutanska.is` og `icelandbhutan.org`: *Redirect Rules* á `https://icelandbhutan.is/is/` og `/en/`.
7. **Netföng:** Email → Email Routing → `info@`, `stjorn@` o.fl. áframsend á netföng stjórnarmanna.
8. **Vefmælingar:** Web Analytics (engar vafrakökur).

Persónuupplýsingum í umsóknum og fyrirspurnum má eyða varanlega í stjórnborðinu (t.d. að beiðni viðkomandi eða 12 mánuðum eftir úrsögn, sbr. persónuverndarstefnu).
