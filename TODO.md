# TODO — statisk fork

Backend, D1, Wrangler og public leaderboard er fjernet. Spillet er nå en ren statisk site (`npm run build` → `dist/`), med all progresjon i IndexedDB/localStorage.

## Før deploy

- [x] **Velg host** — GitHub Pages, statisk deploy av `dist/` via Actions.
- [x] **Bytt personverntekst** — `public/privacy.html` og `PRIVACY.md` beskriver GitHub Pages.
- [ ] **Headers** — `public/_headers` ignoreres av GitHub Pages. Vurder meta-CSP eller aksepter at GitHub Pages ikke setter sikkerhetsheadere.
- [ ] **Navn og merking** — ikke bruk navnet/logoet «Strong Type» som om dette er originalsiden. Behold `LICENSE` og legg inn en kort «Based on Strong Type by Kun Chen, MIT-licensed»-attribusjon i footer/about.
- [x] **Norsk tilpasning** — norsk tastatur, norske ord/setninger og full norsk UI er gjort.
- [x] **Deploy-workflow** — `.github/workflows/pages.yml` bygger og deployer `dist/` til GitHub Pages.
- [ ] **Aktiver Pages** — Settings → Pages → Source: GitHub Actions. Workflowen feiler før dette er gjort.
- [ ] **Røyk Test** — etter deploy: `/`, `/privacy`, alle 24 spill, progresjon i to nettleserprofiler, og at ingen uventede requests eller storage dukker opp.

## Ikke gjør

- Ikke legg til analytics, tracking eller input-upload.
- Ikke gjenintrodusere leaderboard/API uten egen gjennomgang av personvern og sikkerhet.
