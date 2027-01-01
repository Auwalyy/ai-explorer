# Asset inventory

| Asset | Where | Source and licence |
|---|---|---|
| Logo, mascot Tila, 16 illustrations, 5 landscapes, 10 medals, 8 avatars, icon | Drawn as SVG in `apps/web/src` | Original, made for this project |
| Lessons, quizzes, ebooks, website text | `packages/curriculum`, `apps/web` | Original, made for this project |
| Ebook PDFs | `apps/api/assets/ebooks` | Made from our text by `npm run ebooks:build` |
| Gabarito, Atkinson Hyperlegible Next | npm `@fontsource-variable/*` | SIL Open Font License 1.1 |
| Interface icons | npm `lucide-react` | ISC |
| Blockly and its media | npm `blockly`, copied at build | Apache 2.0 |
| Pyodide (Python for browsers) | npm `pyodide`, copied at build | MPL 2.0; Python itself: PSF licence |
| CodeMirror | npm `codemirror` | MIT |

No photographs of children, no stock pictures, and nothing from the reference website.

The ebook PDFs contain the brand name. After changing it, run `npm run ebooks:build`, then upload the new files under Admin → Ebooks or seed again.
