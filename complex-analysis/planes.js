// The flat, measurable figures. Every number shown is computed from the function named beside it.
import { tx } from "./i18n.js";
import { C, TAU, num, cx, deg, small, lab, near, plane, hueOf } from "./core.js";
const $ = (id) => document.getElementById(id);
const z_ = (t) => `<b class="z">${t}</b>`, r_ = (t) => `<b class="r">${t}</b>`, par = (z, d) => `(${cx(z, d)})`;
const neg = (v, d) => (v < 0 ? `(${num(v, d)})` : num(v, d));
const circlePts = (c, r, n = 180) => Array.from({ length: n + 1 }, (_, i) => C.add(c, C.cis((i / n) * TAU, r)));
// Finite sphere picture: length r is drawn at r/(1+r), so the rim is infinity.
const squash = (w) => { const r = C.abs(w); return Number.isFinite(r) ? C.k(w, 1 / (1 + r)) : [0, 0]; };
const rim = (p) => p.circle([0, 0], 1, "k th") + p.circle([0, 0], 0.5, "ax da") + p.dot([0, 0], 3.5, "fk") + p.text([0, 0], "0", 7, 16, "b") + p.text([0.5, 0], "1", 5, 16) + p.text([0.72, 0.72], "∞", 4, -2, "b");
const LOG = { to: (v) => 10 ** v, from: (v) => Math.log10(v), d: 3 };
const big = (v) => (v >= 1e5 ? tx("over 100,000") : v < 1e-5 ? tx("under 0.00001") : v >= 100 ? Math.round(v).toLocaleString("en") : v < 0.01 ? v.toFixed(5) : v.toFixed(3));
const bigcx = (z) => { const a = C.abs(z); return a > 9999 ? tx`size ${big(a)}` : a < 0.001 ? tx`size ${big(a)}` : cx(z, 3); };

export function numbers() {
  const L = lab($("f-numbers")), [a] = L.panes(1); a.id = "p-num";
  const H = { z: { p: [1.6, 0.8], label: "z", cls: "fb" }, w: { p: [0.6, 1.1], label: "w", cls: "fk" } };
  L.goals([
    [tx("Make $zw$ land on $-2$."), () => near(C.mul(H.z.p, H.w.p), [-2, 0], 0.03)],
    [tx("Turn $z$ by exactly 90° without changing its length. Move only $w$."), () => near(H.w.p, [0, 1], 0.02)],
    [tx("Put $w$ below the real axis and make $zw$ a positive real number."), () => { const q = C.mul(H.z.p, H.w.p); return H.w.p[1] < -0.1 && q[0] > 0.1 && Math.abs(q[1]) < 0.03; }],
  ]);
  plane(L, a, {
    label: tx("Complex plane with z, w and their product"), x: [-4, 4], y: [-3, 3], handles: H,
    draw(p) {
      const z = H.z.p, w = H.w.p, q = C.mul(z, w), tz = C.arg(z), tw = C.arg(w), [x, y] = z, [u, v] = w;
      const arc = (from, to, r, cls) => p.line(Array.from({ length: 40 }, (_, i) => C.cis(from + ((to - from) * i) / 39, r)), cls);
      L.show([[tx("Length of zw"), num(C.abs(q))], [tx("Angle of zw"), deg(C.arg(q))], ["zw", cx(q)]],
        tx("The red triangle is the blue one after multiplying by z: same shape, turned and scaled."), [
          tx`Lengths multiply: ${z_(num(C.abs(z)))} × ${num(C.abs(w))} = ${r_(num(C.abs(q)))}`,
          tx`Angles add: ${z_(deg(tz))} + ${deg(tw)} = ${r_(deg(tz + tw))}${Math.abs(tz + tw) > Math.PI ? tx`, the same direction as ${deg(C.arg(q))}` : ""}`,
          tx`Real part: ${z_(num(x))} × ${neg(u)} − ${z_(neg(y))} × ${neg(v)} = ${r_(num(q[0]))}`,
          tx`Imaginary part: ${z_(num(x))} × ${neg(v)} + ${z_(neg(y))} × ${neg(u)} = ${r_(num(q[1]))}`,
        ]);
      const tri = (s, cls) => p.line([[0, 0], s([1, 0]), s(w)], cls, "Z");
      return tri((v) => v, "shb") + tri((v) => C.mul(z, v), "sh") + p.circle([0, 0], 1, "ax da") + arc(0, tz, 0.55, "bl th") + arc(tz, tz + tw, 0.75, "k th") +
        p.arrow([0, 0], z, "bl") + p.arrow([0, 0], w, "k") + p.arrow([0, 0], q, "r", 12) + (Math.abs(q[0]) < 3.9 && Math.abs(q[1]) < 2.9 ? p.text(q, "zw", 8, -8, "b") : "") + p.dot([1, 0], 3, "fk") + p.text([1, 0], "1", 4, 16);
    },
  });
}

export function derivative() {
  const L = lab($("f-derivative"));
  const F = [
    { t: "$z^2$", f: (z) => C.mul(z, z), d: (z) => C.k(z, 2), why: tx("The algebra gives exactly 2z + h. As h shrinks, only 2z is left, whatever its direction.") },
    { t: "$e^z$", f: C.exp, d: C.exp, why: tx("Shrink h and every direction settles on eᶻ.") },
    { t: "$\\bar z$", f: (z) => [z[0], -z[1]], why: tx("The quotient is h̄/h. Turn h and it turns the other way twice as far. Shrinking h does nothing.") },
    { t: "$|z|^2$", f: (z) => [z[0] ** 2 + z[1] ** 2, 0], why: tx("The quotients sit on a circle of radius |z₀|. It closes up only when z₀ = 0.") },
  ];
  const which = L.pick("dfn", F.map((o) => o.t), () => all(), tx("the function"));
  const [a, b] = L.panes(2); a.id = "p-der";
  const H = { z: { p: [0.7, 0.4], label: "z₀", cls: "fb", name: tx("Base point z0") } }, N = 24;
  const q = (h) => { const { f } = F[which()], z = H.z.p; return C.div(C.sub(f(C.add(z, h)), f(z)), h); };
  let size, dir;
  const quotients = () => Array.from({ length: N }, (_, i) => q(C.cis((i / N) * TAU, size())));
  const left = plane(L, a, {
    title: tx("Steps $h$ in 24 directions"), label: tx("Base point with steps in every direction"), x: [-2, 2], y: [-2, 2], handles: H, onDrag: () => all(),
    draw: (p) => { if (!size) return ""; const r = Math.max(size(), 0.02), t = (dir() * Math.PI) / 180; return Array.from({ length: N }, (_, i) => { const e = C.add(H.z.p, C.cis((i / N) * TAU, r)), [u, v] = p.at(e); return p.line([H.z.p, e], "ax") + `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="4" fill="${hueOf((i / N) * TAU)}"/>`; }).join("") + p.arrow(H.z.p, C.add(H.z.p, C.cis(t, r)), "r"); },
  });
  size = L.slide("dstep", tx("Step size $|h|$"), [-3, 0, 0.05, -0.3], () => all(), { ...LOG, name: tx("the step size $|h|$") });
  dir = L.slide("ddir", tx("Direction of $h$"), [0, 360, 5, 45], () => all(), { d: 0, unit: "°", name: tx("the direction of $h$") });
  const right = plane(L, b, {
    title: tx("The 24 quotients"), label: tx("Difference quotients, one per direction"), x: [-4, 4], y: [-4, 4], step: 2,
    draw: (p) => { const Q = quotients(), one = q(C.cis((dir() * Math.PI) / 180, size())); return p.line([...Q, Q[0]], "k th") + Q.map((z, i) => { const [u, v] = p.at(z); return `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="4.5" fill="${hueOf((i / N) * TAU)}"/>`; }).join("") + p.dot(one, 8, "r") + p.dot(one, 3.5, "fr"); },
  });
  const spread = () => { let s = 0; const Q = quotients(); for (const u of Q) for (const v of Q) s = Math.max(s, C.abs(C.sub(u, v))); return s; };
  L.goals([
    [tx("Use $z^2$ and get the spread of the quotients below 0.01."), () => which() === 0 && spread() < 0.01],
    [tx("Use $e^z$ and make the derivative equal to 1."), () => which() === 1 && near(H.z.p, [0, 0], 0.03)],
    [tx("Find the only point where $|z|^2$ has a derivative."), () => which() === 3 && near(H.z.p, [0, 0], 0.02)],
  ]);
  function all() {
    if (!dir) return;
    left.draw(); right.draw();
    const { f, d, why } = F[which()], z = H.z.p, h = C.cis((dir() * Math.PI) / 180, size()), g = f(C.add(z, h)), one = q(h), e = 1e-5;
    const dx = C.k(C.sub(f(C.add(z, [e, 0])), f(C.sub(z, [e, 0]))), 0.5 / e), dy = C.k(C.sub(f(C.add(z, [0, e])), f(C.sub(z, [0, e]))), 0.5 / e);
    const ok = near(dx[0], dy[1], 1e-3) && near(dy[0], -dx[1], 1e-3);
    L.show([[tx("Quotient this way"), cx(one, 3)], [tx("Spread over all 24"), num(spread(), 3)], [tx("Derivative f′(z₀)"), d ? cx(d(z), 3) : ok ? cx(dx, 3) : tx("none")]], why, [
      tx`Step: h = ${r_(cx(h, 3))}`,
      `f(z₀ + h) − f(z₀) = ${par(g, 3)} − ${par(f(z), 3)} = ${cx(C.sub(g, f(z)), 3)}`,
      tx`Divide by h: ${r_(cx(one, 3))}`,
      tx`Cauchy–Riemann: u<sub>x</sub> = ${num(dx[0])} and v<sub>y</sub> = ${num(dy[1])}; u<sub>y</sub> = ${num(dy[0])} and −v<sub>x</sub> = ${num(-dx[1])}. ${ok ? (d ? tx("Both pairs match.") : tx("Both pairs match, but only at this point.")) : tx("They don’t match.")}`,
    ]);
  }
  all();
}

export function series() {
  const L = lab($("f-series")), [a] = L.panes(1); a.id = "p-ser";
  const keys = document.createElement("div"); keys.className = "hues"; keys.style.cssText = "flex-wrap:wrap;gap:4px 14px;justify-content:flex-start;margin-top:8px"; L.pic.append(keys);
  const LV = [[tx("under 0.001"), 1], [tx("under 0.01"), 0.74], [tx("under 0.1"), 0.48], [tx("under 1"), 0.22], [tx("1 or more"), 0]];
  keys.innerHTML = `<span>${tx(tx("Error"))}:</span>` + LV.map(([t, o]) => `<span><i style="display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:5px;border:1px solid var(--rule);background:color-mix(in srgb,var(--blue) ${o * 100}%,var(--card))"></i>${t}</span>`).join("");
  const H = { c: { p: [0, 0], label: "z₀", cls: "fr", name: tx("Centre of the series") }, q: { p: [0.6, 0.35], label: "z", cls: "fk", name: tx("Test point") } };
  const near0 = () => { const c = H.c.p; return Math.min(Math.hypot(c[0], c[1] - 1), Math.hypot(c[0], c[1] + 1)); }, ratio = () => C.abs(C.sub(H.q.p, H.c.p)) / near0();
  let terms, cache = {};
  const p = plane(L, a, {
    label: tx("Error of the partial sums of 1/(1+z²)"), x: [-2.4, 2.4], y: [-1.8, 1.8], handles: H, under: true,
    draw(p) {
      if (!terms) return "";
      const c = H.c.p, N = terms(), R = near0(), co = [], z = H.q.p;
      const u = C.div([1, 0], C.sub([0, 1], c)), v = C.div([1, 0], C.sub([0, -1], c));
      let pu = u, pv = v;
      for (let n = 0; n <= N; n++) { co.push(C.div(C.sub(pv, pu), [0, 2])); pu = C.mul(pu, u); pv = C.mul(pv, v); }
      const key = [c, N, p.W].join();
      if (cache.key !== key) {
        const nx = 128, ny = 96, w = p.W / nx, h = p.H / ny, bins = ["", "", "", ""];
        const level = (z) => {
          const d = C.sub(z, c); let s = [0, 0];
          for (let n = N; n >= 0; n--) s = C.add(C.mul(s, d), co[n]);
          const e = C.abs(C.sub(s, C.div([1, 0], C.add([1, 0], C.mul(z, z)))));
          return e < 1e-3 ? 0 : e < 1e-2 ? 1 : e < 0.1 ? 2 : e < 1 ? 3 : 4;
        };
        for (let j = 0; j < ny; j++) {
          let from = 0, was = -1;
          for (let i = 0; i <= nx; i++) {
            const l = i === nx ? -1 : level([p.x[0] + ((i + 0.5) / nx) * (p.x[1] - p.x[0]), p.y[1] - ((j + 0.5) / ny) * (p.y[1] - p.y[0])]);
            if (l !== was) { if (was >= 0 && was < 4) bins[was] += `M${(from * w).toFixed(1)} ${(j * h).toFixed(1)}H${(i * w).toFixed(1)}v${(h + 0.4).toFixed(1)}H${(from * w).toFixed(1)}z`; from = i; was = l; }
          }
        }
        cache = { key, map: bins.map((d, i) => `<path class="fb" opacity="${LV[i][1]}" d="${d}"/>`).join("") };
      }
      const d = C.sub(z, c), size = []; let s = [0, 0], pw = [1, 0];
      for (const k of co) { const t = C.mul(k, pw); size.push(C.abs(t)); s = C.add(s, t); pw = C.mul(pw, d); }
      const truth = C.div([1, 0], C.add([1, 0], C.mul(z, z))), at = !Number.isFinite(C.abs(truth)) || C.abs(truth) > 1e6, q = ratio(), max = Math.max(...size), show = (w) => (C.abs(w) > 9999 ? tx`size ${big(C.abs(w))}` : cx(w, 4));
      L.show([[tx("Series at z"), show(s)], [tx("True 1/(1+z²)"), at ? tx("infinite") : show(truth)], [tx("Error"), at ? tx("infinite") : (() => { const e = C.abs(C.sub(s, truth)); return e > 9999 ? big(e) : small(Math.max(e, 1e-16)); })()], [tx("Radius R"), num(R, 3)]],
        q < 0.98 ? tx("z is inside the circle, so the terms die away and the sum settles.") : q > 1.02 ? tx("z is outside the circle. The terms grow, so more of them makes things worse.") : tx("z is right at the edge. The terms neither grow nor die away."), [
          tx`Distance from z₀ to z: ${num(C.abs(d), 3)}. Distance to the nearest pole: ${r_(num(R, 3))}`,
          tx`Ratio: ${num(C.abs(d), 3)} ÷ ${r_(num(R, 3))} = <b>${num(q, 3)}</b>. On average each power scales the terms by this much.`,
          tx`Size of terms 0 to ${N}<div class="bars">${size.map((t) => `<i style="height:${((t / max) * 100).toFixed(1)}%"></i>`).join("")}</div>`,
        ]);
      return cache.map + p.circle(c, R, "r") + p.line([c, z], "k th da") + p.cross([0, 1]) + p.cross([0, -1]) + p.text([0, 1], tx("pole at i"), 12, 4, "b") + p.text([0, -1], tx("pole at −i"), 12, 4, "b");
    },
  });
  terms = L.slide("sterms", tx("Highest power used, $N$"), [0, 60, 1, 12], () => p.draw(), { d: 0, name: tx("the highest power $N$") });
  L.goals([
    [tx("Place $z$ so that the ratio is one half."), () => near(ratio(), 0.5, 0.015)],
    [tx("Make the series fail: use $N\\ge 20$ and get an error above 1000."), () => { if (terms() < 20) return false; return ratio() > 1.02 && 10 < ratio() ** terms() && L.err() > 1000; }],
    [tx("Move $z_0$ to make the radius $\\sqrt2 \\approx 1.414$."), () => near(near0(), Math.SQRT2, 0.01)],
  ]);
  L.err = () => { const c = H.c.p, z = H.q.p, d = C.sub(z, c); let s = [0, 0], u = C.div([1, 0], C.sub([0, 1], c)), v = C.div([1, 0], C.sub([0, -1], c)), pu = u, pv = v, pw = [1, 0]; for (let n = 0; n <= terms(); n++) { s = C.add(s, C.mul(C.div(C.sub(pv, pu), [0, 2]), pw)); pu = C.mul(pu, u); pv = C.mul(pv, v); pw = C.mul(pw, d); } return C.abs(C.sub(s, C.div([1, 0], C.add([1, 0], C.mul(z, z))))); };
  p.draw();
}

export function paths() {
  const L = lab($("f-paths"));
  const F = [{ t: "$z^2$", f: (z) => C.mul(z, z) }, { t: "$1/z$", f: (z) => C.div([1, 0], z) }, { t: "$\\bar z$", f: (z) => [z[0], -z[1]] }];
  const which = L.pick("pfn", F.map((o) => o.t), () => all(), tx("the function"));
  const [a, b] = L.panes(2); a.id = "p-pth";
  const A = [-1.3, -0.5], B = [1.3, -0.5], up = [0, 1.2];
  const H = { m: { p: [0.3, 1.9], label: tx("bend"), cls: "fr", name: tx("Middle of the red path"), word: tx("the bend") } };
  // A quadratic curve through A, the bend and B.
  const curve = (m) => { const q = C.sub(C.k(m, 2), C.k(C.add(A, B), 0.5)); return (t) => C.add(C.add(C.k(A, (1 - t) ** 2), C.k(q, 2 * t * (1 - t))), C.k(B, t * t)); };
  const exact = (g, n = 4000) => { const { f } = F[which()]; let s = [0, 0], z = g(0); for (let i = 1; i <= n; i++) { const y = g(i / n); s = C.add(s, C.mul(f(C.k(C.add(z, y), 0.5)), C.sub(y, z))); z = y; } return s; };
  const rough = (g, n) => { const { f } = F[which()], out = [{ s: [0, 0] }]; for (let i = 0; i < n; i++) { const z = g(i / n), dz = C.sub(g((i + 1) / n), z), v = f(z), t = C.mul(v, dz); out.push({ z, dz, v, t, s: C.add(out[i].s, t) }); } return out; };
  const pts = (g, n = 60) => Array.from({ length: n + 1 }, (_, i) => g(i / n));
  let n, at;
  const k = () => Math.min(n(), Math.max(1, Math.round((at() / 100) * n())));
  const left = plane(L, a, {
    title: tx("Two routes from $A$ to $B$"), label: tx("Two paths from A to B"), x: [-2.4, 2.4], y: [-2.4, 2.4], handles: H, onDrag: () => all(),
    draw(p) { if (!at) return ""; const R = rough(curve(H.m.p), n()), o = R[k()]; return p.line(pts(curve(up)), "bl") + p.line(pts(curve(H.m.p)), "r th") + R.slice(1).map((o) => p.dot(o.z, 2.5, "fr")).join("") + p.arrow(o.z, C.add(o.z, o.dz), "k", 8) + p.dot(A, 6, "fk") + p.dot(B, 6, "fk") + p.text(A, "A", -18, 5, "b") + p.text(B, "B", 10, 5, "b") + (which() === 1 ? p.cross([0, 0]) + p.text([0, 0], "pole", 10, 18, "b") : ""); },
  });
  n = L.slide("pn", tx("Steps in the red sum, $n$"), [3, 80, 1, 24], () => all(), { d: 0, name: tx("the number of steps") });
  at = L.slide("pk", tx("How far along the path"), [0, 100, 1, 40], () => all(), { d: 0, unit: "%", name: tx("the position on the path") });
  const right = plane(L, b, {
    title: tx("Adding $f(z)\\,dz$ tip to tail"), label: tx("Running total of the integral"), x: [-4.5, 4.5], y: [-4.5, 4.5], step: 1.5,
    draw(p) { const R = rough(curve(H.m.p), n()), K = k(), Q = rough(curve(up), 60), e = exact(curve(up)); return p.line(Q.map((o) => o.s), "bl th") + p.dot(e, 7, "fb") + R.slice(1).map((o, i) => p.arrow(R[i].s, o.s, i + 1 === K ? "k" : "r th", 6)).join("") + p.dot(R[n()].s, 5, "fr") + p.dot([0, 0], 4, "fk"); },
  });
  const state = () => { const g = curve(H.m.p), r = exact(g), bl = exact(curve(up)), R = rough(g, n()); return { r, bl, d: C.sub(r, bl), R, hit: which() === 1 && Math.min(...pts(g, 400).map(C.abs)) < 0.03 }; };
  L.goals([
    [tx("With $z^2$, use so few steps that the red sum is off by more than 0.5."), () => { const s = state(); return which() === 0 && C.abs(C.sub(s.r, s.R[n()].s)) > 0.5; }],
    [tx("With $1/z$, make the two routes differ by $2\\pi i$."), () => { const s = state(); return which() === 1 && !s.hit && near(s.d, [0, TAU], 0.02); }],
    [tx("With $\\bar z$, make the two routes agree. (There is more than one way.)"), () => which() === 2 && C.abs(state().d) < 0.03],
  ]);
  function all() {
    if (!at) return;
    left.draw(); right.draw();
    const { r, bl, d, R, hit } = state(), o = R[k()], same = C.abs(d) < 0.03;
    L.show([[tx`Red sum, ${n()} steps`, hit ? tx("undefined") : cx(R[n()].s)], [tx("Red integral, limit"), hit ? tx("undefined") : cx(r)], [tx("Blue integral"), cx(bl)], [tx("Red − blue"), hit ? tx("undefined") : cx(d)]],
      hit ? tx("The red path runs through the pole, so its integral isn’t defined.") : which() === 0 ? tx("z³/3 is a primitive, so only the end points matter. Bending the path changes every step but not the total.") : which() === 1 ? (same ? tx("Both routes pass on the same side of the pole, so they agree.") : tx("The pole is between the routes, so they differ by 2πi.")) : same ? tx("These two agree, but only because of how much area each encloses.") : tx("The gap is 2i times the signed area between the routes, so it moves with the path."), [
        tx`Step ${k()}: z = ${r_(cx(o.z))} and dz = ${cx(o.dz, 3)}`,
        `f(z) = ${cx(o.v)}`,
        tx`f(z) × dz = ${cx(o.t, 3)}, the black arrow on the right`,
        tx`Running total after step ${k()}: ${cx(o.s, 3)}`,
      ]);
  }
  all();
}

export function cauchy() {
  const L = lab($("f-cauchy")), F = [{ t: "$e^z$", f: C.exp }, { t: "$\\bar z$", f: (z) => [z[0], -z[1]] }];
  const which = L.pick("cfn", F.map((o) => o.t), () => p.draw(), tx("the function"));
  const [a] = L.panes(1); a.id = "p-cau";
  const H = { a: { p: [-1.6, -1], label: "A", cls: "fk" }, b: { p: [1.7, -0.8], label: "B", cls: "fk" }, c: { p: [0.1, 1.5], label: "C", cls: "fk" } };
  const mid = (u, v) => C.k(C.add(u, v), 0.5);
  const kids = ([A, B, D]) => { const c = mid(A, B), a = mid(B, D), b = mid(D, A); return [[A, c, b], [c, B, a], [b, a, D], [a, b, c]]; };
  const X = Array.from({ length: 16 }, (_, i) => (i + 0.5) / 16), FINE = 400;
  // Midpoint rule along each edge, returned edge by edge.
  const edges = (t, f) => t.map((A, i) => { const d = C.sub(t[(i + 1) % 3], A); let s = [0, 0]; for (let j = 0; j < FINE; j++) s = C.add(s, C.mul(f(C.add(A, C.k(d, (j + 0.5) / FINE))), C.k(d, 1 / FINE))); return s; });
  const sides = (t) => t.map((A, i) => C.abs(C.sub(t[(i + 1) % 3], A))), tri = () => [H.a.p, H.b.p, H.c.p];
  const area = () => { const [A, B, D] = tri(); return ((B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1])) / 2; };
  let n;
  const work = () => {
    const T0 = tri(), N = n(), { f } = F[which()]; let list = [T0], t = T0; const nest = [T0];
    for (let i = 0; i < N; i++) { if (i < 5) list = list.flatMap(kids); t = kids(t)[3]; nest.push(t); }
    // eps: largest gap between f and its linear match on the edge of T_n, per unit distance.
    const c = C.k(t.reduce(C.add), 1 / 3), slope = which() ? [0, 0] : C.exp(c); let eps = 0;
    t.forEach((A, i) => { const B = t[(i + 1) % 3]; for (const u of X) { const z = C.add(A, C.k(C.sub(B, A), u)), h = C.sub(z, c), l = C.abs(h); if (l > 1e-9) eps = Math.max(eps, C.abs(C.sub(C.sub(f(z), f(c)), C.mul(slope, h))) / l); } });
    const d = Math.max(...sides(T0)), q = sides(T0).reduce((x, y) => x + y);
    return { T0, N, f, list, t, nest, eps, d, q, bound: eps * d * q };
  };
  const p = plane(L, a, {
    label: tx("A triangle split into four, repeatedly"), x: [-2, 2], y: [-1.3, 1.8], handles: H,
    draw(p) {
      if (!n) return "";
      const { T0, N, f, list, t, nest, eps, d, q, bound } = work(), E = edges(T0, f), sum = E.reduce(C.add);
      L.show([[tx("Loop total ∮ f dz"), cx(sum, 3)], [tx("Goursat bound εₙ·d·p"), num(bound, 3)], [tx("εₙ on Tₙ"), num(eps, 4)], [tx("Area of the triangle"), num(Math.abs(area()), 3)]],
        which() ? tx("z̄ has no derivative to match, so εₙ stays at 1 however far you subdivide. The total is 2i times the signed area.") : tx("Reshape the triangle as you like: the three edges change, but their sum stays 0."), [
          ...["AB", "BC", "CA"].map((e, i) => tx`Edge ${e}: ${cx(E[i], 3)}`),
          tx`Sum of the edges: ${r_(cx(sum, 3))}`,
          tx`4<sup>${N}</sup> triangles × εₙ × (d/2<sup>${N}</sup>) × (p/2<sup>${N}</sup>) = ${(4 ** N).toLocaleString("en")} × ${num(eps, 4)} × ${num(d / 2 ** N, 3)} × ${num(q / 2 ** N, 3)} = ${num(bound, 3)}`,
        ]);
      return list.map((q) => p.line(q, "ax", "Z")).join("") + nest.map((q, i) => p.line(q, i ? "sh" : "shb", "Z")).join("") + p.line(T0, "k", "Z") + p.line(t, "r", "Z") + [0, 1, 2].map((i) => { const m = mid(T0[i], T0[(i + 1) % 3]), e = C.k(C.sub(T0[(i + 1) % 3], T0[i]), 0.04); return p.arrow(C.sub(m, e), C.add(m, e), "k", 12); }).join("");
    },
  });
  n = L.slide("cn", tx("Subdivisions $n$"), [0, 6, 1, 2], () => p.draw(), { d: 0, name: tx("the subdivisions $n$") });
  L.goals([
    [tx("With $e^z$, push the bound below 0.5."), () => which() === 0 && Math.abs(area()) > 0.3 && work().bound < 0.5],
    [tx("With $\\bar z$, reshape the triangle until the total is $2i$."), () => which() === 1 && near(area(), 1, 0.02)],
    [tx("With $\\bar z$, make the total negative. (Think about orientation.)"), () => which() === 1 && area() < -0.1],
  ]);
  p.draw();
}

export function formula() {
  const L = lab($("f-formula")), F = [{ t: "$e^z$", f: C.exp }, { t: "$z^3+1$", f: (z) => C.add(C.mul(z, C.mul(z, z)), [1, 0]) }];
  const which = L.pick("ffn", F.map((o) => o.t), () => p.draw(), tx("the function"));
  const [a] = L.panes(1); a.id = "p-for";
  const H = { z: { p: [0.35, 0.25], label: "z", cls: "fb" } };
  let n, one, bump;
  const work = () => {
    const z = H.z.p, N = n(), { f } = F[which()], K = Math.min(N - 1, one() - 1); let s = [0, 0];
    const W = Array.from({ length: N }, (_, i) => { const c = C.cis((i / N) * TAU), v = C.add(f(c), [i === K ? bump() : 0, 0]), k = C.div(c, C.sub(c, z)); s = C.add(s, C.k(C.mul(v, k), 1 / N)); return { c, v, k }; });
    return { z, N, K, W, s, r: C.abs(z), want: C.abs(z) < 1 ? f(z) : [0, 0] };
  };
  const p = plane(L, a, {
    label: tx("Unit circle with samples and a point z"), x: [-2, 2], y: [-1.5, 1.5], handles: H,
    draw(p) {
      if (!bump) return "";
      const { z, N, K, W, s, r, want } = work(), edge = Math.abs(r - 1) < 0.02, max = Math.max(...W.map((w) => C.abs(w.k))), o = W[K], d = bump(), kick = C.k(o.k, d / N);
      L.show([[tx("Rebuilt from the edge"), edge ? tx("undefined") : cx(s, 5)], [r < 1 ? tx("True f(z)") : tx("Expected"), edge ? tx("undefined") : cx(want, 5)], [tx("Error"), edge ? tx("undefined") : small(Math.max(C.abs(C.sub(s, want)), 1e-16))]],
        edge ? tx("z is on the circle, so the integrand blows up there.") : d ? tx`Edge value ${K + 1} is off by ${num(d)}. That moves the answer at z by ${num(C.abs(kick), 4)}, and by more the closer z is to it.` : r < 1 ? tx("The nearer an edge sample is to z, the more it counts.") : tx("z is outside. f(ζ)/(ζ − z) is holomorphic in the disc, so the integral is 0."), [
          tx`Sample ${K + 1}: ζ = ${cx(o.c)}, with edge value ${cx(o.v, 3)}`,
          tx`Weight ζ/(ζ − z) = ${cx(o.c)} ÷ ${par(C.sub(o.c, z))} = ${cx(o.k, 3)}`,
          tx`Its share: value × weight ÷ ${N} = ${cx(C.k(C.mul(o.v, o.k), 1 / N), 4)}`,
          tx`Add all ${N} shares: ${r_(edge ? tx("undefined") : cx(s, 5))}`,
        ]);
      return p.circle([0, 0], 1, "shb") + W.map((w) => p.line([w.c, z], "bl th").replace("<path", `<path opacity="${Math.min(1, 0.08 + (0.8 * C.abs(w.k)) / max).toFixed(2)}"`)).join("") + p.circle([0, 0], 1, "r th") +
        W.map((w) => { const [u, v] = p.at(w.c); return `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(2.5 + (5.5 * C.abs(w.k)) / max).toFixed(1)}" fill="${hueOf(C.arg(w.v))}" stroke="var(--ink)" stroke-width=".8"/>`; }).join("") + p.line([o.c, z], "r") + p.dot(o.c, 12, "r");
    },
  });
  n = L.slide("fn", tx("Samples on the circle"), [4, 96, 4, 16], () => p.draw(), { d: 0, name: tx("the number of samples") });
  one = L.slide("fk", tx("Look at sample number"), [1, 96, 1, 3], () => p.draw(), { d: 0, name: tx("the sample shown") });
  bump = L.slide("fb", tx("Falsify that edge value by"), [-2, 2, 0.1, 0], () => p.draw(), { name: tx("the falsified amount") });
  L.goals([
    [tx("Put $z$ at $0.5$ and get the error below $10^{-10}$."), () => { const w = work(); return near(H.z.p, [0.5, 0], 0.02) && C.abs(C.sub(w.s, w.want)) < 1e-10; }],
    [tx("Falsify one edge value, then move $z$ inside the disc until the answer is off by more than 0.3."), () => { const w = work(); return bump() !== 0 && w.r < 0.97 && C.abs(C.sub(w.s, w.want)) > 0.3; }],
    [tx("Make the formula return 0 to five decimals."), () => { const w = work(); return w.r > 1.03 && C.abs(w.s) < 5e-6; }],
  ]);
  p.draw();
}

export function singularities() {
  const L = lab($("f-singularities"));
  const F = [
    { t: "$\\dfrac{\\sin z}{z}$", f: (z) => C.div(C.sin(z), z), s: tx("Removable. From every angle f tends to 1, so set f(0) = 1 and the function is holomorphic there.") },
    { t: "$\\dfrac1z$", f: (z) => C.div([1, 0], z), s: tx("Pole of order 1. Halve r and |f| doubles, whatever the angle.") },
    { t: "$\\dfrac1{z^2}$", f: (z) => C.div([1, 0], C.mul(z, z)), s: tx("Pole of order 2. Halve r and |f| grows fourfold. The colours go round twice.") },
    { t: "$e^{1/z}$", f: (z) => { const w = C.div([1, 0], z); return w[0] > 600 ? C.cis(w[1], 1e200) : C.exp(w); }, s: tx("Essential. The approach angle decides everything: f can blow up, vanish or just spin.") },
  ];
  const which = L.pick("sfn", F.map((o) => o.t), () => all(), tx("the function"));
  const [a, b] = L.panes(2);
  const r = L.slide("sr", tx("Disc radius $r$"), [-2, 0, 0.05, 0], () => all(), { ...LOG, name: tx("the radius $r$") });
  const t = L.slide("st", tx("Approach angle"), [0, 360, 5, 30], () => all(), { d: 0, unit: "°", name: tx("the approach angle") });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cloud = Array.from({ length: 3000 }, () => C.cis(rnd() * TAU, Math.sqrt(rnd()) * 0.999 + 0.001));
  const dots = (p, map) => {
    const bins = Array.from({ length: 24 }, () => "");
    for (const u of cloud) { const w = map(u), [x, y] = p.at(w), i = Math.floor((((C.arg(u) / TAU) * 24) % 24 + 24) % 24); bins[i] += `M${x.toFixed(1)} ${y.toFixed(1)}h0`; }
    return bins.map((d, i) => `<path d="${d}" stroke="${hueOf(((i + 0.5) / 24) * TAU)}" stroke-width="3" stroke-linecap="round" fill="none"/>`).join("");
  };
  const unit = () => C.cis((t() * Math.PI) / 180), val = () => F[which()].f(C.k(unit(), r()));
  const flag = (p, z) => p.dot(z, 9, "k") + p.dot(z, 5, "fr");
  const left = plane(L, a, { title: tx("Disc $0<|z|<r$, enlarged"), label: tx("Small punctured disc coloured by direction"), x: [-1.12, 1.12], y: [-1.12, 1.12], axes: false, step: 9, draw: (p) => dots(p, (u) => u) + p.circle([0, 0], 1, "k th") + p.line([[0, 0], unit()], "k") + p.circle([0, 0], 0.03, "k") + flag(p, unit()) });
  const right = plane(L, b, { title: tx("Its image, rim = $\\infty$"), label: tx("Image of the disc on a disc whose rim is infinity"), x: [-1.12, 1.12], y: [-1.12, 1.12], axes: false, step: 9, draw: (p) => dots(p, (u) => squash(F[which()].f(C.k(u, r())))) + rim(p) + flag(p, squash(val())) });
  L.goals([
    [tx("With $e^{1/z}$, choose an angle and radius that make $|f|<0.001$."), () => which() === 3 && C.abs(val()) < 0.001],
    [tx("With $e^{1/z}$, get $r<0.1$ but keep $|f|$ within 0.05 of 1."), () => which() === 3 && r() < 0.0999 && near(C.abs(val()), 1, 0.05)],
    [tx("With $1/z^2$, make $|f| = 100$."), () => which() === 2 && near(C.abs(val()), 100, 3)],
  ]);
  function all() {
    left.draw(); right.draw();
    const z = C.k(unit(), r()), w = val(), R = r(), o = which(), m = (k) => big(C.abs(F[o].f(C.k(unit(), R / k)))), inv = C.div([1, 0], z);
    L.show([[tx("f at the marked z"), bigcx(w)], [tx("|f| there"), big(C.abs(w))]], F[o].s, [
      tx`z = ${r_(cx(z, 4))}, which is ${num(R, 3)} at ${num(t(), 0)}°`,
      o === 0 ? tx`sin z = ${cx(C.sin(z), 4)}, then divide by z` : o === 1 ? tx`|f| = 1 ÷ ${num(R, 3)} and the angle flips to −${num(t(), 0)}°` : o === 2 ? tx`|f| = 1 ÷ ${num(R, 3)}² and the angle becomes −2 × ${num(t(), 0)}°` : tx`1/z = ${cx(inv, 2)}. The real part sets the size: |f| = e<sup>${num(inv[0], 2)}</sup>`,
      tx`Keep this angle and go closer. |f| at r/2: <b>${m(2)}</b>. At r/4: <b>${m(4)}</b>. At r/8: <b>${m(8)}</b>`,
    ]);
  }
  all();
}

export function semicircle() {
  const L = lab($("f-semicircle")), q = Math.SQRT1_2;
  const F = [
    { t: "$\\dfrac{1}{1+z^2}$", f: (z) => C.div([1, 0], C.add([1, 0], C.mul(z, z))), poles: [[0, 1]], v: Math.PI, name: "π", pow: 2, res: tx("Residue at i: 1/(2i). Total: 2πi × 1/(2i) = π") },
    { t: "$\\dfrac{1}{1+z^4}$", f: (z) => { const s = C.mul(z, z); return C.div([1, 0], C.add([1, 0], C.mul(s, s))); }, poles: [[q, q], [-q, q]], v: Math.PI * q, name: "π/√2", pow: 4, res: tx("The two residues add to −i√2/4. Total: 2πi × (−i√2/4) = π/√2") },
  ];
  const which = L.pick("mfn", F.map((o) => o.t), () => p.draw(), tx("the integrand"));
  const [a] = L.panes(1), bars = document.createElement("div"); L.pic.append(bars);
  let R;
  const work = () => { const o = F[which()], r = R(), n = 6000; let s = 0, arc = [0, 0]; for (let i = 0; i < n; i++) { s += (o.f([-r + ((i + 0.5) / n) * 2 * r, 0])[0] * 2 * r) / n; const z = C.cis(((i + 0.5) / n) * Math.PI, r); arc = C.add(arc, C.mul(o.f(z), C.k(C.mul([0, 1], z), Math.PI / n))); } return { o, r, s, arc: arc[0], tot: s + arc[0], touch: Math.abs(r - 1) < 0.03 }; };
  const p = plane(L, a, {
    label: tx("Half circle of radius R closed along the real axis"), x: [-4, 4], y: [-0.7, 3.7],
    draw(p) {
      if (!R) return "";
      const { o, r, s, arc, tot, touch } = work(), k = Math.min(1, 3.2 / r), u = (v) => (touch ? tx("undefined") : num(v, 3));
      const row = (t, v, c) => `<div class="tb"><span>${t}</span><i style="width:${Math.min(100, (Math.abs(v) / 3.2) * 100).toFixed(1)}%;background:${c}"></i></div>`;
      bars.innerHTML = row(tx("Straight"), s, "var(--fill)") + row(tx("Half circle"), arc, "var(--red)") + row(tx("Total"), tot, "var(--ink)");
      const M = (Math.PI * r) / (r ** o.pow - 1);
      L.show([[tx("Straight part"), num(s, 3)], [tx("Half circle"), u(arc)], [tx("Total"), u(tot)], [tx("Poles inside"), touch ? tx("on the loop") : String(r > 1 ? o.poles.length : 0)]],
        touch ? tx("The loop runs through a pole, so the integral isn’t defined.") : r < 1 ? tx("No poles inside, so the two parts cancel exactly.") : tx`The total is locked at ${o.name}. Growing R only moves value from the half circle to the straight part.`, [
          touch ? tx("Move R off 1 to put the poles clearly inside or outside.") : r > 1 ? o.res : tx("No residues inside. Total: 2πi × 0 = 0"),
          r > 1 && !touch ? tx`The half circle has length πR = ${num(Math.PI * r, 2)}. On it |f| ≤ 1/(R${o.pow === 2 ? "²" : "⁴"} − 1) = ${num(1 / (r ** o.pow - 1), 4)}` : touch ? tx("Any residue formula needs a loop that misses the poles.") : tx("Below R = 1 the half circle takes back exactly what the straight part gives."),
          r > 1 && !touch ? tx`So its share is at most ${num(M, 3)}. It is really ${r_(num(arc, 3))}` : tx`Straight ${num(s, 3)} and half circle ${u(arc)}`,
        ]);
      const arcPts = Array.from({ length: 61 }, (_, i) => C.cis((1 - i / 60) * Math.PI, r * k));
      return p.line([[-r * k, 0], ...arcPts], "sh", "Z") + p.line(arcPts, "r") + `<path d="M${p.X(-r * k)} ${p.Y(0)}H${p.X(r * k)}" stroke="var(--fill)" stroke-width="4"/>` + p.arrow(C.cis(0.75, r * k), C.cis(0.8, r * k), "r", 13) + o.poles.map((z) => p.cross(C.k(z, k)) + p.text(C.k(z, k), which() ? "" : "i", 10, 4, "b")).join("") + p.text([r * k, 0], "R", 0, 20, "b", "middle") + p.text([-r * k, 0], "−R", 0, 20, "b", "middle") + (k < 1 ? p.text([-3.9, 3.4], tx("drawn to scale of R"), 0, 0) : "");
    },
  });
  R = L.slide("mR", tx("Radius $R$"), [-0.5, 1.6, 0.02, 0.3], () => p.draw(), { ...LOG, d: 2, name: tx("the radius $R$") });
  L.goals([
    [tx("Make the total 0."), () => { const w = work(); return !w.touch && Math.abs(w.tot) < 0.005; }],
    [tx("With $1/(1+z^2)$, find the $R$ where the straight part is twice the half circle."), () => { const w = work(); return which() === 0 && !w.touch && w.r > 1 && near(w.s, 2 * w.arc, 0.02); }],
    [tx("With $1/(1+z^4)$, get the half circle’s share below 0.01."), () => { const w = work(); return which() === 1 && w.r > 1.1 && w.arc < 0.01; }],
  ]);
  p.draw();
}

export function argument() {
  const L = lab($("f-argument")), [a, b] = L.panes(2); a.id = "p-arg";
  const H = { c: { p: [0, 0], label: tx("loop"), cls: "fr", name: tx("Centre of the loop") }, a: { p: [0.5, 0.4], label: "a", word: tx("zero a"), name: tx("Zero a"), cls: "fb" }, b: { p: [-0.5, 0.3], label: "b", word: tx("zero b"), name: tx("Zero b"), cls: "fb" }, d: { p: [1.7, -1.2], label: "c", word: tx("zero c"), name: tx("Zero c"), cls: "fb" }, q: { p: [-1.5, -1.3], label: tx("pole"), cls: "fk" } };
  let rad, walk;
  const f = (z) => C.div(C.mul(C.mul(C.sub(z, H.a.p), C.sub(z, H.b.p)), C.sub(z, H.d.p)), C.sub(z, H.q.p));
  const loop = (n) => circlePts(H.c.p, rad(), n), here = () => C.add(H.c.p, C.cis((walk() / 100) * TAU, rad()));
  const tint = (p, pts, map) => { let out = ""; const n = pts.length - 1, m = 36; for (let i = 0; i < m; i++) out += p.line(pts.slice(Math.floor((i / m) * n), Math.floor(((i + 1) / m) * n) + 1).map(map), "").replace("<path", `<path fill="none" stroke="${hueOf((i / m) * TAU)}" stroke-width="4" stroke-linecap="round"`); return out; };
  const left = plane(L, a, { title: tx("The loop, and what is inside"), label: tx("Loop with three zeros and a pole"), x: [-2.6, 2.6], y: [-2.6, 2.6], handles: H, onDrag: () => all(), draw: (p) => (walk ? p.circle(H.c.p, rad(), "sh") + tint(p, loop(360), (z) => z) + [H.a, H.b, H.d, H.q].map((h) => p.line([h.p, here()], h === H.q ? "k th" : "bl th")).join("") + p.dot(here(), 7, "fk") : "") });
  rad = L.slide("ar", tx("Loop radius"), [0.2, 2.6, 0.02, 1.1], () => all(), { name: tx("the loop radius") });
  walk = L.slide("aw", tx("How far round the loop"), [0, 100, 1, 100], () => all(), { d: 0, unit: "%", name: tx("the walk round the loop") });
  const right = plane(L, b, { title: tx("Its image $f(\\gamma)$, rim = $\\infty$"), label: tx("Image of the loop around zero"), x: [-1.12, 1.12], y: [-1.12, 1.12], axes: false, step: 9, draw: (p) => tint(p, loop(1440), (z) => squash(f(z))) + rim(p) + p.line([[0, 0], squash(f(here()))], "k") + p.dot(squash(f(here())), 7, "fk") });
  // Total turning of g along the loop, up to the walker.
  const turns = (g, share = 1) => { const n = 4000, m = Math.round(n * share); let t = 0, prev = C.arg(g(C.add(H.c.p, [rad(), 0]))); for (let i = 1; i <= m; i++) { const v = C.arg(g(C.add(H.c.p, C.cis((i / n) * TAU, rad())))); let d = v - prev; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; t += d; prev = v; } return t; };
  const state = () => { const inside = (h) => C.abs(C.sub(h.p, H.c.p)) < rad(); return { Z: [H.a, H.b, H.d].filter(inside).length, P: inside(H.q) ? 1 : 0, hit: [H.a, H.b, H.d, H.q].some((h) => near(C.abs(C.sub(h.p, H.c.p)), rad(), 0.02)) }; };
  L.goals([
    [tx("Make the image wind 3 times."), () => { const s = state(); return !s.hit && s.Z === 3 && !s.P; }],
    [tx("Make it wind $-1$ times."), () => { const s = state(); return !s.hit && s.Z === 0 && s.P === 1; }],
    [tx("Get 0 turns while a zero is inside the loop."), () => { const s = state(); return !s.hit && s.Z === 1 && s.P === 1; }],
  ]);
  function all() {
    if (!walk) return;
    left.draw(); right.draw();
    const { Z, P, hit } = state(), s = walk() / 100, tot = turns(f), row = (h, sg) => { const v = (turns((z) => C.sub(z, h.p), s) * sg); return `<div class="tb"><span>${h.word ?? h.label}</span><i style="width:${Math.min(100, (Math.abs(v) / TAU) * 100).toFixed(1)}%;background:var(--${sg > 0 ? "blue" : "ink"})"></i><span>${deg(v)}</span></div>`; };
    L.show([[tx("Zeros − poles inside"), hit ? tx("undefined") : `${Z} − ${P} = ${num(Z - P, 0)}`], [tx("Full turns of f round 0"), hit ? tx("undefined") : num(tot / TAU, 0)]],
      hit ? tx("A zero or pole sits on the loop, so the count isn’t defined. Nudge it.") : tx("A point inside is circled once, so it adds a full 360°. A point outside swings back and forth and adds nothing."), [
        tx`Turning so far, ${num(walk(), 0)}% of the way round:${row(H.a, 1)}${row(H.b, 1)}${row(H.d, 1)}${row(H.q, -1)}`,
        tx`Added up, f has turned ${r_(deg(turns(f, s)))}. The pole counts backwards because it is in the denominator.`,
      ]);
  }
  all();
}

export function maps() {
  const L = lab($("f-maps")), i = [0, 1], line = (n, g) => Array.from({ length: n + 1 }, (_, k) => g(k / n));
  const half = () => [...line(10, (t) => -3 + 6 * t).map((x) => ["bl", line(80, (t) => [x, 0.001 + 3 * t ** 1.6])]), ...[0.001, 0.3, 0.6, 1, 1.5, 2, 3].map((y) => ["r", line(160, (t) => [-3 + 6 * t, y])])];
  const M = [
    { t: tx("Half-plane to disc"), f: (z) => C.div(C.sub(i, z), C.add(i, z)), d: (z) => C.div([0, -2], C.mul(C.add(i, z), C.add(i, z))), x: [-3, 3], y: [-0.6, 3], u: [-1.3, 1.3], v: [-1.3, 1.3], z: [0.7, 0.9], g: half, disc: 1, s: tx("The real axis becomes the unit circle, and i goes to 0."), w: (z) => `F(z) = (i − z)/(i + z) = ${par(C.sub(i, z))} ÷ ${par(C.add(i, z))}`, ds: "−2i/(i + z)²" },
    { t: "$z^2$", f: (z) => C.mul(z, z), d: (z) => C.k(z, 2), x: [-0.3, 2.1], y: [-0.3, 2.1], u: [-4.2, 4.2], v: [-0.6, 7.8], z: [1.1, 0.8], g: () => [...line(8, (t) => 2 * t).map((x) => ["bl", line(60, (t) => [x, 2 * t])]), ...line(8, (t) => 2 * t).map((y) => ["r", line(60, (t) => [2 * t, y])])], s: tx("The first quadrant opens into the upper half-plane. Straight lines become parabolas that still cross at 90°."), w: (z) => `z² = ${par(z)}²`, ds: "2z" },
    { t: "$e^z$", f: C.exp, d: C.exp, x: [-2.2, 1.7], y: [-0.35, 3.55], u: [-5, 5], v: [-1, 9], z: [0.6, 1.1], g: () => [...line(9, (t) => -2 + 3.6 * t).map((x) => ["bl", line(80, (t) => [x, Math.PI * t])]), ...line(8, (t) => Math.PI * t).map((y) => ["r", line(40, (t) => [-2.2 + 3.8 * t, y])])], s: tx("Re z sets the distance from 0 and Im z sets the angle."), w: (z) => tx`eᶻ has length e<sup>${num(z[0])}</sup> = ${num(Math.exp(z[0]))} and angle ${num(z[1])} rad = ${deg(z[1])}`, ds: "eᶻ" },
    { t: tx("Smith chart"), f: (z) => C.div(C.sub(z, [1, 0]), C.add(z, [1, 0])), d: (z) => C.div([2, 0], C.mul(C.add(z, [1, 0]), C.add(z, [1, 0]))), x: [-0.6, 4.4], y: [-2.5, 2.5], u: [-1.3, 1.3], v: [-1.3, 1.3], z: [1, 1], g: () => [...[0, 0.2, 0.5, 1, 2, 5].map((r) => ["bl", line(400, (t) => [r, 40 * (2 * t - 1) ** 5])]), ...[-5, -2, -1, -0.5, -0.2, 0, 0.2, 0.5, 1, 2, 5].map((x) => ["r", line(300, (t) => [60 * t ** 4, x])])], disc: 1, s: tx("Normalised impedance r + jx on the left, reflection coefficient on the right. Its length is the share of the wave’s amplitude reflected."), w: (z) => `Γ = (z − 1)/(z + 1) = ${par(C.sub(z, [1, 0]))} ÷ ${par(C.add(z, [1, 0]))}`, ds: "2/(z + 1)²" },
  ];
  let left, right, H, G, len, dir;
  const which = L.pick("xfn", M.map((o) => o.t), () => build(), tx("the map"));
  const spots = L.panes(2);
  const dz = () => C.cis((dir() * Math.PI) / 180, len());
  L.goals([
    [tx("Send $z$ to the centre of the disc with the half-plane map."), () => which() === 0 && C.abs(M[0].f(H.z.p)) < 0.02],
    [tx("With $z^2$, find where the stretch is 0."), () => which() === 1 && C.abs(H.z.p) < 0.03],
    [tx("On the Smith chart, find a load that reflects half the amplitude, $|f(z)| = 0.5$."), () => which() === 3 && near(C.abs(M[3].f(H.z.p)), 0.5, 0.01)],
  ]);
  function build() {
    const m = M[which()]; G = m.g(); L.clear();
    H = { z: { p: m.z, label: "z", cls: "fk", fix: (z) => (which() === 0 ? [z[0], Math.max(0, z[1])] : which() === 3 ? [Math.max(0, z[0]), z[1]] : which() === 1 ? z.map((v) => Math.max(0, v)) : [z[0], Math.min(Math.PI, Math.max(0, z[1]))]) } };
    spots[0].id = "p-map" + which(); len = dir = null;
    left = plane(L, spots[0], { title: tx("$z$ and a small step"), label: tx("Source region with grid"), x: m.x, y: m.y, handles: H, onDrag: all, draw: (p) => (dir ? G.map(([c, q]) => p.line(q.filter((z) => Math.abs(z[1]) < 9 && Math.abs(z[0]) < 9), c + " th")).join("") + [dz(), C.mul(dz(), i)].map((d, n) => p.arrow(H.z.p, C.add(H.z.p, d), n ? "k th" : "k", 8)).join("") : "") });
    len = L.slide("xl", tx("Step length"), [0.05, 1, 0.05, 0.4], () => all(), { name: tx("the step length") });
    dir = L.slide("xd", tx("Step direction"), [0, 360, 5, 0], () => all(), { d: 0, unit: "°", name: tx("the step direction") });
    right = plane(L, spots[1], { title: tx("$f(z)$ and where it lands"), label: tx("Image of the grid"), x: m.u, y: m.v, step: m.disc ? 0.5 : 2, draw: (p) => { const w = m.f(H.z.p); return G.map(([c, q]) => p.line(q.map(m.f), c + " th")).join("") + (m.disc ? p.circle([0, 0], 1, "k th") : "") + [dz(), C.mul(dz(), i)].map((d, n) => p.arrow(w, C.add(w, C.mul(m.d(H.z.p), d)), n ? "k th" : "k", 8) + p.dot(m.f(C.add(H.z.p, d)), 4, "fr")).join("") + p.dot(w, 7, "fk"); } });
    left.draw(); all();
  }
  function all() {
    if (!dir || !right) return;
    left.draw(); right.draw(); const m = M[which()], z = H.z.p, d = m.d(z), w = m.f(z), h = dz(), guess = C.mul(d, h), real = C.sub(m.f(C.add(z, h)), w), flat = C.abs(d) < 0.05;
    L.show([["f(z)", cx(w, 3)], ["|f(z)|", num(C.abs(w), 3)], [tx("Stretch |f′(z)|"), num(C.abs(d), 3)], [tx("Turn arg f′(z)"), flat ? tx("none") : deg(C.arg(d))]], flat ? tx("f′(z) is almost 0 here, so the map isn’t conformal at this point. Angles at 0 double.") : m.s, [
      `${m.w(z)}${which() === 2 ? "" : ` = ${r_(cx(w, 3))}`}`,
      `f′(z) = ${m.ds} = ${cx(d, 3)}`,
      tx`Step h: ${num(len())} at ${num(dir(), 0)}°. Predicted landing step f′(z) × h: ${flat ? cx(guess, 3) : tx`${num(C.abs(guess), 3)} at ${deg(C.arg(guess))}`}`,
      tx`Actual step: ${num(C.abs(real), 3)} at ${deg(C.arg(real))}. ${near(guess, real, 0.02) ? tx("They match closely.") : tx("Shorten the step and the gap closes.")}`,
    ]);
  }
  build();
}
