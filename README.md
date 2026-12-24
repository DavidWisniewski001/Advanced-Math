# Advanced Math

Free interactive math lessons that run in a web browser, in English, Spanish, Portuguese and Tagalog.

| Lesson | Folder | What it covers |
|---|---|---|
| Complex analysis | [`complex-analysis`](complex-analysis) | Complex numbers and roots, holomorphic functions, power series, Cauchy's theorem and formula, singularities, residues, the argument principle, the logarithm, conformal maps, steady heat, fluid flow and AC circuits. Each lesson has a figure to experiment with, tasks, and a problem whose numbers you can change |

![The complex analysis lesson: a bed of coloured pins showing the size and angle of a function](complex-analysis/preview.png)

## Open a lesson

- **Online:** in this repository's settings, open **Pages** and publish from the `main` branch, root folder. The home page then lists every lesson.
- **On your computer:** the pages need a small web server. In this folder, run `python3 -m http.server`, then open `http://localhost:8000`. Opening `index.html` by double-clicking won't work.

The lessons need an internet connection for the fonts and for KaTeX, which draws the formulas.

## Languages

Pick a language from the menu at the top of the page. The choice is remembered. You can also link straight to one: `complex-analysis/?lang=es`, `?lang=pt`, `?lang=tl` or `?lang=en`.

**Español.** Lecciones interactivas de matemáticas, gratuitas, que funcionan en el navegador. Elige el idioma en el menú de arriba.

**Português.** Lições interativas de matemática, gratuitas, que funcionam no navegador. Escolha o idioma no menu de cima.

**Tagalog.** Libreng interactive na mga aralin sa matematika na gumagana sa browser. Piliin ang wika sa menu sa itaas.

To correct a translation, edit `lang-es.js`, `lang-pt.js` or `lang-tl.js` in the lesson's folder. The English text is on the left and the translation is on the right. Leave `{0}`, `<b>` and anything between `$` signs as they are. The translations were written by an AI and haven't been checked by native speakers yet, so corrections are welcome.

## Add a lesson

1. Put the lesson in its own folder with an `index.html`.
2. Add an entry to `lessons.js` with its folder, name and a one-line description in each language.
3. Add a row to the table above.

Lessons don't share files, so a new one can't break an old one. To share the language choice, save it in the browser under `advanced-math-lang`.

## Sources and credits

The complex analysis lesson follows chapters 1 to 3 and the start of chapter 8 of E. M. Stein and R. Shakarchi, *Complex Analysis* (Princeton University Press, 2003), and the applied sections of D. G. Zill and P. D. Shanahan, *A First Course in Complex Analysis with Applications* (Jones and Bartlett, 2003). It gives page numbers for further reading. The explanations, problems and figures are original. The books are not included here.

The isometric figures use the Anatomy kit, under the MIT licence in [`iso-kit-license.txt`](complex-analysis/iso-kit-license.txt).
