# Kinzo

Filstruktur til gruppens 2. semester-eksamensprojekt om Kinzo. Tekniske funktioner er planlagt til en senere iteration.

| Figma-side | HTML-fil |
|---|---|
| Forside | `index.html` |
| Menukort | `menukort.html` |
| Cocktailkort | `cocktailkort.html` |
| Eventkalender | `events.html` |
| Køkken og historie | `om-os.html` |
| Royal Arena | `royal-arena.html` |

Desktop og mobil deler HTML-filer. `css/` er til designtokens, fælles stil, komponenter og sidespecifik stil. `js/` er til fælles opstart, mobilnavigation, kategorigenveje, eventdialoger og tilbage til toppen. Videoens afspilning planlægges med HTML-videoens betjening. Book bord, takeaway og vejvisning planlægges som links. Koncertmenuen og eventdetaljer planlægges som dialoger på de relevante sider.

`assets/` har mapper til billeder, videoer, ikoner, fonte, ornamenter og logoer.

[Endelig Prototype](https://www.figma.com/design/ClCWwkR2WiR5lqCVtdxlwI?node-id=1-5)

## Sådan retter vi CSS

Hjemmesiden bruger de færdige filer i `css/`. De ligger i Git, så siden kan åbnes og udgives uden et byggetrin.

1. Ret fælles farver, fonte og afstande i `css/variables.css`. Hver værdi skal stå på én linje i `:root`.
2. Ret sidernes regler i `styles/*.css.in`. Brug f.eks. `var(--color-green)` for den fælles grønne farve. Skriv tilstande som hover og forskelle mellem skærmbredder som almindelige CSS-regler.
3. Kør `node styles/build.mjs` fra projektmappen. Det kræver kun Node.js. Gem både kilderne og de opdaterede CSS-filer i Git.
4. Kør `node styles/build.mjs --check` for at tjekke, at filerne stemmer overens.

Scriptet indsætter de faste værdier, så [W3C’s CSS-validator](https://jigsaw.w3.org/css-validator/) kan kontrollere de konkrete deklarationer. Ændringer direkte i genererede filer overskrives ved næste kørsel.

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
