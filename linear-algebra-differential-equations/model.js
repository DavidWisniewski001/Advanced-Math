/* Models: plain functions, inputs in, all outputs out. No drawing here. */
const EPS = 1e-9;

/* Eigenvalues of [[a,b],[c,d]] from trace and determinant. */
function eig2(A) {
  const [[a, b], [c, d]] = A;
  const T = a + d, D = a * d - b * c;
  let disc = T * T - 4 * D;
  if (Math.abs(disc) < EPS) disc = 0;
  const root = Math.sqrt(Math.abs(disc)) / 2;
  return disc >= 0
    ? { T, D, disc, real: true, l1: [T / 2 + root, 0], l2: [T / 2 - root, 0] }
    : { T, D, disc, real: false, l1: [T / 2, root], l2: [T / 2, -root] };
}

/* e^(At) for any 2 by 2 matrix. Works with repeated eigenvalues too. */
function expm2(A, t) {
  const s = (A[0][0] + A[1][1]) / 2;
  const q = s * s - (A[0][0] * A[1][1] - A[0][1] * A[1][0]);
  const B = [[A[0][0] - s, A[0][1]], [A[1][0], A[1][1] - s]];
  let C, S;
  if (Math.abs(q) < 1e-10) { C = 1; S = t; }
  else if (q > 0) { const r = Math.sqrt(q); C = Math.cosh(r * t); S = Math.sinh(r * t) / r; }
  else { const r = Math.sqrt(-q); C = Math.cos(r * t); S = Math.sin(r * t) / r; }
  const g = Math.exp(s * t);
  return [[g * (C + S * B[0][0]), g * S * B[0][1]], [g * S * B[1][0], g * (C + S * B[1][1])]];
}
const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
const solve2 = (M, b) => {
  const D = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  return [(b[0] * M[1][1] - M[0][1] * b[1]) / D, (M[0][0] * b[1] - M[1][0] * b[0]) / D];
};

/* 1. Two rooms and a door. v' = -a v + b w, w' = a v - b w. */
function rooms({ v0, w0, a, b, t }) {
  const A = [[-a, b], [a, -b]], N = v0 + w0, sum = a + b;
  const shut = sum < EPS;
  const vInf = shut ? v0 : (N * b) / sum, wInf = shut ? w0 : (N * a) / sum;
  const c2 = v0 - vInf;
  const at = (s) => { const d = c2 * Math.exp(-sum * s); return [vInf + d, wInf - d]; };
  const [v, w] = at(t);
  return { A, N, v, w, l1: 0, l2: -sum, vInf, wInf, c2, shut, at, eig: [[0, 0], [-sum, 0]], half: shut ? Infinity : Math.LN2 / sum };
}

/* 2. Two leaking tanks joined by a pipe. A = [[-(d+k), k], [k, -(d+k)]]. */
function tanks({ p, q, d, k, t }) {
  const A = [[-(d + k), k], [k, -(d + k)]];
  const c1 = (p + q) / 2, c2 = (p - q) / 2, l1 = -d, l2 = -(d + 2 * k);
  const at = (s) => { const m = c1 * Math.exp(l1 * s), n = c2 * Math.exp(l2 * s); return [m + n, m - n]; };
  const [y1, y2] = at(t);
  return { A, c1, c2, l1, l2, m1: c1 * Math.exp(l1 * t), m2: c2 * Math.exp(l2 * t), y1, y2, at, eig: [[l1, 0], [l2, 0]] };
}

/* 3. The plotter. A = [[a, 1], [c, a]], so the eigenvalues are a ± sqrt(c). */
const PAPER = 8;
function plotter({ a, c, p, q, t }) {
  const A = [[a, 1], [c, a]], e = eig2(A), y0 = [p, q];
  const at = (s) => mv(expm2(A, s), y0);
  let exit = Infinity;
  for (let s = 0; s <= 6.0001; s += 0.01) { const z = at(s); if (Math.max(Math.abs(z[0]), Math.abs(z[1])) > PAPER) { exit = Math.max(0, s - 0.01); break; } }
  const off = t > exit, tt = Math.min(t, exit);
  const [y1, y2] = at(tt);
  const re = Math.max(e.l1[0], e.l2[0]);
  const kind = !e.real ? (Math.abs(a) < EPS ? "circle" : a < 0 ? "spiralIn" : "spiralOut")
    : e.D < -EPS ? "saddle" : Math.abs(e.D) <= EPS ? "edge" : e.l1[0] < 0 ? "sink" : "source";
  return { A, e, T: e.T, D: e.D, y1, y2, len: Math.hypot(y1, y2), at, exit, off, tt, kind, stable: re < -EPS, omega: e.real ? 0 : e.l1[1], re, eig: [e.l1, e.l2] };
}

/* 4. y'' + B y' + C y = 0 from rest at y0. Companion matrix [[0, 1], [-C, -B]]. */
function cart({ B, C, y0, t }) {
  const A = [[0, 1], [-C, -B]], e = eig2(A);
  const at = (s) => mv(expm2(A, s), [y0, 0]);
  const [y, v] = at(t);
  const kind = B < EPS ? "none" : Math.abs(e.disc) < 1e-7 ? "critical" : e.disc < 0 ? "under" : "over";
  /* last time |y| is above 5% of the start, on a fine grid */
  let settle = 0;
  if (B < EPS) settle = Infinity;
  else for (let s = 0; s <= 40; s += 0.01) if (Math.abs(at(s)[0]) > 0.05 * y0) settle = s;
  if (settle > 39.9) settle = Infinity;
  return { A, e, y, v, at, kind, settle, Bc: 2 * Math.sqrt(C), omega: e.real ? 0 : e.l1[1], eig: [e.l1, e.l2], re: e.l1[0] };
}

/* Symmetric 2 by 2: eigenvalues in rising order, unit eigenvectors. */
function eigSym(S) {
  const [[a, b], [, d]] = S, m = (a + d) / 2, h = (a - d) / 2, r = Math.hypot(h, b);
  const lo = m - r, hi = m + r;
  if (r < EPS) return { l: [m, m], x: [[1, 0], [0, 1]], same: true };
  let u = Math.abs(b) < EPS ? (a <= d ? [1, 0] : [0, 1]) : [b, lo - a];
  const n = Math.hypot(...u); u = [u[0] / n, u[1] / n];
  if (u[0] < 0 || (Math.abs(u[0]) < EPS && u[1] < 0)) u = [-u[0], -u[1]];
  let w = [u[1], -u[0]]; if (w[0] < 0 || (Math.abs(w[0]) < EPS && w[1] < 0)) w = [-w[0], -w[1]];
  return { l: [Math.abs(lo) < EPS ? 0 : lo, hi], x: [u, w], same: false };
}

/* 5. Four nodes, five resistors, node 1 held at V, node 4 at ground,
      an equal capacitor from node 2 and node 3 to ground. v' = -K v + f. */
function network({ c1, c2, c3, c4, c5, V, t }) {
  const K = [[c1 + c3 + c5, -c3], [-c3, c2 + c3]], f = [c1 * V, c2 * V];
  const vp = solve2(K, f), E = eigSym(K);
  const c = E.x.map((x) => -(x[0] * vp[0] + x[1] * vp[1]));
  const at = (s) => [0, 1].map((i) => vp[i] + E.x.reduce((sum, x, j) => sum + c[j] * Math.exp(-E.l[j] * s) * x[i], 0));
  const flow = ([v2, v3]) => [c1 * (V - v2), c2 * (V - v3), c3 * (v3 - v2), c4 * V, c5 * v2];
  const y = at(t), w = flow(y), wInf = flow(vp);
  return { K, A: K.map((r) => r.map((n) => -n)), f, vp, E, c, at, v2: y[0], v3: y[1], w, I: w[0] + w[1] + w[3], IInf: wInf[0] + wInf[1] + wInf[3], v2Inf: vp[0], v3Inf: vp[1], l1: -E.l[0], l2: -E.l[1], eig: [[-E.l[0], 0], [-E.l[1], 0]], G: V > EPS ? (wInf[0] + wInf[1] + wInf[3]) / V : c4 + 0 };
}

/* 6. The series for e^(At) y(0), one link per term. */
const SERIES = {
  turn: { A: [[0, 1], [-1, 0]], y0: [1, 0], tMax: 3 },
  shear: { A: [[1, 1], [0, 1]], y0: [0, 1], tMax: 2 },
};
function series({ which, n, t }) {
  const { A, y0 } = SERIES[which], terms = [y0.slice()];
  for (let j = 1; j < n; j++) { const z = mv(A, terms[j - 1]); terms.push([(z[0] * t) / j, (z[1] * t) / j]); }
  const joints = [[0, 0]];
  for (const z of terms) { const p = joints[joints.length - 1]; joints.push([p[0] + z[0], p[1] + z[1]]); }
  const at = (s) => mv(expm2(A, s), y0);
  const exact = at(t), tip = joints[joints.length - 1], e = eig2(A);
  return { A, y0, terms, joints, tip, exact, err: Math.hypot(tip[0] - exact[0], tip[1] - exact[1]), last: Math.hypot(...terms[n - 1]), at, E: expm2(A, t), eig: [e.l1, e.l2] };
}

/* 7. Two unit masses, three springs. y'' + S y = 0, released from rest. */
function springs({ k1, k2, k3, p, q, t }) {
  const S = [[k1 + k2, -k2], [-k2, k2 + k3]], E = eigSym(S);
  const w = E.l.map((l) => Math.sqrt(Math.max(0, l)));
  const c = E.x.map((x) => x[0] * p + x[1] * q);
  const at = (s) => [0, 1].map((i) => E.x.reduce((sum, x, j) => sum + c[j] * Math.cos(w[j] * s) * x[i], 0));
  const [y1, y2] = at(t);
  /* show eigenvectors with their largest part equal to 1, and matching amplitudes */
  const big = E.x.map((x) => (Math.abs(x[1]) > Math.abs(x[0]) + EPS ? x[1] : x[0]));
  const X = E.x.map((x, j) => x.map((n) => n / big[j])), amp = c.map((n, j) => n * big[j]);
  return { S, l1: E.l[0], l2: E.l[1], w1: w[0], w2: w[1], X, amp, y1, y2, at, same: E.same, dot: X[0][0] * X[1][0] + X[0][1] * X[1][1], eig: [[0, w[0]], [0, w[1]], [0, -w[0]], [0, -w[1]]] };
}
