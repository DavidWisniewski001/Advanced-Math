// Special functions for the later chapters. Every value here is checked against independent sums or known constants.
import { C, TAU } from "./core.js";
const PI = Math.PI, ONE = [1, 0], { add, sub, mul, div, k: sc, exp, abs, arg, sin } = C;
export const log = (z) => [Math.log(abs(z)), arg(z)];
export const cos = (z) => [Math.cos(z[0]) * Math.cosh(z[1]), -Math.sin(z[0]) * Math.sinh(z[1])];
export const pow = (z, a) => exp(mul(a, log(z)));

const G = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function gamma(s) {
  if (s[0] < 0.5) return div([PI, 0], mul(sin(sc(s, PI)), gamma(sub(ONE, s))));
  const z = sub(s, ONE), t = add(z, [7.5, 0]);
  let a = [G[0], 0]; for (let i = 1; i < 9; i++) a = add(a, div([G[i], 0], add(z, [i, 0])));
  return mul(sc(a, Math.sqrt(TAU)), exp(sub(mul(add(z, [0.5, 0]), log(t)), t)));
}

const Z = 46, D = (() => { const d = []; let s = 0, t = 1 / Z; for (let i = 0; i <= Z; i++) { s += t; d.push(Z * s); t *= (4 * (Z + i) * (Z - i)) / ((2 * i + 1) * (2 * i + 2)); } return d; })();
export function zeta(s) {
  if (s[0] < 0) { const r = sub(ONE, s); return mul(mul(mul(pow([2, 0], s), pow([PI, 0], sub(s, ONE))), mul(sin(sc(s, PI / 2)), gamma(r))), zeta(r)); }
  let a = 0, b = 0;
  for (let i = 0; i < Z; i++) { const L = Math.log(i + 1), m = ((i % 2 ? -1 : 1) * (D[i] - D[Z])) * Math.exp(-s[0] * L); a += m * Math.cos(s[1] * L); b -= m * Math.sin(s[1] * L); }
  return div([-a / D[Z], -b / D[Z]], sub(ONE, exp(sc(sub(ONE, s), Math.LN2))));
}
// Heights of the first zeros of zeta on Re s = 1/2.
export const ZEROS = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.00515, 49.773832, 52.970321, 56.446248, 59.347044, 60.831779, 65.112544, 67.079811, 69.546402, 72.067158, 75.704691, 77.14484, 79.337375, 82.910381, 84.735493, 87.425275, 88.809111, 92.491899, 94.651344, 95.870634, 98.831194, 101.317851];
export const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export const PRIMES = Array.from({ length: 1000 }, (_, i) => i).filter(isPrime);
export const psi = (x) => PRIMES.filter((p) => p <= x).reduce((s, p) => s + Math.log(p) * Math.floor(Math.log(x) / Math.log(p) + 1e-9), 0);
export const psiWave = (x, n) => x - Math.log(TAU) - 0.5 * Math.log(1 - 1 / (x * x)) - ZEROS.slice(0, n).reduce((s, g) => s + 2 * div(C.cis(g * Math.log(x), Math.sqrt(x)), [0.5, g])[0], 0);

// Weierstrass p-function and its derivative for periods 1 and t, summed row by row.
export function weier(t) {
  const M = Math.min(9, Math.ceil(3.2 / t[1]) + 1), csc2 = (z) => { const s = sin(sc(z, PI)); return div([PI * PI, 0], mul(s, s)); };
  let c = [PI * PI / 3, 0]; for (let m = 1; m <= M; m++) c = add(c, sc(csc2(sc(t, m)), 2));
  const rows = Array.from({ length: 2 * M + 1 }, (_, i) => sc(t, i - M));
  const home = (z) => { const m = Math.round(z[1] / t[1]), w = sub(z, sc(t, m)); return [w[0] - Math.round(w[0]), w[1]]; };
  const p = (z) => { z = home(z); return sub(rows.reduce((s, r) => add(s, csc2(add(z, r))), [0, 0]), c); };
  const d = (z) => { z = home(z); return rows.reduce((s, r) => { const w = sc(add(z, r), PI), q = sin(w); return add(s, div(sc(cos(w), -2 * PI ** 3), mul(q, mul(q, q)))); }, [0, 0]); };
  const e = [p([0.5, 0]), p(sc(t, 0.5)), p(add([0.5, 0], sc(t, 0.5)))];
  return { p, d, e, home, cubic: (w) => sc(e.reduce((q, r) => mul(q, sub(w, r)), ONE), 4) };
}

export const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export const squares2 = (n) => { const out = [], r = Math.floor(Math.sqrt(n)); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b === n) out.push([a, b]); return out; };
export const fourSquares = (n) => 8 * divisors(n).filter((d) => d % 4).reduce((s, d) => s + d, 0);
const PART = [1]; export const parts = (n) => { for (let m = PART.length; m <= n; m++) { let s = 0; for (let j = 1; ; j++) { const a = (j * (3 * j - 1)) / 2, b = a + j; if (a > m) break; s += (j % 2 ? 1 : -1) * (PART[m - a] + (b <= m ? PART[m - b] : 0)); } PART[m] = s; } return PART[n]; };
export const partsGuess = (n) => Math.exp(PI * Math.sqrt((2 * n) / 3)) / (4 * n * Math.sqrt(3));
export const factorial = (n) => gamma([n + 1, 0])[0];
export const stirling = (n) => Math.sqrt(TAU * n) * (n / Math.E) ** n;
export const thetaSum = (t) => { let s = 1; for (let n = 1; n < 40; n++) s += 2 * Math.exp(-PI * n * n * t); return s; };

// Image of the real line under the Schwarz-Christoffel integral: corners A, exponents b (interior angle = (1 - b) x 180 degrees).
export function christoffel(A, b) {
  const N = A.length, dir = (x) => A.reduce((s, a, i) => s - (x < a ? b[i] * PI : 0), 0), size = (x, skip) => A.reduce((q, a, i) => (i === skip ? q : q * Math.abs(x - a) ** -b[i]), 1);
  // x = a + s u^(1/(1-b)) removes the infinite slope at a corner.
  const half = (i, s, to, n = 24) => { const q = 1 / (1 - b[i]), U = Math.abs(to - A[i]) ** (1 - b[i]), out = [0]; let t = 0; for (let j = 0; j < n; j++) { const f = (u) => size(A[i] + s * u ** q, i) * q, u0 = (U * j) / n, h = U / n; t += (h / 6) * (f(u0 + 1e-12) + 4 * f(u0 + h / 2) + f(u0 + h)); out.push(t); } return out; };
  const tail = (i, s) => { const total = b.reduce((x, y) => x + y), out = half(i, s, A[i] + s, 24); let t = out.at(-1), x = 1; const step = 1.12; for (let j = 0; j < 260; j++) { const f = (y) => size(A[i] + s * y), y = x * step; t += ((y - x) / 6) * (f(x) + 4 * f((x + y) / 2) + f(y)); x = y; out.push(t); } if (total > 1) { t += (size(A[i] + s * x) * x) / (total - 1); out.push(t); } return out; };
  const pts = [], corner = []; let w = [0, 0];
  const go = (list, angle, back) => { const last = list.at(-1); (back ? [...list].reverse().map((v) => last - v) : list).forEach((v) => pts.push(add(w, C.cis(angle, v)))); w = add(w, C.cis(angle, last)); };
  go(tail(0, -1), dir(A[0] - 1), true); corner.push(w);
  for (let i = 0; i + 1 < N; i++) { const m = (A[i] + A[i + 1]) / 2, g = dir(m); go(half(i, 1, m), g); go(half(i + 1, -1, m), g, true); corner.push(w); }
  go(tail(N - 1, 1), dir(A[N - 1] + 1));
  return { pts, corner, end: w };
}
