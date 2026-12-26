/* Models for the sections that had no machine: 1.3, 1.8, 2.7, 3.1, 3.2, 4.3, 4.5, 5.1, 5.5 and 8.2. */
function bank({ a, n, t }) {
  const r = a / 100, k = Math.floor(n * t + 1e-9), Y0 = 1000, at = (u) => Y0 * (1 + r / n) ** Math.floor(n * u + 1e-9), ex = (u) => Y0 * Math.exp(r * u);
  const y = at(t), e = ex(t);
  return { y, e, b: Y0 * (1 - r / n) ** -k, lost: e - y, k, step: 1 + r / n, dbl: Math.log(2) / r, eff: 100 * ((1 + r / n) ** n - 1), at, ex, Y0 };
}
function ladder({ which, y0, t }) {
  const g = which === "pull" ? 1 : -1, at = (u) => { const q = y0 * y0 + g * u * u; return q < -1e-9 ? NaN : Math.sqrt(Math.max(0, q)); }, y = at(t);
  return { y, slope: y > 1e-6 ? g * t / y : null, F: (y * y - y0 * y0) / 2, G: g * t * t / 2, C: y * y - g * t * t, at, g };
}
function tent({ a, c, y0, t }) {
  const same = Math.abs(c - a) < 1e-9, at = (u) => y0 * Math.exp(a * u) + (same ? u * Math.exp(a * u) : (Math.exp(c * u) - Math.exp(a * u)) / (c - a));
  const Y = (x, y) => { const p = [x - a, y], q = [x - c, y], n = [1 + y0 * q[0], y0 * q[1]]; return Math.hypot(...n) / Math.max(1e-9, Math.hypot(...p) * Math.hypot(...q)); };
  return { y: at(t), Ca: same ? null : y0 - 1 / (c - a), Cc: same ? null : 1 / (c - a), Y1: (1 + y0 * (1 - c)) / ((1 - a) * (1 - c)), slope0: a * y0 + 1, same, at, Y, eig: [[a, 0], [c, 0]] };
}
function field({ which, y0, t }) {
  const trap = which === "trap", f = (u, y) => (trap ? 1 + u - y : 2 - y), line = (u) => (trap ? u : 2), at = (u) => line(u) + (y0 - line(0)) * Math.exp(-u), y = at(t);
  return { y, slope: f(t, y), line: line(t), gap: y - line(t), at, f, lineAt: line, trap };
}
function map({ B, C, t }) {
  const q = B * B - 4 * C, A = [[0, 1], [-C, -B]];
  const at = (u) => { const h = -B / 2, e = Math.exp(h * u); if (Math.abs(q) < 1e-9) return [e * (1 - h * u), -e * h * h * u]; if (q < 0) { const w = Math.sqrt(-q) / 2; return [e * (Math.cos(w * u) - h / w * Math.sin(w * u)), -e * C / w * Math.sin(w * u)]; } const w = Math.sqrt(q) / 2, p = h + w, m = h - w, P = Math.exp(p * u), M = Math.exp(m * u); return [(p * M - m * P) / (p - m), p * m * (M - P) / (p - m)]; };
  const z = 1e-9, r = Math.sqrt(Math.abs(q)) / 2, eig = q < -z ? [[-B / 2, r], [-B / 2, -r]] : [[-B / 2 + r, 0], [-B / 2 - r, 0]];
  const kind = C < -z ? "saddle" : Math.abs(C) <= z ? "line" : q < -z ? (Math.abs(B) <= z ? "center" : B > 0 ? "spin" : "spout") : B > 0 ? "sink" : "source";
  const [y, v] = at(t), path = Array.from({ length: 241 }, (_, i) => at(8 * i / 240));
  return { y, v, q, eig, kind, A, at, path, edge: B * B / 4, stable: B > z && C > z };
}
function product({ p, q, r }) {
  const A = [[1, p], [0, 1]], B = [[q, 0], [0, r]], mul = (X, Y) => X.map((x) => [0, 1].map((j) => x[0] * Y[0][j] + x[1] * Y[1][j])), AB = mul(A, B), BA = mul(B, A);
  return { A, B, AB, BA, x1: AB[0][1], x2: BA[0][1], diff: AB[0][1] - BA[0][1], det: q * r };
}
function mirror({ which, th, x, y }) {
  const g = th * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), M = which === "mirror" ? [[1 - 2 * c * c, -2 * c * s], [-2 * c * s, 1 - 2 * s * s]] : [[c, -s], [s, c]];
  const ap = ([u, v]) => [M[0][0] * u + M[0][1] * v, M[1][0] * u + M[1][1] * v], w = ap([x, y]), w2 = ap(w), zero = Math.hypot(x, y) < 1e-9;
  return { M, w1: w[0], w2: w[1], len: Math.hypot(x, y), out: Math.hypot(...w), ang: zero ? null : Math.atan2(w[1], w[0]) * 180 / Math.PI, det: M[0][0] * M[1][1] - M[0][1] * M[1][0], tw: w2, d2: Math.hypot(w2[0] - x, w2[1] - y), c, s };
}
function colsp({ b1, b2, b3 }) {
  const test = 2 * b1 - b2 + b3, k = test / 6, p = [b1 - 2 * k, b2 + k, b3 - k], v1 = p[0], v2 = (p[1] - 4 * v1) / 3;
  return { test, dist: Math.abs(test) / Math.sqrt(6), v1, v2, p, ok: Math.abs(test) < 1e-9 };
}
function four({ x, y, b1, b2 }) {
  const k = (x + 2 * y) / 5, l = (b1 + 3 * b2) / 10, n = [x - k, y - 2 * k], e = [b1 - l, b2 - 3 * l];
  return { k, l, n, e, r: [k, 2 * k], p: [l, 3 * l], w1: x + 2 * y, w2: 3 * x + 6 * y, lenv: Math.hypot(x, y), lenr: Math.abs(k) * Math.sqrt(5), lenn: Math.hypot(...n), lene: Math.hypot(...e), short: [l / 5, 2 * l / 5], ok: Math.hypot(...e) < 1e-9 };
}
function fft({ N, k }) {
  const pts = Array.from({ length: N }, (_, j) => { const g = 2 * Math.PI * ((j * k) % N) / N; return [Math.cos(g), Math.sin(g)]; }), chain = [[0, 0]];
  for (const q of pts) { const l = chain[chain.length - 1]; chain.push([l[0] + q[0], l[1] + q[1]]); }
  const S = chain[N].map((q) => (Math.abs(q) < 1e-9 ? 0 : q)), gcd = (a, b) => (b ? gcd(b, a % b) : a), pow = Math.abs(Math.log2(N) % 1) < 1e-9;
  return { pts, chain, S1: S[0], S2: S[1], size: Math.hypot(...S), step: 360 * (k % N) / N, places: N / gcd(N, k % N || N), visits: gcd(N, k % N || N), full: N * N, fast: pow ? N / 2 * Math.log2(N) : null };
}
