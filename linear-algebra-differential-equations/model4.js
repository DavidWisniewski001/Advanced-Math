/* Models for sections 1.8 (exact equations), 2.1, 2.5, 3.3 (two populations), 5.3, 6.1, 7.1 (projections) and 8.3 (the heat kernel). */
function hill({ y0, t }) {
  const H = (u, y) => u * y + y * y / 2 - u * u / 2, at = (u) => -u + Math.sqrt(2 * u * u + y0 * y0), y = at(t);
  return { y, slope: (t - y) / (t + y), H, C: y0 * y0 / 2, now: H(t, y), Hy: t + y, Ht: y - t, low: y0 / Math.SQRT2, at };
}
function lift({ B, C, t }) {
  const h = B / 2, q = h * h - C, wn = Math.sqrt(C), Z = B / (2 * wn);
  const at = (u) => { const e = Math.exp(-h * u); if (Math.abs(q) < 1e-9) return 1 - e * (1 + h * u); if (q < 0) { const w = Math.sqrt(-q); return 1 - e * (Math.cos(w * u) + h / w * Math.sin(w * u)); } const w = Math.sqrt(q), a = -h + w, b = -h - w; return 1 + (b * Math.exp(a * u) - a * Math.exp(b * u)) / (a - b); };
  const under = q < -1e-9, w = under ? Math.sqrt(-q) : null, T = under ? Math.PI / w : null, eig = under ? [[-h, w], [-h, -w]] : [[-h + Math.sqrt(Math.max(0, q)), 0], [-h - Math.sqrt(Math.max(0, q)), 0]];
  let set = 0; for (let i = 0; i <= 6000; i++) if (Math.abs(at(i * .01) - 1) > .05) set = (i + 1) * .01;
  return { r: at(t), Z, wn, w, T, peak: under ? at(T) : 1, over: under ? 100 * (at(T) - 1) : 0, set, at, eig, kind: under ? "under" : Math.abs(q) < 1e-9 ? "crit" : "over" };
}
function beats({ wn, w, t }) {
  const same = Math.abs(wn - w) < 1e-9, F = 18, at = (u) => (same ? F * u * Math.sin(w * u) / (2 * w) : F * (Math.cos(w * u) - Math.cos(wn * u)) / (wn * wn - w * w));
  const env = (u) => (same ? F * u / (2 * w) : Math.abs(2 * F / (wn * wn - w * w) * Math.sin((wn - w) * u / 2)));
  let amp = 0; for (let i = 0; i <= 630; i++) amp = Math.max(amp, Math.abs(at(i * .01)));
  return { y: at(t), env: env(t), Y: same ? null : F / (wn * wn - w * w), beat: same ? null : 2 * Math.PI / Math.abs(wn - w), fast: (wn + w) / 2, slow: Math.abs(wn - w) / 2, amp, same, at, envAt: env, drive: Math.cos(w * t) };
}
function prey({ y0, z0, t }) {
  const h = .02, n = 1000, f = (y, z) => [y - y * z, y * z - z], P = [[y0, z0]]; let y = y0, z = z0;
  for (let i = 0; i < n; i++) { const a = f(y, z), b = f(y + h / 2 * a[0], z + h / 2 * a[1]), c = f(y + h / 2 * b[0], z + h / 2 * b[1]), d = f(y + h * c[0], z + h * c[1]); y += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); z += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); P.push([y, z]); }
  const at = (u) => { const k = Math.min(n, u / h), i = Math.min(n - 1, Math.floor(k)), g = k - i; return [0, 1].map((j) => P[i][j] + g * (P[i + 1][j] - P[i][j])); }, [a, b] = at(t), C = (p, q) => p + q - Math.log(p) - Math.log(q);
  let T = null, turn = 0; for (let i = 1; i <= n; i++) { const p = P[i - 1], q = P[i]; let d = Math.atan2(q[1] - 1, q[0] - 1) - Math.atan2(p[1] - 1, p[0] - 1); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; if (T === null && Math.hypot(y0 - 1, z0 - 1) > 1e-6 && turn >= 2 * Math.PI) T = i * h; }
  return { y: a, z: b, dy: a - a * b, dz: a * b - b, C: C(y0, z0), Cn: C(a, b), T, maxY: Math.max(...P.map((q) => q[0])), maxZ: Math.max(...P.map((q) => q[1])), at, path: P.filter((_, i) => i % 4 === 0) };
}
function cross({ b1, b2, c }) {
  const p = [2 * b1 - b2, b2 - b1, 0], s = [-3, 2, 1], v = p.map((q, i) => q + c * s[i]);
  return { p, s, v1: v[0], v2: v[1], v3: v[2], v, r1: v[0] + v[1] + v[2], r2: v[0] + 2 * v[1] - v[2], len: Math.hypot(...v) };
}
function market({ p, q, a0, k }) {
  const l2 = 1 - p - q, st = p + q > 1e-12 ? 100 * q / (p + q) : a0, at = (n) => st + (a0 - st) * l2 ** n, a = at(k);
  return { A: [[1 - p, q], [p, 1 - q]], a, b: 100 - a, sa: st, sb: 100 - st, l1: 1, l2, gap: Math.abs(a - st), at };
}
function proj({ a1, a2, b1, b2, v }) {
  const aa = a1 * a1 + a2 * a2, ab = a1 * b1 + a2 * b2, best = ab / aa, p = [best * a1, best * a2], e = [b1 - v * a1, b2 - v * a2], E = (u) => (b1 - u * a1) ** 2 + (b2 - u * a2) ** 2;
  return { aa, ab, best, p, p1: p[0], p2: p[1], e, dot: a1 * e[0] + a2 * e[1], E: E(v), Emin: E(best), EAt: E, P: [[a1 * a1 / aa, a1 * a2 / aa], [a1 * a2 / aa, a2 * a2 / aa]], ok: Math.abs(v - best) < 5e-3 };
}
const erf = (x) => { const z = Math.abs(x); if (z > 5) return Math.sign(x); let s = z, k = z; for (let n = 1; n < 120; n++) { k *= -z * z / n; s += k / (2 * n + 1); } return Math.sign(x) * 2 / Math.sqrt(Math.PI) * s; };
function spread({ which, t, x }) {
  const at = (u, T = t) => (which === "point" ? Math.exp(-u * u / (4 * T)) / Math.sqrt(4 * Math.PI * T) : erf(u / Math.sqrt(4 * T)));
  return { u: at(x), mid: at(0), sd: Math.sqrt(2 * t), inside: 100 * erf(Math.sqrt(2 * t) / Math.sqrt(4 * t)), slope: which === "point" ? -x / (2 * t) * at(x) : 2 * Math.exp(-x * x / (4 * t)) / Math.sqrt(4 * Math.PI * t), at };
}
