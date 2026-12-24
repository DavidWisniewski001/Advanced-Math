// Every number and every moving part on the page comes from these closed forms.
// Section numbers refer to McLachlan, Laplace Transforms and Their Applications.
const M = {
  W: 2, // angular frequency used for sin and cos in the first problem
  MORSE: 1, // interval of the Morse dot function
  // §1·11, §2·12, §2·13
  f(kind, t) {
    if (t < 0) return 0;
    if (kind === "one") return 1;
    if (kind === "sin") return Math.sin(M.W * t);
    if (kind === "cos") return Math.cos(M.W * t);
    return Math.floor(t / M.MORSE) % 2 === 0 ? 1 : 0;
  },
  phi0(kind, p) {
    const w = M.W;
    if (kind === "one") return 1;
    if (kind === "sin") return (w * p) / (p * p + w * w);
    if (kind === "cos") return (p * p) / (p * p + w * w);
    return 1 / (1 + Math.exp(-p * M.MORSE));
  },
  g: (s, t) => (t < s.h ? 0 : Math.exp(-s.a * (t - s.h)) * M.f(s.kind, t - s.h)),
  phi: (s) => Math.exp(-s.p * s.h) * (s.p / (s.p + s.a)) * M.phi0(s.kind, s.p + s.a),
  // §3·16, §3·17. The product form stays exact at w = a.
  osc(s, t) {
    const d = s.a - s.w, q = s.a + s.w;
    const slow = Math.abs(d) < 1e-7 ? t / 2 : Math.sin((d * t) / 2) / d;
    const driven = 2 * s.A * (Math.sin((q * t) / 2) / q) * slow;
    const free = s.y0 * Math.cos(s.a * t) + (s.y1 / s.a) * Math.sin(s.a * t);
    return { y: driven + free, driven, free, support: (s.A / (s.a * s.a)) * Math.cos(s.w * t) };
  },
  // §3·18
  lc(s, t) {
    const w = 1 / Math.sqrt(s.L * s.C), a = s.a, g = s.E / s.L / (a * a + w * w), e = Math.exp(-a * t);
    const sn = Math.sin(w * t), cs = Math.cos(w * t);
    const driven = g * (w * sn + a * cs - a * e), free = -w * s.Q * sn;
    return { w, I: driven + free, driven, free, Q: g * (e + (a / w) * sn - cs) + s.Q * cs, E: s.E * e };
  },
  // §3·211, with L1 = 1 H
  tr(s) {
    const L1 = 1, L2 = s.L2, k2 = 1 - s.k * s.k;
    const a = (s.R1 / L1 + s.R2 / L2) / k2, b = (s.R1 * s.R2) / (L1 * L2) / k2, c = s.k / (k2 * Math.sqrt(L1 * L2));
    const al = Math.sqrt(Math.max(1e-12, (a * a) / 4 - b)), s1 = a / 2 - al, s2 = a / 2 + al, D = k2 * L1 * L2;
    const res = (x, y) => (s.R2 - x * L2) / (-x * (y - x));
    const peak = Math.log(s2 / s1) / (s2 - s1);
    const I2 = (t) => ((-c * s.E) / (2 * al)) * (Math.exp(-s1 * t) - Math.exp(-s2 * t));
    const I1 = (t) => (s.E / D) * (s.R2 / b + res(s1, s2) * Math.exp(-s1 * t) + res(s2, s1) * Math.exp(-s2 * t));
    return { a, b, c, al, s1, s2, peak, I1, I2 };
  },
  erfc(x) {
    // W. J. Cody style rational fit (Numerical Recipes erfcc), relative error below 1.2e-7
    const z = Math.abs(x), t = 1 / (1 + z / 2);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  },
  // §4·11
  heat: (s, x, t) => (t <= 0 ? (x <= 0 ? s.T1 : s.T0) : s.T0 + (s.T1 - s.T0) * M.erfc(x / (2 * Math.sqrt(s.k * t)))),
  // §7·18
  blows(s, t) {
    const n = Math.floor(t / s.h + 1e-9), u = s.A / s.m;
    return { n: n + 1, v: u * (n + 1), x: u * (((n * (n + 1)) / 2) * s.h + (n + 1) * (t - n * s.h)) };
  },
  series(s, t, N) {
    let sum = 0;
    for (let n = 1; n <= N; n++) sum += Math.sin((2 * Math.PI * n * t) / s.h) / n;
    return (s.A / s.m) * (t / s.h + 0.5 + sum / Math.PI);
  },
};

export { M };
