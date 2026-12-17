# Plan: norsk tastatur

Status: implementert. Milepæl 1–4 er gjort; QA er kjørt med enhetstester og manuell Chrome.

## Mål

Gjøre Strong Type korrekt på norsk tastatur (Bokmål, standard Windows/macOS): riktige fysiske taster, riktige keycaps, riktig Shift-veiledning og egne oppgaver for æ, ø og å. Spillet skal fortsatt fungere uten backend og uten nettverkskall.

## Funn: dette er hardkodet til US i dag

- `src/keyboard.ts` er hele layouten: `rows`, `zones`, `shifted`, `unshifted`, `baseKey`, `needsShift`, `withShift`, hjemmetaster og håndtegning.
- `src/deck.ts` sier «US keyboard with guide hands» og bygger Shift-hint fra `baseKey`.
- Flere spill har egne bokstavsett: `stage-beat` (`asdfjkl;`), `beat-jump` (`fjdksla;…`), `block-miner` (`sla;ghdeki` + instruksjoner), `obby-climb` (`…;…`), `tile-drop` (`home-row`-strenger), `ink-turf` (tre rader med 26 tegn og prosent delt på 26).
- `src/journey/skills.ts` hardkoder `qwertyuiop`, `asdfghjkl`, `zxcvbnm`, hjemmerad `'asdfghjkl;'` og engelske ord.
- `src/journey/route.ts`: 24 nivåer, 82 prompts, 570 posisjoner. `;` brukes i 3 nivåer; ingen æ/ø/å i dag.
- `src/journey/index.ts` og `deck.ts` har «US keyboard» i aria-label.

## Viktige layoutfakta (XKB `no(basic)`)

| Fysisk tast | US | Norsk u-shift | Norsk Shift |
| --- | --- | --- | --- |
| TLDE | ` ~ | \| | § |
| 1–0 | 1…0 | 1…0 | ! " # ¤ % & / ( ) = |
| AE11 | - _ | + | ? |
| AE12 | = + | \\ | ` (dead) |
| AD11 | [ { | å | Å |
| AD12 | ] } | ¨ (dead) | ^ |
| AC10 | ; : | ø | Ø |
| AC11 | ' " | æ | Æ |
| BKSL | \\ | ' | * |
| AB08 | , < | , | ; |
| AB09 | . > | . | : |
| AB10 | / ? | - | _ |
| LSGT | < > | < | > |

Konsekvenser: `;` er Shift+, (ikke hjemmerad), `/` er Shift+7, `?` er Shift++, `-` ligger på US-`/`-tasten. `@`, `$`, `{`, `}` krever AltGr/Option og støttes ikke av spillets Shift-modell i dag.

## Design

1. Ny `src/layout.ts` med én datamodell per tast:
   `{ id, row, column, width, unshifted, shifted, finger, home }`.
   Layouten er en liste fysiske taster, ikke tre strenge med bokstaver.
2. Kun `no`-layouten. US fjernes helt, også som testreferanse; tester skrives mot norsk layout.
3. `keyboard.ts` rendrer rader, bredder, ISO-`<`-tasten, keycaps, Shift-par og hjemmetaster fra layouten. `fingerFor`, `baseKey`, `needsShift`, `withShift` blir layoutfunksjoner.
4. `deck.ts` får layoutnavn i aria-label og bruker layoutens base-tegn i «Shift plus …».
5. Ukjente tegn skal feile eksplisitt i test, ikke gi stille feil lys.

## GUI-tastaturet

Det tegnete tastaturet er selve læringsflaten og må se norsk ut, ikke bare sende norske tegn:

- Keycaps: `§ 1 2 3 4 5 6 7 8 9 0 + \`, `q w e r t y u i o p å ¨`, `a s d f g h j k l ø æ '`, `< z x c v b n m , . -`, Shift/Enter/Space.
- Riktig fysisk geometri: ISO-`<`-tasten til venstre for Z og `'` til høyre for Enter-området. Bredder og Enter-posisjon må justeres, ikke bare bytte bokstaver.
- Shift viser `! " # ¤ % & / ( ) =`, `?`, `Æ Ø Å`, `;`, `:`, `_`, `*` osv. på riktige taster.
- Håndtegningen og fingerfarger følger norske hjemmetaster (`a s d f` / `j k l ø`).
- Aria-label: «Norsk tastatur med veiledende hender», ikke US.
- Taps på tegnet tastatur sender samme tegn som den fysiske norske tasten.

## Tegnprogresjon (pedagogisk)

Tidlig (kapittel 1–4): alle vanlige bokstaver inkl. æ, ø, å; tall 0–9; mellomrom; komma; punktum; bindestrek.
Sent (kapittel 5): store bokstaver med Shift, utropstegn og spørsmålstegn; deretter presis kopiering i kapittel 5–6.

- Kapittel 1: hjemmerad, inkludert `ø` som høyre lillefinger. `;` fjernes helt.
- Kapittel 2: rytme på hjemmeraden; `ø` videre, ingen nye spesialtegn.
- Kapittel 3: norske ord som introduserer `æ` og `å`; komma tas inn sammen med ordene.
- Kapittel 4: hele alfabetet inkl. q/w/x/z, tall, bindestrek og punktum.
- Kapittel 5: Shift og store bokstaver, deretter `!` og `?` når resten sitter.

Utestet / skal ikke læres: `; : ' " [ ] { } \ | / @ $ % & * ( ) = + < >` og døde taster (`¨ ^ \``). Semikolon er Shift+, på norsk og pedagogisk uinteressant. Skråstrek er Shift+7 og tas eventuelt som egen avansert leksjon senere, ikke i reisen nå. AltGr/Option-symboler støttes ikke av spillets Shift-modell.

## Innhold

- Erstatt `;` med `ø` i `route.ts`, `stage-beat`, `beat-jump`, `block-miner`, `obby-climb`; oppdater instruksjonene.
- Fjern `/` fra `crew-tasks`-kodene og erstatt med bindestrek; oppdater guiden.
- `ink-turf`: norske rader (`qwertyuiopå`, `asdfghjkløæ`, `zxcvbnm,.-`) og prosent delt på 29.
- `tile-drop`: bytt `;` mot `ø` i `home-row`-strengene.
- `skills.ts`: layoutdrevne rader, `æøå` som bokstaver, norsk ordliste når promptene blir norske. Hjemmerad-regelen nevner ikke semikolon.
- Bytt engelske promptord med norske ord som bruker æ/ø/å, med samme lengde og vanskelighetsgrad. Alle prompts må bare bruke introduserte taster; routetesten håndhever dette.
- Guides som nevner semikolon, skråstrek og bindestrek oppdateres til fysisk norsk plassering.
- Full norsk oversettelse av nivånavn, tips, UI og personvern er egen fase; ikke nødvendig for at tastaturet skal være riktig.

## Ord og setninger

Første spill forblir bokstavdrill; ord og setninger kommer der originalen gjør det.

- Kapittel 1–2: kun bokstaver, aldri ord. Ingen kunstige «ord».
- Kapittel 3: korte, konkrete substantiv og verb med bare introduserte bokstaver, f.eks. `sol`, `frø`, `ert`, `blad`, `regn`, `pære`.
- Kapittel 4: lengre norske ord og sammensetninger, tall, bindestrek og punktum, f.eks. `torsk`, `ørret`, `sykkel`, `47-2`.
- Kapittel 5: korte setninger med store bokstaver og `!`/`?`, f.eks. `Se, en fugl!`, `Er det kaldt?`
- Kapittel 6: naturlige norske setninger på 12–30 tegn, f.eks. `vi går ned til vannet.` og `det blåser i dag.`

Ordvalget skal være hverdagslig og barnevennlig, bruke æ/ø/å naturlig, ikke inneholde navn eller merkevarer, og holde originalens promptlengde og vanskelighetsgrad. Embeddede strenger i `stage-beat`, `beat-jump`, `tile-drop`, `ink-turf`, `block-miner` og `obby-climb` følger samme regler.

## Milepæler

1. **Norsk layout + GUI-tastatur** (James): `layout.ts`, `keyboard.ts`, `deck.ts`, ny geometri, enhetstester for alle tegnene i promptene. Ca. 6–8 t.
2. **Mekanisk innholdssveip** (egnet for OpenCode): `;`→`ø`, radlister, `ink-turf`, `tile-drop`, `skills.ts`, oppdaterte guider. Ca. 3–5 t.
3. **Norsk tegnprogresjon og ord** (James eller OpenCode med testgate): æ/ø/å og norske ord i kapittel 1–4, komma/punktum/bindestrek, `!`/`?` i kapittel 5, oppdatert progresjonstest. Ca. 4–6 t.
4. **Full norsk UI** (OpenCode etter ordliste): kapittelnavn, 24 nivånavn, tips, innstillinger, knapper, status- og resultattekster, 12 skill-navn/regler/mål, aria-labeler, personvern. Først en ordliste på ca. 40 termer + spillnavn til godkjenning, så maskinell gjennomføring. Ca. 6–10 t.
5. **QA** (James): `tsc`, `npm test`, `npm run test:stage`, manuell Chrome med æøå, Shift+7, Shift++, norsk GUI og alle 24 spill. Ca. 3–4 t.

Realistisk: 2–3 arbeidsdager for layout, GUI-tastatur og tegnprogresjon. Full norsk UI: +1–1,5 dag. Totalt 3–4 arbeidsdager.

## Arbeidsform

- Kjernen (milepæl 1) gjøres lokalt: den krever designvalg, visuell kontroll og testiterasjon.
- OpenCode er godt egnet for milepæl 2 og 4 etter at layout-API, tester og ordliste finnes: mange filer, mekaniske strengendringer, tydelig spec. James reviewer diffen og kjører samme gate.
- Subagent er ikke nødvendig for implementeringen. Den kan brukes til en kort, parallell verifisering av macOS- vs Windows-layouten, men det er liten gevinst.
- Ingen commit før milepæl 1 er grønn og planen er godkjent.

## Valg

Tatt: kun norsk layout, US fjernet helt. GUI-tastaturet viser norsk tastatur. Æ/ø/å inn i reisen, norske ord, ingen semikolon, skråstrek ut av reisen, `!`/`?` sent. Full norsk UI.

Åpent: godkjenning av ordlisten før milepæl 4.
