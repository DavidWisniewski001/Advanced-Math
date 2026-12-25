// One interactive problem per lesson. Every number in the question can be changed.
// answer(p) is exact; the graph shows how it responds when one number moves and the rest stay put.
import { tx } from "./i18n.js";
import { C, TAU, num, cx, lab, near, plane, tex, SOLVED, S } from "./core.js";
import { bar, nthRoots, share, heatmap, rimArc, streamlines, flowSpeed, rlc, impedance } from "./applied.js";
import { MORE } from "./problems2.js";
const RAD = Math.PI / 180, r_ = (t) => `<b class="r">${t}</b>`, minus = (t) => t.replace(/(^|[\s(>×])-(?=\d)/g, "$1−"), b_ = (t) => `<b>${minus(String(t))}</b>`, f3 = (v) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en") : String(+v.toFixed(Math.abs(v) >= 100 ? 1 : 3)).replace("-", "−"));
const arc = (p, a, b, r, cls, c = [0, 0]) => p.line(Array.from({ length: 41 }, (_, i) => C.add(c, C.cis(a + ((b - a) * i) / 40, r))), cls);
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180, fact = (n) => (n < 2 ? 1 : n * fact(n - 1));

// Roots of z^n + c z + d by the Durand–Kerner iteration.
function polyRoots(n, c, d) {
  let R = Array.from({ length: n }, (_, i) => C.cis(0.4 + (TAU * i) / n, 1 + Math.abs(d) ** (1 / n)));
  const f = (z) => { let w = [1, 0]; for (let i = 0; i < n; i++) w = C.mul(w, z); return C.add(C.add(w, C.k(z, c)), [d, 0]); };
  for (let t = 0; t < 60; t++) R = R.map((z, i) => C.sub(z, C.div(f(z), R.reduce((q, w, j) => (i === j ? q : C.mul(q, C.sub(z, w))), [1, 0]))));
  return R;
}

const LIST = () => [
  {
    id: "numbers", ask: (p) => tx`One number has length ${b_(p.a)} and angle ${b_(p.s + "°")}. Another has length ${b_(p.b)} and angle ${b_(p.t + "°")}. What are the length and angle of their product?`,
    params: [["a", tx("First length"), 0.2, 2, 0.1, 1.5], ["s", tx("First angle"), -180, 180, 5, 35, "°"], ["b", tx("Second length"), 0.2, 2, 0.1, 1.2], ["t", tx("Second angle"), -180, 180, 5, 80, "°"]],
    fields: [[tx("Length")], [tx("Angle"), "°", 360]],
    answer: (p) => [p.a * p.b, wrap(p.s + p.t)], graph: [tx("Real part of the product"), (p) => p.a * p.b * Math.cos((p.s + p.t) * RAD), ["s", "t", "a", "b"]],
    view: { x: [-4, 4], y: [-2.6, 2.6] },
    draw: (p, q, ans, on, guess) => { const z = C.cis(q.s * RAD, q.a), w = C.cis(q.t * RAD, q.b); return p.circle([0, 0], 1, "ax da") + p.arrow([0, 0], z, "bl") + p.arrow([0, 0], w, "k") + (guess ? p.arrow([0, 0], C.cis(guess[1] * RAD, guess[0]), "ax da") + p.text(C.cis(guess[1] * RAD, guess[0]), tx("your answer"), 6, 14) : "") + (on ? p.arrow([0, 0], C.mul(z, w), "r", 12) : ""); },
    steps: (p, a) => [tx`Multiply the lengths: ${p.a} × ${p.b} = ${r_(num(a[0]))}`, tx`Add the angles: ${p.s}° + ${p.t}° = ${p.s + p.t}°${wrap(p.s + p.t) !== p.s + p.t ? tx`, which is ${r_(a[1] + "°")}` : ""}`],
  },
  {
    id: "roots", ask: (p) => tx`Solve $w^n=z$ with n = ${b_(p.n)}, where z has length ${b_(p.r)} and angle ${b_(p.t + "°")}. Going anticlockwise from the first root, where is root number ${b_(Math.min(p.k, p.n))}?`,
    params: [["r", tx("Length of z"), 0.2, 8, 0.1, 4], ["t", tx("Angle of z"), 0, 355, 5, 60, "°"], ["n", tx("How many roots, $n$"), 2, 9, 1, 3], ["k", tx("Root number"), 1, 9, 1, 2]],
    fields: [[tx("Length")], [tx("Angle"), "°", 360]],
    answer: (p) => [p.r ** (1 / p.n), (p.t + 360 * (Math.min(p.k, p.n) - 1)) / p.n], graph: [tx("Length of the roots"), (p) => p.r ** (1 / p.n), ["r", "n"]],
    view: { x: [-4, 4], y: [-2.9, 2.9] },
    draw: (p, q, a, on, guess) => { const R = nthRoots(C.cis(q.t * RAD, q.r), q.n), one = C.cis(a[1] * RAD, a[0]), z = C.cis(q.t * RAD, Math.min(q.r, 2.75)); return p.circle([0, 0], 1, "ax da") + p.arrow([0, 0], z, "bl") + p.text(z, "z", 8, -6, "b") + (guess ? p.dot(C.cis(guess[1] * RAD, guess[0]), 9, "ax") : "") + (on ? p.line(R, "shb", "Z") + R.map((w) => p.dot(w, 5, "fb")).join("") + p.arrow([0, 0], one, "r") : ""); },
    steps: (p, a) => [tx`Length: ${p.r}<sup>1/${p.n}</sup> = ${r_(num(a[0], 3))}`, tx`First root: ${p.t}° ÷ ${p.n} = ${num(p.t / p.n, 1)}°`, tx`Each later root is 360° ÷ ${p.n} = ${num(360 / p.n, 1)}° further round, so this one is at ${r_(num(a[1], 1) + "°")}`],
  },
  {
    id: "derivative", ask: (p) => tx`Near the point with length ${b_(p.r)} and angle ${b_(p.t + "°")}, the map $f(z)=z^n$ with n = ${b_(p.n)} acts like one multiplication. By how much does it stretch a small arrow, and through what angle does it turn it?`,
    params: [["n", tx("Power $n$"), 1, 6, 1, 2], ["r", tx("Length of z"), 0.2, 1.6, 0.05, 1], ["t", tx("Angle of z"), -180, 180, 5, 40, "°"]],
    fields: [[tx("Stretch")], [tx("Turn"), "°", 360]],
    answer: (p) => [p.n * p.r ** (p.n - 1), wrap((p.n - 1) * p.t)], graph: [tx("Stretch"), (p) => p.n * p.r ** (p.n - 1), ["r", "n"]],
    view: { x: [-3.2, 3.2], y: [-2.1, 2.1] },
    draw: (p, q, a, on) => { const z = C.cis(q.t * RAD, q.r), k = 0.3, d = (v) => C.mul(C.cis(a[1] * RAD, a[0]), v); return p.arrow([0, 0], z, "k th") + p.arrow(z, C.add(z, [k, 0]), "bl") + p.arrow(z, C.add(z, [0, k]), "bl th") + p.dot(z, 5, "fk") + (on ? p.arrow(z, C.add(z, d([k, 0])), "r") + p.arrow(z, C.add(z, d([0, k])), "r th") : ""); },
    steps: (p, a) => [tx`The derivative is f′(z) = n·zⁿ⁻¹, here ${p.n}·z<sup>${p.n - 1}</sup>`, tx`Stretch = its length: ${p.n} × ${p.r}<sup>${p.n - 1}</sup> = ${r_(num(a[0], 3))}`, tx`Turn = its angle: ${p.n - 1} × ${p.t}° = ${(p.n - 1) * p.t}°${wrap((p.n - 1) * p.t) !== (p.n - 1) * p.t ? tx`, which is ${r_(a[1] + "°")}` : ""}`],
  },
  {
    id: "series", ask: (p) => tx`The function $1/(z^2+c)$ with c = ${b_(p.c)} is written as a power series centred at ${b_(cx([p.x, p.y], 1))}. What is its radius of convergence?`,
    params: [["c", tx("The number $c$"), 0.2, 4, 0.1, 1], ["x", tx("Centre, real part"), -2.5, 2.5, 0.1, 1.5], ["y", tx("Centre, imaginary part"), -1.8, 1.8, 0.1, 0]],
    fields: [[tx("Radius")]],
    answer: (p) => [Math.min(Math.hypot(p.x, p.y - Math.sqrt(p.c)), Math.hypot(p.x, p.y + Math.sqrt(p.c)))], graph: [tx("Radius of convergence"), (p) => Math.min(Math.hypot(p.x, p.y - Math.sqrt(p.c)), Math.hypot(p.x, p.y + Math.sqrt(p.c)))],
    view: { x: [-4, 4], y: [-2.7, 2.7] },
    draw: (p, q, a, on, guess) => { const c = [q.x, q.y], s = Math.sqrt(q.c); return (guess ? p.circle(c, Math.max(0, guess[0]), "ax da") : "") + (on ? p.circle(c, a[0], "sh") + p.circle(c, a[0], "r") + p.line([c, [0, q.y >= 0 ? s : -s]], "k th da") : "") + p.cross([0, s]) + p.cross([0, -s]) + p.dot(c, 6, "fb") + p.text(c, "z₀", 9, -8, "b"); },
    steps: (p, a) => [tx`The bottom is zero where z² = −${p.c}, so the poles are at ±${num(Math.sqrt(p.c), 3)}i`, tx`Distances from the centre: ${num(Math.hypot(p.x, p.y - Math.sqrt(p.c)), 3)} and ${num(Math.hypot(p.x, p.y + Math.sqrt(p.c)), 3)}`, tx`The series reaches the nearer one: R = ${r_(num(a[0], 3))}`],
  },
  {
    id: "paths", ask: (p) => tx`Integrate $1/z$ along a path that starts at 1, makes ${b_(p.k)} extra full turns round 0, and ends at length ${b_(p.r)} and angle ${b_(p.t + "°")}. What are the real and imaginary parts?`,
    params: [["r", tx("End length"), 0.3, 2.5, 0.05, 2], ["t", tx("End angle"), 0, 355, 5, 90, "°"], ["k", tx("Extra turns"), -2, 3, 1, 1]],
    fields: [[tx("Real part")], [tx("Imaginary part")]],
    answer: (p) => [Math.log(p.r), p.t * RAD + TAU * p.k], graph: [tx("Imaginary part"), (p) => p.t * RAD + TAU * p.k, ["k", "t"]],
    view: { x: [-4, 4], y: [-2.7, 2.7] },
    draw: (p, q, a) => p.cross([0, 0]) + p.line(Array.from({ length: 361 }, (_, i) => { const t = i / 360, wob = 1 + 0.16 * Math.sin(Math.PI * t) * (Math.abs(q.k) > 0 ? Math.sin(TAU * t * 0.5) : 0) + 0.12 * Math.abs(a[1] / TAU) * Math.sin(Math.PI * t); return C.cis(a[1] * t, q.r ** t * wob); }), "r") + p.dot([1, 0], 6, "fk") + p.text([1, 0], "1", 10, 16, "b") + p.dot(C.cis(q.t * RAD, q.r), 6, "fb"),
    steps: (p, a) => [tx("Near the path, 1/z has the primitive log z, so only the change in log z matters"), tx`Real part: ln ${p.r} − ln 1 = ${r_(num(a[0], 3))}`, tx`Imaginary part: total angle swept, ${p.t}° + ${p.k} × 360° = ${p.t + 360 * p.k}° = ${r_(num(a[1], 3))} rad`],
  },
  {
    id: "cauchy", ask: (p) => tx`Go once anticlockwise round a rectangle ${b_(p.a)} wide and ${b_(p.b)} high. What is the integral of $z^2 + k\\bar z$ with k = ${b_(p.k)}? Its real part is 0. Give the imaginary part.`,
    params: [["a", tx("Width"), 0.2, 4, 0.1, 2], ["b", tx("Height"), 0.2, 3, 0.1, 1.5], ["k", tx("The number $k$"), -3, 3, 0.5, 1]],
    fields: [[tx("Imaginary part")]],
    answer: (p) => [2 * p.k * p.a * p.b], graph: [tx("Imaginary part"), (p) => 2 * p.k * p.a * p.b],
    view: { x: [-3, 3], y: [-1.9, 1.9] },
    draw: (p, q) => { const x = q.a / 2, y = q.b / 2, R = [[-x, -y], [x, -y], [x, y], [-x, y]]; return p.line(R, "sh", "Z") + p.line(R, "r", "Z") + p.arrow([0, -y], [0.15, -y], "r", 13) + p.arrow([0, y], [-0.15, y], "r", 13); },
    steps: (p, a) => [tx("z² is holomorphic, so Cauchy’s theorem makes its share 0"), tx`z̄ is not. Its integral round any loop is 2i × area = 2i × ${num(p.a * p.b)}`, tx`Multiply by k: ${p.k} × 2 × ${num(p.a * p.b)} = ${r_(num(a[0]))}`],
  },
  {
    id: "formula", ask: (p) => tx`Integrate $e^{az}/(z-p)^m$ once round the circle $|z|=R$, with a = ${b_(p.a)}, p = ${b_(p.p)}, m = ${b_(p.m)} and R = ${b_(p.R)}. The real part is 0. What is the imaginary part?`,
    params: [["R", tx("Circle radius $R$"), 0.3, 2.5, 0.1, 1.5], ["p", tx("Pole at $p$"), 0, 2.4, 0.1, 1], ["a", tx("The number $a$"), -1.5, 1.5, 0.1, 1], ["m", tx("Pole order $m$"), 1, 4, 1, 1]],
    fields: [[tx("Imaginary part")]],
    answer: (p) => [near(p.p, p.R, 1e-6) ? NaN : p.p > p.R ? 0 : (TAU * p.a ** (p.m - 1) * Math.exp(p.a * p.p)) / fact(p.m - 1)], graph: [tx("Imaginary part"), (p) => (p.p > p.R ? 0 : (TAU * p.a ** (p.m - 1) * Math.exp(p.a * p.p)) / fact(p.m - 1))],
    view: { x: [-4, 4], y: [-2.7, 2.7] },
    draw: (p, q) => p.circle([0, 0], q.R, q.p < q.R ? "sh" : "shb") + p.circle([0, 0], q.R, "r") + p.cross([q.p, 0]) + p.text([q.p, 0], "p", 10, -8, "b"),
    steps: (p, a) => (Number.isNaN(a[0]) ? [tx("The pole is on the circle, so the integral isn’t defined. Move one of them.")] : p.p > p.R ? [tx`p = ${p.p} is outside the circle, so the function is holomorphic inside`, tx`Cauchy’s theorem gives ${r_("0")}`] : [tx`p = ${p.p} is inside, so use Cauchy’s formula for derivative number ${p.m - 1}: 2πi·f⁽ᵐ⁻¹⁾(p)/(m−1)!`, tx`That derivative of e<sup>az</sup> at p is a<sup>${p.m - 1}</sup>·e<sup>${num(p.a * p.p)}</sup> = ${num(p.a ** (p.m - 1) * Math.exp(p.a * p.p), 3)}`, tx`Times 2π, divided by ${fact(p.m - 1)}: ${r_(num(a[0], 3))}`]),
  },
  {
    id: "singularities", ask: (p) => tx`Very close to 0, you halve the distance to 0. By what factor does the size of $(1-\\cos z)/z^k$ change, with k = ${b_(p.k)}?`,
    params: [["k", tx("Power $k$"), 0, 6, 1, 4], ["r", tx("Starting distance $r$"), 0.1, 2, 0.1, 1]],
    fields: [[tx("Factor")]],
    answer: (p) => [2 ** (p.k - 2)], graph: [tx("Factor"), (p) => 2 ** (p.k - 2), ["k"]],
    paint: (q) => { const f = (r) => (1 - Math.cos(r)) / r ** q.k, v = [1, 2, 4, 8, 16].map((d) => f(q.r / d)), m = Math.max(...v); return `<p><b>${tx("Size of f as z moves in")}</b></p>` + v.map((x, i) => bar(i ? `r/${2 ** i}` : `r = ${q.r}`, x / m, "var(--blue)", x >= 1000 ? Math.round(x).toLocaleString("en") : x < 0.001 ? x.toExponential(1) : num(x, 3))).join(""); },
    steps: (p, a) => [tx("Near 0, 1 − cos z is about z²/2"), tx`So f is about ½·z<sup>${2 - p.k}</sup>, and halving z multiplies it by 2<sup>${p.k - 2}</sup> = ${r_(num(a[0], 3))}`, p.k > 2 ? tx`That is a pole of order ${p.k - 2}` : p.k === 2 ? tx("The size settles at ½: a removable singularity") : tx`It shrinks to 0: a removable singularity, with a zero of order ${2 - p.k}`],
  },
  {
    id: "residues", ask: (p) => tx`Use residues to find $\\int_0^{2\\pi}\\dfrac{d\\theta}{a+b\\cos\\theta}$ with a = ${b_(p.a)} and b = ${b_(p.b)}.`,
    params: [["a", "$a$", 1, 5, 0.1, 2], ["b", "$b$", 0.1, 4.9, 0.1, 1]],
    fields: [[tx("Integral")]],
    answer: (p) => [p.b < p.a - 1e-9 ? TAU / Math.sqrt(p.a ** 2 - p.b ** 2) : NaN], graph: [tx("Integral"), (p) => (p.b < p.a - 0.02 ? TAU / Math.sqrt(p.a ** 2 - p.b ** 2) : NaN)],
    view: { x: [-4, 2], y: [-1.9, 1.9] },
    draw: (p, q) => { const D = q.a ** 2 - q.b ** 2, R = D >= 0 ? [(-q.a + Math.sqrt(D)) / q.b, (-q.a - Math.sqrt(D)) / q.b].map((x) => [x, 0]) : [1, -1].map((s) => [-q.a / q.b, (s * Math.sqrt(-D)) / q.b]); return p.circle([0, 0], 1, "sh") + p.circle([0, 0], 1, "r") + p.arrow(C.cis(0.8), C.cis(0.86), "r", 12) + R.map((z) => (z[0] > -3.95 ? p.cross(z) : p.text([-4, 0], tx("other pole further left"), 6, -10))).join(""); },
    steps: (p, a) => (Number.isNaN(a[0]) ? [tx("With b ≥ a the bottom reaches 0 somewhere, so the integral doesn’t exist. Both poles sit on the circle.")] : [tx("Put z = e<sup>iθ</sup>: cos θ = (z + 1/z)/2 and dθ = dz/(iz). The interval becomes the unit circle"), tx`One pole is inside, at z = ${num((-p.a + Math.sqrt(p.a ** 2 - p.b ** 2)) / p.b, 3)}`, tx`Its residue gives 2π/√(a² − b²) = 2π/√${num(p.a ** 2 - p.b ** 2)} = ${r_(num(a[0], 3))}`]),
  },
  {
    id: "argument", ask: (p) => tx`How many zeros of $z^n+cz+d$ lie inside $|z|=R$, with n = ${b_(p.n)}, c = ${b_(p.c)}, d = ${b_(p.d)} and R = ${b_(p.R)}?`,
    params: [["n", tx("Power $n$"), 2, 7, 1, 5], ["c", "$c$", -8, 8, 0.5, 5], ["d", "$d$", -8, 8, 0.5, 1], ["R", tx("Circle radius $R$"), 0.1, 3, 0.05, 1]],
    fields: [[tx("Zeros inside")]],
    answer: (p) => [polyRoots(p.n, p.c, p.d).filter((z) => C.abs(z) < p.R).length], graph: [tx("Zeros inside"), (p) => polyRoots(p.n, p.c, p.d).filter((z) => C.abs(z) < p.R).length],
    view: { x: [-4.4, 4.4], y: [-3.1, 3.1] },
    draw: (p, q, a, on) => p.circle([0, 0], q.R, "sh") + p.circle([0, 0], q.R, "r") + (on ? polyRoots(q.n, q.c, q.d).map((z) => p.dot(z, 6, C.abs(z) < q.R ? "fr" : "fb")).join("") : ""),
    steps: (p, a) => { const s = [p.R ** p.n, Math.abs(p.c) * p.R, Math.abs(p.d)], m = Math.max(...s), i = s.indexOf(m), rest = s.reduce((x, y) => x + y) - m, k = [p.n, 1, 0][i]; return [tx`Sizes on the circle: |zⁿ| = ${f3(s[0])}, |cz| = ${f3(s[1])}, |d| = ${f3(s[2])}`, m > rest ? tx`The largest beats the other two together (${f3(m)} > ${f3(rest)}). By Rouché, count its zeros inside: ${r_(String(k))}` : tx`No term beats the other two together, so Rouché doesn’t decide. Counting the turns of f round 0 gives ${r_(String(a[0]))}`]; },
  },
  {
    id: "logarithm", ask: (p) => tx`Take z of length 1 after walking ${b_(p.t + "°")} round 0, and use the principal log. How big is $z^{ib}=e^{ib\\log z}$ with b = ${b_(p.b)}?`,
    params: [["t", tx("Angle walked"), -355, 355, 5, 90, "°"], ["b", tx("The number $b$"), -1, 1, 0.1, 1]],
    fields: [[tx("Size")]],
    answer: (p) => [Math.abs(wrap(p.t)) === 180 ? NaN : Math.exp(-p.b * wrap(p.t) * RAD)], graph: [tx("Size"), (p) => (Math.abs(Math.abs(wrap(p.t)) - 180) < 1.5 ? NaN : Math.exp(-p.b * wrap(p.t) * RAD))],
    view: { x: [-2.4, 2.4], y: [-1.6, 1.6] },
    draw: (p, q) => { const t = wrap(q.t) * RAD; return p.line([[-2.4, 0], [0, 0]], "r") + p.circle([0, 0], 1, "ax da") + p.line(Array.from({ length: 121 }, (_, i) => C.cis((q.t * RAD * i) / 120, 0.55 + 0.1 * (i / 120))), "k th") + arc(p, 0, t, 0.85, "bl") + p.arrow([0, 0], C.cis(t), "k"); },
    steps: (p, a) => (Number.isNaN(a[0]) ? [tx("The point is on the cut, where the principal log isn’t defined.")] : [tx`Principal angle: ${wrap(p.t)}°${wrap(p.t) !== p.t ? tx`, a full turn away from ${p.t}°` : ""} = ${num(wrap(p.t) * RAD, 3)} rad`, tx`log z = ${num(wrap(p.t) * RAD, 3)}i, and multiplying by ib gives the real number ${num(-p.b * wrap(p.t) * RAD, 3)}`, tx`e to that power is ${r_(num(a[0], 3))}`]),
  },
  {
    id: "maps", ask: (p) => tx`A line ends in a load whose normalised impedance is ${b_(`${p.r} ${p.x < 0 ? "−" : "+"} ${Math.abs(p.x)}j`)}. What share of the wave’s amplitude is reflected, and what is the standing-wave ratio $(1+|\\Gamma|)/(1-|\\Gamma|)$?`,
    params: [["r", tx("Resistance $r$"), 0.05, 5, 0.05, 2], ["x", tx("Reactance $x$"), -4, 4, 0.1, 1]],
    fields: [["|Γ|"], [tx("Standing-wave ratio")]],
    answer: (p) => { const g = C.abs(C.div([p.r - 1, p.x], [p.r + 1, p.x])); return [g, (1 + g) / (1 - g)]; }, graph: [tx("Reflected share |Γ|"), (p) => C.abs(C.div([p.r - 1, p.x], [p.r + 1, p.x]))],
    view: { x: [-1.7, 1.7], y: [-1.15, 1.15], axes: false, step: 9 },
    draw: (p, q, a, on) => { const G = (z) => C.div([z[0] - 1, z[1]], [z[0] + 1, z[1]]), g = G([q.r, q.x]); return [0, 0.2, 0.5, 1, 2, 5].map((r) => p.line(Array.from({ length: 200 }, (_, i) => G([r, 40 * (i / 99.5 - 1) ** 5])), r ? "bl th" : "k")).join("") + [-2, -1, -0.5, 0, 0.5, 1, 2].map((x) => p.line(Array.from({ length: 120 }, (_, i) => G([60 * (i / 119) ** 4, x])), "ax")).join("") + (on ? p.circle([0, 0], a[0], "r da") : "") + p.arrow([0, 0], g, "r") + p.dot(g, 6, "fr"); },
    steps: (p, a) => [tx`Γ = (z − 1)/(z + 1) = (${cx([p.r - 1, p.x])}) ÷ (${cx([p.r + 1, p.x])})`, tx`|Γ| = ${num(Math.hypot(p.r - 1, p.x), 3)} ÷ ${num(Math.hypot(p.r + 1, p.x), 3)} = ${r_(num(a[0], 3))}`, tx`Ratio: (1 + ${num(a[0], 3)}) ÷ (1 − ${num(a[0], 3)}) = ${r_(num(a[1], 3))}`],
  },
  {
    id: "heat", ask: (p) => tx`An arc ${b_(p.w + "°")} wide on the right edge of a plate is held at ${b_(p.h + "°")} and the rest at ${b_(p.c + "°")}. The plate has radius 1. What is the temperature at ${b_(num(p.d, 2))} from the centre, towards the middle of that arc?`,
    params: [["w", tx("Arc width"), 10, 350, 10, 90, "°"], ["h", tx("Arc temperature"), 0, 100, 5, 100, "°"], ["c", tx("Temperature elsewhere"), 0, 100, 5, 20, "°"], ["d", tx("Distance from the centre"), -0.9, 0.9, 0.05, 0]],
    fields: [[tx("Temperature"), "°"]], tol: 1,
    answer: (p) => [p.c + (p.h - p.c) * share([p.d, 0], (-p.w / 2) * RAD, (p.w / 2) * RAD)], graph: [tx("Temperature"), (p) => p.c + (p.h - p.c) * share([p.d, 0], (-p.w / 2) * RAD, (p.w / 2) * RAD)],
    view: { x: [-1.7, 1.7], y: [-1.15, 1.15], axes: false, step: 9 },
    draw: (p, q, a, on) => { const t = (q.w / 2) * RAD, z = [q.d, 0]; return (on ? heatmap(p, (w) => q.c + (q.h - q.c) * share(w, -t, t)) : "") + rimArc(p, -t, t, q.h) + rimArc(p, t, TAU - t, q.c) + p.line([C.cis(-t), z, C.cis(t)], "k th da") + p.dot(z, 7, "fk") + p.text(C.cis(0, 1.12), q.h + "°", 0, 5, "b") + p.text(C.cis(Math.PI, 1.12), q.c + "°", 0, 5, "b", "end"); },
    steps: (p, a) => { const s = share([p.d, 0], (-p.w / 2) * RAD, (p.w / 2) * RAD), see = (s * 360 + p.w) / 2; return [p.d ? tx`Seen from the point, the arc spans ${num(see, 1)}°. Its share is (2 × ${num(see, 1)} − ${p.w}) ÷ 360 = ${num(s, 3)}` : tx`At the centre, the arc’s share is just its width: ${p.w} ÷ 360 = ${num(s, 3)}`, tx`${p.c} + ${num(s, 3)} × (${p.h} − ${p.c}) = ${r_(num(a[0], 1) + "°")}`]; },
  },
  {
    id: "flow", ask: (p) => tx`A stream of speed ${b_(p.U)} passes a cylinder of radius ${b_(p.a)} with clockwise spin Γ = ${b_(p.g)}. How fast is the fluid on the surface at ${b_(p.t + "°")}, measured from the downstream side?`,
    params: [["U", tx("Stream speed $U$"), 0.2, 2, 0.1, 1], ["a", tx("Cylinder radius $a$"), 0.4, 1.4, 0.1, 1], ["g", tx("Spin, $\\Gamma$"), 0, 20, 1, 0], ["t", tx("Angle on the surface"), 0, 360, 5, 90, "°"]],
    fields: [[tx("Speed")]],
    answer: (p) => [flowSpeed(p.U, p.a, p.g, C.cis(p.t * RAD, p.a))], graph: [tx("Speed"), (p) => flowSpeed(p.U, p.a, p.g, C.cis(p.t * RAD, p.a)), ["t", "g", "U", "a"]],
    view: { x: [-3.2, 3.2], y: [-2, 2], axes: false, step: 9 },
    draw: (p, q, a, on) => { const z = C.cis(q.t * RAD, q.a), s = 2 * q.U * Math.sin(q.t * RAD) + q.g / (TAU * q.a), d = C.k(C.cis((q.t - 90) * RAD), s * 0.35); return streamlines(p, q.U, q.a, q.g) + p.line([[0, 0], z], "k th") + p.dot(z, 6, "fr") + (on ? p.arrow(z, C.add(z, d), "r") : ""); },
    steps: (p, a) => [tx`The stream alone gives 2U·sin θ = 2 × ${p.U} × ${num(Math.sin(p.t * RAD), 3)} = ${num(2 * p.U * Math.sin(p.t * RAD), 3)} clockwise`, tx`The spin adds Γ/(2πa) = ${num(p.g / (TAU * p.a), 3)}`, tx`Speed is the size of the sum: ${r_(num(a[0], 3))}`],
  },
  {
    id: "circuit", ask: (p) => tx`A series circuit has R = ${b_(p.R + " Ω")}, L = ${b_(p.L + " mH")} and C = ${b_(p.C + " µF")} at ${b_(p.f + " Hz")}. What are the size and angle of its impedance?`,
    params: [["f", tx("Frequency $f$"), 10, 400, 5, 60, " Hz"], ["R", tx("Resistance $R$"), 1, 200, 1, 30, " Ω"], ["L", tx("Inductance $L$"), 5, 500, 5, 200, " mH"], ["C", tx("Capacitance $C$"), 5, 200, 5, 100, " µF"]],
    fields: [[tx("Size"), "Ω"], [tx("Angle"), "°"]], tol: 0.5,
    answer: (p) => { const s = rlc(p); return [s.size, s.phase / RAD]; }, graph: [tx("Size of the impedance, Ω"), (p) => rlc(p).size],
    view: { x: [-1.4, 6], y: [-2.4, 2.4], step: 9 },
    draw: (p, q, a, on) => { const s = rlc(q), k = 2.05 / Math.max(s.xl, s.xc, s.Z[0], s.size); return on ? impedance(p, s, k) : p.arrow([0, 0], [s.Z[0] * k, 0], "k") + p.text([(s.Z[0] * k) / 2, 0], "R", 0, 18, "b", "middle"); },
    steps: (p, a) => { const s = rlc(p); return [tx`Coil: ωL = 2π × ${p.f} × ${num(p.L / 1000, 3)} = ${num(s.xl, 1)} Ω`, tx`Capacitor: 1/(ωC) = ${num(s.xc, 1)} Ω`, tx`Size: √(${p.R}² + (${num(s.xl, 1)} − ${num(s.xc, 1)})²) = ${r_(num(a[0], 1) + " Ω")}`, tx`Angle: arctan(${num(s.Z[1], 1)} ÷ ${p.R}) = ${r_(num(a[1], 1) + "°")}, so the current ${a[1] >= 0 ? tx("lags") : tx("leads")}`]; },
  },
];

// The answer as one number moves. Drag along it to move that number.
function curve(host, P, get, set) {
  host.className = "curve";
  host.innerHTML = `<p></p><div class="row" role="group"></div><svg role="img"></svg>`;
  const [title, row, svg] = host.children, keys = P.graph[2] ?? P.params.map((q) => q[0]);
  let key = keys.includes(S[`pk-${P.id}`]) ? S[`pk-${P.id}`] : keys[0], box = null;
  title.textContent = tx`${P.graph[0]} as one number moves`;
  svg.setAttribute("aria-label", title.textContent); row.setAttribute("aria-label", title.textContent);
  row.innerHTML = keys.map((k) => `<button type="button" data-k="${k}">${tex(P.params.find((q) => q[0] === k)[1])}</button>`).join("");
  row.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { key = S[`pk-${P.id}`] = b.dataset.k; draw(); } });
  function draw() {
    for (const b of row.children) b.setAttribute("aria-pressed", b.dataset.k === key);
    row.hidden = keys.length < 2;
    const W = Math.round(svg.clientWidth); if (!W) return;
    const H = 170, [, , lo, hi, step, , unit = ""] = P.params.find((q) => q[0] === key), p = get(), whole = step >= 1 && (hi - lo <= 12 || P.whole), f = (v) => P.graph[1]({ ...p, [key]: v });
    const xs = whole ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) : Array.from({ length: 221 }, (_, i) => lo + ((hi - lo) * i) / 220), ys = xs.map(f), here = f(p[key]);
    const ok = ys.filter(Number.isFinite).sort((a, b) => a - b); let a = ok[Math.floor(ok.length * (whole ? 0 : 0.02))] ?? 0, b = ok[Math.min(ok.length - 1, Math.floor(ok.length * (whole ? 1 : 0.96)))] ?? 1;
    if (Number.isFinite(here)) { a = Math.min(a, here); b = Math.max(b, here); }
    if (a > 0 && a < b * 0.6) a = 0; if (b - a < 1e-6) { a -= 1; b += 1; }
    const pad = (b - a) * 0.12; a -= pad; b += pad;
    const X = (v) => 48 + ((v - lo) / (hi - lo)) * (W - 64), Y = (v) => 14 + ((b - v) / (b - a)) * (H - 44), mark = (v) => (Math.abs(v) >= 100 ? num(v, 0) : Math.abs(v) >= 10 ? num(v, 1) : num(v));
    box = { lo, hi, step, W };
    let d = "", pen = false;
    ys.forEach((y, i) => { const jump = i && Math.abs(y - ys[i - 1]) > (b - a) * 0.45; if (!Number.isFinite(y) || y > b + 40 * pad || y < a - 40 * pad) { pen = false; return; } d += `${pen && !(jump && !whole) ? "L" : "M"}${X(xs[i]).toFixed(1)} ${Math.max(-20, Math.min(H + 20, Y(y))).toFixed(1)}`; pen = true; });
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
    svg.innerHTML = `<path class="gr" d="M48 ${Y(a + pad)}H${W - 16}M48 ${Y(b - pad)}H${W - 16}"/>${a < 0 && b > 0 ? `<path class="ax" d="M48 ${Y(0)}H${W - 16}"/>` : ""}<text x="42" y="${Y(a + pad) + 5}" text-anchor="end">${mark(a + pad)}</text><text x="42" y="${Y(b - pad) + 5}" text-anchor="end">${mark(b - pad)}</text><text x="48" y="${H - 8}">${minus(String(lo))}${unit}</text><text x="${W - 16}" y="${H - 8}" text-anchor="end">${hi}${unit}</text>` +
      (whole ? xs.map((x, i) => `<circle cx="${X(x)}" cy="${Y(ys[i])}" r="${hi - lo > 12 ? 2 : 4}" class="fb"/>`).join("") : "") + `<path class="bl" d="${d}"${whole ? ' opacity=".35"' : ""}/><path class="r th da" d="M${X(p[key])} 8V${H - 26}"/>` + (Number.isFinite(here) ? `<circle cx="${X(p[key])}" cy="${Y(here)}" r="7" class="fr"/>` : "") + `<text class="b" x="${X(p[key])}" y="${H - 8}" text-anchor="middle" style="font-weight:700;fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:6px">${minus(String(+p[key].toFixed(2)))}${unit}</text>`;
  }
  let on = false;
  const move = (e) => { const r = svg.getBoundingClientRect(), v = box.lo + ((e.clientX - r.left - 48) / (box.W - 64)) * (box.hi - box.lo); set(key, Math.min(box.hi, Math.max(box.lo, Math.round(v / box.step) * box.step))); };
  svg.addEventListener("pointerdown", (e) => { on = true; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener("pointermove", (e) => on && move(e));
  for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => (on = false));
  const size = new ResizeObserver(() => draw()); size.observe(svg);
  return draw;
}

export function problems() {
  for (const P of [...LIST(), ...MORE()]) {
    const quiz = document.querySelector(`#${P.id} .quiz`), wrapBox = document.createElement("div"), host = document.createElement("div");
    wrapBox.className = "prob"; host.className = "fig"; host.id = "q-" + P.id; wrapBox.append(host); quiz.before(wrapBox);
    const L = lab(host), get = {}, ask = document.createElement("div"), form = document.createElement("form"), told = document.createElement("p"), graph = document.createElement("div");
    ask.className = "ask"; host.prepend(ask); told.className = "told"; told.setAttribute("role", "status");
    SOLVED.all++;
    const sk = "ps-" + P.id, now = () => Object.fromEntries(P.params.map(([k]) => [k, get[k] ? +get[k]().toFixed(4) : 0]));
    let guess = null, pl = null, cur = null, ready = false;
    const [spot] = L.panes(1);
    const paint = () => {
      if (!ready) return;
      const p = now(), a = P.answer(p), on = !!S[sk], shown = (i) => (!on ? "?" : Number.isFinite(a[i]) ? f3(a[i]) + (P.fields[i][1] === "°" ? "°" : P.fields[i][1] ? " " + P.fields[i][1] : "") : tx("undefined"));
      ask.innerHTML = `<h3>${tx("Problem")}</h3>${P.ref ? `<p class="src">${tx(P.ref)}</p>` : ""}<p>${tex(P.ask(p))}</p>`;
      if (P.paint) spot.innerHTML = P.paint(p); else pl.draw();
      L.show(P.fields.map(([label], i) => [label, shown(i)]), "", on ? P.steps(p, a).map(minus) : []);
      form.hidden = on; graph.hidden = !on; again.hidden = !on; if (on) cur();
    };
    if (!P.paint) pl = plane(L, spot, { label: tx("Picture of the problem"), ...P.view, draw: (p) => (ready ? P.draw(p, now(), P.answer(now()), !!S[sk], guess) : "") });
    for (const [k, label, lo, hi, step, v, unit = ""] of P.params) get[k] = L.slide(`q-${P.id}-${k}`, label, [lo, hi, step, v], () => { guess = null; if (!S[sk]) told.textContent = ""; paint(); }, { d: step >= 1 ? 0 : step >= 0.1 ? 1 : 2, unit });
    form.className = "guess";
    form.innerHTML = P.fields.map(([label, unit], i) => `<label>${label}${unit ? `, ${unit}` : ""}<input type="number" step="any" id="g-${P.id}-${i}" inputmode="text"></label>`).join("") + `<button class="main">${tx("Check")}</button><button type="button" data-a="show">${tx("Show the working")}</button>`;
    const again = document.createElement("button"); again.type = "button"; again.textContent = tx("New numbers"); again.style.marginTop = "12px"; again.style.marginRight = "8px";
    L.reset.before(form, told, again);
    const boxes = [...form.querySelectorAll("input")];
    const reveal = () => { S[sk] = 1; paint(); };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const a = P.answer(now()), g = boxes.map((b) => (b.value.trim() === "" ? NaN : +b.value));
      if (g.some(Number.isNaN)) { told.textContent = tx("Type a number in each box first."); return; }
      if (a.some((v) => !Number.isFinite(v))) { told.textContent = tx("There is no answer with these numbers. Show the working to see why."); return; }
      const off = g.map((v, i) => { const mod = P.fields[i][2], d = mod ? wrap(v - a[i]) : v - a[i]; return Math.abs(d) <= Math.max(P.tol ?? 0, mod ? 1 : P.strict ? 0 : 0.012, Math.abs(a[i]) * 0.01) ? 0 : d; });
      if (off.every((d) => !d)) { told.innerHTML = `<span class="good">${tx("Correct. Now drag along the graph and see how the answer moves.")}</span>`; SOLVED.set[P.id] = 1; SOLVED.save(); guess = null; reveal(); return; }
      guess = g;
      told.innerHTML = `<span class="miss">${off.map((d, i) => (d ? (d > 0 ? tx`${P.fields[i][0]}: too high.` : tx`${P.fields[i][0]}: too low.`) : tx`${P.fields[i][0]}: right.`)).join(" ")}</span>`;
      if (pl) pl.draw();
    });
    form.querySelector("[data-a]").addEventListener("click", () => { told.textContent = tx("Now change a number or drag along the graph, and watch the working follow."); guess = null; reveal(); });
    again.addEventListener("click", () => {
      S[sk] = 0; told.textContent = ""; boxes.forEach((b) => (b.value = ""));
      for (let t = 0; t < 40; t++) {
        L.still(() => P.params.forEach(([k, , lo, hi, step]) => get[k].set(+(lo + Math.round((Math.random() * (hi - lo)) / step) * step).toFixed(4))));
        if (P.answer(now()).every((v) => Number.isFinite(v) && Math.abs(v) < 500)) break;
      }
      paint(); boxes[0].focus({ preventScroll: true });
    });
    cur = curve(graph, P, now, (k, v) => get[k].set(v));
    const wide = matchMedia("(min-width: 901px)"), place = () => (wide.matches ? L.pic.append(graph) : again.after(graph));
    wide.addEventListener("change", place); place(); graph.style.order = 10;
    ready = true; paint();
  }
}
