# TODO — statisk fork

Backend, D1, Wrangler og public leaderboard er fjernet. Spillet er nå en ren statisk site (`npm run build` → `dist/`), med all progresjon i IndexedDB/localStorage.

## Før deploy

- [ ] **Velg host** — Cloudflare Pages, GitHub Pages eller Netlify. Ingen Worker, database, secrets eller cron trengs.
- [ ] **Bytt personverntekst** — `public/privacy.html` og `PRIVACY.md` nevner Cloudflare konkret. Erstatt med faktisk host, og fjern alt om Worker/serverkode. Bekreft at teksten stemmer med hvordan hosten logger requests.
- [ ] **Headers** — `public/_headers` brukes av Cloudflare Pages/Netlify, ikke GitHub Pages. På GitHub Pages må CSP og sikkerhetsheadere settes på annen måte (eller droppes). Verifiser at `connect-src 'self'` og øvrig CSP fortsatt gjelder.
- [ ] **Navn og merking** — ikke bruk navnet/logoet «Strong Type» som om dette er originalsiden. Behold `LICENSE` og legg inn en kort «Based on Strong Type by Kun Chen, MIT-licensed»-attribusjon i footer/about.
- [ ] **Norsk tilpasning** — oversettelser og småendringer dere vil gjøre; hold originalens personvernpåstander oppdatert hvis dataflyten endres.
- [ ] **Deploy-workflow** — når host er valgt: legg til statisk deploy av `dist/` i GitHub Actions. Ikke legg tilbake backend.
- [ ] **Røyk Test** — etter deploy: `/`, `/privacy`, alle 24 spill, progresjon i to nettleserprofiler, og at ingen uventede requests eller storage dukker opp.

## Ikke gjør

- Ikke legg til analytics, tracking eller input-upload.
- Ikke gjenintrodusere leaderboard/API uten egen gjennomgang av personvern og sikkerhet.
