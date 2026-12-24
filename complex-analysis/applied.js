// Lessons from Zill and Shanahan's applied side: roots, steady heat, flow past a cylinder and the RLC circuit.
import { tx } from "./i18n.js";
import { C, TAU, num, cx, deg, lab, near, plane } from "./core.js";
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const z_ = (t) => `<b class="z">${t}</b>`, r_ = (t) => `<b class="r">${t}</b>`, RAD = Math.PI / 180;
export const bar = (label, share, colour, text) => `<div class="tb"><span>${label}</span><i style="width:${Math.min(100, Math.max(0, share * 100)).toFixed(1)}%;background:${colour}"></i><span>${text}</span></div>`;
export const nthRoots = (z, n) => { const r = C.abs(z) ** (1 / n), t = C.arg(z); return Array.from({ length: n }, (_, k) => C.cis((t + TAU * k) / n, r)); };

export function roots() {
  const L = lab($("f-roots")), [a] = L.panes(1); a.id = "p-roo";
  const H = { z: { p: [0, 2], label: "z", cls: "fb" } };
  let n, k, m;
  const pick = () => Math.min(n() - 1, k() - 1);
  L.goals([
    [tx("With $n=3$, make one of the roots equal to $i$."), () => n() === 3 && nthRoots(H.z.p, 3).some((w) => near(w, [0, 1], 0.03))],
    [tx("With $n=2$, make the two roots $\\pm1.5i$."), () => n() === 2 && nthRoots(H.z.p, 2).some((w) => near(w, [0, 1.5], 0.03))],
    [tx("Put twelve roots on the circle of radius 1."), () => n() === 12 && near(C.abs(H.z.p), 1, 0.01)],
  ]);
  const p = plane(L, a, {
    label: tx("A number z and all of its nth roots"), x: [-3.2, 3.2], y: [-2.4, 2.4], handles: H,
    draw(p) {
      if (!m) return "";
      const z = H.z.p, N = n(), R = nthRoots(z, N), w = R[pick()], M = Math.min(m(), N), r = C.abs(w), t = C.arg(R[0]) + (TAU * pick()) / N;
      const walk = Array.from({ length: M }, (_, i) => C.cis(t * (i + 1), r ** (i + 1))), sum = R.reduce(C.add);
      L.show([[tx("Marked root w"), cx(w, 3)], [tx`w to the power ${M}`, cx(walk[M - 1], 3)], [tx("Length of every root"), num(r, 3)], [tx("Sum of all roots"), cx(sum, 3)]],
        M === N ? tx("After n multiplications the walk lands exactly on z. Every root gets there, each by its own route.") : tx("Each step multiplies by w once more: the same turn and the same stretch every time."), [
          tx`Length: ${z_(num(C.abs(z), 3))}<sup>1/${N}</sup> = ${r_(num(r, 3))}`,
          tx`Angle: (${z_(deg(C.arg(z)))} + ${pick()} × 360°) ÷ ${N} = ${r_(num(t / RAD, 1) + "°")}`,
          tx`Gap between neighbours: 360° ÷ ${N} = ${num(360 / N, 1)}°`,
        ]);
      return p.circle([0, 0], r, "ax da") + p.line(R, "shb", "Z") + p.line(R, "bl th", "Z") + R.map((v) => p.dot(v, 5, "fb")).join("") + p.arrow([0, 0], w, "r") + walk.slice(1).map((v, i) => p.arrow(walk[i], v, "r th", 7)).join("") + p.dot(w, 7, "fr") + p.text(w, "w", 9, -9, "b");
    },
  });
  n = L.slide("ron", tx("How many roots, $n$"), [2, 12, 1, 5], () => p.draw(), { d: 0, name: tx("the number of roots $n$") });
  k = L.slide("rok", tx("Marked root number"), [1, 12, 1, 1], () => p.draw(), { d: 0, name: tx("the marked root") });
  m = L.slide("rom", tx("Multiply it out to power"), [1, 12, 1, 12], () => p.draw(), { d: 0, name: tx("the power shown") });
  p.draw();
}

// Share of the edge arc [t0, t1] seen from z inside the unit disc (its harmonic measure).
export function share(z, t0, t1) {
  const w = t1 - t0; let see = C.arg(C.div(C.sub(C.cis(t1), z), C.sub(C.cis(t0), z)));
  while (see < w / 2 - 1e-9) see += TAU; // the angle the arc fills, always between w/2 and w/2 + 180°
  return (2 * see - w) / TAU;
}
export const warm = (t) => { const d = Math.abs(t / 50 - 1); return `oklch(${(0.86 - 0.24 * d).toFixed(3)} ${(0.02 + 0.17 * d).toFixed(3)} ${t > 50 ? 32 : 250})`; };
// Heat bands as merged horizontal runs of small cells.
export function heatmap(p, temp, step = 5) {
  const n = 96, h = p.H / Math.round((n * p.H) / p.W), w = p.W / n, bins = {};
  for (let j = 0; j * h < p.H; j++) {
    let from = 0, was = null;
    for (let i = 0; i <= n; i++) {
      const z = [p.x[0] + ((i + 0.5) / n) * (p.x[1] - p.x[0]), p.y[1] - (((j + 0.5) * h) / p.H) * (p.y[1] - p.y[0])];
      const b = i < n && C.abs(z) < 0.995 ? Math.min(100 - step, Math.max(0, Math.floor(temp(z) / step) * step)) : null;
      if (b !== was) { if (was !== null) bins[was] = (bins[was] ?? "") + `M${(from * w).toFixed(1)} ${(j * h).toFixed(1)}H${(i * w + 0.3).toFixed(1)}v${(h + 0.4).toFixed(1)}H${(from * w).toFixed(1)}z`; from = i; was = b; }
    }
  }
  return Object.entries(bins).map(([b, d]) => `<path d="${d}" fill="${warm(+b + step / 2)}"/>`).join("");
}
export const rimArc = (p, t0, t1, temp, r = 1) => p.line(Array.from({ length: 97 }, (_, i) => C.cis(t0 + ((t1 - t0) * i) / 96, r)), "").replace("<path", `<path fill="none" stroke="${warm(temp)}" stroke-width="12"`);

export function heat() {
  const L = lab($("f-heat")), [a] = L.panes(1), N = 6, first = [100, 60, 20, 0, 0, 40]; a.id = "p-hea";
  const at = (i) => ((i + 0.5) / N) * TAU, spot = (i, t) => C.cis(at(i), 1.14 + (t / 100) * 0.4), H = { z: { p: [0.2, 0.1], label: "z", cls: "fk" } };
  for (let i = 0; i < N; i++) H["t" + i] = { p: spot(i, first[i]), label: "", name: tx`Edge ${i + 1}`, word: tx`the temperature of edge ${i + 1}`, cls: "fr", typed: false, say: (q) => Math.round(((C.abs(q) - 1.14) / 0.4) * 100) + "°", fix: (q) => { const c = C.cis(at(i)), s = Math.min(1.54, Math.max(1.14, q[0] * c[0] + q[1] * c[1])); return C.k(c, s); } };
  const T = (i) => Math.round(((C.abs(H["t" + i].p) - 1.14) / 0.4) * 100), all = () => Array.from({ length: N }, (_, i) => T(i));
  const inside = (z) => { const r = C.abs(z); return r > 0.96 ? C.k(z, 0.96 / r) : z; };
  H.z.fix = inside;
  const temp = (z, v = all()) => v.reduce((s, t, i) => s + (t ? t * share(z, (i / N) * TAU, ((i + 1) / N) * TAU) : 0), 0);
  L.goals([
    [tx("Make the centre read 50° while no edge is at 50°."), () => near(H.z.p, [0, 0], 0.02) && near(temp(H.z.p), 50, 0.6) && all().every((t) => t !== 50)],
    [tx("Heat one edge to 100° and cool the rest to 0°. Then find a spot above 90°."), () => all().filter((t) => t === 100).length === 1 && all().filter((t) => t === 0).length === N - 1 && temp(H.z.p) > 90],
    [tx("Make the whole plate the same temperature, above 0°."), () => { const v = all(); return v[0] > 0 && v.every((t) => t === v[0]); }],
  ]);
  const p = plane(L, a, {
    label: tx("A round plate with six edge sections, each at its own temperature"), x: [-2.2, 2.2], y: [-1.9, 1.9], axes: false, step: 9, handles: H,
    draw(p) {
      const v = all(), z = H.z.p, W = v.map((_, i) => share(z, (i / N) * TAU, ((i + 1) / N) * TAU)), t = temp(z, v), avg = v.reduce((x, y) => x + y) / N;
      L.show([[tx("Temperature at z"), num(t, 1) + "°"], [tx("Average of the edge"), num(avg, 1) + "°"], [tx("Coolest and hottest edge"), `${Math.min(...v)}° – ${Math.max(...v)}°`]],
        C.abs(z) < 0.03 ? tx("At the centre every edge counts the same, so z reads the plain average.") : tx("Move z towards an edge and that edge’s share grows. The reading always stays between the coolest and the hottest edge."), [
          tx`Share of each edge in the reading at z:${W.map((w, i) => bar(tx`Edge ${i + 1}`, w, warm(v[i]), `${num(w * 100, 0)}% × ${v[i]}°`)).join("")}`,
          tx`Add share × temperature: ${r_(num(t, 1) + "°")}`,
        ]);
      return heatmap(p, (q) => temp(q, v)) + v.map((t, i) => rimArc(p, (i / N) * TAU + 0.015, ((i + 1) / N) * TAU - 0.015, t) + p.line([C.cis(at(i), 1.14), C.cis(at(i), 1.54)], "ax") + p.text(C.cis(at(i), 1.76), `${i + 1}: ${t}°`, 0, 5, "b", "middle")).join("") + v.map((_, i) => p.line([z, C.cis(at(i))], "k th").replace("<path", `<path opacity="${(0.1 + 0.9 * W[i]).toFixed(2)}"`)).join("");
    },
  });
  for (const row of [[0, 1, 2], [3, 4, 5]]) L.fields(tx`Edges ${row.map((i) => i + 1).join(", ")}`, "", row.map((i) => ["", () => T(i), (t) => H["t" + i].move(spot(i, Math.min(100, Math.max(0, t)))), "°", 10]));
}

// Conjugate velocity of a stream U past a cylinder a with clockwise circulation G.
const stream = (U, a, G) => (z) => C.add(C.k(C.sub([1, 0], C.div([a * a, 0], C.mul(z, z))), U), C.div([0, G / TAU], z));
export const flowSpeed = (U, a, G, z) => C.abs(stream(U, a, G)(z));
export function streamlines(p, U, a, G, rows = 30) {
  const f = stream(U, a, G), v = (z) => { const w = f(z), s = C.abs(w) || 1; return [w[0] / s, -w[1] / s]; }, [x0, x1] = p.x, [y0, y1] = p.y;
  const go = (start) => { const out = [start]; let z = start; for (let i = 0; i < 520; i++) { const h = 0.03, k1 = v(z), k2 = v(C.add(z, C.k(k1, h / 2))); z = C.add(z, C.k(k2, h)); if (z[0] > x1 + 0.1 || z[1] > y1 + 2 || z[1] < y0 - 5 || C.abs(z) < a * 0.995) break; out.push(z); } return out; };
  return Array.from({ length: rows }, (_, i) => p.line(go([x0, y0 - 4 + ((i + 0.5) / rows) * (y1 - y0 + 4)]), "bl th")).join("") + p.circle([0, 0], a, "cyl");
}
export function flow() {
  const L = lab($("f-flow")), [a] = L.panes(1), H = { z: { p: [0, 1.25], label: "z", cls: "fr" } }; a.id = "p-flo";
  let U, R, G; const lines = { key: "", svg: "" };
  H.z.fix = (z) => { const r = C.abs(z), m = R ? R() : 1; return r < m ? (r ? C.k(z, m / r) : [0, m]) : z; };
  const p = plane(L, a, {
    label: tx("Streamlines round a cylinder, with moving particles"), x: [-3.2, 3.2], y: [-2, 2], axes: false, step: 9, handles: H,
    draw(p) {
      if (!G) return "";
      const u = U(), r = R(), g = G(); H.z.p = H.z.fix(H.z.p);
      const z = H.z.p, w = stream(u, r, g)(z), v = [w[0], -w[1]], s = C.abs(v), top = 2 * u + g / (TAU * r), low = Math.abs(2 * u - g / (TAU * r)), q = g / (2 * TAU * r * u), key = [u, r, g, p.W].join();
      if (lines.key !== key) { lines.key = key; lines.svg = streamlines(p, u, r, g); }
      const stops = q <= 1 ? [Math.PI + Math.asin(q), -Math.asin(q)].map((t) => C.cis(t, r)) : [[0, -r * (q + Math.sqrt(q * q - 1))]];
      L.show([[tx("Speed at z"), num(s)], [tx("Pressure change at z"), num(0.5 * (u * u - s * s))], [tx("Speed over the top, underneath"), `${num(top)}, ${num(low)}`], [tx("Lift, ρUΓ"), num(u * g)]],
        q > 1.001 ? tx("The spin is so strong that the point of rest has left the cylinder.") : g > 0.01 ? tx("Spin moves the points of rest downwards and makes the top faster than the bottom. That difference is the lift.") : tx("With no spin, top and bottom match, so there is no lift."), [
          tx`Stream part: U(1 − a²/z²) = ${cx(C.k(C.sub([1, 0], C.div([r * r, 0], C.mul(z, z))), u))}`,
          tx`Spin part: iΓ/(2πz) = ${cx(C.div([0, g / TAU], z))}`,
          tx`Add them and take the conjugate: v = ${r_(cx(v))}, speed ${r_(num(s))}`,
          tx`Pressure, with density 1: ½(U² − speed²) = ½(${num(u * u)} − ${num(s * s)}) = ${num(0.5 * (u * u - s * s))}`,
        ]);
      return lines.svg + stops.map((t) => p.cross(t, "r")).join("") + (s > 0.02 ? p.arrow(z, C.add(z, C.k(v, 0.35)), "r", 9) : "");
    },
  });
  U = L.slide("flu", tx("Stream speed $U$"), [0.2, 2, 0.1, 1], () => p.draw(), { name: tx("the stream speed") });
  R = L.slide("fla", tx("Cylinder radius $a$"), [0.3, 1.4, 0.05, 1], () => p.draw(), { name: tx("the cylinder radius") });
  G = L.slide("flg", tx("Spin, $\\Gamma$"), [0, 20, 0.1, 4], () => p.draw(), { d: 1, name: tx("the spin $\\Gamma$") });
  const q = () => G() / (2 * TAU * R() * U());
  L.goals([
    [tx("Move $z$ to a place where the fluid is at rest."), () => flowSpeed(U(), R(), G(), H.z.p) < 0.06],
    [tx("Add spin until the two points of rest meet underneath."), () => near(q(), 1, 0.02)],
    [tx("Make the fluid over the top move at exactly three times the stream speed."), () => near(2 + 2 * q(), 3, 0.03)],
  ]);
  p.draw();
  // Particles ride the same velocity field that draws the lines.
  const svg = a.querySelector("svg"), g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "dots"); svg.insertBefore(g, svg.lastChild);
  const D = Array.from({ length: 70 }, (_, i) => [-3.2 + ((i * 0.618) % 1) * 6.4, -2 + ((i * 0.7549) % 1) * 4]);
  let id = 0, seen = false;
  const tick = () => {
    if (!a.isConnected) return;
    const f = stream(U(), R(), G()), rr = R();
    for (let i = 0; i < D.length; i++) {
      const w = f(D[i]); D[i] = [D[i][0] + w[0] * 0.012, D[i][1] - w[1] * 0.012];
      if (D[i][0] > 3.2 || Math.abs(D[i][1]) > 2.3 || C.abs(D[i]) < rr) D[i] = [-3.2, -2 + Math.random() * 4];
    }
    if (p.W) g.innerHTML = D.map((z) => { const [x, y] = p.at(z); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`; }).join("");
    id = seen && !calm.matches ? requestAnimationFrame(tick) : 0;
  };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !id) id = requestAnimationFrame(tick); });
  watch.observe(a);
}

export function rlc({ R, L, C: c, f }) { const w = TAU * f, xl = (w * L) / 1000, xc = 1e6 / (w * c), Z = [R, xl - xc]; return { xl, xc, Z, size: C.abs(Z), phase: C.arg(Z), f0: 1 / (TAU * Math.sqrt((L / 1000) * (c / 1e6))) }; }
export function impedance(p, s, k = 1) {
  // The capacitor's arrow is set to one side, so it stays readable next to the coil's.
  const R = s.Z[0] * k, xl = s.xl * k, z = C.k(s.Z, k), d = R + 0.75;
  return p.arrow([0, 0], [R, 0], "k") + p.arrow([R, 0], [R, xl], "bl") + p.arrow([d, xl], [d, z[1]], "k") + p.line([[R, xl], [d, xl]], "ax da") + p.line([z, [d, z[1]]], "ax da") + p.arrow([0, 0], z, "r", 12) + p.text([R / 2, 0], "R", 0, z[1] < 0 ? -8 : 18, "b", "middle") +
    (xl > 0.5 ? p.text([R, xl * 0.3], "jωL", 7, 4, "b") : "") + (Math.abs(xl - z[1]) > 0.3 ? p.text([d, (xl + z[1]) / 2], "−j/ωC", 8, 4, "b") : "") + p.text(z, "Z", -7, z[1] < 0 ? 16 : -6, "b", "end");
}
export function circuit() {
  const L = lab($("f-circuit")), [a, b] = L.panes(2);
  let R, Lm, Cu, f, V;
  const st = () => rlc({ R: R(), L: Lm(), C: Cu(), f: f() }), scale = (s) => 2.4 / Math.max(s.size, s.xl, s.xc, s.Z[0], 1);
  const left = plane(L, a, { title: tx("Impedance $Z$, in ohms"), label: tx("Impedance as arrows: resistance, coil and capacitor"), x: [-0.7, 4.9], y: [-2.7, 2.7], step: 9, draw: (p) => { if (!V) return ""; const s = st(), k = scale(s), u = 10 ** Math.floor(Math.log10(2.4 / k)); return p.line([[-0.45, 0], [-0.45, u * k]], "k") + p.text([-0.45, u * k], u + " Ω", 0, -6, "", "start") + impedance(p, s, k); } });
  const right = plane(L, b, { title: tx("Voltage and current in time"), label: tx("Voltage and current waves over two cycles"), x: [0, 2], y: [-1.35, 1.35], step: 0.5, axes: false, draw(p) {
    if (!V) return ""; const s = st(), top = V() / R(), i = V() / s.size, wave = (amp, ph, cls) => p.line(Array.from({ length: 121 }, (_, n) => [n / 60, amp * Math.sin((n / 60) * TAU - ph)]), cls), at = (0.25 + s.phase / TAU + 1) % 1;
    return `<path class="ax" d="M0 ${p.Y(0)}H${p.W}"/>` + wave(1, 0, "bl") + wave(Math.max(0.04, i / top), s.phase, "r") + p.line([[0.25, 1], [0.25, -1.2]], "bl th da") + p.line([[at, i / top], [at, -1.2]], "r th da") + p.text([0.25, 1], "V", -4, -8, "b", "end") + p.text([at, i / top], "I", 6, -8, "b");
  } });
  f = L.slide("cif", tx("Frequency $f$"), [1, 3, 0.005, Math.log10(60)], () => all(), { to: (v) => 10 ** v, from: Math.log10, d: 1, unit: " Hz", name: tx("the frequency") });
  R = L.slide("cir", tx("Resistance $R$"), [1, 200, 1, 20], () => all(), { d: 0, unit: " Ω", name: tx("the resistance") });
  Lm = L.slide("cil", tx("Inductance $L$"), [1, 500, 1, 100], () => all(), { d: 0, unit: " mH", name: tx("the inductance") });
  Cu = L.slide("cic", tx("Capacitance $C$"), [1, 200, 0.5, 47], () => all(), { d: 1, unit: " µF", name: tx("the capacitance") });
  V = L.slide("civ", tx("Supply $V$"), [12, 480, 1, 120], () => all(), { d: 0, unit: " V", name: tx("the supply voltage") });
  L.goals([
    [tx("Put the current in step with the voltage."), () => Math.abs(st().phase) < 0.018],
    [tx("Make the circuit resonate at 60 Hz."), () => near(st().f0, 60, 0.3)],
    [tx("Make the current lead the voltage by 45°."), () => near(st().phase / RAD, -45, 1)],
  ]);
  function all() {
    if (!V) return;
    left.draw(); right.draw();
    const s = st(), i = V() / s.size, ph = s.phase / RAD;
    L.show([[tx("Current"), num(i) + " A"], [tx("Impedance |Z|"), num(s.size, 1) + " Ω"], [tx("Power factor"), num(Math.cos(s.phase), 3)], [tx("Resonance at"), num(s.f0, 1) + " Hz"]],
      Math.abs(ph) < 1 ? tx("Resonance. Coil and capacitor cancel, and only R holds the current back.") : ph > 0 ? tx("The coil wins, so the current lags. Lower the frequency or the inductance to bring it back.") : tx("The capacitor wins, so the current leads. Raise the frequency or the capacitance to bring it back."), [
        tx`Coil: ωL = 2π × ${num(f(), 1)} × ${num(Lm() / 1000, 3)} = ${z_(num(s.xl, 1))} Ω`,
        tx`Capacitor: 1/(ωC) = ${num(s.xc, 1)} Ω`,
        tx`Z = ${num(R(), 0)} + j(${z_(num(s.xl, 1))} − ${num(s.xc, 1)}) = ${num(s.size, 1)} Ω at ${num(ph, 1)}°`,
        tx`Current: ${num(V(), 0)} ÷ ${num(s.size, 1)} = ${r_(num(i) + " A")}, ${Math.abs(ph) < 0.05 ? tx("in step") : ph > 0 ? tx`${num(ph, 1)}° behind` : tx`${num(-ph, 1)}° ahead`}`,
      ]);
  }
  all();
}
