/* Each lab: controls, outputs, worked steps, plot. Text comes from strings.js, numbers from model.mjs. */
const cx = (l) => (Math.abs(l[1]) < 1e-9 ? f(l[0]) : `${Math.abs(l[0]) < 5e-3 ? "" : f(l[0]) + " "}${Math.abs(l[0]) < 5e-3 ? "± " : "± "}${f(Math.abs(l[1])) === "1" ? "" : f(Math.abs(l[1]))}i`);
const pair = (e) => (Math.abs(e[0][1]) > 1e-9 ? cx(e[0]) : `${f(e[0][0])}, ${f(e[1][0])}`);
const ex = (l) => (Math.abs(l) < 5e-4 ? "" : `e^{${f(l) === "1" ? "" : f(l) === "−1" ? "-" : f(l)}t}`);
const LABS = [
  { id: "rooms", model: rooms, tMax: 4, book: { v0: 30, w0: 10, a: 1, b: 1, t: 1 },
    ctl: { v0: [0, 40, 1], w0: [0, 40, 1], a: [0, 3, .1], b: [0, 3, .1], t: [0, 4, .01] },
    out: ["v", "w", "N", "l1", "l2", "vInf", "wInf"], cls: { v: "cA", w: "cB" }, ok: 1, demo: { a: 2, b: 2 },
    presets: [{}, { v0: 4, w0: 1, a: 2, b: 3 }], ck: 1,
    curves: [["cA", (m, t) => m.at(t)[0], "v"], ["cB", (m, t) => m.at(t)[1], "w"]], eigR: [-6.6, 1.2],
    steps(s, m, x) {
      if (m.shut) return [[x.h[0], [`$A = ${mstr(m.A)}$`]], [x.h[1], [x.shut]]];
      return [[x.h[0], [`$\\mat{v';w'} = ${mstr(m.A)}\\mat{v;w}$`]],
        [x.h[1], [`$${vstr([s.v0, s.w0])} = ${vstr([m.vInf, m.wInf])} ${plus(m.c2)}\\mat{1;-1}$`, `$A${vstr([m.vInf, m.wInf])} = \\mat{0;0}   ,  A\\mat{1;-1} = ${f(m.l2)}\\mat{1;-1}$`]],
        [x.h[2], [`$\\mat{v;w} = ${vstr([m.vInf, m.wInf])}${plus(m.c2)}\\,${ex(m.l2)}\\mat{1;-1}$`]],
        [x.h[3], [`$v(${f(s.t)}) = \\a{${f(m.v)}} ,  w(${f(s.t)}) = \\b{${f(m.w)}}$`]]];
    } },
  { id: "tanks", model: tanks, tMax: 4, book: { p: 6, q: 2, d: 1, k: 1, t: .5 },
    ctl: { p: [0, 8, .1], q: [0, 8, .1], d: [0, 2, .05], k: [0, 3, .05], t: [0, 4, .01] },
    out: ["y1", "y2", "m1", "m2", "l1", "l2"], cls: { y1: "cA", y2: "cB" }, ok: 1, demo: { k: 3 }, ck: 0,
    curves: [["cA", (m, t) => m.at(t)[0], "y₁"], ["cB", (m, t) => m.at(t)[1], "y₂"]], eigR: [-8.6, 1.4],
    steps(s, m, x) {
      const a = s.d + s.k, c0 = m.l1 * m.l2;
      return [[x.h[0], [`$\\det \\mat{${f(-a)}-λ,${f(s.k)};${f(s.k)},${f(-a)}-λ} = λ^2${term(2 * a, "λ")}${plus(c0)} = 0$`, `$λ_1 = ${f(m.l1)} ,  λ_2 = ${f(m.l2)}$`]],
        [x.h[1], [`$\\mat{1,1;1,-1}\\mat{c_1;c_2} = ${vstr([s.p, s.q])}$`, `$c_1 = \\frac{${f(s.p)} + ${f(s.q)}}{2} = ${f(m.c1)} ,  c_2 = \\frac{${f(s.p)} - ${f(s.q)}}{2} = ${f(m.c2)}$`]],
        [x.h[2], [`$\\v{y}(t) = ${f(m.c1)}\\,${ex(m.l1)}\\mat{1;1}${plus(m.c2)}\\,${ex(m.l2)}\\mat{1;-1}$`]],
        [x.h[3], [`$\\v{y}(${f(s.t)}) = ${f(m.m1)}\\mat{1;1}${plus(m.m2)}\\mat{1;-1} = \\mat{\\a{${f(m.y1)}};\\b{${f(m.y2)}}}$`]]];
    } },
  { id: "plotter", model: plotter, tMax: 6, book: { a: -2, c: -1, p: 6, q: 2, t: 1.5 },
    ctl: { a: [-3, 1, .1], c: [-4, 4, .1], p: [-7, 7, .1], q: [-7, 7, .1], t: [0, 6, .01] },
    out: ["y1", "y2", "len", "T", "D", "eig", "kindT"], cls: { y1: "cA", y2: "cB" }, ok: 1, demo: { c: 1 },
    presets: [{ t: 1.5 }, { a: 0, t: 5 }, { c: 1, t: 1.5 }], ck: 2,
    view: (m, x) => ({ eig: pair(m.eig), kindT: x.kinds[m.kind], note: m.off ? x.off : "" }),
    curves: [["cA", (m, t) => (t <= m.exit ? m.at(t)[0] : NaN), "y₁"], ["cB", (m, t) => (t <= m.exit ? m.at(t)[1] : NaN), "y₂"]], eigR: [-5.4, 3.4],
    steps(s, m, x) {
      const r = Math.sqrt(Math.abs(s.c)), a = f(s.a);
      let sol;
      if (Math.abs(s.c) < 1e-9) sol = [x.rep, `$\\v{y}(t) = ${ex(s.a)}\\mat{${f(s.p)}${plus(s.q)}t;${f(s.q)}}$`];
      else if (s.c < 0) sol = [`$\\v{y}(t) = ${ex(s.a)}\\mat{${f(s.p)}\\cos ${f(r)}t${plus(s.q / r)}\\sin ${f(r)}t;${f(s.q)}\\cos ${f(r)}t${plus(-s.p * r)}\\sin ${f(r)}t}$`];
      else sol = [`$\\v{y}(t) = ${f((s.p + s.q / r) / 2)}\\,${ex(s.a + r)}\\mat{1;${f(r)}}${plus((s.p - s.q / r) / 2)}\\,${ex(s.a - r)}\\mat{1;${f(-r)}}$`];
      return [[x.h[0], [`$T = ${a}${plus(s.a)} = ${f(m.T)} ,  D = (${a})(${a}) - (1)(${f(s.c)}) = ${f(m.D)}$`]],
        [x.h[1], [`$λ = \\frac{T ± \\sqrt{T^2 - 4D}}{2} = \\frac{${f(m.T)} ± \\sqrt{${f(m.e.disc)}}}{2}$`, `$λ = ${pair(m.eig).replace(", ", ",  ")}$`]],
        [x.h[2], sol], [x.h[3], [m.stable ? x.stable : x.unstable]]];
    } },
  { id: "cart", model: cart, tMax: 5, book: { B: 0, C: 9, y0: 3, t: .8 },
    ctl: { B: [0, 10, .1], C: [1, 16, .5], y0: [.5, 3, .1], t: [0, 5, .01] },
    out: ["y", "v", "eig", "settle", "Bc", "kindT"], cls: { y: "cA", v: "cB" }, ok: 1, demo: { B: 6 },
    presets: [{}, { B: 6 }], ck: 2,
    view: (m, x) => ({ eig: pair(m.eig), kindT: x.kinds[m.kind], settle: m.settle === Infinity ? T.ui.never : f(m.settle) }),
    curves: [["cA", (m, t) => m.at(t)[0], "y"]], eigR: [-10.6, 1.6],
    steps(s, m, x) {
      const [l1, l2] = m.eig, h = s.B / 2; let sol;
      if (m.kind === "critical") sol = `$y(t) = ${f(s.y0)}(1${plus(-l1[0])}t)\\,${ex(l1[0])}$`;
      else if (!m.e.real) sol = `$y(t) = ${ex(-h)}${h ? "(" : ""}${f(s.y0)}\\cos ${f(m.omega)}t${h ? plus(s.y0 * h / m.omega) + `\\sin ${f(m.omega)}t)` : ""}$`;
      else { const d = l1[0] - l2[0]; sol = `$y(t) = ${f(-s.y0 * l2[0] / d)}\\,${ex(l1[0])}${plus(s.y0 * l1[0] / d)}\\,${ex(l2[0])}$`; }
      return [[x.h[0], [`$\\mat{y';y''} = ${mstr(m.A)}\\mat{y;y'}$`]],
        [x.h[1], [`$λ^2${term(s.B, "λ")}${plus(s.C)} = 0 ,  λ = ${pair(m.eig).replace(", ", ",  ")}$`]],
        [x.h[2], [sol]], [x.h[3], [`$y(${f(s.t)}) = \\a{${f(m.y)}} ,  y'(${f(s.t)}) = \\b{${f(m.v)}}$`]]];
    } },
  { id: "network", model: network, tMax: 5, book: { V: 5, c1: 1, c2: 1, c3: 1, c4: 1, c5: 1, t: 1 },
    ctl: { V: [0, 10, .5], c1: [.1, 4, .1], c2: [.1, 4, .1], c3: [.1, 4, .1], c4: [.1, 4, .1], c5: [.1, 4, .1], t: [0, 5, .01] },
    out: ["v2", "v3", "I", "v2Inf", "v3Inf", "IInf", "G", "l1", "l2"], unit: { v2: "V", v3: "V", I: "mA", v2Inf: "V", v3Inf: "V", IInf: "mA", G: "mS", l1: "/s", l2: "/s" }, cls: { v2: "cA", v3: "cB" }, ok: 1, demo: { c3: 4 }, ck: 1,
    curves: [["cA", (m, t) => m.at(t)[0], "v₂"], ["cB", (m, t) => m.at(t)[1], "v₃"]], eigR: [-17, 2],
    steps(s, m, x) {
      const [[a, b], [c, d]] = m.K, r = c / a, piv = d - r * b, g = m.f[1] - r * m.f[0], [x1, x2] = m.E.x;
      return [[x.h[0], [`$\\v{v}' = -${mstr(m.K)}\\v{v} + ${vstr(m.f)}$`]],
        [x.h[1], [`$\\mat{${f(a)},${f(b)};0,${f(piv)}}\\v{v} = ${vstr([m.f[0], g])}$`, `$v_3 = \\frac{${f(g)}}{${f(piv)}} = ${f(m.vp[1])} ,  v_2 = \\frac{${f(m.f[0])}${plus(-b)} × ${f(m.vp[1])}}{${f(a)}} = ${f(m.vp[0])}$`]],
        [x.h[2], [`$\\v{v}(t) = ${vstr(m.vp)}${plus(m.c[0])}\\,${ex(m.l1)}${vstr(x1)}${plus(m.c[1])}\\,${ex(m.l2)}${vstr(x2)}$`]],
        [x.h[3], [`$v_2 = \\a{${f(m.v2)}} ,  v_3 = \\b{${f(m.v3)}}$`]]];
    } },
  { id: "series", model: series, tMax: 3, book: { which: "turn", n: 4, t: 1 },
    ctl: { which: ["turn", "shear"], n: [1, 12, 1], t: [0, 3, .01] },
    out: ["tip0", "tip1", "ex0", "ex1", "err", "last", "eig"], digits: { err: 4, last: 4 }, cls: { tip0: "cA", tip1: "cB" }, ok: 1, demo: { which: "turn", n: 12, t: 3 }, ck: 0,
    keep: "which", tMaxOf: (s) => SERIES[s.which].tMax,
    view: (m) => ({ tip0: m.tip[0], tip1: m.tip[1], ex0: m.exact[0], ex1: m.exact[1], eig: pair(m.eig) }),
    curves: [["cA", (m, t, s) => series({ ...s, t }).tip[0], "y₁"], ["cB", (m, t, s) => series({ ...s, t }).tip[1], "y₂"]], exact: true, eigR: [-1.6, 1.8],
    steps(s, m, x) {
      const v = (z) => vstr(z, 3), show = m.terms.slice(0, 5), more = m.terms.length > 5;
      return [[x.h[0], [`$A = ${mstr(m.A)} ,  \\v{y}(0) = ${vstr(m.y0)}$`]],
        [x.h[1], [`$${show.map(v).join(" + ")}${more ? " + ⋯" : ""} = \\mat{\\a{${f(m.tip[0], 3)}};\\b{${f(m.tip[1], 3)}}}$`]],
        [x.h[2], [s.which === "turn" ? `$e^{At} = \\mat{\\cos t,\\sin t;-\\sin t,\\cos t} ,  e^{At}\\v{y}(0) = ${v(m.exact)}$` : `$e^{At} = \\mat{e^t,te^t;0,e^t} ,  e^{At}\\v{y}(0) = ${v(m.exact)}$`]],
        [x.h[3], [`$${f(m.err, 4)}$`]]];
    } },
  { id: "springs", model: springs, tMax: 12, book: { k1: 1, k2: 1, k3: 1, p: 0, q: 2, t: 2 },
    ctl: { k1: [0, 6, .1], k2: [0, 6, .1], k3: [0, 6, .1], p: [-2, 2, .1], q: [-2, 2, .1], t: [0, 12, .02] },
    out: ["y1", "y2", "l1", "l2", "w1", "w2", "x1", "x2", "dot"], cls: { y1: "cA", y2: "cB" }, ok: 1, demo: { k2: 4 }, ck: 1,
    presets: [{}, { k2: 4 }, { k1: 3, k2: 2, k3: 0, p: 1, q: 2 }, { k1: 0, k2: 1, k3: 0, p: 1, q: -1 }],
    view: (m) => ({ x1: `(${m.X[0].map((n) => f(n)).join(", ")})`, x2: `(${m.X[1].map((n) => f(n)).join(", ")})` }),
    curves: [["cA", (m, t) => m.at(t)[0], "y₁"], ["cB", (m, t) => m.at(t)[1], "y₂"]], eigR: [-2.4, 2.4], eigI: 4.6, eigTitle: "Eigenvalues ±iω of the first-order form (Problem 6.5.23, page 381)",
    steps(s, m, x) {
      const co = (w) => (w < 5e-4 ? "" : `\\cos(${f(w)}t)`), [a, b] = m.amp;
      const tr = m.S[0][0] + m.S[1][1], de = m.l1 * m.l2;
      return [[x.h[0], [`$S = \\mat{k_1 + k_2,-k_2;-k_2,k_2 + k_3} = ${mstr(m.S)}$`]],
        [x.h[1], [`$λ^2${term(-tr, "λ")}${plus(de)} = 0 ,  λ_1 = ${f(m.l1)} ,  λ_2 = ${f(m.l2)}$`, `$ω_1 = \\sqrt{${f(m.l1)}} = ${f(m.w1)} ,  ω_2 = \\sqrt{${f(m.l2)}} = ${f(m.w2)}$`, ...(m.same ? [x.same] : [])]],
        [x.h[2], [`$${f(a)}${vstr(m.X[0])}${plus(b)}${vstr(m.X[1])} = ${vstr([s.p, s.q])}$`]],
        [x.h[3], [`$\\v{y}(t) = ${f(a)}\\,${co(m.w1)}${vstr(m.X[0])}${plus(b)}\\,${co(m.w2)}${vstr(m.X[1])}$`, `$\\v{y}(${f(s.t)}) = \\mat{\\a{${f(m.y1)}};\\b{${f(m.y2)}}}$`]]];
    } },
];
