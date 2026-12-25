/* Models for Chapters 1 to 5, 7 and 8, and matrix powers. Same rule: inputs in, all outputs out. */
const TINY = 1e-9;
const lerp = (P, t, h) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(t / h))), q = Math.max(0, Math.min(1, t / h - i)); return P[i].map((a, k) => a + (P[i + 1][k] - a) * q); };

/* 1.4  y' = q - k y, with a dose D added at t = 1 */
function bath({ k, q, y0, D, t }) {
  const yInf = q / k, at = (s) => yInf + (y0 - yInf) * Math.exp(-k * s) + (s >= 1 ? D * Math.exp(-k * (s - 1)) : 0);
  const y = at(t);
  return { y, yInf, gap: y - yInf, out: k * y, half: Math.LN2 / k, at, eig: [[-k, 0]] };
}
/* 1.5  T' = k (cos wt - T), the steady oscillation */
function house({ k, w, t }) {
  const gain = (v) => k / Math.hypot(k, v), G = gain(w), lag = Math.atan2(w, k);
  return { G, lag, deg: lag * 180 / Math.PI, delay: lag / w, inp: Math.cos(w * t), y: G * Math.cos(w * t - lag), gain, at: (s) => G * Math.cos(w * s - lag), inAt: (s) => Math.cos(w * s) };
}
/* 1.7  y' = a y - b y^2 - h, stopped at zero */
function fish({ a, b, h, y0, t }) {
  const c = a / (2 * b), D = c * c - h / b, u0 = y0 - c, f = (y) => a * y - b * y * y - h;
  const raw = (s) => {
    if (Math.abs(D) < 1e-7) { const d = 1 + b * u0 * s; return d <= 0 ? -1 : c + u0 / d; }
    const k = Math.sqrt(Math.abs(D));
    if (D > 0) { const T = Math.tanh(b * k * s), d = k + u0 * T; return d <= 0 ? -1 : c + k * (u0 + k * T) / d; }
    const p = Math.atan(u0 / k) - b * k * s; return p <= -Math.PI / 2 ? -1 : c + k * Math.tan(p);
  };
  let gone = Infinity;
  if (h > 0 && f(1e-9) < 0) for (let s = 0; s <= 40; s += .01) if (raw(s) <= 0) { gone = s; break; }
  const at = (s) => (s >= gone ? 0 : Math.max(0, raw(s))), y = at(t);
  const k = D >= 0 ? Math.sqrt(D) : NaN;
  return { y, rate: y > 0 ? f(y) : 0, hi: D >= 0 ? c + k : null, lo: D >= 0 ? c - k : null, hMax: a * a / (4 * b), gone, f, at, raw, dead: y <= 0 };
}
/* 2.4  y'' + B y' + C y = cos wt, the steady oscillation */
function shaker({ B, C, w, t }) {
  const D = (v) => (C - v * v) ** 2 + (B * v) ** 2, gain = (v) => 1 / Math.sqrt(D(v)), G = gain(w), lag = Math.atan2(B * w, C - w * w);
  const r = C - B * B / 2;
  return { M: (C - w * w) / D(w), N: B * w / D(w), G, lag, deg: lag * 180 / Math.PI, wn: Math.sqrt(C), wr: r > 0 ? Math.sqrt(r) : 0, y: G * Math.cos(w * t - lag), F: Math.cos(w * t), at: (s) => G * Math.cos(w * s - lag), gain };
}
/* 2.5  one loop with R, L, C and a source of 1 volt */
function rlc({ R, L, C, w, t }) {
  const X = (v) => v * L - 1 / (v * C), mag = (v) => Math.hypot(R, X(v)), Z = mag(w), lag = Math.atan2(X(w), R);
  return { R, X: X(w), Z, lag, deg: lag * 180 / Math.PI, I: 1 / Z, w0: 1 / Math.sqrt(L * C), v: Math.cos(w * t), i: Math.cos(w * t - lag) / Z, at: (s) => Math.cos(w * s - lag) / Z, vAt: (s) => Math.cos(w * s), mag };
}
/* 2.2  the point e^((a + iw)t) */
function crank({ a, w, t }) {
  const at = (s) => { const r = Math.exp(a * s); return [r * Math.cos(w * s), r * Math.sin(w * s)]; }, [x, y] = at(t);
  return { x, y, r: Math.exp(a * t), deg: w * t * 180 / Math.PI, B: -2 * a, C: a * a + w * w, at, eig: [[a, w], [a, -w]] };
}
/* 3.3  y' = a y - y^3, a ball that always rolls downhill */
function ball({ a, y0, t }) {
  const at = (s) => { if (Math.abs(a) < TINY) return y0 / Math.sqrt(1 + 2 * y0 * y0 * s); const e = Math.exp(-2 * a * s); return y0 / Math.sqrt(e + y0 * y0 * (1 - e) / a); };
  const y = at(t), top = a > 0 ? Math.sqrt(a) : 0;
  return { y, slope: a * y - y ** 3, Y: top, d0: a, dY: a > 0 ? -2 * a : null, end: Math.abs(y0) < TINY ? 0 : a > 0 ? Math.sign(y0) * top : 0, at, f: (z) => a * z - z ** 3, hill: (z) => -a * z * z / 2 + z ** 4 / 4 };
}
/* 3.3  y'' + B y' + sin y = 0, by Runge-Kutta with small steps */
const swingMemo = {};
function swing({ B, y0, v0, t }) {
  const key = [B, y0, v0].join(), h = .02; let P = swingMemo[key];
  if (!P) {
    const g = ([y, z]) => [z, -Math.sin(y) - B * z], ad = (p, k, s) => [p[0] + k[0] * s, p[1] + k[1] * s]; let p = [y0, v0]; P = [p];
    for (let i = 0; i < 1000; i++) { const a = g(p), b = g(ad(p, a, h / 2)), c = g(ad(p, b, h / 2)), d = g(ad(p, c, h)); p = [0, 1].map((j) => p[j] + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); P.push(p); }
    const ks = Object.keys(swingMemo); if (ks.length > 40) delete swingMemo[ks[0]]; swingMemo[key] = P;
  }
  const at = (s) => lerp(P, s, h), [y, z] = at(t), q = B * B / 4;
  const low = q >= 1 ? [[-B / 2 + Math.sqrt(q - 1), 0], [-B / 2 - Math.sqrt(q - 1), 0]] : [[-B / 2, Math.sqrt(1 - q)], [-B / 2, -Math.sqrt(1 - q)]];
  return { y, z, E: z * z / 2 + 1 - Math.cos(y), at, P, low, high: [-B / 2 + Math.sqrt(q + 1), -B / 2 - Math.sqrt(q + 1)], turns: Math.round(P[1000][0] / (2 * Math.PI)), eig: low };
}
/* 3.4, 3.5  y' = a y, y(0) = 1, with n steps in each unit of time, up to t = 2 */
function euler({ a, n }) {
  const h = 1 / n, z = a * h, gE = 1 + z, gR = 1 + z + z * z / 2 + z ** 3 / 6 + z ** 4 / 24, N = 2 * n;
  const E = Array.from({ length: N + 1 }, (_, i) => gE ** i), R = Array.from({ length: N + 1 }, (_, i) => gR ** i), x = Math.exp(a);
  return { h, gE, gR, gX: Math.exp(z), E, R, yE: E[n], yR: R[n], yX: x, eE: x - E[n], eR: x - R[n], ok: Math.abs(gE) <= 1 + TINY || a > 0, line: (A) => (s) => lerp(A.map((v) => [v]), s, h)[0], exact: (s) => Math.exp(a * s) };
}
/* 4.1  A = [1 -2; 2 1], column picture */
function columns({ x, y, b1, b2 }) {
  const p = [x - 2 * y, 2 * x + y], sx = (b1 + 2 * b2) / 5, sy = (b2 - 2 * b1) / 5;
  return { p1: p[0], p2: p[1], gap: Math.hypot(p[0] - b1, p[1] - b2), sx, sy, one: [x, 2 * x] };
}
/* 4.2  the 3 by 3 example, with two entries free, shown after 0 to 3 steps */
function elim({ step, d, e }) {
  let M = [[2, 4, -2, 2], [4, d, -3, 8], [-2, -3, e, 10]]; const all = [M.map((r) => r.slice())], sub = (M, i, j, l) => M.map((r, k) => (k === i ? r.map((v, c) => v - l * M[j][c]) : r.slice()));
  M = sub(M, 1, 0, 2); all.push(M); M = sub(M, 2, 0, -1); all.push(M);
  const swap = Math.abs(M[1][1]) < TINY; if (swap) M = [M[0], M[2], M[1]];
  const l = M[2][1] / M[1][1]; M = sub(M, 2, 1, l); all.push(M);
  const p3 = M[2][2], sing = Math.abs(p3) < TINY; let v = null;
  if (!sing) { const z = M[2][3] / p3, y = (M[1][3] - M[1][2] * z) / M[1][1]; v = [(2 - 4 * y + 2 * z) / 2, y, z]; }
  return { all, M: all[step], U: M, l, swap, sing, p1: 2, p2: M[1][1], p3: sing ? 0 : p3, v, x: v && v[0], y: v && v[1], z: v && v[2], det: (swap ? -1 : 1) * 2 * M[1][1] * (sing ? 0 : p3) };
}
/* 4.4  the 2 by 2 inverse, as areas */
function inverse({ a, b, c, d }) {
  const D = a * d - b * c, sing = Math.abs(D) < 1e-7, dot = a * b + c * d;
  return { A: [[a, b], [c, d]], D: sing ? 0 : D, sing, inv: sing ? null : [[d / D, -b / D], [-c / D, a / D]], l1: Math.hypot(a, c), l2: Math.hypot(b, d), dot, area: Math.abs(D), areaInv: sing ? null : 1 / Math.abs(D) };
}
/* 5.2, 5.3  A = [1 2; 3 d], v = (p, 0) + c (-2, 1) */
function nulls({ p, c, d }) {
  const v = [p - 2 * c, c], w = [v[0] + 2 * v[1], 3 * v[0] + d * v[1]], sing = Math.abs(d - 6) < TINY;
  return { v1: v[0], v2: v[1], w1: w[0], w2: w[1], rank: sing ? 1 : 2, nd: sing ? 1 : 0, det: d - 6, move: Math.abs(c * (d - 6)), sing };
}
/* 5.4  are three vectors independent? */
const U1 = [1, 3, 2], U2 = [2, 1, 3];
function rods({ x, y, z }) {
  const det = 7 * x + y - 5 * z, n = Math.sqrt(75), flat = Math.abs(det) < TINY, zero = !x && !y && !z;
  /* when flat, u3 = p u1 + q u2 from the first two components */
  const p = (2 * y - x) / 5, q = (3 * x - y) / 5;
  return { det, vol: Math.abs(det), dist: Math.abs(det) / n, rank: flat ? 2 : 3, flat, zero, p, q };
}
/* 5.6  complete graph on 4 nodes, node 4 in the middle */
const EDGES = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4]];
function graph({ v1, v2, v3, v4, c }) {
  const v = [v1 + c, v2 + c, v3 + c, v4 + c], b = EDGES.map(([i, j]) => v[j - 1] - v[i - 1]);
  return { v, b, b1: b[0], b2: b[1], b3: b[2], b4: b[3], b5: b[4], b6: b[5], A: b[0] + b[4] - b[3], B: b[3] - b[5] - b[1], C: b[2] + b[5] - b[4] };
}
/* 6.2  u(k+1) = [a b; 1 0] u(k) */
function powers({ a, b, p, q, k }) {
  const seq = [[p, q]]; for (let i = 0; i < 12; i++) { const [x, y] = seq[i]; seq.push([a * x + b * y, x]); }
  const r = Math.sqrt(a * a + 4 * b), l1 = (a + r) / 2, l2 = (a - r) / 2, [x, y] = seq[k], c1 = r > TINY ? (p - l2 * q) / r : NaN, c2 = r > TINY ? (l1 * q - p) / r : NaN;
  return { seq, x, y, ratio: Math.abs(y) > TINY ? x / y : null, l1, l2, c1, c2, big: c1 * l1 ** k, small: c2 * l2 ** k, ratioAt: (j) => (Math.abs(seq[j][1]) > TINY ? seq[j][0] / seq[j][1] : NaN), eig: [[l1, 0], [l2, 0]] };
}
/* 7.1  a line C + D t through four points */
const TT = [0, 1, 3, 4];
function fit({ b1, b2, b3, b4, C, D }) {
  const b = [b1, b2, b3, b4], e = b.map((v, i) => v - C - D * TT[i]), S = b1 + b2 + b3 + b4, W = b2 + 3 * b3 + 4 * b4;
  const Cb = (26 * S - 8 * W) / 40, Db = (4 * W - 8 * S) / 40, sq = (a) => a.reduce((s, v) => s + v * v, 0);
  return { b, e, e1: e[0], e2: e[1], e3: e[2], e4: e[3], E: sq(e), Cb, Db, Emin: sq(b.map((v, i) => v - Cb - Db * TT[i])), s0: e[0] + e[1] + e[2] + e[3], s1: e[1] + 3 * e[2] + 4 * e[3], S, W };
}
/* 7.2  energy x'Sx */
function bowl({ a, b, c, x, y }) {
  const m = (a + c) / 2, r = Math.hypot((a - c) / 2, b), z = (v) => (Math.abs(v) < 1e-9 ? 0 : v), l1 = z(m - r), l2 = z(m + r), en = (u, v) => a * u * u + 2 * b * u * v + c * v * v;
  return { E: en(x, y), en, l1, l2, det: z(a * c - b * b), kind: l1 > 0 ? "pos" : l2 < 0 ? "neg" : l1 === 0 && l2 === 0 ? "zero" : l1 === 0 || l2 === 0 ? "semi" : "saddle", ang: Math.atan2(2 * b, a - c) / 2 };
}
/* 7.2  singular values: the unit circle becomes an ellipse */
function svd({ a, b, c, d, th }) {
  const p = a * a + c * c, q = a * b + c * d, r = b * b + d * d, m = (p + r) / 2, h = Math.hypot((p - r) / 2, q), s1 = Math.sqrt(Math.max(0, m + h)), D = a * d - b * c, s2 = s1 > 1e-9 ? Math.abs(D) / s1 : 0;
  const ang = h < 1e-9 ? 0 : Math.atan2(2 * q, p - r) / 2, map = (t) => [a * Math.cos(t) + b * Math.sin(t), c * Math.cos(t) + d * Math.sin(t)], T = th * Math.PI / 180, o = map(T);
  return { s1, s2, D, ang, v1: ((ang * 180 / Math.PI) % 180 + 180) % 180, out: o, len: Math.hypot(...o), map, T, lenAt: (g) => Math.hypot(...map(g * Math.PI / 180)), S: [[p, q], [q, r]] };
}
/* 7.3  -y'' = P delta(x - a), both ends fixed */
function line({ a, P, x }) {
  const at = (s) => P * (s <= a ? s * (1 - a) : a * (1 - s));
  return { top: P * a * (1 - a), sl: P * (1 - a), sr: -P * a, y: at(x), at, jump: -P };
}
/* 7.4  four inside points, each the average of its neighbours plus f/4 */
function plate({ n, e, s, w, f }) {
  /* [north-west, north-east, south-west, south-east] */
  const r = [n + w + f, n + e + f, s + w + f, s + e + f], T = r[0] + r[1] + r[2] + r[3];
  const U = r.map((v, i) => { const o = r[3 - i], m = T - v - o; return (7 * v + 2 * m + o) / 24; });
  return { U, nw: U[0], ne: U[1], sw: U[2], se: U[3], avg: (n + e + s + w) / 4, max: Math.max(...U) };
}
/* 8.1  partial sums for a square wave or a repeating ramp */
const WAVES = {
  jump: { b: (k) => (k % 2 ? 4 / (Math.PI * k) : 0), fn: Math.sin, a0: 0, exact: (x) => (Math.abs(Math.sin(x)) < 1e-9 ? 0 : Math.sin(x) > 0 ? 1 : -1) },
  ramp: { b: (k) => (k % 2 ? -4 / (Math.PI * k * k) : 0), fn: Math.cos, a0: Math.PI / 2, exact: (x) => Math.abs(x) },
};
function sumOf({ which, N, x }) {
  const W = WAVES[which], ks = Array.from({ length: N }, (_, i) => 2 * i + 1), at = (s) => ks.reduce((t, k) => t + W.b(k) * W.fn(k * s), W.a0);
  let peak = -9, err = 0; for (let i = 0; i <= 2000; i++) { const s = Math.PI * i / 2000, v = at(s); if (v > peak) peak = v; if (i && i < 2000) err += (v - W.exact(s)) ** 2 / 2000; }
  return { W, ks, at, y: at(x), ex: W.exact(x), last: Math.abs(W.b(ks[N - 1])), peak, rms: Math.sqrt(err) };
}
/* 8.3  u_t = c u_xx on a bar, u = 0 at both ends */
function bar({ which, c, t, x }) {
  const s = (n) => Math.sin(n * Math.PI * x);
  const u = (z, q) => { if (which === "one") return Math.exp(-c * Math.PI ** 2 * q) * Math.sin(Math.PI * z); if (q * c < 1e-7) return z > 1e-9 && z < 1 - 1e-9 ? 1 : 0; let S = 0; for (let k = 1; k < 1200; k += 2) { const g = Math.exp(-c * k * k * Math.PI ** 2 * q); if (g < 1e-12) break; S += 4 / (Math.PI * k) * g * Math.sin(k * Math.PI * z); } return S; };
  const one = which === "one", b = (k) => (one ? (k === 1 ? 1 : 0) : 4 / (Math.PI * k)) * Math.exp(-c * k * k * Math.PI ** 2 * t);
  let H = 0; if (one) H = 2 / Math.PI * b(1); else for (let k = 1; k < 4000; k += 2) H += b(k) * 2 / (Math.PI * k);
  return { u, y: u(x, t), mid: u(.5, t), b1: b(1), b3: b(3), H, rate: c * Math.PI ** 2, s };
}
/* 8.4  plucked string: two half shapes travelling apart */
function pluck({ p, c, t, x }) {
  const tri = (z) => { let q = ((z % 2) + 2) % 2, s = 1; if (q > 1) { q = 2 - q; s = -1; } return s * (q <= p ? q / p : (1 - q) / (1 - p)); };
  const L = (z, s) => tri(z + c * s) / 2, R = (z, s) => tri(z - c * s) / 2, u = (z, s) => L(z, s) + R(z, s), b = (k) => 2 * Math.sin(k * Math.PI * p) / (k * k * Math.PI ** 2 * p * (1 - p));
  return { L, R, u, y: u(x, t), T: 2 / c, fr: c / 2, b1: b(1), b2: b(2), b3: b(3) };
}
/* 8.6  y' - a y = f(t), f = F for 0 < t < T, by convolution */
function conv({ a, F, T, t }) {
  const area = (s) => (Math.abs(a) < TINY ? s : (Math.exp(a * s) - 1) / a), at = (s) => (s <= T ? F * area(s) : F * area(T) * Math.exp(a * (s - T)));
  return { y: at(t), at, peak: at(T), inp: t < T && t >= 0 ? F : 0, dose: F * T, g: (s) => (s >= 0 ? Math.exp(a * s) : 0), slice: (tau) => (tau < T && tau <= t ? F * Math.exp(a * (t - tau)) : 0), eig: [[a, 0]] };
}
