# Endringer fra originalrepoet

Fork av [kunchenguid/strong-type](https://github.com/kunchenguid/strong-type), basert på commit `edb4406` («feat(ranking): add the release leaderboard behind a closed gate»). MIT-lisensen og `LICENSE` er beholdt.

## Hovedendring

Originalen hadde en Cloudflare Worker + D1-database for en opt-in public leaderboard. Den er fjernet. Dette repoet er nå en ren statisk site: `npm run build` lager `dist/`, og all progresjon ligger i nettleserens IndexedDB/localStorage. Ingen serverkode, database, secrets, cron eller API.

Spillet, alle 24 banene, progresjon, Skill Keys og lyd er uendret.

## Slettet

- `src/worker.ts`, `src/ranking.ts`, `src/local-worker.ts` — Worker og leaderboard-API
- `src/board.ts` — klient for leaderboard i diagnose-harnessen
- `src/exercise.ts` — fast ranking-øvelse og scoringsregler
- `migrations/0001_ranking_gate.sql`, `migrations/0002_results.sql`
- `wrangler.jsonc`, `wrangler.ranking.jsonc`
- `public/leaderboard.html`, `public/leaderboard.css`, `public/leaderboard.js`
- `test/ranking.test.mjs`, `test/production-ranking.test.mjs`

## Endret

- `src/harness.ts` — kun lokal input- og private-progress-test; ingen «Rank one run».
- `package.json` — `wrangler` fjernet; `dev` er Vite i harness-modus, `preview` serverer `dist/`, `check` er `tsc --noEmit && npm test`. `migrate` og `dev:ranking` fjernet.
- `package-lock.json` — regenerert etter at Wrangler og 80 andre pakker ble fjernet.
- `.github/workflows/deploy.yml` → `check.yml` — kjører bare `npm ci && npm run check`; ingen D1-migrering eller Cloudflare-deploy.
- `test/site.test.mjs` — sjekker ren statisk build (ingen `/api/`, ingen `leaderboard.html`) i stedet for Worker-ruter.
- `README.md`, `docs/development.md`, `PRIVACY.md` — oppdatert til statisk drift; ranking-/deploy-seksjoner fjernet.
- `.gitignore` — `.wrangler/` fjernet.

## Lagring (uendret fra originalen)

- IndexedDB `typing-progress/private`: `journey` (fullførte spill, beste first-try, Skill Keys, neste spill, records) og `current` (diagnose).
- localStorage: `tifingre-sound` og `tifingre:four-elements` (omdøpt fra `strong-type-sound` / `strong-type:four-elements` 18.12; ingen aktive spillere, så ingen migrering).
- Ingen tekst, tastetrykk eller timinger lagres; ingenting sendes til server.

## Konsekvenser

- Public leaderboard er borte. Det var opt-in og av som standard i originalen, så spillopplevelsen er lik.
- Ingen Cloudflare-konto, D1, `RANKING_KEY` eller cron trengs.
- `public/privacy.html` og `public/_headers` er fortsatt Cloudflare-spesifikke og må tilpasses faktisk host før deploy. Se `TODO.md`.

## Norsk tilpasning

Forken er også gjort norsk:

- Egen norsk tastaturlayout i `src/layout.ts` (Bokmål, Windows/macOS): æ, ø, å, ¨, `'`, `<`, `+`, `?`, `\`, `§` og riktige Shift-par. US-layouten er fjernet.
- GUI-tastaturet tegner norsk geometri med ISO-`<`, `'` til høyre, norske keycaps, Shift-par, fingerveiledning og aria-label på norsk.
- Hele læringsreisen er på norsk: kapittelnavn, 24 nivånavn, tips, oppgaver, skjermtekster, resultater, hjelp, innstillinger og personvern.
- Norsk tegnprogresjon: hjemmerad med ø, æ og å i kapittel 3, komma/punktum/bindestrek i kapittel 4, store bokstaver og `!`/`?` i kapittel 5. Semikolon og skråstrek er ikke lenger med.
- Norske ord og setninger i alle spill, med samme vanskelighetsgrad som originalen. Sangtekster, fisk, planter, koder, bilag og innskripsjoner er oppdatert.

## Deploy

GitHub Pages bygger og deployer `dist/` via `.github/workflows/pages.yml`. `vite.config.ts` bruker `base: './'` slik at prosjektstien `/strong-type/` fungerer. Live: <https://rasmusgraver.github.io/strong-type/>.

## Strengere nivåkrav (18.12)

- Et nivå er bestått når minst 90 % av posisjonene er uten feil (`ceil(9 * positions / 10)`, samme 90 %-grense som de gamle stjernene). Under grensen blir samme nivå stående som neste spill; verken neste nivå eller ferdighetsnøkler låses opp.
- `Finish` bærer nå `late` og `marks` med `late` per posisjon. `validFinish` validerer hele posisjonssporet; ressurser fra gamle v1/v2-lagringer beholdes som de er.
- Kapittel 5 og 6 har tidskrav per tastetrykk (`paceMs`): Ringrus 1200, Trylleduell 1200, Fangehull 1300, Bestilling 1250, Minispillrus 1400, Kartdash 1000, Nettspinn 900, Strålekamp 800 ms. Kravet vises i oppvarmingen; kapittel 6 heter nå «Bygg fart».
- Tiden måles bare mens vinduet er aktivt (blur/skjult fane pauser klokka). Et for sent trykk teller som egen feiltype `late` og som tapt ren posisjon.
- Oppsummeringen etter brettet viser «uten feil», antall feil tast og antall for sene trykk, og sier tydelig om nivået er klart eller ikke. Ved ikke bestått: «Prøv igjen» i stedet for «Neste», og målet (f.eks. 24 av 26) vises.
- Relevante `howTo`-tekster lover ikke lenger «ingen tidsfrist» på nivåer med tidskrav.
- Tester: `journey.test.mjs` og `skills.test.mjs` oppdatert for 90 %-port, tidsfeil og streng finish-validering. `npm run check` = 31/31 tester og `tsc --noEmit` clean.

## Navn og tastatursjekk (18.12)

- Merkenavnet er byttet fra «Strong Type» til «Tifingre» i UI, fanetitler, wordmark, personvernside, README og utviklingsdokumentasjon. `LICENSE` og historikken i `CHANGES.md` beholder originalnavnet; README har attribusjon til Strong Type (MIT). Interne lagringsnøkler og globale navn er også omdøpt: `tifingre-sound`, `tifingre:four-elements`, `__tifingreSound`.
- Nytt T-ikon i `public/favicon.svg`, `favicon.png` og `apple-touch-icon.png`, og T i headermerket.
- Tastatursjekken skriver nå `tifingre` i stedet for `strong type`.
- Fokus-hintet «Klikk her og skriv» er gjort tydeligere (større, hvit ring) og dupper forsiktig opp og ned når skjermen ikke har fokus. Animeringen stopper med `prefers-reduced-motion`.

## Kartet mellom hvert brett (18.12)

- Etter et fullført brett lander «Neste»-flyvningen nå på reisekartet med den nye stoppet tent, i stedet for direkte i neste oppvarming. Fra kartet starter «Fortsett» neste spill. Redusert bevegelse hopper rett til kartet.
- E2E-flyten i `test/stage.e2e.mjs` er oppdatert for kartet mellom brett 1 og 2.
