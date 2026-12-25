// Problems for the later chapters. ref names the exercise or theorem each one starts from; the opening numbers are the book's where it gives any.
import { tx } from "./i18n.js";
import { C, TAU, num, cx, tex } from "./core.js";
import * as F from "./special.js";
import { word, tint, curveOf, trigInt, twoPole } from "./chapters.js";
const { add, sub, mul, div, k: sc, abs, arg, cis } = C, PI = Math.PI, RAD = PI / 180, r_ = (t) => `<b class="r">${t}</b>`, b_ = (t) => `<b>${String(t).replace(/^-/, "−")}</b>`, sg = (v) => String(v).replace("-", "−"), par = (v) => (v < 0 ? `(${sg(v)})` : v);
const span = (n, g) => Array.from({ length: n + 1 }, (_, i) => g(i / n)), wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180, coth = (x) => 1 / Math.tanh(x);
const co = (v) => (v === 1 ? "" : v === -1 ? "(−1)" : v < 0 ? `(${sg(v)})` : v), at = (z) => cx(z, 2).replace(/(\.\d*?)0+(?=i| |$)/g, "$1").replace(/\.(?=i| |$)/g, "").replace(/ 1i$/, " i");
const RE = () => tx("Real part"), IM = () => tx("Imaginary part");
// Bars for sums, products and counts.
const bars = (list) => { const top = Math.max(...list.map((q) => Math.abs(q[1])), 1e-9); return `<div class="tbs">${list.map(([l, v, t, c]) => `<div class="tb"><span>${l}</span><i style="width:${Math.max(0.5, (Math.abs(v) / top) * 100).toFixed(1)}%;background:var(--${c ?? "blue"})"></i><span>${t ?? num(v, 3)}</span></div>`).join("")}</div>`; };
const lin = (p) => { const a = cis(p.t * RAD, p.s), b = [p.p, p.q]; return { a, b, fix: div(b, sub([1, 0], a)) }; };
const har = (p) => { const c = 5 - 2 * p.a - 2 * p.b, v = (x, y) => (p.a / 2) * (y * y - x * x) + p.b * y - p.c * x + c; return { c, v: v(p.x, p.y), f: v }; };
const powr = (p) => { const l = [Math.log(p.r), p.t * RAD], e = mul([p.p, p.q], l); return { l, e }; };
const jen = (p) => { const z = [p.u, p.v], g = z.map((q) => (q < p.R ? Math.log(p.R / q) : 0)); return { g, v: Math.log(p.f) + g[0] + g[1] }; };
const beta = (a, b) => Math.exp(Math.log(F.gamma([a, 0])[0]) + Math.log(F.gamma([b, 0])[0]) - Math.log(F.gamma([a + b, 0])[0]));
const euler = (s, k) => F.PRIMES.slice(0, k).reduce((q, p) => q / (1 - p ** -s), 1);
const home = (v, m) => ((v % m) + m) % m;
const ell = (p) => { const x = home(2 * p.bx - p.ax, 1), y = home(2 * p.by - p.ay, p.h); return [x > 0.9995 ? 0 : x, y > p.h - 0.0005 ? 0 : y]; };
const count = (n, r) => F.divisors(n).filter((d) => d % 4 === r).length;

export const MORE = () => [
  {
    id: "mapping", ref: "Zill and Shanahan, exercises 2.3, problems 25 and 33", ask: (p) => tx`Turn the plane through ${b_(p.t + "°")}, stretch it by ${b_(p.s)}, then shift it by ${b_(at([p.p, p.q]))}. Which point ends up where it started?`,
    params: [["t", tx("Turn"), -175, 175, 5, 45, "°"], ["s", tx("Stretch"), 0.2, 3, 0.1, 2], ["p", tx("Shift, real part"), -2, 2, 0.1, 1], ["q", tx("Shift, imaginary part"), -2, 2, 0.1, 1]],
    fields: [[RE()], [IM()]], answer: (p) => { const f = lin(p).fix; return abs(sub([1, 0], lin(p).a)) < 1e-9 ? [NaN, NaN] : f; }, graph: [tx("Real part"), (p) => lin(p).fix[0]],
    view: { x: [-4.6, 4.6], y: [-2.4, 4.3] },
    draw: (p, q, a, on, g) => { const m = lin(q), T = [[0, 0], [1, 0], [1, 1]], im = T.map((z) => add(mul(m.a, z), m.b)); return p.line(T, "shb", "Z") + p.line(T, "bl", "Z") + p.line(im, "r", "Z") + (g ? p.dot(g, 8, "ax") : "") + (on ? p.dot(a, 7, "fk") + T.map((z, i) => p.line([a, z], "bl th da") + p.line([a, im[i]], "r th da")).join("") : ""); },
    steps: (p, a) => { const m = lin(p); return [`f(z) = az + b, &nbsp;a = ${cx(m.a, 3)}, &nbsp;b = ${cx(m.b, 1)}`, tx`Solve z = az + b: z = b/(1 − a)`, `1 − a = ${cx(sub([1, 0], m.a), 3)}`, `z = ${r_(cx(a, 3))}`]; },
  },
  {
    id: "limits", ref: "Zill and Shanahan, exercises 2.6, problem 13", ask: (p) => tx`Let w be the number with length ${b_(p.r)} and angle ${b_(p.t + "°")}. Find the limit of $\\dfrac{z^n-w^n}{z-w}$ as $z\\to w$, with n = ${b_(p.n)}.`,
    params: [["n", tx("Power $n$"), 2, 6, 1, 4], ["r", tx("Length of w"), 0.5, 1.5, 0.05, 1], ["t", tx("Angle of w"), -180, 180, 5, -90, "°"]],
    fields: [[RE()], [IM()]], answer: (p) => cis((p.n - 1) * p.t * RAD, p.n * p.r ** (p.n - 1)), graph: [tx("Real part"), (p) => p.n * p.r ** (p.n - 1) * Math.cos((p.n - 1) * p.t * RAD), ["t", "r", "n"]],
    view: { x: [-8, 8], y: [-6, 6], step: 2 },
    draw: (p, q, a, on) => { const w = cis(q.t * RAD, q.r), P = (z) => { let v = [1, 0]; for (let i = 0; i < q.n; i++) v = mul(v, z); return v; }, f = (h) => div(sub(P(add(w, h)), P(w)), h); return p.dot(w, 5, "fb") + p.text(w, "w", 8, -8, "b") + [0.3, 0.15, 0.05].map((r) => p.line(span(80, (s) => f(cis(TAU * s, r))), on ? "r th" : "ax")).join("") + (on ? p.dot(a, 6, "fr") : ""); },
    steps: (p, a) => [tx`The top divides exactly: zⁿ⁻¹ + zⁿ⁻²w + … + wⁿ⁻¹, which is ${p.n} terms`, tx`At z = w every term is wⁿ⁻¹, so the limit is n·wⁿ⁻¹`, tx`Length ${p.n} × ${p.r}<sup>${p.n - 1}</sup> = ${num(p.n * p.r ** (p.n - 1), 3)}, angle ${p.n - 1} × ${sg(p.t)}° = ${sg(wrap((p.n - 1) * p.t))}°`, `= ${r_(cx(a, 3))}`],
  },
  {
    id: "harmonic", ref: "Zill and Shanahan, exercises 3.3, problem 11", ask: (p) => tx`The real part of a holomorphic function is u = a·xy + b·x + c·y with a = ${b_(p.a)}, b = ${b_(p.b)}, c = ${b_(p.c)}. Its imaginary part v is 5 at the point 2i. What is v at ${b_(at([p.x, p.y]))}?`,
    params: [["x", "$x$", -2, 2, 0.1, 1], ["y", "$y$", -1.5, 1.5, 0.1, 1], ["a", "$a$", -2, 2, 0.5, 1], ["b", "$b$", -2, 2, 0.5, 1], ["c", "$c$", -2, 2, 0.5, 2]],
    fields: [["v"]], answer: (p) => [har(p).v], graph: ["v", (p) => har(p).v],
    view: { x: [-2.6, 2.6], y: [-1.8, 2.3] },
    draw: (p, q, a, on) => { const u = (x, y) => q.a * x * y + q.b * x + q.c * y, z = [q.x, q.y], gu = [q.a * q.y + q.b, q.a * q.x + q.c], n = 0.25; return p.dot([0, 2], 5, "fk") + p.text([0, 2], "2i", 9, 4, "b") + p.arrow(z, add(z, sc(gu, n)), "bl") + p.text(add(z, sc(gu, n)), "u", 6, -6, "b") + (on ? p.arrow(z, add(z, sc([-gu[1], gu[0]], n)), "r") + p.text(add(z, sc([-gu[1], gu[0]], n)), "v", 6, -6, "b") : "") + p.dot(z, 6, "fb"); },
    steps: (p, a) => [`v<sub>y</sub> = u<sub>x</sub> = ${co(p.a)}y + ${par(p.b)}`, `v<sub>x</sub> = −u<sub>y</sub> = −(${co(p.a)}x + ${par(p.c)})`, `v = ${co(p.a)}(y² − x²)/2 + ${co(p.b)}y − ${co(p.c)}x + C`, tx`v = 5 at 2i gives C = ${sg(har(p).c)}`, `v = ${r_(num(a[0], 3))}`],
  },
  {
    id: "powers", ref: "Zill and Shanahan, exercises 4.2, problem 11", ask: (p) => tx`Let z have length ${b_(p.r)} and angle ${b_(p.t + "°")}. What are the length and angle of the principal value of $z^\\alpha$ with α = ${b_(at([p.p, p.q]))}?`,
    params: [["r", tx("Length of z"), 0.2, 4, 0.1, 2], ["t", tx("Angle of z"), -175, 180, 5, 60, "°"], ["p", tx("Power, real part"), -2, 2, 0.1, 0], ["q", tx("Power, imaginary part"), -3, 3, 0.1, 3]],
    fields: [[tx("Length")], [tx("Angle"), "°", 360]], answer: (p) => { const e = powr(p).e; return [Math.exp(e[0]), wrap(e[1] / RAD)]; }, graph: [tx("Length"), (p) => Math.exp(powr(p).e[0]), ["t", "q", "p", "r"]],
    view: { x: [-4, 4], y: [-2.7, 2.7] },
    draw: (p, q, a, on) => { const e = powr(q).e, z = cis(q.t * RAD, q.r); return p.circle([0, 0], 1, "ax da") + p.arrow([0, 0], z, "bl") + p.text(z, "z", 8, -6, "b") + (on ? p.line(span(160, (t) => C.exp(sc(e, t))).filter((w) => abs(w) < 6), "r th") + (a[0] < 6 ? p.dot(C.exp(e), 7, "fr") : "") : ""); },
    steps: (p, a) => { const { l, e } = powr(p); return [`Log z = ln ${p.r} + ${sg(p.t)}°·i = ${cx(l, 3)}`, `α Log z = (${cx([p.p, p.q], 1)})(${cx(l, 3)}) = ${cx(e, 3)}`, tx`Length = e to the real part = ${r_(word(a[0], 4))}`, tx`Angle = the imaginary part, ${num(e[1], 3)} rad = ${r_(num(a[1], 1) + "°")}`]; },
  },
  {
    id: "trig", ref: "Zill and Shanahan, exercises 4.3, problem 3", ask: (p) => tx`What is $\\cos z$ at z = ${b_(at([p.x, p.y]))}? Angles are in radians.`,
    params: [["x", "$x$", -3, 3, 0.1, 2], ["y", "$y$", -4, 4, 0.1, -4]], fields: [[RE()], [IM()]], answer: (p) => F.cos([p.x, p.y]), graph: [tx("Real part"), (p) => F.cos([p.x, p.y])[0]],
    view: { x: [-1.9, 1.9], y: [-1.25, 1.25], axes: false, step: 9 },
    draw: (p, q, a, on) => { const s = 1.05 / Math.cosh(q.y), f = (x) => sc(F.cos([x, q.y]), s); return p.line([[-1.9, 0], [1.9, 0]], "ax") + p.line([[0, -1.25], [0, 1.25]], "ax") + p.line(span(120, (t) => f(TAU * t)), "bl", "Z") + p.text([1.05, 0], num(Math.cosh(q.y), 2), 8, 18) + p.text([0, 1.05 * Math.abs(Math.tanh(q.y))], num(Math.abs(Math.sinh(q.y)), 2), 8, -6) + (on ? p.arrow([0, 0], f(q.x), "r") : ""); },
    steps: (p, a) => [`cos(x + iy) = cos x cosh y − i sin x sinh y`, `cos ${sg(p.x)} = ${num(Math.cos(p.x), 4)}, &nbsp;cosh ${sg(p.y)} = ${num(Math.cosh(p.y), 4)}`, `sin ${sg(p.x)} = ${num(Math.sin(p.x), 4)}, &nbsp;sinh ${sg(p.y)} = ${num(Math.sinh(p.y), 4)}`, `= ${r_(cx(a, 4))}`],
  },
  {
    id: "winding", ask: (p) => tx`A point runs once along $z(t)=e^{imt}+a\\,e^{int}$ for $0\\le t\\le2\\pi$, with m = ${b_(p.m)}, n = ${b_(p.n)} and a = ${b_(p.a)}. How many times does the curve wind round 0?`,
    params: [["m", "$m$", -3, 3, 1, 2], ["n", "$n$", -5, 5, 1, 5], ["a", "$a$", 0, 1.8, 0.1, 0.6]], fields: [[tx("Winding number")]], answer: (p) => [p.m === p.n ? p.m : p.a < 1 ? p.m : p.a > 1 ? p.n : NaN], graph: [tx("Winding number"), (p) => (p.m === p.n ? p.m : p.a < 1 ? p.m : p.a > 1 ? p.n : NaN), ["a", "m", "n"]],
    view: { x: [-3.2, 3.2], y: [-2.9, 2.9] },
    draw: (p, q, a, on) => { const g = curveOf(q.m, q.n, q.a); return p.line(span(480, (t) => g(TAU * t)), "r", "Z") + p.dot([0, 0], 6, "fk") + p.dot(g(0), 5, "fb") + (on && q.m ? p.arrow(g(0), g(0.04), "bl", 12) : ""); },
    steps: (p, a) => [tx("Factor out the bigger of the two circles. What is left stays inside a disc round 1 that misses 0, so it winds 0 times."), p.a === 1 && p.m !== p.n ? tx("With a = 1 the curve runs through 0, so the number is not defined.") : tx`Here ${p.a < 1 ? "1 > a" : "a > 1"}, so the curve winds as often as its ${p.a < 1 ? tx("first") : tx("second")} term: ${r_(sg(a[0]))}`],
  },
  {
    id: "trigint", ref: "Zill and Shanahan, exercises 6.6, problem 9", ask: (p) => tx`Evaluate $\\displaystyle\\int_0^{2\\pi}\\frac{\\cos n\\theta}{a-b\\cos\\theta}\\,d\\theta$ with n = ${b_(p.n)}, a = ${b_(p.a)} and b = ${b_(p.b)}.`,
    params: [["a", "$a$", 1, 10, 0.5, 5], ["b", "$b$", 0.5, 9, 0.5, 4], ["n", "$n$", 0, 6, 1, 2]], fields: [[tx("Value")]], answer: (p) => [p.a > p.b ? trigInt(p.a, p.b, p.n).v : NaN], graph: [tx("Value"), (p) => (p.a > p.b ? trigInt(p.a, p.b, p.n).v : NaN)],
    view: { x: [-2, 3.4], y: [-1.6, 1.6] },
    draw: (p, q) => { if (q.a <= q.b) return p.circle([0, 0], 1, "r"); const r = trigInt(q.a, q.b, 0).r; return p.circle([0, 0], 1, "sh") + p.circle([0, 0], 1, "r") + p.cross([r, 0]) + (1 / r < 3.3 ? p.cross([1 / r, 0], "ax") : ""); },
    steps: (p, a) => { if (p.a <= p.b) return [tx("The bottom reaches 0 for some angle, so the integral does not exist.")]; const q = trigInt(p.a, p.b, p.n); return [tx("Put z = e<sup>iθ</sup>. The integral becomes a loop round the unit circle."), tx`Poles at (a ± √(a² − b²))/b. The one inside is r = (${p.a} − ${num(q.s, 3)})/${p.b} = ${num(q.r, 4)}`, tx`Its residue gives 2πrⁿ/√(a² − b²) = 2π × ${num(q.r ** p.n, 4)} ÷ ${num(q.s, 3)} = ${r_(num(a[0], 4))}`]; },
  },
  {
    id: "laplace", ref: "Zill and Shanahan, exercises 6.7, problems 11 and 14", ask: (p) => tx`A signal has the Laplace transform $F(s)=\\dfrac1{(s-a)^2+b^2}$ with a = ${b_(p.a)} and b = ${b_(p.b)}. What is the signal at t = ${b_(p.t)}?`,
    params: [["t", tx("Time $t$"), 0, 6, 0.1, 0.5], ["a", "$a$", -2, 1, 0.1, 0], ["b", "$b$", 0, 5, 0.1, 2]], fields: [["f(t)"]], answer: (p) => [twoPole(p.a, p.b, p.t)], graph: ["f(t)", (p) => twoPole(p.a, p.b, p.t)],
    view: { x: [-7.5, 7.5], y: [-5.4, 5.4], step: 2 }, draw: (p, q) => p.cross([q.a, q.b]) + p.cross([q.a, -q.b]) + p.line([[0, -5.4], [0, 5.4]], "k th"),
    steps: (p, a) => [tx`Poles at ${sg(p.a)} ± ${p.b}i`, tx("Add the residues of e<sup>st</sup>F(s) at both poles"), p.b ? `f(t) = e<sup>at</sup> sin(bt)/b = ${num(Math.exp(p.a * p.t), 4)} × ${num(Math.sin(p.b * p.t), 4)} ÷ ${p.b}` : `f(t) = t e<sup>at</sup>`, `= ${r_(num(a[0], 4))}`],
  },
  {
    id: "fourier", ref: "Chapter 4, exercise 6, page 128", ask: (p) => tx`Add up $\\dfrac1\\pi\\,\\dfrac{a}{a^2+(nh)^2}$ over every whole number n, positive, negative and zero, with a = ${b_(p.a)} and spacing h = ${b_(p.h)}. What is the sum?`,
    params: [["a", "$a$", 0.1, 2, 0.05, 0.5], ["h", tx("Spacing $h$"), 0.25, 3, 0.25, 1]], fields: [[tx("Sum")]], answer: (p) => [coth((PI * p.a) / p.h) / p.h], graph: [tx("Sum"), (p) => coth((PI * p.a) / p.h) / p.h],
    paint: (p) => bars([-3, -2, -1, 0, 1, 2, 3].map((n) => [`n = ${sg(n)}`, p.a / PI / (p.a ** 2 + (n * p.h) ** 2)])), steps: (p, a) => [tx("Poisson: samples of f with spacing h add up to samples of its transform with spacing 1/h, divided by h"), tx`The transform is e<sup>−2πa|ξ|</sup>, so with q = e<sup>−2πa/h</sup> = ${num(Math.exp((-TAU * p.a) / p.h), 4)} the sum is (1 + 2q + 2q² + …)/h`, `= coth(πa/h)/h = ${r_(num(a[0], 4))}`],
  },
  {
    id: "entire", ref: "Chapter 5, Theorem 1.1, page 135", ask: (p) => tx`An entire function has $|f(0)|$ = ${b_(p.f)} and just two zeros, at distances ${b_(p.u)} and ${b_(p.v)} from 0. What is the average of $\\ln|f|$ round the circle of radius ${b_(p.R)}?`,
    params: [["R", tx("Radius"), 0.2, 3, 0.05, 2], ["u", tx("First distance"), 0.2, 3, 0.1, 0.5], ["v", tx("Second distance"), 0.2, 3, 0.1, 1.5], ["f", "$|f(0)|$", 0.2, 5, 0.1, 1]], fields: [[tx("Average")]], answer: (p) => [jen(p).v], graph: [tx("Average"), (p) => jen(p).v],
    view: { x: [-4, 4], y: [-3.1, 3.1] }, draw: (p, q) => p.circle([0, 0], q.R, "sh") + p.circle([0, 0], q.R, "r") + [cis(0.6, q.u), cis(2.5, q.v)].map((z) => p.line([[0, 0], z], "ax da") + p.dot(z, 6, C.abs(z) < q.R ? "fr" : "fb")).join("") + p.dot([0, 0], 3, "fk"),
    steps: (p, a) => { const j = jen(p); return [`ln |f(0)| = ${num(Math.log(p.f), 3)}`, ...[p.u, p.v].map((q, i) => (q < p.R ? tx`The zero at distance ${q} is inside and adds ln(${p.R}/${q}) = ${num(j.g[i], 3)}` : tx`The zero at distance ${q} is outside and adds nothing`)), tx`Total: ${r_(num(a[0], 3))}`]; },
  },
  {
    id: "gamma", ref: "Chapter 6, exercise 7, page 175", ask: (p) => tx`Evaluate $\\displaystyle\\int_0^1(1-t)^{\\alpha-1}t^{\\beta-1}\\,dt$ with α = ${b_(p.a)} and β = ${b_(p.b)}.`, tol: 0.0015, strict: true,
    params: [["a", "$\\alpha$", 0.5, 5, 0.5, 2], ["b", "$\\beta$", 0.5, 5, 0.5, 3]], fields: [[tx("Value")]], answer: (p) => [beta(p.a, p.b)], graph: [tx("Value"), (p) => beta(p.a, p.b)],
    view: { x: [-0.12, 1.12], y: [-0.1, 0.72], axes: false, step: 9 }, draw: (p, q) => { const f = (t) => (1 - t) ** (q.a - 1) * t ** (q.b - 1), pts = span(200, (s) => { const t = 0.002 + 0.996 * s; return [t, f(t)]; }), top = Math.max(...pts.slice(8, -8).map((z) => z[1])), s = 0.58 / top, g = pts.map(([t, v]) => [t, Math.min(0.72, v * s)]); return p.line([[0, 0], ...g, [1, 0]], "sh", "Z") + p.line(g, "r") + p.line([[0, 0], [1, 0]], "k") + p.text([0, 0], "0", 0, 18) + p.text([1, 0], "1", 0, 18, "", "end"); },
    steps: (p, a) => [`Γ(α)Γ(β)/Γ(α + β)`, `Γ(${p.a}) = ${num(F.gamma([p.a, 0])[0], 4)}, &nbsp;Γ(${p.b}) = ${num(F.gamma([p.b, 0])[0], 4)}, &nbsp;Γ(${p.a + p.b}) = ${num(F.gamma([p.a + p.b, 0])[0], 4)}`, `= ${r_(num(a[0], 5))}`],
  },
  {
    id: "zeta", ref: "Chapter 7, section 1, page 182", ask: (p) => tx`Euler’s product runs over the primes 2, 3, 5, 7, … Keep only the first ${b_(p.k)} of them. What does the product of $\\dfrac1{1-p^{-s}}$ give at s = ${b_(p.s)}?`, tol: 0.003, strict: true,
    params: [["s", "$s$", 1, 5, 0.1, 2], ["k", tx("Number of primes"), 1, 12, 1, 4]], fields: [[tx("Product")]], answer: (p) => [euler(p.s, p.k)], graph: [tx("Product"), (p) => euler(p.s, p.k), ["k", "s"]],
    paint: (p) => bars(F.PRIMES.slice(0, p.k).map((q) => [`p = ${q}`, 1 / (1 - q ** -p.s), num(1 / (1 - q ** -p.s), 4)])), steps: (p, a) => [...F.PRIMES.slice(0, Math.min(p.k, 4)).map((q) => `1/(1 − ${q}<sup>−${p.s}</sup>) = ${num(1 / (1 - q ** -p.s), 4)}`), tx`Product: ${r_(num(a[0], 4))}`, p.s > 1.0001 ? tx`With every prime it would be ζ(${p.s}) = ${num(F.zeta([p.s, 0])[0], 4)}` : tx("At s = 1 the product grows without limit as you add primes. So there are infinitely many primes.")],
  },
  {
    id: "primes", ref: "Chapter 7, section 2, page 188", ask: (p) => tx`Compute $\\psi(x)$, the sum of $\\ln p$ over every prime power $p^m\\le x$, for x = ${b_(p.x)}.`,
    params: [["x", "$x$", 2, 50, 1, 10]], fields: [["ψ(x)"]], answer: (p) => [F.psi(p.x)], graph: ["ψ(x)", (p) => F.psi(p.x)],
    paint: (p) => bars(F.PRIMES.filter((q) => q <= p.x).map((q) => { const m = Math.floor(Math.log(p.x) / Math.log(q) + 1e-9); return [Array.from({ length: m }, (_, i) => q ** (i + 1)).join(", "), m * Math.log(q), `${m} × ln ${q}`]; })), steps: (p, a) => [...F.PRIMES.filter((q) => q <= p.x && q * q <= p.x).map((q) => { const m = Math.floor(Math.log(p.x) / Math.log(q) + 1e-9); return tx`${q} has ${m} powers up to ${p.x}, so it adds ${m} × ${num(Math.log(q), 3)} = ${num(m * Math.log(q), 3)}`; }), tx("Every larger prime up to x adds its logarithm once"), tx`Total: ${r_(num(a[0], 3))}. The prime number theorem says this is close to x = ${p.x}`],
  },
  {
    id: "mobius", ref: "Zill and Shanahan, exercises 7.2, problem 21", ask: (p) => tx`A linear fractional map sends ${b_(p.a)} to 0, ${b_(p.b)} to 1 and ${b_(p.c)} to ∞. Where does it send ${b_(p.z)}?`,
    params: [["z", "$z$", -4, 4, 0.1, 1], ["a", tx("Sent to 0"), -4, 4, 0.5, -1], ["b", tx("Sent to 1"), -4, 4, 0.5, 0], ["c", tx("Sent to ∞"), -4, 4, 0.5, 2]],
    fields: [["f(z)"]], answer: (p) => [p.a === p.b || p.b === p.c || p.a === p.c || p.z === p.c ? NaN : ((p.z - p.a) * (p.b - p.c)) / ((p.z - p.c) * (p.b - p.a))], graph: ["f(z)", (p) => (p.a === p.b || p.b === p.c || p.a === p.c || p.z === p.c ? NaN : ((p.z - p.a) * (p.b - p.c)) / ((p.z - p.c) * (p.b - p.a)))],
    view: { x: [-4.4, 4.4], y: [-1, 1], axes: false, step: 1 }, draw: (p, q) => p.line([[-4.4, 0], [4.4, 0]], "k th") + [["a", "0"], ["b", "1"], ["c", "∞"]].map(([k, t]) => p.dot([q[k], 0], 6, "fk") + p.text([q[k], 0], "→ " + t, 0, -14, "b", "middle")).join("") + p.dot([q.z, 0], 7, "fr") + p.text([q.z, 0], "z", 0, 26, "b", "middle"),
    steps: (p, a) => (Number.isFinite(a[0]) ? [tx("Zero at the first point, pole at the third, then scale so that the second gives 1"), `f(z) = (z − ${par(p.a)})(${sg(p.b)} − ${par(p.c)}) / ((z − ${par(p.c)})(${sg(p.b)} − ${par(p.a)}))`, `f(${sg(p.z)}) = ${sg(+((p.z - p.a) * (p.b - p.c)).toFixed(3))} ÷ ${par(+((p.z - p.c) * (p.b - p.a)).toFixed(3))} = ${r_(num(a[0], 3))}`] : [p.z === p.c ? tx("This point is the pole, so it goes to ∞.") : tx("The three points must be different.")]),
  },
  {
    id: "polygons", ref: "Chapter 8, Proposition 4.1, page 236", ask: (p) => tx`The map with $f'(z)=(z+1)^{-\\beta_1}z^{-\\beta_2}(z-1)^{-\\beta_3}$ sends the upper half-plane to a polygon. Here β₁ = ${b_(p.a)}, β₂ = ${b_(p.b)} and β₃ = ${b_(p.c)}. What are the inside angles at f(−1) and at f(∞)?`,
    params: [["a", "$\\beta_1$", 0.1, 0.9, 0.05, 0.5], ["b", "$\\beta_2$", 0.1, 0.9, 0.05, 0.5], ["c", "$\\beta_3$", 0.1, 0.9, 0.05, 0.5]], fields: [["f(−1)", "°"], ["f(∞)", "°"]], tol: 0.5,
    answer: (p) => [180 * (1 - p.a), p.a + p.b + p.c > 1 + 1e-9 ? 180 * (p.a + p.b + p.c - 1) : NaN], graph: [tx("Angle at f(∞)"), (p) => (p.a + p.b + p.c > 1 + 1e-9 ? 180 * (p.a + p.b + p.c - 1) : NaN)],
    view: { x: [-2, 2], y: [-1.5, 1.5], axes: false, step: 9 }, draw: (p, q, a, on) => { if (!on) return p.line([[-2, 0], [2, 0]], "k") + [-1, 0, 1].map((x) => p.dot([x, 0], 6, "fk") + p.text([x, 0], sg(x), 0, 24, "b", "middle")).join(""); if (q.a + q.b + q.c < 1.08) return ""; const s = F.christoffel([-1, 0, 1], [q.a, q.b, q.c]), X = s.pts.map((z) => z[0]), Y = s.pts.map((z) => z[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(3.2 / (x1 - x0), 2.2 / (y1 - y0)), put = (z) => [(z[0] - (x0 + x1) / 2) * k, (z[1] - (y0 + y1) / 2) * k]; return p.line(s.pts.map(put), "sh", "Z") + p.line(s.pts.map(put), "k", "Z") + s.corner.map((z, i) => p.dot(put(z), 6, "fk") + p.text(put(z), `f(${["−1", "0", "1"][i]})`, 8, -9, "b")).join("") + p.dot(put(s.end), 6, "fr") + p.text(put(s.end), "f(∞)", 8, -9, "b"); },
    steps: (p, a) => [tx`Passing −1 turns the edge by β₁ × 180° = ${num(p.a * 180, 0)}°, so the inside angle is ${r_(num(a[0], 0) + "°")}`, tx`All the turns must make 360°, so infinity supplies the missing 360° − ${num(180 * (p.a + p.b + p.c), 0)}° = ${num(360 - 180 * (p.a + p.b + p.c), 0)}°`, Number.isFinite(a[1]) ? tx`Inside angle there: 180° − ${num(360 - 180 * (p.a + p.b + p.c), 0)}° = ${r_(num(a[1], 0) + "°")}` : tx("The three numbers add to 1 or less, so the corner is infinitely far away.")],
  },
  {
    id: "elliptic", ref: "Chapter 9, exercise 2, page 278", ask: (p) => tx`An elliptic function has periods 1 and ${b_(p.h === 1 ? "i" : p.h + "i")}. In each cell it has one double pole, at ${b_(at([p.bx, p.by]))}, and two zeros. One zero is at ${b_(at([p.ax, p.ay]))}. Where in the cell with corner 0 is the other?`,
    params: [["ax", tx("Zero, real part"), 0, 0.95, 0.05, 0.2], ["ay", tx("Zero, imaginary part"), 0, 0.95, 0.05, 0.7], ["bx", tx("Pole, real part"), 0, 0.95, 0.05, 0.5], ["by", tx("Pole, imaginary part"), 0, 0.95, 0.05, 0.25], ["h", tx("Height of the cell"), 1, 1.5, 0.1, 1]],
    fields: [[RE()], [IM()]], answer: ell, graph: [tx("Real part"), (p) => ell(p)[0], ["ax", "bx"]],
    view: { x: [-1.15, 1.95], y: [-0.55, 1.65], axes: false, step: 9 },
    draw: (p, q, a, on) => { const W = F.weier([0, q.h]), b = [q.bx, q.by], v = W.p(sub([q.ax, q.ay], b)), f = (z) => sub(W.p(sub(z, b)), v), cell = [[0, 0], [1, 0], [1, q.h], [0, q.h]], same = abs(sub([q.ax, q.ay], b)) < 1e-9; return (same ? "" : on ? tint(p, f, [q.ax, q.ay, q.bx, q.by, q.h].join(), 110) : "") + p.line(cell, "k", "Z") + p.cross(b) + p.dot([q.ax, q.ay], 7, "fb") + (on ? p.dot(a, 7, "fr") : ""); },
    steps: (p, a) => [tx("Zeros minus poles, counted with order, add up to a lattice point"), tx`Other zero = 2 × pole − zero = ${cx([2 * p.bx - p.ax, 2 * p.by - p.ay])}, up to periods`, tx`Moved into the cell: ${r_(cx(a))}`],
  },
  {
    id: "theta", whole: true, ref: "Chapter 10, Theorem 3.1, page 297", ask: (p) => tx`In how many ways is ${b_(p.n)} a sum of two squares, $a^2+b^2$? Count signs and order.`,
    params: [["n", "$n$", 1, 130, 1, 45]], fields: [[tx("Ways")]], answer: (p) => [F.squares2(p.n).length], graph: [tx("Ways"), (p) => F.squares2(p.n).length],
    view: { x: [-1.5, 1.5], y: [-1.15, 1.15], axes: false, step: 9 }, draw: (p, q, a, on) => { const R = Math.sqrt(q.n), M = Math.floor(R * 1.5), o = []; for (let i = -M; i <= M; i++) for (let j = -M; j <= M; j++) if (Math.abs(j / R) < 1.15) o.push(p.dot([i / R, j / R], 2, "ax")); return p.circle([0, 0], 1, "bl") + o.join("") + (on ? F.squares2(q.n).map(([x, y]) => p.dot([x / R, y / R], 7, "fr")).join("") : ""); },
    steps: (p, a) => [tx`Divisors of ${p.n}: ${F.divisors(p.n).join(", ")}`, tx`Divided by 4, ${count(p.n, 1)} of them leave 1 and ${count(p.n, 3)} leave 3`, `4 × (${count(p.n, 1)} − ${count(p.n, 3)}) = ${r_(a[0])}`],
  },
  {
    id: "asymptotics", whole: true, ref: "Appendix A, Theorem 4.1, page 334", ask: (p) => tx`The number of ways to write n as a sum of positive whole numbers is close to $\\dfrac{1}{4\\sqrt3\\,n}\\,e^{\\pi\\sqrt{2n/3}}$ when n is large. What does this give for n = ${b_(p.n)}?`,
    params: [["n", "$n$", 1, 60, 1, 10]], fields: [[tx("Estimate")]], answer: (p) => [F.partsGuess(p.n)], graph: [tx("Estimate ÷ exact"), (p) => F.partsGuess(p.n) / F.parts(p.n)],
    paint: (p) => bars(Array.from({ length: Math.min(6, p.n) }, (_, i) => p.n - Math.min(6, p.n) + 1 + i).map((n) => [`p(${n})`, F.parts(n), F.parts(n).toLocaleString("en")])), steps: (p, a) => [`π√(2 × ${p.n}/3) = ${num(PI * Math.sqrt((2 * p.n) / 3), 4)}`, `4√3 × ${p.n} = ${num(4 * Math.sqrt(3) * p.n, 3)}`, tx`Estimate: ${r_(num(a[0], 2))}`, tx`Exact: ${F.parts(p.n).toLocaleString("en")}, so the estimate is ${num((F.partsGuess(p.n) / F.parts(p.n) - 1) * 100, 1)}% too high`],
  },
];

export const QUIZ_MORE = {
  mapping: [
    { q: "What does $f(z)=iz+2$ do to the plane?", a: ["Turns it 90° and shifts it 2 to the right", "Turns it 180° and shifts it 2 up", "Stretches it by 2 and turns it 90°", "Only shifts it"], w: "The factor $i$ has length 1 and angle 90°, so there is no stretch." },
    { q: "Which linear map has no fixed point?", a: ["$z+3$", "$3z$", "$iz+3$", "$-z+3$"], w: "$z=az+b$ has the solution $b/(1-a)$ unless $a=1$." },
  ],
  limits: [
    { q: "As $z\\to0$ along the imaginary axis, $z/\\bar z$ tends to", a: ["$-1$", "$1$", "$i$", "$0$"], w: "For $z=iy$, $\\bar z=-iy$. Along the real axis the value is 1, so the limit does not exist." },
    { q: "How many directions do you have to compare to prove that a limit exists?", a: ["No finite number is enough", "Two", "Four", "One"], w: "Agreement along a few paths proves nothing. Two paths that disagree are enough to disprove it." },
  ],
  harmonic: [
    { q: "Which of these is a harmonic conjugate of $u=x^2-y^2$?", a: ["$2xy$", "$-2xy$", "$x^2+y^2$", "$2x-2y$"], w: "$v_y=u_x=2x$ and $v_x=-u_y=2y$." },
    { q: "Which function is not harmonic?", a: ["$x^2+y^2$", "$xy$", "$e^x\\cos y$", "$\\ln(x^2+y^2)$, away from 0"], w: "$u_{xx}+u_{yy}=4$, not 0." },
  ],
  powers: [
    { q: "What is the principal value of $i^i$?", a: ["$e^{-\\pi/2}$", "$-1$", "$e^{\\pi/2}$", "$i$"], w: "$i\\operatorname{Log}i=i\\cdot i\\pi/2=-\\pi/2$. The value is real, about 0.208." },
    { q: "How many values does $z^{1/3}$ have, for $z\\ne0$?", a: ["3", "1", "6", "Infinitely many"], w: "The factor between values is $e^{2\\pi i/3}$, and its cube is 1." },
  ],
  trig: [
    { q: "Where is $\\sin z=0$ in the complex plane?", a: ["Only at the real points $n\\pi$", "On the whole imaginary axis", "At $n\\pi$ and at $n\\pi i$", "Nowhere off the origin"], w: "$|\\sin z|^2=\\sin^2x+\\sinh^2y$, so both parts must vanish. That forces $y=0$." },
    { q: "What is $\\cos(iy)$?", a: ["$\\cosh y$", "$i\\cosh y$", "$\\cos y$", "$i\\sinh y$"], w: "Put $z=iy$ in $\\cos z=(e^{iz}+e^{-iz})/2$." },
  ],
  winding: [
    { q: "A region is simply connected when every closed curve in it has winding number", a: ["0 round every point outside the region", "1 round every point inside the region", "0 round every point inside the region", "1 round every point outside the region"], w: "A curve that winds round an outside point would be going round a hole." },
    { q: "A simple closed curve is walked anticlockwise. Its winding number round an inside point is", a: ["1", "0", "−1", "It depends on the point"], w: "This is part of the Jordan curve theorem. Outside points give 0." },
  ],
  trigint: [
    { q: "With $z=e^{i\\theta}$, what does $d\\theta$ become?", a: ["$dz/(iz)$", "$iz\\,dz$", "$dz/z$", "$i\\,dz$"], w: "$dz=ie^{i\\theta}d\\theta=iz\\,d\\theta$." },
    { q: "Why does only one of the two poles count?", a: ["Their product is 1, so one is outside the circle", "One of them has residue 0", "One of them is on the circle", "They cancel each other"], w: "The poles are $r$ and $1/r$ with $r<1$." },
  ],
  laplace: [
    { q: "$F(s)$ has a single pair of poles at $-2\\pm5i$. The signal is", a: ["a swing that fades", "a swing that grows", "a steady swing", "a fade with no swing"], w: "The real part −2 gives $e^{-2t}$. The imaginary part 5 gives the swing." },
    { q: "What is the inverse Laplace transform of $\\dfrac1{s-3}$?", a: ["$e^{3t}$", "$e^{-3t}$", "$3t$", "$\\sin 3t$"], w: "The residue of $e^{st}/(s-3)$ at $s=3$ is $e^{3t}$." },
  ],
  fourier: [
    { q: "$f$ is holomorphic in the strip $|\\operatorname{Im}z|<2$ with moderate decay. How fast does $\\hat f$ decay?", a: ["Like $e^{-2\\pi b|\\xi|}$ for every $b<2$", "Like $1/\\xi^2$ at best", "It vanishes beyond $|\\xi|=2$", "It need not decay"], w: "The line can move to height $b$ for any $b<2$ without meeting a singular point (Theorem 2.1)." },
    { q: "Poisson’s summation formula says that the sum of $f(n)$ over all integers equals", a: ["the sum of $\\hat f(n)$", "$\\hat f(0)$", "the integral of $f$", "$2\\pi$ times the sum of $\\hat f(n)$"], w: "This is Theorem 2.4 of chapter 4." },
  ],
  entire: [
    { q: "What does the factor $1-x^2/n^2$ contribute to the product for $\\sin\\pi x$?", a: ["Zeros at $n$ and $-n$", "A pole at $n$", "A zero at 0", "A zero at $n^2$"], w: "The factor vanishes when $x^2=n^2$. The zero at 0 comes from the factor $\\pi x$." },
    { q: "An entire function of order 1 has no zeros. It must be", a: ["$e^{az+b}$", "a polynomial", "constant", "$\\sin z$"], w: "By Hadamard’s theorem it is $e^{P(z)}$ with $P$ of degree at most 1." },
  ],
  gamma: [
    { q: "What is $\\Gamma(5)$?", a: ["24", "120", "5", "6"], w: "$\\Gamma(n+1)=n!$, so $\\Gamma(5)=4!$." },
    { q: "Where does $\\Gamma$ have zeros?", a: ["Nowhere", "At the negative integers", "At 0", "On the line $\\operatorname{Re}s=\\tfrac12$"], w: "$1/\\Gamma$ is entire, so $\\Gamma$ is never 0. The points $0,-1,-2,\\dots$ are its poles." },
  ],
  zeta: [
    { q: "Where does the sum $1+2^{-s}+3^{-s}+\\dots$ converge?", a: ["For $\\operatorname{Re}s>1$", "For every $s\\ne1$", "For $\\operatorname{Re}s>0$", "For $|s|>1$"], w: "$|n^{-s}|=n^{-\\operatorname{Re}s}$. Elsewhere $\\zeta$ is defined by continuation." },
    { q: "What does the Riemann hypothesis say about the zeros in the strip $0<\\operatorname{Re}s<1$?", a: ["They all have $\\operatorname{Re}s=\\tfrac12$", "There are none", "They are all real", "There are finitely many"], w: "It is still unproved. The prime number theorem needs only that there are no zeros on $\\operatorname{Re}s=1$." },
  ],
  primes: [
    { q: "By the prime number theorem, about how many primes are there below $e^{10}\\approx22026$?", a: ["2200", "220", "10", "11000"], w: "$x/\\ln x=22026/10$. The exact count is 2466." },
    { q: "How much does $\\psi$ jump at $x=8$?", a: ["$\\ln2$", "$\\ln8$", "$3\\ln2$", "It does not jump"], w: "$8=2^3$ is a power of 2, and each power of $p$ adds $\\ln p$." },
  ],
  mobius: [
    { q: "$f$ maps the disc into itself with $f(0)=0$. The Schwarz lemma gives", a: ["$|f(z)|\\le|z|$", "$|f(z)|\\ge|z|$", "$f(z)=z$", "$|f'(0)|\\ge1$"], w: "If equality holds anywhere except at 0, $f$ is a rotation." },
    { q: "$1/z$ sends a circle through 0 to", a: ["a straight line", "a circle through 0", "a smaller circle", "itself"], w: "The point 0 goes to infinity, and a circle through infinity is a line." },
  ],
  polygons: [
    { q: "Which region has no conformal map to the disc?", a: ["The whole plane", "A half-plane", "A square", "The plane without the positive real axis"], w: "Such a map would be bounded and entire, so constant. The Riemann mapping theorem covers every other simply connected region." },
    { q: "The inside angle of a corner is 60°. Its exponent $\\beta$ is", a: ["$\\tfrac23$", "$\\tfrac13$", "$\\tfrac12$", "$\\tfrac16$"], w: "The inside angle is $(1-\\beta)\\times180°$." },
  ],
  elliptic: [
    { q: "An elliptic function has no poles. It is", a: ["constant", "$\\wp$", "a polynomial", "impossible to say"], w: "One cell holds all its values, so it is bounded and entire. Liouville’s theorem does the rest." },
    { q: "How many zeros does $\\wp$ have in one cell, with multiplicity?", a: ["2", "1", "0", "Infinitely many"], w: "It has one double pole per cell, and an elliptic function has as many zeros as poles." },
  ],
  theta: [
    { q: "A prime leaves remainder 3 when divided by 4. In how many ways is it a sum of two squares?", a: ["0", "4", "8", "1"], w: "Its divisors are 1 and itself, so $d_1=d_3=1$ and the formula gives 0." },
    { q: "How many partitions does 4 have?", a: ["5", "4", "3", "8"], w: "$4$, $3+1$, $2+2$, $2+1+1$ and $1+1+1+1$." },
  ],
  asymptotics: [
    { q: "For large $s$, what decides the size of $\\int e^{-s\\Phi(x)}\\,dx$?", a: ["A small piece round the minimum of $\\Phi$", "The end points", "The whole range equally", "The maximum of $\\Phi$"], w: "Everywhere else $e^{-s\\Phi}$ is far smaller. This is Laplace’s method." },
    { q: "Which number is Stirling’s formula closest to, in percent?", a: ["100!", "10!", "2!", "1!"], w: "The error is about $\\tfrac{1}{12n}$, so it shrinks as $n$ grows." },
  ],
};
export const NAMES_MORE = { mapping: "Linear maps", limits: "Limits", harmonic: "Harmonic pairs", powers: "Powers", trig: "Sine and cosine", winding: "Winding", trigint: "Real integrals", laplace: "Laplace", fourier: "Fourier", entire: "Entire", gamma: "Gamma", zeta: "Zeta", primes: "Primes", mobius: "Disc maps", polygons: "Polygons", elliptic: "Elliptic", theta: "Theta", asymptotics: "Asymptotics" };
