# Kinzo

Filstruktur til gruppens 2. semester-eksamensprojekt om Kinzo. Tekniske funktioner er planlagt til en senere iteration.

| Figma-side | HTML-fil |
|---|---|
| Forside | `index.html` |
| Menukort | `menukort.html` |
| Cocktailkort | `cocktailkort.html` |
| Eventkalender | `events/index.html` (åbnes også via `events.html`) |
| Køkken og historie | `om-os.html` |
| Royal Arena | `royal-arena.html` |

Eventkalenderens HTML, CSS og JavaScript ligger samlet i `events/`.

Desktop og mobil deler HTML-filer. `css/` er til designtokens, fælles stil, komponenter og sidespecifik stil. `js/` er til fælles opstart, mobilnavigation, kategorigenveje, eventdialoger og tilbage til toppen. Videoens afspilning planlægges med HTML-videoens betjening. Book bord, takeaway og vejvisning planlægges som links. Koncertmenuen og eventdetaljer planlægges som dialoger på de relevante sider.

`assets/` har mapper til billeder, videoer, ikoner, fonte, ornamenter og logoer.

[Endelig Prototype](https://www.figma.com/design/ClCWwkR2WiR5lqCVtdxlwI?node-id=1-5)

## Planlagt Supabase-integration

Frontend bruger fortsat HTML, CSS og Vanilla JavaScript uden frameworks eller nye afhængigheder. Når integrationen implementeres, skal `js/supabase.js` samle dataopslag via Supabases REST-API med browserens `fetch`. De sidespecifikke filer skal bruge dette fælles modul og stå for visningen af indholdet.

| Fil | Planlagt ansvar |
|---|---|
| `js/supabase.js` | Fælles dataopslag for de moduler, der viser dynamisk indhold. |
| `js/menukort.js` | Vise retter, kategorier og priser på menukortet. |
| `js/cocktailkort.js` | Vise cocktails, kategorier og priser på cocktailkortet. |
| `js/royal-arena.js` | Vise koncertmenu og relevante koncertdatoer. |
| `js/forside.js` | Vise udvalgt indhold på forsiden, fx næste event. |
| `js/footer.js` | Vise fælles footeroplysninger som åbningstider og kontakt. |
| `supabase/migrations/.gitkeep` | Holde mappen til fremtidige SQL-migrationer i Git. |
| `supabase/seed.sql` | Rumme eksempeldata til lokal udvikling, når databaseskemaet er etableret. |

Alle otte nye filer er tomme. Database, tabeller, adgangsregler og API-konfiguration afventer implementeringen.
