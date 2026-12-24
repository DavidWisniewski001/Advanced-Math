# Advanced Math

Free interactive math lessons that run in a web browser, in English, Spanish, Portuguese and Tagalog.

| Lesson | Folder | What it covers |
|---|---|---|
| Complex analysis | [`complex-analysis`](complex-analysis) | Complex numbers and roots, holomorphic functions, power series, Cauchy's theorem and formula, singularities, residues, the argument principle, the logarithm, conformal maps, steady heat, fluid flow and AC circuits. Each lesson has a figure to experiment with, tasks, and a problem whose numbers you can change |
| Fourier analysis | [`fourier-analysis`](fourier-analysis) | Simple swings, plucked strings, Fourier coefficients, partial sums and the Gibbs overshoot, kernels, Parseval's identity, heat on a ring, the Fourier transform, samples and the fast Fourier transform, equidistribution and the isoperimetric problem. Ten lessons with 11 labs and 20 problems whose numbers you can change |
| Differential equations | [`differential-equations`](differential-equations) | Slope fields, a mixing tank, solving by hand, numerical methods, springs and RLC circuits, resonance, Laplace transforms, phase planes, chaos, power series, heat and waves, and practice. Twelve chapters with three working machines and 14 kinds of problem whose numbers change every time |

![The complex analysis lesson: a bed of coloured pins showing the size and angle of a function](complex-analysis/preview.png)

![The Fourier analysis lesson: a machine whose six cranks and one cord add six waves into a square wave](fourier-analysis/preview.png)

![The differential equations lesson: a weight on a spring whose pen draws the solution on moving paper](differential-equations/preview.png)

## Open a lesson

- **Online:** in this repository's settings, open **Pages** and publish from the `main` branch, root folder. The home page then lists every lesson.
- **On your computer:** the pages need a small web server. In this folder, run `python3 -m http.server`, then open `http://localhost:8000`. Opening `index.html` by double-clicking won't work.

The complex analysis and Fourier analysis lessons need an internet connection for the fonts and for KaTeX, which draws the formulas. The differential equations lesson carries its own copies and works offline, and you can open its `index.html` by double-clicking.

## Languages

Pick a language from the menu at the top of the page. The choice is remembered. You can also link straight to one: `complex-analysis/?lang=es`, `?lang=pt`, `?lang=tl` or `?lang=en`.

**Español.** Lecciones interactivas de matemáticas, gratuitas, que funcionan en el navegador. Elige el idioma en el menú de arriba.

**Português.** Lições interativas de matemática, gratuitas, que funcionam no navegador. Escolha o idioma no menu de cima.

**Tagalog.** Libreng interactive na mga aralin sa matematika na gumagana sa browser. Piliin ang wika sa menu sa itaas.

To correct a translation, edit `lang-es.js`, `lang-pt.js` or `lang-tl.js` in the lesson's folder. The English text is on the left and the translation is on the right. In the differential equations lesson the files are `lang/es.js`, `lang/pt.js` and `lang/tl.js`, with the English line above its translation. Leave `{0}`, `<b>`, `<strong>` and anything between `$` signs as they are. The translations were written by an AI and haven't been checked by native speakers yet, so corrections are welcome.

## Promotional videos and pictures

The Fourier analysis and differential equations lessons each have a set in every language, in [`fourier-analysis/promo`](fourier-analysis/promo) and [`differential-equations/promo`](differential-equations/promo). File names end in `en`, `es`, `pt` or `tl`.

| Files | Size | Use |
|---|---|---|
| `videos/*-wide-*.mp4` | 1920 × 1080, about 40 seconds | YouTube, Facebook, a web page |
| `videos/*-tall-*.mp4` | 1080 × 1920, about 40 seconds | Reels, TikTok, Shorts |
| `pictures/square-*.png` | 1080 × 1080, three designs | Instagram and Facebook posts |
| `pictures/story-*.png` | 1080 × 1920 | Stories |
| `pictures/share-*.png` | 1200 × 630 | Link previews |

The music was made for the videos, so there is no licence to clear.

## Add a lesson

1. Put the lesson in its own folder with an `index.html`.
2. Add an entry to `lessons.js` with its folder, name and a one-line description in each language.
3. Add a row to the table above.

Lessons don't share files, so a new one can't break an old one. To share the language choice, save it in the browser under `advanced-math-lang`.

## Sources and credits

The complex analysis lesson follows chapters 1 to 3 and the start of chapter 8 of E. M. Stein and R. Shakarchi, *Complex Analysis* (Princeton University Press, 2003), and the applied sections of D. G. Zill and P. D. Shanahan, *A First Course in Complex Analysis with Applications* (Jones and Bartlett, 2003). It gives page numbers for further reading. The explanations, problems and figures are original. The books are not included here.

The Fourier analysis lesson follows chapters 1 to 5 and 7 of E. M. Stein and R. Shakarchi, *Fourier Analysis: An Introduction* (Princeton University Press, 2003), with page numbers for further reading. The explanations, problem wording and figures are original.

The differential equations lesson covers the topics of a standard first course and doesn't follow one book. Its explanations, problems and figures are original. It includes [KaTeX](differential-equations/vendor/katex-license.txt) (MIT) and the [Archivo](differential-equations/vendor/archivo-license.txt) typeface (SIL Open Font License).

The isometric figures use the Anatomy kit, under the MIT licence in [`iso-kit-license.txt`](complex-analysis/iso-kit-license.txt).
