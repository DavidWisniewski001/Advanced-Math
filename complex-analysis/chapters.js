// The remaining chapters: mappings, limits, harmonic pairs, powers, sines, winding, real integrals, Laplace and Fourier
// transforms, entire functions, gamma, zeta, primes, disc maps, polygons, elliptic functions, theta and asymptotics.
import { tx } from "./i18n.js";
import { C, TAU, num, cx, deg, small, lab, near, plane, tex, hue } from "./core.js";
import * as F from "./special.js";
const $ = (id) => document.getElementById(id), PI = Math.PI, RAD = PI / 180, { add, sub, mul, div, k: sc, abs, arg, cis } = C;
const z_ = (t) => `<b class="z">${t}</b>`, r_ = (t) => `<b class="r">${t}</b>`, m_ = (s) => tex(`$${s}$`), cn = (z) => num(z[0], 2).replace("−", "-") + (z[1] < -0.004 ? "-" : "+") + num(Math.abs(z[1]), 2) + "i";
const span = (n, g) => Array.from({ length: n + 1 }, (_, i) => g(i / n)), LOG = { to: (v) => 10 ** v, from: (v) => Math.log10(v) };
export const word = (v, d = 3) => (!Number.isFinite(v) ? tx("undefined") : Math.abs(v) >= 1e6 ? small(Math.abs(v)).replace(/^/, v < 0 ? "−" : "") : num(v, d));

// Colour of f(z): hue is the angle, lighter rings mark each doubling of the size, dark is 0 and pale is infinity.
const RGB = (() => { const t = []; for (let h = 0; h < 360; h += 5) for (let l = 0; l < 24; l++) { const L = 0.2 + l * 0.033, c = 0.15 * Math.min(1, (1 - L) * 3.2, L * 2), a = c * Math.cos(h * RAD), b = c * Math.sin(h * RAD), p = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, q = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; t.push([4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * s, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * s, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * s].map((v) => 255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)))); } return t; })();
const paper = document.createElement("canvas");
export function tint(p, f, key, cells = 150) {
  key = [key, p.W].join("|"); if (p.tint?.key === key) return p.tint.svg;
  const w = Math.min(cells, Math.ceil(p.W / 2)), h = Math.max(1, Math.round((w * p.H) / p.W)); paper.width = w; paper.height = h;
  const g = paper.getContext("2d", { willReadFrequently: true }), im = g.createImageData(w, h), D = im.data;
  for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n += 4) {
    const v = f([p.x[0] + ((i + 0.5) / w) * (p.x[1] - p.x[0]), p.y[1] - ((j + 0.5) / h) * (p.y[1] - p.y[0])]), r = abs(v), e = Math.log2(r), ring = Number.isFinite(e) ? e - Math.floor(e) : 0;
    const L = Number.isFinite(r) ? 0.5 + 0.3 * Math.tanh(e / 3) + 0.09 * ring : 0.95, c = RGB[(Math.floor((hue(arg(v)) || 0) / 5) % 72) * 24 + Math.min(23, Math.max(0, Math.round((L - 0.2) / 0.033)))];
    D[n] = c[0]; D[n + 1] = c[1]; D[n + 2] = c[2]; D[n + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  p.tint = { key, svg: `<image href="${paper.toDataURL()}" width="${p.W}" height="${p.H}" preserveAspectRatio="none"/>` };
  return p.tint.svg;
}
// A plain graph with its own scale on each axis.
export function graph(host, { title, label, x, y, tall = 0.52, draw, xs = [], ys = [] }) {
  host.classList.add("plane");
  host.innerHTML = `${title ? `<h3>${tex(title)}</h3>` : ""}<svg role="img" aria-label="${label}"></svg>`;
  const svg = host.querySelector("svg"), g = { x, y, W: 0, H: 0 };
  g.X = (v) => 44 + ((v - g.x[0]) / (g.x[1] - g.x[0])) * (g.W - 56); g.Y = (v) => 12 + ((g.y[1] - v) / (g.y[1] - g.y[0])) * (g.H - 40);
  g.line = (pts, cls, close = "") => { let d = "", pen = false; for (const [a, b] of pts) { if (!Number.isFinite(b)) { pen = false; continue; } d += `${pen ? "L" : "M"}${g.X(a).toFixed(1)} ${Math.max(-60, Math.min(g.H + 60, g.Y(b))).toFixed(1)}`; pen = true; } return `<path class="${cls}" d="${d}${close}"/>`; };
  g.dot = (a, b, r, cls) => (Number.isFinite(b) ? `<circle class="${cls}" cx="${g.X(a).toFixed(1)}" cy="${g.Y(b).toFixed(1)}" r="${r}"/>` : "");
  g.text = (a, b, s, dx = 0, dy = 0, cls = "", anchor = "start") => `<text class="${cls}" x="${(g.X(a) + dx).toFixed(1)}" y="${(g.Y(b) + dy).toFixed(1)}" text-anchor="${anchor}">${s}</text>`;
  g.draw = () => { if (!g.W) return; const body = draw(g); svg.innerHTML = (g.xs ?? xs).map((v) => `<path class="gr" d="M${g.X(v)} 12V${g.H - 28}"/><text x="${g.X(v)}" y="${g.H - 8}" text-anchor="middle">${num(v, v % 1 ? 1 : 0)}</text>`).join("") + (g.ys ?? ys).map((v) => `<path class="${v ? "gr" : "ax"}" d="M44 ${g.Y(v)}H${g.W - 12}"/><text x="38" y="${g.Y(v) + 5}" text-anchor="end">${num(v, v % 1 ? 1 : 0)}</text>`).join("") + body; };
  new ResizeObserver(() => { const W = Math.round(svg.clientWidth); if (!W || W === g.W) return; g.W = W; g.H = Math.round(Math.max(190, W * tall)); svg.style.height = g.H + "px"; svg.setAttribute("viewBox", `0 0 ${W} ${g.H}`); g.draw(); }).observe(svg);
  return g;
}
// Level curves of a real function, by marching squares.
function contour(p, f, levels, cls, n = 72) {
  const m = Math.round((n * p.H) / p.W), X = (i) => p.x[0] + (i / n) * (p.x[1] - p.x[0]), Y = (j) => p.y[0] + (j / m) * (p.y[1] - p.y[0]), V = Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => f([X(i), Y(j)])));
  let d = "";
  for (const l of levels) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = q.map(([a, b]) => V[b][a] - l), hit = [];
    if (Math.max(...v) - Math.min(...v) > 3) continue; // a branch jump, not a curve
    for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a < 0 !== b < 0) { const t = a / (a - b), u = q[e], w = q[(e + 1) % 4]; hit.push(p.at([X(u[0] + t * (w[0] - u[0])), Y(u[1] + t * (w[1] - u[1]))])); } }
    for (let h = 0; h + 1 < hit.length; h += 2) d += `M${hit[h].map((c) => c.toFixed(1)).join(" ")}L${hit[h + 1].map((c) => c.toFixed(1)).join(" ")}`;
  }
  return `<path class="${cls}" d="${d}"/>`;
}

export function mapping() {
  const L = lab($("f-mapping")), H = { b: { p: [1, 1], label: "b", word: tx("the shift"), cls: "fk" } }; let t, s, first;
  first = L.pick("lmo", [tx("Turn, stretch, then shift"), tx("Shift, then turn and stretch")], () => p.draw(), tx("the order"));
  const [host] = L.panes(1); host.id = "p-lin";
  const A = () => cis(t() * RAD, s()), B = () => (first() ? mul(A(), H.b.p) : H.b.p), fix = () => div(B(), sub([1, 0], A())), T = [[0, 0], [1, 0], [1, 1]];
  L.goals([
    [tx("Send the blue triangle 0, 1, $1+i$ to the triangle $2i$, $3i$, $-1+3i$."), () => near(A(), [0, 1], 0.02) && near(B(), [0, 2], 0.03)],
    [tx("Put the point that doesn’t move at $1+i$."), () => near(fix(), [1, 1], 0.04)],
    [tx("Make a map, other than $f(z)=z$, that moves every point."), () => near(A(), [1, 0], 1e-6) && abs(B()) > 0.01],
  ]);
  const p = plane(L, host, { label: tx("A triangle and its image under f(z) = az + b"), x: [-4.4, 4.4], y: [-2.2, 4.3], handles: H, draw(p) {
    if (!s) return ""; const a = A(), b = B(), im = T.map((z) => add(mul(a, z), b)), still = near(a, [1, 0], 1e-6), f = fix();
    L.show([["a", cx(a)], ["b", cx(b)], [tx("Point that stays put"), still ? (abs(b) < 0.01 ? tx("every point") : tx("none")) : cx(f)]], still ? tx("With no turn and no stretch the map is a pure shift, so either nothing moves or everything does.") : tx("The whole map is one turn and stretch about the point that stays put."), [
      `a = ${num(s())} · e<sup>i${num(t(), 0)}°</sup> = ${z_(cx(a))}`, `f(1 + i) = (${cx(a)})(1 + i) + (${cx(b)}) = ${r_(cx(im[2]))}`, ...(still ? [] : [`z = az + b &nbsp;⇒&nbsp; z = b/(1 − a) = ${cx(f)}`])]);
    return p.line(T, "shb", "Z") + p.line(T, "bl", "Z") + p.line(im, "sh", "Z") + p.line(im, "r", "Z") + T.map((z, i) => p.dot(z, 4, "fb") + p.dot(im[i], 4, "fr") + p.line([z, im[i]], "ax da")).join("") + (still ? "" : p.cross(f));
  } });
  t = L.slide("lmt", tx("Turn"), [-180, 180, 5, 45], () => p.draw(), { d: 0, unit: "°" }); s = L.slide("lms", tx("Stretch"), [0.1, 3, 0.05, 2], () => p.draw());
  p.draw();
}

export function limits() {
  const L = lab($("f-limits")), P4 = (z) => mul(mul(z, z), mul(z, z));
  const M = [
    { t: "$z/\\bar z$", f: (h) => div(h, [h[0], -h[1]]), at: "0", u: [-2, 2], v: [-2, 2] },
    { t: "$(z/\\bar z)^2$", f: (h) => { const q = div(h, [h[0], -h[1]]); return mul(q, q); }, at: "0", u: [-2, 2], v: [-2, 2] },
    { t: "$\\operatorname{Re}z/\\operatorname{Im}z$", f: (h) => [Math.abs(h[1]) < 1e-9 ? NaN : h[0] / h[1], 0], at: "0", u: [-4, 4], v: [-4, 4] },
    { t: "$(z^4-1)/(z+i)$", f: (h) => div(sub(P4(add([0, -1], h)), [1, 0]), h), at: "−i", u: [-5, 5], v: [-1, 9], to: [0, 4] },
  ];
  const which = L.pick("lim", M.map((m) => m.t), () => build(), tx("the function")); let left, right, a, d; const spot = L.panes(2);
  const val = () => M[which()].f(cis(a() * RAD, d()));
  L.goals([
    [tx("With $z/\\bar z$, choose a direction that gives the value $i$."), () => which() === 0 && near(val(), [0, 1], 0.02)],
    [tx("With $(z/\\bar z)^2$, find a direction that disagrees with the real and the imaginary axis."), () => which() === 1 && abs(sub(val(), [1, 0])) > 0.5],
    [tx("With $(z^4-1)/(z+i)$, squeeze the whole image to within 0.1 of one point."), () => which() === 3 && d() < 0.0165],
  ]);
  function build() {
    const m = M[which()];
    left = plane(L, spot[0], { title: tx`Approach to ${m.at}`, label: tx("The point approached and the circle of nearby points"), x: [-1.15, 1.15], y: [-1.15, 1.15], step: 0.5, axes: false, draw: (p) => (d ? p.circle([0, 0], d(), "bl th") + p.line([cis(a() * RAD, 1.1), [0, 0]], "ax da") + p.cross([0, 0]) + p.dot(cis(a() * RAD, d()), 7, "fr") : "") });
    right = plane(L, spot[1], { title: tx("Values of $f$"), label: tx("Image of the circle of nearby points"), x: m.u, y: m.v, draw: (p) => { if (!d) return ""; const w = val(); return p.line(span(180, (s) => m.f(cis(TAU * (s + 0.0007), d()))).filter((z) => abs(z) < 60), "bl") + (m.to ? p.cross(m.to) : "") + (abs(w) < 60 ? p.dot(w, 7, "fr") : ""); } });
    all();
  }
  function all() {
    if (!d) return; left.draw(); right.draw(); const m = M[which()], w = val(), R = span(120, (s) => m.f(cis(TAU * (s + 0.0007), d()))), size = Math.max(...R.map((z) => abs(sub(z, R[30]))));
    L.show([[tx("Value here"), Number.isFinite(w[0]) ? cx(w, 3) : tx("undefined")], [tx("Largest gap between directions"), size > 50 ? tx("no bound") : num(size, 3)], [tx("Does the limit exist?"), m.to ? tx("Yes") : tx("No")]],
      m.to ? tx("Every direction leads to the same value, so the image shrinks to one point.") : tx("The value depends on the direction and not on the distance. However close you go, the image stays the same size."), m.to ? [`z⁴ − 1 = (z + i)(z³ − iz² − z + i)`, tx`At z = −i the second factor is ${r_("4i")}`] : which() === 2 ? [`Re z / Im z = cot θ = cot ${a()}° = ${r_(word(w[0]))}`] : [`z = re<sup>iθ</sup>, z̄ = re<sup>−iθ</sup>`, `f = e<sup>${which() ? 4 : 2}iθ</sup>, ${which() ? 4 : 2} × ${a()}° = ${r_((which() ? 4 : 2) * a() + "°")}`]);
  }
  build();
  a = L.slide("lia", tx("Direction of approach"), [0, 355, 5, 30], () => all(), { d: 0, unit: "°" }); d = L.slide("lid", tx("Distance"), [-3, 0, 0.05, -0.3], () => all(), { ...LOG, d: 3 });
  all();
}

export function harmonic() {
  const L = lab($("f-harmonic")), M = [
    { t: "$z^2$", f: (z) => mul(z, z), d: (z) => sc(z, 2), z: [1.2, 0.5], step: 0.5, u: "x² − y²", v: "2xy" },
    { t: "$e^z$", f: C.exp, d: C.exp, z: [0.4, 0.8], step: 0.5, u: "eˣ cos y", v: "eˣ sin y" },
    { t: "$\\log z$", f: F.log, d: (z) => div([1, 0], z), z: [1, 0.8], step: 0.25, u: "ln |z|", v: "arg z" },
    { t: "$1/z$", f: (z) => div([1, 0], z), d: (z) => sc(div([1, 0], mul(z, z)), -1), z: [0.9, 0.7], step: 0.25, u: "x/(x² + y²)", v: "−y/(x² + y²)" },
  ];
  const which = L.pick("har", M.map((m) => m.t), () => build(), tx("the function")), [host] = L.panes(1); let p, H;
  L.goals([
    [tx("With $z^2$, stand where $u=0$ and $v=2$."), () => which() === 0 && near(H.z.p, [1, 1], 0.04) | near(H.z.p, [-1, -1], 0.04)],
    [tx("With $e^z$, find a point where $u=0$."), () => which() === 1 && Math.abs(M[1].f(H.z.p)[0]) < 0.03],
    [tx("With $z^2$, find the one point where the two families don’t cross at right angles."), () => which() === 0 && abs(H.z.p) < 0.04],
  ]);
  function build() {
    const m = M[which()]; L.clear(); host.id = "p-har" + which(); H = { z: { p: m.z, label: "z", cls: "fk" } };
    const lev = span(80, (t) => (t - 0.5) * 80 * m.step);
    p = plane(L, host, { label: tx("Level curves of the real part and the imaginary part"), x: [-2.4, 2.4], y: [-1.7, 1.7], handles: H, draw(p) {
      const z = H.z.p, w = m.f(z), d = m.d(z), n = Math.min(0.7, abs(d) * 0.35) / (abs(d) || 1), gu = [d[0], -d[1]], gv = [d[1], d[0]];
      if (p.fam?.W !== p.W) p.fam = { W: p.W, svg: contour(p, (q) => m.f(q)[0], lev, "bl th") + contour(p, (q) => m.f(q)[1], lev, "r th") };
      L.show([["u", word(w[0])], ["v", word(w[1])], [tx("Slope of u, slope of v"), `${word(abs(d), 2)}, ${word(abs(d), 2)}`], [tx("Angle between the curves"), abs(d) < 0.05 ? tx("undefined") : "90°"]], abs(d) < 0.05 ? tx("f′(z) = 0 here, so both slopes vanish and the right angle is lost.") : tx("The arrows point uphill for u and for v. They are always equally long and at right angles."), [`u = ${m.u} = ${z_(word(w[0]))}`, `v = ${m.v} = ${r_(word(w[1]))}`, `u<sub>x</sub> = v<sub>y</sub> = ${word(d[0])}, &nbsp;u<sub>y</sub> = −v<sub>x</sub> = ${word(-d[1])}`]);
      return p.fam.svg + p.arrow(z, add(z, sc(gu, n)), "bl", 10) + p.arrow(z, add(z, sc(gv, n)), "r", 10);
    } });
    p.draw();
  }
  build();
}

export function powers() {
  const L = lab($("f-powers")), [host] = L.panes(1), H = { z: { p: [1, 1], label: "z", cls: "fb" } }; host.id = "p-pow"; let a, b;
  H.z.fix = (z) => (abs(z) < 0.1 ? [0.1, 0] : z);
  const val = (n) => F.pow(H.z.p, [a(), b()]) && C.exp(mul([a(), b()], add(F.log(H.z.p), [0, TAU * n])));
  const count = () => { if (Math.abs(b()) > 1e-9) return Infinity; for (let q = 1; q <= 20; q++) if (Math.abs(a() * q - Math.round(a() * q)) < 1e-6) return q; return Infinity; };
  L.goals([
    [tx("Choose a power that gives exactly two values."), () => count() === 2],
    [tx("Set $z=i$ and the power to $i$. Every value is a positive real number."), () => near(H.z.p, [0, 1], 0.02) && a() === 0 && near(b(), 1, 1e-6)],
    [tx("Choose a power, other than 0 and 1, that gives one value only."), () => count() === 1 && a() !== 0 && a() !== 1],
  ]);
  const p = plane(L, host, { label: tx("The values of z to a complex power"), x: [-4, 4], y: [-2.7, 2.7], handles: H, draw(p) {
    if (!b) return ""; const N = span(24, (t) => t * 24 - 12), w = val(0), turn = C.exp(mul([a(), b()], [0, TAU])), q = count(), l = F.log(H.z.p);
    L.show([[tx("Principal value"), abs(w) > 1e4 ? "|w| = " + small(abs(w)) : cx(w, 3)], [tx("Factor to the next value"), cx(turn, 3)], [tx("How many values"), Number.isFinite(q) ? String(q) : tx("infinitely many")]], Number.isFinite(q) ? tx("The factor is a root of 1, so the values come back round after finitely many turns.") : Math.abs(b()) > 1e-9 ? tx("Each extra turn of the logarithm also changes the size, so the values march along a spiral.") : tx("The factor never returns to 1, so the values fill a circle."), [
      `log z = ${cx(l, 3)} + 2πi·n`, `α log z = (${cx([a(), b()])})(${cx(l, 3)}) = ${cx(mul([a(), b()], l), 3)}`, `z<sup>α</sup> = e<sup>α log z</sup> = ${r_(abs(w) > 1e4 ? small(abs(w)) : cx(w, 3))}`]);
    const path = span(960, (t) => val(t * 24 - 12)).filter((v) => abs(v) < 9);
    return p.line(path, "bl th") + N.map((n) => [n, val(n)]).filter(([, v]) => abs(v) < 5).map(([n, v]) => p.dot(v, n ? 5 : 8, n ? "fk" : "fr")).join("");
  } });
  a = L.slide("poa", tx("Power, real part"), [-2, 3, 0.05, 0.4], () => p.draw()); b = L.slide("pob", tx("Power, imaginary part"), [-1, 1, 0.05, 0.1], () => p.draw());
  p.draw();
}

export function trig() {
  const L = lab($("f-trig")), M = [{ t: "$\\sin z$", n: "sin", f: C.sin }, { t: "$\\cos z$", n: "cos", f: F.cos }], which = L.pick("tri", M.map((m) => m.t), () => all(), tx("the function")), spot = L.panes(2), H = { z: { p: [0.8, 0.6], label: "z", cls: "fk" } };
  spot[0].id = "p-tri"; let right = null; const w = () => M[which()].f(H.z.p);
  L.goals([
    [tx("Solve $\\sin z=i$."), () => which() === 0 && near(w(), [0, 1], 0.03)],
    [tx("Solve $\\sin z=2$."), () => which() === 0 && near(w(), [2, 0], 0.05)],
    [tx("Solve $\\cos z=4$."), () => which() === 1 && near(w(), [4, 0], 0.08)],
  ]);
  const left = plane(L, spot[0], { title: tx("$z$, with the lines through it"), label: tx("The point z with its horizontal and vertical line"), x: [-3.3, 3.3], y: [-2.6, 2.6], handles: H, onDrag: () => all(), draw: (p) => p.line([[H.z.p[0], -2.6], [H.z.p[0], 2.6]], "bl") + p.line([[-PI, H.z.p[1]], [PI, H.z.p[1]]], "r") });
  right = plane(L, spot[1], { title: tx("$f(z)$, with the images of both lines"), label: tx("An ellipse and a hyperbola crossing at f(z)"), x: [-5, 5], y: [-3.94, 3.94], draw: (p) => { const f = M[which()].f, z = H.z.p; return p.line(span(120, (t) => f([z[0], (t - 0.5) * 5.6])), "bl") + p.line(span(160, (t) => f([-PI + TAU * t, z[1]])), "r") + p.dot([1, 0], 4, "fk") + p.dot([-1, 0], 4, "fk") + p.dot(w(), 8, "fk"); } });
  function all() {
    if (!right) return; left.draw(); right.draw(); const z = H.z.p, v = w(), S = which() === 0, [x, y] = z, A = S ? Math.sin(x) : Math.cos(x), B = S ? Math.cos(x) : -Math.sin(x);
    L.show([["f(z)", cx(v, 3)], ["|f(z)|", num(abs(v), 3)], [tx("Another solution"), cx(S ? [(x >= 0 ? PI : -PI) - x, -y] : [-x, -y], 3)]], Math.abs(y) < 0.02 ? tx("On the real axis the ellipse is squashed flat, so the value stays between −1 and 1.") : tx("Off the real axis the value is not trapped between −1 and 1. Its size grows like half of e to the |y|."), [
      `${M[which()].n}(x + iy) = ${S ? "sin x cosh y + i cos x sinh y" : "cos x cosh y − i sin x sinh y"}`, `= ${num(A, 3)} × ${num(Math.cosh(y), 3)} + i (${num(B, 3)} × ${num(Math.sinh(y), 3)})`, `= ${r_(cx(v, 3))}`]);
  }
  all();
}

export const curveOf = (m, n, a) => (t) => add(cis(m * t), cis(n * t, a));
export function winding() {
  const L = lab($("f-winding")), [host] = L.panes(1), H = { z: { p: [0.2, 0.1], label: "z₀", word: tx("the point"), cls: "fk" } }; host.id = "p-win"; let m, n, a;
  const turns = (z) => { const g = curveOf(m(), n(), a()); let s = 0, near0 = Infinity, was = sub(g(0), z); for (let i = 1; i <= 720; i++) { const v = sub(g((TAU * i) / 720), z); s += arg(div(v, was)); near0 = Math.min(near0, abs(v)); was = v; } return near0 < 0.02 ? NaN : Math.round(s / TAU); };
  L.goals([
    [tx("Find a point that the curve goes round exactly twice."), () => Math.abs(turns(H.z.p)) === 2],
    [tx("Make the winding number round 0 equal to −3."), () => abs(H.z.p) < 0.03 && turns(H.z.p) === -3],
    [tx("Find a point less than 1 from the origin with winding number 0."), () => abs(H.z.p) < 1 && turns(H.z.p) === 0],
  ]);
  const p = plane(L, host, { label: tx("A closed curve and a point"), x: [-3.2, 3.2], y: [-2.6, 2.6], handles: H, draw(p) {
    if (!a) return ""; const g = curveOf(m(), n(), a()), w = turns(H.z.p), path = span(480, (t) => g(TAU * t));
    L.show([[tx("Winding number"), Number.isNaN(w) ? tx("on the curve") : num(w, 0)], [tx("Total angle swept"), Number.isNaN(w) ? "–" : num(w * 360, 0) + "°"], [m_("\\oint\\frac{dz}{z-z_0}"), Number.isNaN(w) ? tx("undefined") : w ? num(w * TAU, 3) + "i" : "0"]], tx("Watch the arrow from z₀ to the moving point. Its full turns, anticlockwise positive, are the winding number."), [`∮ dz/(z − z₀) = 2πi × ${Number.isNaN(w) ? "?" : r_(num(w, 0))}`, tx("The number can change only when the point crosses the curve.")]);
    return p.line(path, "r", "Z") + [0.03, 0.28, 0.53, 0.78].map((t) => p.arrow(g(TAU * t), g(TAU * (t + 0.02)), "r", 14)).join("") + p.arrow(H.z.p, g(TAU * 0.1), "bl", 10);
  } });
  m = L.slide("wim", tx("Turns of the big circle"), [-3, 3, 1, 1], () => p.draw(), { d: 0 }); n = L.slide("win", tx("Turns of the small circle"), [-4, 4, 1, 3], () => p.draw(), { d: 0 }); a = L.slide("wia", tx("Size of the small circle"), [0, 1.6, 0.05, 0.8], () => p.draw());
  p.draw();
}

export const trigInt = (a, b, n) => { const s = Math.sqrt(a * a - b * b), r = (a - s) / b; return { s, r, v: (TAU * r ** n) / s }; };
export function trigint() {
  const L = lab($("f-trigint")), [one, two] = L.panes(2); let a, b, n = null;
  const ok = () => a() > b() + 1e-9, st = () => trigInt(a(), b(), n());
  const left = plane(L, one, { title: tx("The unit circle and the poles"), label: tx("Unit circle with one pole inside and one outside"), x: [-1.6, 3.2], y: [-2.1, 2.1], draw: (p) => { if (!n) return ""; const q = ok() ? st().r : 1; return p.circle([0, 0], 1, "sh") + p.circle([0, 0], 1, "r") + p.arrow([1, 0], [0.99, 0.1], "r", 14) + p.cross([q, 0]) + p.text([q, 0], tx("inside"), 0, 24, "b", "middle") + (1 / q < 3.1 && ok() ? p.cross([1 / q, 0], "ax") + p.text([1 / q, 0], tx("outside"), 0, -14, "", "middle") : ""); } });
  const right = graph(two, { title: tx("The real integral as an area"), label: tx("Graph of the integrand over one full turn"), x: [0, TAU], y: [0, 1], tall: 0.875, draw(g) { if (!n || !ok()) return ""; const f = (t) => Math.cos(n() * t) / (a() - b() * Math.cos(t)), top = 1 / (a() - b()); g.y = [n() ? -top * 0.55 : 0, top * 1.05]; const pts = span(240, (t) => [TAU * t, f(TAU * t)]); return g.line([[0, 0], ...pts, [TAU, 0]], "sh", "Z") + g.line(pts, "r") + g.line([[0, 0], [TAU, 0]], "ax") + g.text(0, 0, "0", 0, 18) + g.text(TAU, 0, "2π", 0, 18, "", "end") + g.text(0, top, num(top, 2), -6, 5, "", "end"); } });
  function all() {
    if (!n) return; left.draw(); right.draw(); if (!ok()) return L.show([[tx("Value by residues"), tx("undefined")], [tx("Value by adding slices"), tx("undefined")]], tx("When b reaches a, the poles sit on the circle and the integrand blows up. Keep a larger than b."));
    const q = st(), sum = span(719, (t) => Math.cos(n() * TAU * t * (719 / 720)) / (a() - b() * Math.cos(TAU * t * (719 / 720)))).reduce((x, y) => x + y) * (TAU / 720);
    L.show([[tx("Value by residues"), num(q.v, 4)], [tx("Value by adding slices"), num(sum, 4)], [tx("Pole inside"), num(q.r, 3)], [tx("Pole outside"), num(1 / q.r, 3)]], tx("The two poles are r and 1/r, so exactly one of them is inside the circle, and it alone sets the answer."), [
      `z = e<sup>iθ</sup>: cos θ = (z + 1/z)/2, dθ = dz/(iz)`, `r = (a − √(a² − b²))/b = (${num(a())} − ${num(q.s, 3)})/${num(b())} = ${z_(num(q.r, 3))}`, `2π rⁿ/√(a² − b²) = 2π × ${num(q.r, 3)}<sup>${n()}</sup>/${num(q.s, 3)} = ${r_(num(q.v, 4))}`]);
  }
  a = L.slide("tia", "$a$", [0.6, 10, 0.05, 5], () => all()); b = L.slide("tib", "$b$", [0.5, 9, 0.05, 4], () => all()); n = L.slide("tin", "$n$", [0, 6, 1, 2], () => all(), { d: 0 });
  L.goals([
    [tx("With $n=0$, make the integral equal to $\\pi$."), () => n() === 0 && ok() && near(st().v, PI, 0.01)],
    [tx("Bring the two poles within 0.2 of each other without letting them meet."), () => ok() && 1 / st().r - st().r < 0.2],
    [tx("Keep $a=5$ and $b=4$. Which $n$ halves the $n=0$ value twice?"), () => near(a(), 5, 1e-6) && near(b(), 4, 1e-6) && n() === 2],
  ]);
  all();
}

export const twoPole = (s, w, t) => (Math.abs(w) < 1e-6 ? t * Math.exp(s * t) : (Math.exp(s * t) * Math.sin(w * t)) / w);
export function laplace() {
  const L = lab($("f-laplace")), [one, two] = L.panes(2), H = { s: { p: [-0.3, 2], label: "s₁", word: tx("the pole"), cls: "fr" } }; one.id = "p-lap"; H.s.fix = (z) => [z[0], Math.abs(z[1]) < 0.06 ? 0 : Math.abs(z[1])];
  let right = null;
  const left = plane(L, one, { title: tx("Poles of $F(s)$"), label: tx("The s-plane with a pair of poles"), x: [-2, 1.2], y: [-3.4, 3.4], handles: H, onDrag: () => all(), draw: (p) => p.line([[0, -3.4], [0, 0], [0, 3.4]], "k th") + p.cross(H.s.p) + p.cross([H.s.p[0], -H.s.p[1]]) });
  right = graph(two, { title: tx("The signal $f(t)$"), label: tx("The signal as a function of time"), x: [0, 10], y: [-1.2, 1.2], tall: 1.5, xs: [0, 5, 10], draw(g) { const [s, w] = H.s.p, pts = span(400, (t) => [10 * t, twoPole(s, w, 10 * t)]), top = Math.min(12, Math.max(0.3, ...pts.map((q) => Math.abs(q[1])))) * 1.1; g.y = [-top, top]; g.ys = [0]; return (w ? g.line(pts.map(([t]) => [t, Math.exp(s * t) / w]), "ax da") + g.line(pts.map(([t]) => [t, -Math.exp(s * t) / w]), "ax da") : "") + g.line(pts, "r") + g.text(0, top, num(top, 1), -4, 12, "", "end"); } });
  L.goals([
    [tx("Make $F(s)=1/(s^2+4)$, a steady wave."), () => near(H.s.p, [0, 2], 0.03)],
    [tx("Make a signal that swings with growing size."), () => H.s.p[0] > 0.05 && H.s.p[1] > 0.1],
    [tx("Join the two poles into a double pole to the left of 0."), () => H.s.p[1] === 0 && H.s.p[0] < -0.05],
  ]);
  function all() {
    if (!right) return; left.draw(); right.draw(); const [s, w] = H.s.p, S = num(s), W = num(w);
    L.show([[tx("Growth rate"), S], [tx("Time for one swing"), w ? num(TAU / w) : tx("no swing")], [tx("Time to shrink to 37%"), s < -0.005 ? num(-1 / s) : tx("never")]], s > 0.005 ? tx("Poles to the right of the imaginary axis: the signal grows without limit.") : s > -0.005 ? tx("Poles on the imaginary axis: the swing neither grows nor fades.") : tx("Poles to the left of the imaginary axis: the signal dies away. Further left means faster."), [
      `F(s) = 1/((s − ${s < 0 ? `(${S})` : S})² + ${num(w * w)})`, w ? `Res(e<sup>st</sup>F, s₁) = e<sup>s₁t</sup>/(2i·${W}), &nbsp;Res(e<sup>st</sup>F, s̄₁) = −e<sup>s̄₁t</sup>/(2i·${W})` : tx("A double pole: differentiate e<sup>st</sup> in s, which brings down a factor t."), `f(t) = ${r_(w ? `e<sup>${S}t</sup> sin(${W}t)/${W}` : `t·e<sup>${S}t</sup>`)}`]);
  }
  all();
}

export function fourier() {
  const L = lab($("f-fourier")), [one, two] = L.panes(2); let a, xi, b = null;
  const val = (s) => Math.exp(-TAU * a() * s), f = (z) => div([a() / PI, 0], add([a() * a(), 0], mul(z, z)));
  const bound = () => { let s = 0; for (let i = 0; i < 1600; i++) { const u = ((i + 0.5) / 1600 - 0.5) * PI, x = Math.tan(u); s += (abs(f([x, -b()])) * (1 + x * x) * PI) / 1600; } return s; };
  const left = plane(L, one, { title: tx("Shift the line of integration"), label: tx("The line of integration and the two poles"), x: [-2, 2], y: [-2, 2], draw: (p) => (b ? p.line([[-2, 0], [2, 0]], "bl") + p.arrow([-0.8, 0], [-0.8, -b()], "ax", 8) + p.line([[-2, -b()], [2, -b()]], "r") + p.arrow([1.2, -b()], [1.3, -b()], "r", 13) + p.cross([0, a()]) + p.cross([0, -a()]) + p.text([0, -a()], "−ia", 12, 5, "b") : "") });
  const right = graph(two, { title: tx("The transform $\\hat f(\\xi)$"), label: tx("The transform and the bound from the shifted line"), x: [0, 2], y: [0, 1.05], tall: 1, xs: [0, 1, 2], ys: [0, 0.5, 1], draw(g) { if (!b) return ""; const B = b() < a() - 1e-6 ? bound() : NaN; return (B < 1e3 ? g.line(span(80, (t) => [2 * t, B * Math.exp(-TAU * b() * 2 * t)]), "ax da") : "") + g.line(span(100, (t) => [2 * t, val(2 * t)]), "r") + g.dot(xi(), val(xi()), 7, "fr"); } });
  L.goals([
    [tx("Move the line past the pole and see what the residue has to supply."), () => b() > a() + 0.01],
    [tx("Without crossing the pole, find a line whose bound is below 0.05 at $\\xi=1$."), () => near(xi(), 1, 1e-6) && b() < a() - 1e-6 && bound() * Math.exp(-TAU * b()) < 0.05],
    [tx("Choose $a$ so that $\\hat f(1)$ is one half."), () => near(xi(), 1, 1e-6) && near(val(1), 0.5, 0.02)],
  ]);
  function all() {
    if (!b) return; left.draw(); right.draw(); const v = val(xi()), over = b() > a() + 1e-6, on = Math.abs(b() - a()) <= 1e-6, B = over || on ? 0 : bound();
    L.show([[tx("Integral along the red line"), on ? tx("undefined") : over ? "0" : num(v, 4)], [tx("Picked up at the pole"), over ? num(v, 4) : "0"], [m_("\\hat f(\\xi)"), num(v, 4)], [tx("Bound from this line"), over || on ? "–" : num(B * Math.exp(-TAU * b() * xi()), 4)]], on ? tx("The line runs through the pole, so the integral has no value.") : over ? tx("Past the pole nothing is left below, so the line gives 0 and the residue gives the whole transform.") : tx("Until it meets the pole, the line can move freely. The lower it goes, the faster the decay it proves."), [
      `|e<sup>−2πi(x−ib)ξ</sup>| = e<sup>−2πbξ</sup> = ${num(Math.exp(-TAU * b() * xi()), 4)}`, `Res = −e<sup>−2πaξ</sup>/(2πi)`, `f̂(${num(xi())}) = e<sup>−2π × ${num(a())} × ${num(xi())}</sup> = ${r_(num(v, 4))}`]);
  }
  a = L.slide("foa", tx("Pole distance $a$"), [0.1, 1.5, 0.01, 0.6], () => all()); xi = L.slide("fox", tx("Frequency $\\xi$"), [0, 2, 0.05, 0.5], () => all()); b = L.slide("fob", tx("Drop of the line $b$"), [0, 1.9, 0.05, 0.3], () => all());
  all();
}

export const sineProduct = (x, N) => { let p = PI * x; for (let n = 1; n <= N; n++) p *= 1 - (x * x) / (n * n); return p; };
export function entire() {
  const L = lab($("f-entire")), [host] = L.panes(1); let N, x = null; const s = () => Math.sin(PI * x()), v = () => sineProduct(x(), N());
  const g = graph(host, { title: tx("$\\sin\\pi x$ built from its zeros"), label: tx("The sine and the product with N factors"), x: [-4, 4], y: [-2.2, 2.2], tall: 0.6, xs: [-4, -3, -2, -1, 0, 1, 2, 3, 4], ys: [-2, -1, 0, 1, 2], draw: (g) => (x ? g.line(span(320, (t) => [8 * t - 4, Math.sin(PI * (8 * t - 4))]), "bl") + g.line(span(320, (t) => [8 * t - 4, sineProduct(8 * t - 4, N())]), "r") + g.dot(x(), s(), 6, "fb") + g.dot(x(), v(), 7, "fr") : "") });
  L.goals([
    [tx("At $x=0.5$, use enough factors to come within 1% of the sine."), () => near(x(), 0.5, 1e-6) && Math.abs(v() / s() - 1) < 0.01],
    [tx("Do the same at $x=1.5$. It takes about nine times as many."), () => near(x(), 1.5, 1e-6) && Math.abs(v() / s() - 1) < 0.01],
    [tx("With 2 factors, find a zero of the sine that the product misses."), () => N() === 2 && Math.abs(x()) > 2.5 && Math.abs(s()) < 1e-6],
  ]);
  function all() { if (!x) return; g.draw(); const e = v() / s(); L.show([[tx("Product so far"), num(v(), 4)], [tx("sin πx"), num(s(), 4)], [tx("Product ÷ sine"), Math.abs(s()) < 1e-6 ? tx("undefined") : num(e, 4)]], tx("Each factor adds the zeros at n and −n. Near 0 a few factors are enough. Further out it takes more."), [`πx = ${num(PI * x(), 4)}`, ...[1, 2, 3].filter((n) => n <= N()).map((n) => `1 − x²/${n * n} = ${num(1 - (x() * x()) / (n * n), 4)}`), `${N() > 3 ? "… " : ""}N = ${N()}: ${r_(num(v(), 4))}`]); }
  N = L.slide("enn", tx("Number of factors $N$"), [0, 300, 1, 3], () => all(), { d: 0 }); x = L.slide("enx", "$x$", [-4, 4, 0.05, 0.5], () => all());
  all();
}

export function gamma() {
  const L = lab($("f-gamma")), [host] = L.panes(1), H = { s: { p: [2.5, 1], label: "s", cls: "fk" } }; host.id = "p-gam";
  L.goals([
    [tx("Find the $s$ with $\\Gamma(s)=\\sqrt\\pi\\approx1.772$ halfway between 0 and 1."), () => near(H.s.p, [0.5, 0], 0.02)],
    [tx("Stand on a pole other than 0."), () => H.s.p[0] < -0.5 && near(H.s.p, [Math.round(H.s.p[0]), 0], 0.02)],
    [tx("On the line $\\operatorname{Re}s=\\tfrac12$, make $|\\Gamma(s)|$ smaller than 0.1."), () => near(H.s.p[0], 0.5, 0.01) && abs(F.gamma(H.s.p)) < 0.1],
  ]);
  const p = plane(L, host, { label: tx("The gamma function in colour"), x: [-4.6, 4.6], y: [-2.8, 2.8], under: true, handles: H, draw(p) {
    const s = H.s.p, G = F.gamma(s), pole = s[0] < 0.5 && near(s, [Math.round(s[0]), 0], 1e-3), n = Math.max(0, Math.ceil(-s[0]) + (s[0] <= 0 ? 1 : 0)), up = F.gamma(add(s, [n, 0])), other = F.gamma(sub([1, 0], s));
    L.show([["Γ(s)", pole ? "∞" : cx(G, 4)], ["|Γ(s)|", pole ? "∞" : word(abs(G), 4)], ["Γ(s)Γ(1 − s)", pole || abs(other) > 1e9 ? "∞" : cx(mul(G, other), 3)], ["π/sin πs", pole || abs(C.sin(sc(s, PI))) < 1e-9 ? "∞" : cx(div([PI, 0], C.sin(sc(s, PI))), 3)]], pole ? tx("A simple pole. Γ has one at 0 and at every negative integer, and no zeros anywhere.") : s[0] > 0 ? tx("Here the integral converges and gives the value directly.") : tx("Here the integral diverges. The value comes from stepping back from the right half-plane."), n ? [`Γ(s + ${n}) = ${z_(cx(up, 4))}`, tx`Divide by s${n > 1 ? "(s + 1)" : ""}${n > 2 ? "…" : ""}${n > 2 ? `(s + ${n - 1})` : ""}`, `Γ(s) = ${r_(pole ? "∞" : cx(G, 4))}`] : [`Γ(s) = ∫<sub>0</sub><sup>∞</sup> e<sup>−t</sup> t<sup>s−1</sup> dt = ${r_(cx(G, 4))}`]);
    return tint(p, F.gamma, "g", 260);
  } });
}

export function zeta() {
  const L = lab($("f-zeta")), [one, two] = L.panes(2); let s, t = null; const z = () => [s(), t()], v = () => F.zeta(z()), pole = () => near(z(), [1, 0], 1e-6);
  const left = plane(L, one, { title: tx("$s$, coloured by $\\zeta(s)$"), label: tx("The zeta function in colour near s"), x: [-2, 3], y: [-3, 3], axes: false, under: true, draw(p) { if (!t) return ""; const y0 = t(), at = (q) => [q[0], q[1] - y0]; return tint(p, (q) => F.zeta([q[0], q[1] + y0]), y0.toFixed(3), 64) + p.line([[0, -3], [0, 3]], "k th da") + p.line([[1, -3], [1, 3]], "k th da") + p.line([[s(), -3], [s(), 0]], "k") + p.dot(at(z()), 8, "fk"); } });
  const right = plane(L, two, { title: tx("$\\zeta(s)$ as $t$ grows from 0"), label: tx("The path of zeta along a vertical line"), x: [-2.5, 4], y: [-3.9, 3.9], draw(p) { if (!t) return ""; const n = Math.max(2, Math.ceil(t() * 8)), pts = span(n, (q) => F.zeta([s(), q * t()])).filter((w) => abs(w) < 40); return p.line(pts, "r") + p.dot([0, 0], 5, "fk") + (pole() ? "" : p.dot(v(), 8, "fr")); } });
  L.goals([
    [tx("On the line $\\sigma=\\tfrac12$, find the first zero, just above $t=14$."), () => near(s(), 0.5, 1e-6) && near(t(), F.ZEROS[0], 0.03)],
    [tx("Find another zero on the same line."), () => near(s(), 0.5, 1e-6) && F.ZEROS.slice(1).some((g) => near(t(), g, 0.03))],
    [tx("Show Euler’s value, $\\zeta(2)=\\pi^2/6$."), () => near(s(), 2, 1e-6) && t() === 0],
  ]);
  function all() {
    if (!t) return; left.draw(); right.draw(); const w = v(), r = abs(w);
    L.show([["ζ(s)", pole() ? "∞" : cx(w, 4)], ["|ζ(s)|", pole() ? "∞" : num(r, 4)], ["s", cx(z(), 2)]], pole() ? tx("s = 1 is the only pole.") : r < 0.03 ? tx("A zero. The path runs through the origin here.") : s() > 1 ? tx("To the right of 1 the sum over n converges, and so does the product over primes, so there are no zeros.") : s() === 1 ? tx("On this edge ζ is never 0. The prime number theorem rests on that fact.") : tx("Inside the strip the sum diverges, and ζ is defined by continuation."), s() > 1 ? [`1 + 2<sup>−s</sup> + 3<sup>−s</sup> + 4<sup>−s</sup> + …`, `|2<sup>−s</sup>| = ${num(2 ** -s(), 4)}, |3<sup>−s</sup>| = ${num(3 ** -s(), 4)}`] : [`(1 − 2<sup>1−s</sup>) ζ(s) = 1 − 2<sup>−s</sup> + 3<sup>−s</sup> − 4<sup>−s</sup> + …`, tx("The signs make this sum converge for every s with positive real part.")]);
  }
  s = L.slide("zes", tx("Real part $\\sigma$"), [0, 2.5, 0.05, 0.5], () => all()); t = L.slide("zet", tx("Imaginary part $t$"), [0, 40, 0.01, 10], () => all());
  all();
}

export function primes() {
  const L = lab($("f-primes")), [host] = L.panes(1); let N, x = null; const wave = (q) => F.psiWave(q, N());
  const steps = () => { const out = [[2, 0]]; let was = 0; for (let n = 2; n <= 60; n++) { const v = F.psi(n); out.push([n, was], [n, v]); was = v; } return out; };
  const g = graph(host, { title: tx("$\\psi(x)$ and the wave built from the zeros of $\\zeta$"), label: tx("The prime staircase and its approximation"), x: [2, 60], y: [0, 62], tall: 0.6, xs: [10, 20, 30, 40, 50, 60], ys: [0, 20, 40, 60], draw: (g) => (x ? g.line([[2, 2], [60, 60]], "ax da") + g.line(steps(), "bl") + g.line(span(640, (t) => [2 + 58 * t, wave(2 + 58 * t)]), "r") + g.dot(x(), F.psi(x()), 6, "fb") + g.dot(x(), wave(x()), 7, "fr") : "") });
  const kind = (n) => { const p = F.PRIMES.find((q) => n % q === 0); let m = n, k = 0; while (p && m % p === 0) { m /= p; k++; } return m === 1 ? [p, k] : null; };
  L.goals([
    [tx("Use all 30 zeros and see the wave find the jumps."), () => N() === 30],
    [tx("Stop on a jump caused by a power of a prime, not by a prime."), () => Number.isInteger(x()) && kind(x())?.[1] > 1],
    [tx("Use no zeros at all. What is left is almost the straight line $x$."), () => N() === 0],
  ]);
  function all() {
    if (!x) return; g.draw(); const X = x(), n = Math.round(X), k = Math.abs(X - n) < 0.05 ? kind(n) : null, pi = F.PRIMES.filter((p) => p <= X).length;
    L.show([["ψ(x)", num(F.psi(X), 3)], [tx("From the zeros"), num(wave(X), 3)], [tx("Primes up to x"), String(pi)], ["x / ln x", num(X / Math.log(X), 2)]], k ? tx`${n} is ${k[1] > 1 ? `${k[0]}<sup>${k[1]}</sup>` : tx("prime")}, so ψ jumps by ln ${k[0]} = ${num(Math.log(k[0]), 3)}.`.replace(/<\/?sup>/g, (m) => (m === "<sup>" ? "^" : "")) : tx("Between prime powers ψ is flat. The wave tries to be flat there too, and more zeros help it."), [`x = ${num(X, 1)}`, `− ln 2π − ½ ln(1 − x⁻²) = ${num(-Math.log(TAU) - 0.5 * Math.log(1 - 1 / (X * X)), 3)}`, tx`Waves from ${N()} pairs of zeros: ${num(wave(X) - F.psiWave(X, 0), 3)}`, tx`Total: ${r_(num(wave(X), 3))}, against ψ(x) = ${z_(num(F.psi(X), 3))}`]);
  }
  N = L.slide("prn", tx("Pairs of zeros used"), [0, 30, 1, 5], () => all(), { d: 0 }); x = L.slide("prx", "$x$", [2, 60, 0.1, 20.5], () => all(), { d: 1 });
  all();
}

export function mobius() {
  const L = lab($("f-mobius")), which = L.pick("mob", [tx("Disc to itself"), tx("One over z")], () => build(), tx("the map")), spot = L.panes(2); let H, left, right, t, r;
  const inD = (z) => (abs(z) > 0.93 ? cis(arg(z), 0.93) : z), psi = (z, a, u = 0) => mul(cis(u), div(sub(a, z), sub([1, 0], mul([a[0], -a[1]], z)))), far = (z, w) => abs(div(sub(z, w), sub([1, 0], mul([w[0], -w[1]], z))));
  const f = (z) => psi(z, H.a.p, t() * RAD), circle = () => { const c = H.c.p, q = abs(c) ** 2 - r() ** 2; return Math.abs(q) < 0.012 ? null : { c: [c[0] / q, -c[1] / q], r: Math.abs(r() / q) }; };
  L.goals([
    [tx("In the disc, send $z$ to the centre."), () => which() === 0 && abs(f(H.z.p)) < 0.02],
    [tx("In the disc, turn the picture so that $f(z)$ is a positive real number."), () => which() === 0 && abs(f(H.z.p)) > 0.05 && Math.abs(arg(f(H.z.p))) < 0.03],
    [tx("With $1/z$, turn the circle into a straight line."), () => which() === 1 && !circle()],
  ]);
  function build() {
    L.clear(); t = r = right = null; const one = which() === 0; spot[0].id = "p-mob" + which();
    H = one ? { a: { p: [0.5, 0.2], label: "a", cls: "fk", fix: inD }, z: { p: [-0.3, 0.4], label: "z", cls: "fr", fix: inD }, w: { p: [0.1, -0.5], label: "w", cls: "fb", fix: inD } } : { c: { p: [1.2, 0.5], label: "c", word: tx("the centre"), cls: "fb" } };
    const grid = [...span(8, (s) => span(180, (u) => cis(TAU * u, 0.12 + 0.11 * s * 8 * 0.98))), ...span(11, (s) => span(30, (u) => cis((TAU * s * 11) / 12, 0.999 * u)))];
    left = plane(L, spot[0], { title: "$z$", label: tx("The region before the map"), x: one ? [-1.2, 1.2] : [-3, 3], y: one ? [-1.2, 1.2] : [-3, 3], step: one ? 0.5 : 1, handles: H, onDrag: () => all(), draw: (p) => (one ? grid.map((g, i) => p.line(g, (i < 9 ? "bl" : "r") + " th")).join("") + p.circle([0, 0], 1, "k") + p.line([H.z.p, H.w.p], "k da") : r ? p.circle([0, 0], 1, "ax da") + p.circle(H.c.p, r(), "shb") + p.circle(H.c.p, r(), "bl") + p.cross([0, 0]) : "") });
    if (one) t = L.slide("mot", tx("Turn"), [-180, 180, 5, 0], () => all(), { d: 0, unit: "°" }); else r = L.slide("mor", tx("Radius"), [0.1, 2.5, 0.05, 0.8], () => all());
    right = plane(L, spot[1], { title: "$f(z)$", label: tx("The region after the map"), x: one ? [-1.2, 1.2] : [-3, 3], y: one ? [-1.2, 1.2] : [-3, 3], step: one ? 0.5 : 1, draw(p) {
      if (one) { const a = f(H.z.p), b = f(H.w.p); return grid.map((g, i) => p.line(g.map(f), (i < 9 ? "bl" : "r") + " th")).join("") + p.circle([0, 0], 1, "k") + p.line([a, b], "k da") + p.dot(a, 7, "fr") + p.dot(b, 7, "fb") + p.dot(f(H.a.p), 5, "fk"); }
      const q = circle(), n = arg(H.c.p); return p.circle([0, 0], 1, "ax da") + (q ? p.circle(q.c, q.r, "r") : p.line([-1, 1].map((s) => add(cis(-n, 1 / (2 * r())), cis(-n + PI / 2, 9 * s))), "r"));
    } });
    left.draw(); all();
  }
  function all() {
    if (!right) return; left.draw(); right.draw();
    if (which() === 0) { const a = f(H.z.p), b = f(H.w.p); L.show([["f(z)", cx(a, 3)], ["f(w)", cx(b, 3)], [tx("Distance rule before"), num(far(H.z.p, H.w.p), 4)], [tx("Distance rule after"), num(far(a, b), 4)]], tx("The point a goes to the centre. The disc’s own distance between z and w never changes."), [`f(z) = e<sup>iθ</sup>(a − z)/(1 − āz) = ${r_(cx(a, 3))}`, `|z − w| / |1 − w̄z| = ${num(far(H.z.p, H.w.p), 4)}`]); }
    else { const q = circle(), d = abs(H.c.p); L.show([[tx("Centre’s distance from 0"), num(d, 3)], [tx("Image"), q ? tx("a circle") : tx("a straight line")], [tx("Image radius"), q ? num(q.r, 3) : tx("infinite")]], !q ? tx("The circle passes through 0, and 0 goes to infinity, so the image is a line.") : d < r() ? tx("0 is inside the circle, so the inside is sent to the outside.") : tx("Circles go to circles, but the centre does not go to the centre."), [`|c|² − r² = ${num(d * d - r() ** 2, 3)}`, q ? `r / | |c|² − r² | = ${r_(num(q.r, 3))}` : tx("The circle meets 0, so there is nothing to divide by.")]); }
  }
  build();
}

export function polygons() {
  const L = lab($("f-polygons")), [one, two] = L.panes(2), K = ["k", "r", "bl"]; let m, A = [], n = null;
  const ang = () => A.map((g) => g()), far = () => 360 - ang().reduce((x, y) => x + y), ok = () => far() >= 15 - 1e-9;
  const shape = () => { const P = F.christoffel([-1, m(), 1], ang().map((q) => 1 - q / 180)), xs = P.pts.map((q) => q[0]), ys = P.pts.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), k = 2.9 / Math.max(w, h, 1e-9), mid = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], put = (z) => sc(sub(z, mid), k); return { pts: P.pts.map(put), corner: P.corner.map(put), end: put(P.end) }; };
  const left = plane(L, one, { title: tx("Edge of the half-plane"), label: tx("The real line with three marked points"), x: [-2.1, 2.1], y: [-2.1, 2.1], draw: (p) => (n ? p.line([[-2.1, 0], [2.1, 0], [2.1, 2.1], [-2.1, 2.1]], "shb", "Z") + [[-2.1, -1], [-1, m()], [m(), 1], [1, 2.1]].map(([a, b], i) => p.line([[a, 0], [b, 0]], K[i % 3])).join("") + [-1, m(), 1].map((x, i) => p.dot([x, 0], 6, "fk") + p.text([x, 0], String(i + 1), 0, 24, "b", "middle")).join("") : "") });
  const right = plane(L, two, { title: tx("The polygon it becomes"), label: tx("Image of the real line"), x: [-2.1, 2.1], y: [-2.1, 2.1], axes: false, step: 9, draw(p) { if (!n || !ok()) return ""; const s = shape(); return p.line(s.pts, "sh", "Z") + p.line([s.corner[2], s.end, s.corner[0]], "k") + p.line([s.corner[0], s.corner[1]], "r") + p.line([s.corner[1], s.corner[2]], "bl") + s.corner.map((z, i) => p.dot(z, 6, "fk") + p.text(z, String(i + 1), 10, -10, "b")).join("") + (Math.abs(far() - 180) > 0.5 ? p.dot(s.end, 6, "fr") + p.text(s.end, "∞", 10, -10, "b") : ""); } });
  function all() {
    if (!n) return; left.draw(); right.draw(); if (!ok()) return L.show([[tx("Angle at ∞"), num(far(), 0) + "°"]], tx("The three angles add up to too much, so the fourth corner runs off to infinity. Make one smaller."));
    const s = shape(), a = ang(), S = [abs(sub(s.corner[0], s.corner[1])), abs(sub(s.corner[1], s.corner[2]))], flat = Math.abs(far() - 180) < 0.5;
    L.show([[tx("Angle at ∞"), num(far(), 0) + "°"], [tx("Shape"), flat ? tx("triangle") : tx("four corners")], [tx("Side 1–2 ÷ side 2–3"), num(S[0] / S[1], 3)]], flat ? tx("At 180° the corner at infinity is not a corner, so the shape is a triangle.") : tx("The angles fix the corners. The position of point 2 decides how long the sides are."), [
      `f′(z) = (z + 1)<sup>−${num(1 - a[0] / 180)}</sup> (z ${m() < 0 ? "+" : "−"} ${num(Math.abs(m()))})<sup>−${num(1 - a[1] / 180)}</sup> (z − 1)<sup>−${num(1 - a[2] / 180)}</sup>`, tx`Each time x passes a marked point, the direction of travel turns by 180° − angle: ${a.map((q) => 180 - q + "°").join(", ")}`, `360° − ${a.map((q) => q + "°").join(" − ")} = ${r_(far() + "°")}`]);
  }
  A = [1, 2, 3].map((i) => L.slide("po" + i, tx`Angle at point ${i}`, [20, 160, 5, 90], () => all(), { d: 0, unit: "°" })); n = m = L.slide("pom", tx("Position of point 2"), [-0.97, 0.97, 0.01, 0.3], () => all());
  L.goals([
    [tx("Make a square."), () => ok() && ang().every((q) => q === 90) && Math.abs(m()) < 1e-6],
    [tx("Make a triangle with three equal angles."), () => ang().every((q) => q === 60)],
    [tx("Keep the four right angles and make one side twice as long as its neighbour."), () => { if (!ok() || !ang().every((q) => q === 90)) return false; const s = shape(), q = abs(sub(s.corner[0], s.corner[1])) / abs(sub(s.corner[1], s.corner[2])); return near(q, 2, 0.06) || near(1 / q, 2, 0.06); }],
  ]);
  all();
}

export function elliptic() {
  const L = lab($("f-elliptic")), [host] = L.panes(1), H = { t: { p: [0.2, 1], label: "τ", cls: "fb", fix: (z) => [z[0], Math.max(0.35, z[1])] }, z: { p: [0.3, 0.25], label: "z", cls: "fk" } }; host.id = "p-ell";
  let W = null, key = ""; const get = () => { const k = H.t.p.join(); if (k !== key) { key = k; W = F.weier(H.t.p); } return W; };
  const half = () => { const w = get().home(H.z.p); return [[0.5, 0], [-0.5, 0], sc(H.t.p, 0.5), sc(H.t.p, -0.5), add([0.5, 0], sc(H.t.p, 0.5)), sub([0.5, 0], sc(H.t.p, 0.5)), sub(sc(H.t.p, 0.5), [0.5, 0]), sc(add([0.5, 0], sc(H.t.p, 0.5)), -1)].some((h) => near(w, h, 0.03)); };
  L.goals([
    [tx("Make the lattice square, $\\tau=i$."), () => near(H.t.p, [0, 1], 0.02)],
    [tx("Put $z$ halfway between two poles, where $\\wp'(z)=0$."), half],
    [tx("Make a lattice of equilateral triangles, $\\tau=e^{i\\pi/3}$."), () => near(H.t.p, cis(PI / 3), 0.02)],
  ]);
  const p = plane(L, host, { label: tx("The Weierstrass function in colour, with its lattice"), x: [-1.7, 1.7], y: [-1.15, 1.15], under: true, handles: H, draw(p) {
    const w = get(), z = H.z.p, t = H.t.p, v = w.p(z), d = w.d(z), d2 = mul(d, d), big = abs(v) > 1e4, cell = [[0, 0], [1, 0], add([1, 0], t), t], show = (q) => (abs(q) > 1e6 ? tx("very large") : cx(q, 2));
    const lat = []; for (let m = -4; m <= 4; m++) for (let n = -5; n <= 5; n++) lat.push(add([n, 0], sc(t, m)));
    L.show([["℘(z)", big ? tx("very large") : cx(v, 3)], ["℘(z + 1), ℘(z + τ)", big ? tx("very large") : cx(w.p(add(z, t)), 3)], ["℘′(z)²", show(d2)], ["4(℘ − e₁)(℘ − e₂)(℘ − e₃)", show(w.cubic(v))]], big ? tx("You are on a lattice point, where ℘ has a double pole.") : tx("Move z by a whole period and every number repeats. Drag τ to change the lattice."), [`e₁ = ℘(½) = ${cx(w.e[0], 3)}`, `e₂ = ℘(τ/2) = ${cx(w.e[1], 3)}`, `e₃ = ℘((1 + τ)/2) = ${cx(w.e[2], 3)}`, `e₁ + e₂ + e₃ = 0`]);
    return tint(p, w.p, key, 130) + p.line(cell, "k", "Z") + lat.filter((q) => q[0] > p.x[0] && q[0] < p.x[1] && q[1] > p.y[0] && q[1] < p.y[1]).map((q) => p.dot(q, 5, "fk")).join("");
  } });
}

export function theta() {
  const L = lab($("f-theta")), [host] = L.panes(1); let n = null;
  const d = (r) => F.divisors(n()).filter((q) => q % 4 === r).length, r2 = () => F.squares2(n()).length;
  L.goals([
    [tx("Find a number that is not a sum of two squares."), () => r2() === 0],
    [tx("Find a number with 12 ways."), () => r2() === 12],
    [tx("Find a prime with 8 ways, larger than 50."), () => n() > 50 && F.isPrime(n()) && r2() === 8],
  ]);
  const p = plane(L, host, { label: tx("Whole-number points on the circle x² + y² = n"), x: [-1.35, 1.35], y: [-1.2, 1.2], axes: false, step: 9, draw(p) {
    if (!n) return ""; const R = Math.sqrt(n()), M = Math.floor(R * 1.3), on = F.squares2(n()), all = []; if (M < 16) for (let a = -M; a <= M; a++) for (let b = -M; b <= M; b++) all.push([a / R, b / R]);
    L.show([[tx("Ways as two squares"), String(on.length)], [tx("Ways as four squares"), String(F.fourSquares(n()))], [tx("Partitions of n"), F.parts(n()).toLocaleString("en")]], on.length ? tx("Every red point is a pair (a, b) with a² + b² = n. Signs and order count as different ways.") : tx("The circle misses every whole-number point."), [
      tx`Divisors that leave 1 when divided by 4: ${d(1)}`, tx`Divisors that leave 3 when divided by 4: ${d(3)}`, `r₂(${n()}) = 4 × (${d(1)} − ${d(3)}) = ${r_(on.length)}`, ...(on.length ? [on.filter(([a, b]) => a >= b && b >= 0).map(([a, b]) => `${n()} = ${a}² + ${b}²`).join(", ")] : [])]);
    return p.line([[-1.35, 0], [1.35, 0]], "ax") + p.line([[0, -1.2], [0, 1.2]], "ax") + p.circle([0, 0], 1, "bl") + all.map((z) => p.dot(z, 2, "ax")).join("") + on.map(([a, b]) => p.line([[0, 0], [a / R, b / R]], "r th") + p.dot([a / R, b / R], 7, "fr")).join("");
  } });
  n = L.slide("thn", "$n$", [1, 200, 1, 13], () => p.draw(), { d: 0 }); p.draw();
}

export function asymptotics() {
  const L = lab($("f-asymptotics")), [host] = L.panes(1); let n = null; const ratio = () => F.stirling(n()) / F.factorial(n());
  const g = graph(host, { title: tx("The integrand of $n!$ and its bell curve"), label: tx("The integrand and a Gaussian with the same peak"), x: [0, 10], y: [0, 1.08], tall: 0.6, ys: [0, 1], draw(g) { if (!n) return ""; const s = n(), w = Math.sqrt(s); g.x = [Math.max(0, s - 4.5 * w), s + 5 * w]; const at = (t) => g.x[0] + t * (g.x[1] - g.x[0]), f = span(300, (t) => [at(t), at(t) <= 0 ? 0 : Math.exp(s * Math.log(at(t) / s) - at(t) + s)]), q = span(300, (t) => [at(t), Math.exp(-((at(t) - s) ** 2) / (2 * s))]); return g.line([[g.x[0], 0], ...f, [g.x[1], 0]], "shb", "Z") + g.line(f, "bl") + g.line(q, "r") + g.line([[s, 0], [s, 1]], "ax da") + g.text(s, 0, `t = ${num(s, s % 1 ? 1 : 0)}`, 0, 20, "b", "middle"); } });
  L.goals([
    [tx("Find the smallest whole $n$ with an error under 1%."), () => n() === 9],
    [tx("Get the error under 0.2%."), () => 1 - ratio() < 0.002],
    [tx("Use $n=1$. The estimate is already within 8%."), () => n() === 1],
  ]);
  function all() { if (!n) return; g.draw(); const e = F.factorial(n()), s = F.stirling(n()); L.show([["n!", e < 1e6 ? num(e, n() % 1 ? 3 : 0) : small(e)], [tx("Stirling’s estimate"), s < 1e6 ? num(s, 3) : small(s)], [tx("Error"), num((1 - s / e) * 100, 2) + "%"]], tx("The bigger n is, the narrower the peak is for its height, and the closer it is to a bell curve."), [`n! = ∫<sub>0</sub><sup>∞</sup> e<sup>−t</sup> tⁿ dt`, tx`The peak is at t = n, and its width is about √n = ${num(Math.sqrt(n()), 2)}`, `√(2πn) (n/e)ⁿ = ${num(Math.sqrt(TAU * n()), 3)} × ${num(n() / Math.E, 3)}<sup>${num(n(), n() % 1 ? 1 : 0)}</sup> = ${r_(s < 1e6 ? num(s, 3) : small(s))}`, tx`The next correction is a factor 1 + 1/(12n) = ${num(1 + 1 / (12 * n()), 4)}`]); }
  n = L.slide("asn", "$n$", [0.5, 60, 0.5, 4], () => all(), { d: 1 }); all();
}

export const LABS = [mapping, limits, harmonic, powers, trig, winding, trigint, laplace, fourier, entire, gamma, zeta, primes, mobius, polygons, elliptic, theta, asymptotics];
