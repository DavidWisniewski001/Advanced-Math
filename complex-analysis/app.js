import { tx, I18N } from "./i18n.js";
import { tex, DONE, SOLVED } from "./core.js";
import * as planes from "./planes.js";
import { roots, heat, flow, circuit } from "./applied.js";
import { problems } from "./problems.js";
import { LABS } from "./chapters.js";
import { QUIZ_MORE, NAMES_MORE } from "./problems2.js";
import { pinBed, bench, stair } from "./machines.js";

// q: question, a: options with the right one first, w: why.
const QUIZ = {
  numbers: [
    { q: "$|z| = 2$ with angle 30°, and $|w| = 3$ with angle 45°. What is $zw$?", a: ["Length 6, angle 75°", "Length 5, angle 75°", "Length 6, angle 1350°", "Length 5, angle 15°"], w: "Lengths multiply and angles add." },
    { q: "What does multiplying by $-i$ do to the plane?", a: ["Turns it 90° clockwise", "Turns it 90° anticlockwise", "Reflects it in the real axis", "Turns it by 180°"], w: "$-i$ has length 1 and angle −90°, so it only turns." },
  ],
  roots: [
    { q: "How far apart are the angles of the five fifth roots of a number?", a: ["72°", "36°", "60°", "It depends on the number"], w: "They share a full turn equally, and $360°/5=72°$. The number only decides where the first one sits." },
    { q: "What do the six sixth roots of 1 add up to?", a: ["0", "1", "6", "$i$"], w: "They are evenly spread round the circle, so they balance." },
  ],
  derivative: [
    { q: "Why isn’t $f(z)=\\bar z$ holomorphic?", a: ["The quotient $\\bar h/h$ depends on the angle of $h$", "Its parts $u$ and $v$ are not differentiable", "It is not continuous at the origin", "Its derivative is unbounded for large $z$"], w: "For real $h$ the quotient is 1, and for imaginary $h$ it is −1. As a map of the real plane it is perfectly smooth." },
    { q: "$f=u+iv$ is holomorphic with $u=x^2-y^2$. Which $v$ fits?", a: ["$v=2xy$", "$v=-2xy$", "$v=x^2+y^2$", "$v=2x-2y$"], w: "$u_x=2x=v_y$ and $u_y=-2y=-v_x$, so $v=2xy$ up to a constant. This is $z^2$." },
  ],
  series: [
    { q: "What is the radius of convergence of the series of $1/(1+z^2)$ centred at $z_0=2$?", a: ["$\\sqrt5$", "$1$", "$2$", "$\\infty$"], w: "The nearest bad points are $\\pm i$, at distance $\\sqrt{2^2+1^2}$." },
    { q: "If $f$ is holomorphic on the whole plane, its power series at 0 converges", a: ["for every $z$", "only for $|z|<1$", "only on the real line", "only where $f$ is bounded"], w: "By Theorem 4.4 of chapter 2, the series converges on every disc inside the domain, and here every disc is allowed." },
  ],
  paths: [
    { q: "$f$ has a primitive on a region. What is its integral round any closed curve there?", a: ["0", "$2\\pi i$", "The enclosed area", "It depends on the curve"], w: "It equals $F(\\text{end})-F(\\text{start})$, and those points coincide." },
    { q: "Two paths from 1 to −1 follow the upper and the lower half of the unit circle. How do their integrals of $1/z$ compare?", a: ["They differ by $2\\pi i$", "They are equal", "They differ by $\\pi$", "Both are 0"], w: "They are $\\pi i$ and $-\\pi i$. Together they form a full loop round the pole." },
  ],
  cauchy: [
    { q: "Which integral round $|z|=1$ does Cauchy’s theorem not make zero?", a: ["$\\oint dz/z$", "$\\oint e^{z^2}\\,dz$", "$\\oint dz/(z-3)$", "$\\oint \\cos z\\,dz$"], w: "$1/z$ fails to be holomorphic at 0, inside the loop. The pole of $1/(z-3)$ is outside." },
    { q: "In Goursat’s proof, why do the interior edges disappear?", a: ["Each is walked twice, in opposite directions", "$f$ is zero along each of them", "They are too short to matter", "They lie outside the original triangle"], w: "Neighbouring triangles share an edge and cross it in opposite senses, so those contributions cancel exactly." },
  ],
  formula: [
    { q: "What is $\\oint_{|z|=1}\\dfrac{e^z}{z}\\,dz$?", a: ["$2\\pi i$", "$0$", "$1$", "$2\\pi i\\,e$"], w: "It is $2\\pi i\\,f(0)$ with $f(z)=e^z$, and $e^0=1$." },
    { q: "$f$ is holomorphic on the whole plane and $|f(z)|\\le 10$ everywhere. Then $f$ is", a: ["constant", "a polynomial of degree 10", "zero", "periodic"], w: "This is Liouville’s theorem." },
  ],
  singularities: [
    { q: "What kind of singularity does $\\dfrac{1-\\cos z}{z^2}$ have at 0?", a: ["Removable", "Pole of order 2", "Pole of order 1", "Essential"], w: "$1-\\cos z = z^2/2-\\dots$, so the quotient tends to $\\tfrac12$." },
    { q: "$|f(z)|\\to\\infty$ as $z\\to z_0$. The singularity is", a: ["a pole", "essential", "removable", "not isolated"], w: "Then $1/f\\to0$, so $1/f$ has a zero there. That zero makes $z_0$ a pole of $f$." },
  ],
  residues: [
    { q: "What is $\\oint_{|z|=2}\\dfrac{3}{z-1}+\\dfrac{5}{(z-1)^2}\\,dz$?", a: ["$6\\pi i$", "$16\\pi i$", "$10\\pi i$", "$0$"], w: "Only the coefficient of $1/(z-1)$ counts. The residue is 3." },
    { q: "What is the residue of $\\dfrac{1}{1+z^2}$ at $z=i$?", a: ["$\\dfrac{1}{2i}$", "$\\pi$", "$2i$", "$1$"], w: "Write it as $\\dfrac{1}{(z-i)(z+i)}$, multiply by $z-i$ and set $z=i$." },
  ],
  argument: [
    { q: "A loop holds a double zero and one simple pole. How many times does $f$ wind round 0?", a: ["1", "3", "2", "0"], w: "$Z=2$ with multiplicity and $P=1$, so $Z-P=1$." },
    { q: "How many zeros does $z^5+3z+1$ have in $|z|<2$?", a: ["5", "1", "2", "3"], w: "On $|z|=2$, $|z^5|=32$ beats $|3z+1|\\le7$. By Rouché it has as many zeros there as $z^5$." },
  ],
  logarithm: [
    { q: "On the principal branch, what is $\\log(-i)$?", a: ["$-\\dfrac{\\pi}{2}i$", "$\\dfrac{3\\pi}{2}i$", "$\\dfrac{\\pi}{2}i$", "$-1$"], w: "$|-i|=1$, and its angle between $-\\pi$ and $\\pi$ is $-\\pi/2$." },
    { q: "Why is there no holomorphic log on all of the plane without 0?", a: ["A loop round 0 changes it by $2\\pi i$", "$e^z$ is never negative", "$1/z$ has no derivative there", "$\\log|z|$ is unbounded near 0"], w: "A log would be a primitive of $1/z$, but the integral of $1/z$ round the unit circle is $2\\pi i$, not 0." },
  ],
  maps: [
    { q: "Where does $F(z)=\\dfrac{i-z}{i+z}$ send the point $i$?", a: ["To the centre of the disc", "To $1$", "To $-1$", "To infinity"], w: "The numerator is 0 at $z=i$." },
    { q: "Where does $f(z)=z^2$ fail to keep angles?", a: ["Only at $z=0$", "Along the real axis", "On the unit circle", "Nowhere"], w: "$f'(z)=2z$ is zero only at the origin, where angles double." },
  ],
  heat: [
    { q: "Half the edge of a disc is held at 100° and the other half at 20°. What is the temperature at the centre?", a: ["60°", "50°", "80°", "It depends on which half"], w: "The centre is the plain average of the edge." },
    { q: "Where is the hottest point of a plate in steady state, with no heat source inside?", a: ["On its edge", "At its centre", "Halfway out", "It can be anywhere"], w: "Every inside value is an average of edge values, so none can exceed the largest of them." },
  ],
  flow: [
    { q: "With no spin, how fast is the fluid at the very top of the cylinder?", a: ["Twice the stream speed", "The same as the stream", "Half the stream speed", "Not moving"], w: "At $z=ia$, $\\Omega'(z)=U(1-a^2/z^2)=2U$." },
    { q: "What is special about the front and back points of the cylinder when there is no spin?", a: ["The fluid is at rest there", "The fluid is fastest there", "The pressure is lowest there", "The flow reverses there"], w: "$\\Omega'(z)=U(1-a^2/z^2)$ is zero at $z=\\pm a$. These are the stagnation points." },
  ],
  circuit: [
    { q: "At resonance, a series $RLC$ circuit behaves like", a: ["a resistor alone", "a coil alone", "a capacitor alone", "an open circuit"], w: "$\\omega L$ and $1/(\\omega C)$ cancel, which leaves $Z=R$." },
    { q: "The frequency is far below resonance. The current", a: ["leads the voltage", "lags the voltage", "is in step with the voltage", "is at its greatest"], w: "At low frequency $1/(\\omega C)$ wins, so $Z$ has a negative angle and the current runs ahead." },
  ],
};
const NAMES = { numbers: "Numbers", roots: "Roots", derivative: "Derivative", series: "Series", paths: "Paths", cauchy: "Cauchy", formula: "Formula", singularities: "Singularities", residues: "Residues", argument: "Argument", logarithm: "Logarithm", maps: "Maps", heat: "Heat", flow: "Flow", circuit: "Circuits", summary: "Summary" };

Object.assign(QUIZ, QUIZ_MORE); Object.assign(NAMES, NAMES_MORE);
// The menu follows the order of the lessons on the page.
const ORDER = [...document.querySelectorAll("main .lesson"), document.getElementById("summary")].map((s) => s.id);
const main = document.querySelector("main"), nav = document.getElementById("nav"), foot = document.getElementById("foot");
const source = { main: main.innerHTML, foot: foot.innerHTML };
const KEY = "complex-analysis-answers";
let saved = {}, kept = null, spy = null;
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const total = Object.values(QUIZ).flat().length;

// The page's own text: each heading and paragraph is one phrase, translated whole and then typeset.
const flat = (el) => el.innerHTML.trim().replace(/\s+/g, " ");
function words(root) {
  for (const el of root.querySelectorAll("h1,h2,h3,p,.eq,.chain a,.chain span,.chain b,[data-tx]")) {
    if (el.querySelector("p,a,button,[id]") || !el.textContent.trim()) continue;
    const eq = el.className === "eq";
    el.innerHTML = tex(eq ? flat(el) : tx(flat(el)), eq);
  }
  for (const el of root.querySelectorAll("[aria-label]")) el.setAttribute("aria-label", tx(el.getAttribute("aria-label")));
}
function tally() {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
  document.getElementById("score").textContent = tx`${Object.values(saved).filter((v) => v === 0).length} of ${total} questions right`;
  document.getElementById("tasks").textContent = tx`${Object.keys(DONE.set).length} of ${DONE.all} tasks done.`;
  document.getElementById("solved").textContent = tx`${Object.keys(SOLVED.set).length} of ${SOLVED.all} problems solved.`;
  for (const a of nav.children) { const id = a.hash.slice(1); a.classList.toggle("done", !!QUIZ[id] && QUIZ[id].every((_, i) => saved[id + i] === 0)); }
}
function quiz() {
  for (const [id, list] of Object.entries(QUIZ)) {
    const box = document.querySelector(`#${id} .quiz`);
    box.innerHTML = `<h3>${tx("Quick checks")}</h3>` + list.map((q, i) => {
      // Fixed shuffle per question, so the right answer moves about but stays put between visits.
      const seed = (id.length * 7 + i * 5 + id.charCodeAt(1)) % 4, order = [0, 1, 2, 3].map((n) => (n + seed) % 4);
      return `<div data-q="${id + i}"><p>${tex(tx(q.q))}</p><div class="opts">${order.map((n) => `<button type="button" data-n="${n}">${tex(tx(q.a[n]))}</button>`).join("")}</div><p class="why" role="status"></p></div>`;
    }).join("");
    list.forEach((q, i) => {
      const el = box.children[i + 1], key = id + i;
      const show = () => {
        const v = saved[key];
        el.querySelectorAll("button").forEach((b) => { b.className = v === undefined ? "" : +b.dataset.n === v ? (v ? "no" : "yes") : ""; });
        el.querySelector(".why").innerHTML = v === undefined ? "" : v ? `<b class="miss">${tx(tx("Not that one."))}</b> ${tx(tx("Pick another answer."))}` : `<b class="good">${tx(tx("Correct."))}</b> ${tex(tx(q.w))}`;
      };
      el.querySelector(".opts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; saved[key] = +b.dataset.n; show(); tally(); });
      show();
    });
  }
}
// Draws the whole lesson in the current language. Numbers, answers and tasks live outside it, so they survive a switch.
function render(again) {
  const mark = again && [...main.children].filter((s) => s.id).findLast((s) => s.getBoundingClientRect().top < innerHeight / 2);
  const at = mark && { id: mark.id, share: (60 - mark.getBoundingClientRect().top) / mark.offsetHeight };
  if (again) { main.innerHTML = source.main; foot.innerHTML = source.foot; }
  document.title = tx(tx("Complex analysis interactive lesson"));
  words(main); words(foot.parentNode);
  nav.innerHTML = ORDER.map((id) => `<a href="#${id}">${tx(NAMES[id])}</a>`).join("");
  main.querySelectorAll("[data-n]").forEach((a) => (a.textContent = tx(NAMES[a.dataset.n])));
  DONE.all = SOLVED.all = 0;
  quiz();
  for (const start of [pinBed, planes.numbers, planes.derivative, planes.series, planes.paths, planes.cauchy, planes.formula, planes.singularities, bench, planes.semicircle, planes.argument, stair, planes.maps, roots, heat, flow, circuit, ...LABS, problems]) {
    try { start(); } catch (error) { console.error(start.name, error); }
  }
  // Clearing can be taken back until the page is left.
  const wipe = document.getElementById("reset"), said = document.getElementById("wiped");
  const wipeText = () => { wipe.textContent = kept ? tx("Undo") : tx("Clear my progress"); said.textContent = kept ? tx("Progress cleared.") : ""; };
  wipe.addEventListener("click", () => {
    if (kept) { saved = { ...kept[0], ...saved }; DONE.set = { ...kept[1], ...DONE.set }; SOLVED.set = { ...kept[2], ...SOLVED.set }; kept = null; } else { kept = [saved, DONE.set, SOLVED.set]; saved = {}; DONE.set = {}; SOLVED.set = {}; }
    wipeText(); quiz(); DONE.save(); SOLVED.save();
  });
  wipeText(); tally();
  spy?.disconnect();
  spy = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) for (const a of nav.children) {
      const on = a.hash === "#" + e.target.id; a.classList.toggle("on", on);
      if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2 });
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));
  if (at) { const s = document.getElementById(at.id); requestAnimationFrame(() => scrollTo({ top: s.getBoundingClientRect().top + scrollY - 60 + at.share * s.offsetHeight, behavior: "instant" })); }
}
addEventListener("goals", tally);

const menu = document.getElementById("lang");
menu.innerHTML = Object.entries(I18N.NAMES).map(([l, n]) => `<option value="${l}">${n}</option>`).join("");
menu.addEventListener("change", async () => { try { await I18N.use(menu.value); render(true); } catch { menu.value = I18N.lang(); } });
await I18N.start();
menu.value = I18N.lang();
render(false);
