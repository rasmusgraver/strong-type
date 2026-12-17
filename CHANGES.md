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
- localStorage: `strong-type-sound` og Four Elements-preferanser.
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
