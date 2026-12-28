# Advanced Math

Free interactive math lessons that run in a web browser, in English, Spanish, Portuguese and Tagalog.

| Lesson | Folder | What it covers |
|---|---|---|
| Complex analysis | [`complex-analysis`](complex-analysis) | Complex numbers and roots, holomorphic functions, power series, Cauchy's theorem and formula, singularities, residues, the argument principle, the logarithm, conformal maps, Fourier and Laplace transforms, entire functions, gamma, zeta and the prime number theorem, elliptic and theta functions, asymptotics, steady heat, fluid flow and AC circuits. 33 lessons cover every chapter of both textbooks. Each lesson has a figure to experiment with, tasks, and a problem whose numbers you can change |
| Fourier analysis | [`fourier-analysis`](fourier-analysis) | Simple swings, plucked strings, Fourier coefficients, partial sums and the Gibbs overshoot, kernels, steady heat in a disc, Parseval's identity, heat on a ring, equidistribution and the isoperimetric problem, a curve with no tangent, the Fourier transform, Poisson summation, waves in one to three dimensions, X-ray scans, samples and the fast Fourier transform, and primes in arithmetic progressions. 16 lessons with 17 labs and 32 problems whose numbers you can change |
| Laplace transforms | [`laplace-transforms`](laplace-transforms) | The transform as a weighed area with its shift rules, resonance, an L–C circuit and its spring twin, a relay that shorts out its own resistor, switching on a transformer, heat along a bar and the submarine cable, a mass struck at regular intervals, and an iron beam under load. Eight machines with 36 sliders, working that follows your numbers, and 20 questions, six of them on circuit analysis |
| Differential equations | [`differential-equations`](differential-equations) | Slope fields, first-order models, solving by hand, numerical methods, springs and RLC circuits, variable coefficients, resonance, higher-order equations, Laplace transforms, phase planes, matrix methods, chaos, power series and Bessel functions, heat and waves, eigenvalue problems, existence and stability, and practice. Seventeen chapters with four working machines and 24 kinds of problem whose numbers change every time |
| Differential equations and linear algebra | [`linear-algebra-differential-equations`](linear-algebra-differential-equations) | All eight chapters of Strang's textbook: compound interest, first and second order equations, Laplace poles, slope fields, exact equations, beats and step responses, critical points, two populations and numerical steps, elimination, products and inverses, mirrors and turns, the four subspaces and independence, eigenvalues, Markov matrices and matrix exponentials, projections and least squares, energy, singular values, networks and Laplace's equation, Fourier series and the discrete transform, heat, waves and convolution. 50 machines whose numbers you can drag or type, working that follows them, and a prediction, a question and practice problems with new numbers for each |
| Mental math from the left | [`mental-math`](mental-math) | Adding from the left, subtracting with complements, one-digit multiplication split by place, rounding up and squaring two-digit numbers. Six machines whose numbers you can change, working that follows them, twelve questions, and a practice section with five kinds of problem. Covers Chapters 1 and 2 of the book; Chapter 0 and Chapters 3 to 9 are still to come |

![The complex analysis lesson: a bed of coloured pins showing the size and angle of a function](complex-analysis/preview.png)

![The Fourier analysis lesson: a machine whose six cranks and one cord add six waves into a square wave](fourier-analysis/preview.png)

![The Laplace transforms lesson: an air-cored transformer with a sliding coil, beside sliders for each quantity](laplace-transforms/preview.png)

![The differential equations lesson: a weight on a spring whose pen draws the solution on moving paper](differential-equations/preview.png)

![The differential equations and linear algebra lesson: five waves standing behind their sum, a square wave, beside sliders](linear-algebra-differential-equations/preview.png)

![The mental math lesson: a counting tray with gold, silver and copper pieces and a bridge that adds up what it has passed](mental-math/preview.png)

## Open a lesson

- **Online:** in this repository's settings, open **Pages** and publish from the `main` branch, root folder. The home page then lists every lesson.
- **On your computer:** the pages need a small web server. In this folder, run `python3 -m http.server`, then open `http://localhost:8000`. Opening `index.html` by double-clicking won't work.

The complex analysis, Fourier analysis and Laplace transforms lessons need an internet connection for the fonts. The first two also need it for KaTeX, which draws their formulas. The differential equations lesson carries its own copies and works offline, and you can open its `index.html` by double-clicking. The linear algebra and mental math lessons also open by double-clicking, and use other fonts when they are offline.

## Languages

Pick a language from the menu at the top of the page. The choice is remembered. You can also link straight to one: `complex-analysis/?lang=es`, `?lang=pt`, `?lang=tl` or `?lang=en`.

**Español.** Lecciones interactivas de matemáticas, gratuitas, que funcionan en el navegador. Elige el idioma en el menú de arriba.

**Português.** Lições interativas de matemática, gratuitas, que funcionam no navegador. Escolha o idioma no menu de cima.

**Tagalog.** Libreng interactive na mga aralin sa matematika na gumagana sa browser. Piliin ang wika sa menu sa itaas.

To correct a translation, edit `lang-es.js`, `lang-pt.js` or `lang-tl.js` in the lesson's folder. The English text is on the left and the translation is on the right. In the differential equations lesson the files are `lang/es.js`, `lang/pt.js` and `lang/tl.js`, with the English line above its translation. In the mental math lesson, edit `source/lang/es.mjs`, `pt.mjs` or `tl.mjs`, then run `node source/build.mjs`, which rewrites `index.html`. Leave `{0}`, `{{t}}`, `<b>`, `<strong>` and anything between `$` signs as they are. The translations were written by an AI and haven't been checked by native speakers yet, so corrections are welcome.

## Promotional videos and pictures

Every lesson except mental math has a set in each language, in [`complex-analysis/promo`](complex-analysis/promo), [`fourier-analysis/promo`](fourier-analysis/promo), [`laplace-transforms/promo`](laplace-transforms/promo), [`differential-equations/promo`](differential-equations/promo) and [`linear-algebra-differential-equations/promo`](linear-algebra-differential-equations/promo). The set for those five lessons together is in [`promo`](promo). File names end in `en`, `es`, `pt` or `tl`.

| Files | Size | Use |
|---|---|---|
| `videos/*-wide-*.mp4` | 1920 × 1080, 27 to 43 seconds | YouTube, Facebook, a web page |
| `videos/*-tall-*.mp4` | 1080 × 1920, 27 to 43 seconds | Reels, TikTok, Shorts |
| `pictures/square-*.png` | 1080 × 1080, eleven designs for Laplace, ten for complex analysis, nine each for Fourier analysis and differential equations, five for linear algebra | Instagram and Facebook posts |
| `pictures/story-*.png` | 1080 × 1920 | Stories |
| `pictures/share-*.png` | 1200 × 630 | Link previews |

Complex analysis, Fourier analysis, Laplace transforms and differential equations each have a second film, `*-part2-*`, with six scenes that the first one leaves out. In `promo/pictures` the names start with `advanced-math-`.

The music was made for the videos, so there is no licence to clear.

## Add a lesson

1. Put the lesson in its own folder with an `index.html`.
2. Add an entry to `lessons.js` with its folder, name and a one-line description in each language.
3. Add a row to the table above.

Lessons don't share files, so a new one can't break an old one. To share the language choice, save it in the browser under `advanced-math-lang`.

## Sources and credits

The complex analysis lesson covers all ten chapters and both appendices of E. M. Stein and R. Shakarchi, *Complex Analysis* (Princeton University Press, 2003), and all seven chapters of D. G. Zill and P. D. Shanahan, *A First Course in Complex Analysis with Applications* (Jones and Bartlett, 2003). It gives page numbers for further reading. Problems that start from a numbered exercise in one of the books say so and are restated in our own words. The other problems, the explanations and the figures are original. The books are not included here.

The Fourier analysis lesson follows all eight chapters of E. M. Stein and R. Shakarchi, *Fourier Analysis: An Introduction* (Princeton University Press, 2003), with page numbers for further reading. The explanations, problem wording and figures are original.

The Laplace transforms lesson follows worked problems from chapters 1 to 4, 7 and 8 of N. W. McLachlan, *Laplace Transforms and Their Applications to Differential Equations* (Dover, 2014 reprint of the 1962 revision), with section numbers for further reading. It keeps the book's p-multiplied transform and explains how to convert to the usual one. The iron beam is an added problem that isn't in the book. The wording and figures are original. The book is not included here.

To change the English text of that lesson, edit `laplace-transforms/source/lesson.mjs` and run `source/build.mjs`, which rewrites `index.html`. Then change the matching left-hand text in the three `lang-*.js` files.

The differential equations lesson covers the topics of a standard first course and doesn't follow one book. Its explanations, problems and figures are original. It includes [KaTeX](differential-equations/vendor/katex-license.txt) (MIT) and the [Archivo](differential-equations/vendor/archivo-license.txt) typeface (SIL Open Font License).

The differential equations and linear algebra lesson follows examples and problems from all eight chapters of G. Strang, *Differential Equations and Linear Algebra* (Wellesley-Cambridge Press, 2014), with page numbers. The machines are additions, and the lesson says where it adds to a problem. Each chapter ends with five kinds of problem from the book, with new numbers each time, a hint and the working. Cyclic convolution (8.6) and the proofs are not shown as machines of their own. In Section 8.4, Example 2, page 467, the book gives the coefficients as 3/(2k²π²); they need a factor sin(kπ/3), so the lesson uses 9 sin(kπ/3)/(k²π²). The wording and figures are original. The book is not included here. To check the maths, run `check-model.mjs`, `check-chapters.mjs`, `check-sections.mjs`, `check-more-sections.mjs` and `check-problems.mjs` in `linear-algebra-differential-equations/tests` with Node. If you change an English sentence in one of the `strings*.js` files, change the matching left-hand text in the three `lang-*.js` files too. You can link to a chapter with `#ch3`, to a machine with `#tanks` or to a chapter's problems with `#set3`.

The mental math lesson follows worked examples from Chapters 1 and 2 of A. Benjamin and M. Shermer, *Secrets of Mental Math* (Three Rivers Press, 2006), with page numbers. The wording and figures are original. The book is not included here. On page 240, exercise 18, the answer key gives 67² as 5625; its own working, 4480 + 9, gives 4489. To check the maths and that the translations match the English numbers, run `node source/test.mjs` in `mental-math`.

The isometric figures use the Anatomy kit, under the MIT licence in [`iso-kit-license.txt`](complex-analysis/iso-kit-license.txt).

## Get the books

These lessons are unofficial study aids. They aren't affiliated with or endorsed by the authors or publishers, and they don't replace the books. Please buy from the original publisher:

- E. M. Stein and R. Shakarchi, *Complex Analysis* (Princeton University Press, 2003): [Princeton University Press](https://press.princeton.edu/books/hardcover/9780691113852/complex-analysis)
- D. G. Zill and P. D. Shanahan, *A First Course in Complex Analysis with Applications* (Jones and Bartlett, 2003; now sold as *Complex Analysis: A First Course with Applications*, 3rd edition): [Jones & Bartlett Learning](https://www.jblearning.com/catalog/productdetails/9781449694616)
- E. M. Stein and R. Shakarchi, *Fourier Analysis: An Introduction* (Princeton University Press, 2003): [Princeton University Press](https://press.princeton.edu/books/hardcover/9780691113845/fourier-analysis)
- N. W. McLachlan, *Laplace Transforms and Their Applications to Differential Equations* (Dover, 2014): [Dover Publications](https://store.doverpublications.com/products/9780486788111)
- G. Strang, *Differential Equations and Linear Algebra* (Wellesley-Cambridge Press, 2014): [book page with order details](https://math.mit.edu/dela/)
- A. Benjamin and M. Shermer, *Secrets of Mental Math* (Three Rivers Press, 2006): [Penguin Random House](https://www.penguinrandomhouse.com/books/11339/secrets-of-mental-math-by-arthur-benjamin-and-michael-shermer-with-a-foreword-by-bill-nye/)
