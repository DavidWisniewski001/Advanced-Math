/* Figures for exact equations, step response, beats, two populations, a line of solutions, a market, a projection and the heat kernel. */

/* 1.8 Walk along a hillside at constant height */
{
  const u = 34, v = 30, PL = { x: -86, y: -66, w: 172, d: 132, r: 8 }, X = (t) => (t - 2) * u, Y = (y) => -(y - 1.6) * v, Z = (h) => 34 + 3.4 * h, nt = 20, ny = 16;
  const P = fitProjection([...boxCorners(PL, -17, 0), [68, -48, 74], [-68, -48, 66]], 560, 430, { pad: 12, azimuth: 60, elevation: 34 });
  const h = hill({ y0: 1, t: 0 }).H, at = (t, y) => [X(t), Y(y), Z(h(t, y))], Q = [];
  for (let i = 0; i < nt; i++) for (let j = 0; j < ny; j++) { const a = 4 * i / nt, b = 4 * (i + 1) / nt, c = 3.2 * j / ny, d = 3.2 * (j + 1) / ny, m = h((a + b) / 2, (c + d) / 2); Q.push({ d: depthOf([X((a + b) / 2), Y((c + d) / 2), 0], P), s: `<path class="${m >= 0 ? "sfA" : "sfB"}" style="--e:${Math.round(8 + 6 * Math.abs(m))}%" d="${poly3([at(a, c), at(b, c), at(b, d), at(a, d)], P)}"/>` }); }
  const wall = (fn) => { const e = linspace(0, 1, 24).map(fn), lo = e.map(([a, b]) => [a, b, 0]).reverse(); return paint(poly3([...e, ...lo], P), "earth") + L([4, 8, 12, 16, 20].map((i) => segment(e[i], [e[i][0], e[i][1], 0], P)).join(""), { tone: "faint", free: true }); };
  FIG.hill = make(P, 560, 430, [bench(PL, P, { plate: false }) + wall((k) => at(4 * k, 0)) + wall((k) => at(4, 3.2 * k)) + Q.sort((a, b) => a.d - b.d).map((q) => q.s).join(""),
    (s, m) => { const n = 80, up = (t) => { const [a, b, c] = at(t, m.at(t)); return [a, b, c + 1]; }, all = Array.from({ length: n + 1 }, (_, i) => up(4 * i / n)), done = all.filter((_, i) => 4 * i / n <= s.t); return `<path class="exact" d="${poly3(all, P, false)}"/>` + (s.t > 0 ? `<path class="str s0" d="${poly3([...done, up(s.t)], P, false)}"/>` : "") + orb([X(s.t), Y(m.y), Z(m.C) + 4], 6, P, "orbB"); },
    [0, 1, 2, 3, 4].map((k) => tag("n" + k, [X(k), 58, 0], P, 0, 1.2, "middle", "sm")).join("") + tag("tax", [X(4), 58, 0], P, 1.6, 1.4, "start", "sm") + tag("yax", [-74, Y(3.2), Z(5)], P, 0, -.6, "middle", "sm")]);
}

/* 2.5 A lift that is told to go to floor one */
{
  const PL = { x: -70, y: -60, w: 140, d: 120, r: 8 }, Z = (r) => 12 + 46 * r;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-40, -40, 122]], 520, 470, { pad: 12, azimuth: 52, elevation: 24 });
  FIG.lift = make(P, 520, 470, [bench(PL, P) + [-30, 26].map((y) => box(-34, y, 6, 6, 0, 118, P, { tone: "mid" })).join("") + box(-34, -30, 6, 62, 112, 6, P) + L(Array.from({ length: 9 }, (_, i) => segment([-28, 32, Z(i / 4)], [-28, i % 4 ? 28 : 26, Z(i / 4)], P)).join(""), { tone: "mid", free: "end" }) + `<path class="ink thin dash" d="${segment([-28, -30, Z(1)], [-28, 32, Z(1)], P)}"/>` + S(cylinder(8, 1, 11, 0, 6, P, 36, .6), { tone: "mid" }),
    (s, m) => { const z = Z(m.r); return S(cylinder(8, 1, 6, 6, Math.max(1, z - 10), P, 28), { tone: "hi" }) + tint(Math.abs(m.r - 1) < .05 ? "tA" : "tB", box(-26, -28, 66, 58, z - 4, 4, P, { tone: "hi" }, 2)) + box(-6, -10, 26, 22, z, 14, P, { tone: "mid" }, 2) + L(segment([7, 12, z], [7, 12, z + 14], P), { tone: "lo", free: true }); },
    (s, m) => tag("now", [40, 30, Z(m.r) - 4], P, .7, .5, "start") + tag("fl1", [-28, 32, Z(1)], P, -.7, .3, "end") + tag("fl0", [-28, 32, Z(0)], P, -.7, .3, "end")]);
}

/* 2.1 A weight pushed near its own frequency */
{
  const PL = { x: -70, y: -50, w: 140, d: 100, r: 8 }, H = 138;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-48, 0, H + 14], [48, 0, H + 14]], 520, 470, { pad: 12, azimuth: 60, elevation: 20 });
  const zig = (z0, z1) => { const n = 13, q = [[0, 0, z1]]; for (let i = 0; i <= n; i++) q.push([(i % 2 ? 7 : -7), 0, z1 - 4 - (z1 - z0 - 8) * i / n]); q.push([0, 0, z0]); return poly3(q, P, false); };
  FIG.beats = make(P, 520, 470, [bench(PL, P) + box(-52, -5, 8, 10, 0, H, P) ,
    (s, m) => { const k = 32 / Math.max(1, m.amp), z = 58 + k * m.y, d = 4 * m.drive, e = k * m.env; return `<path class="ink thin dash" d="${segment([-30, 0, 58 + e], [30, 0, 58 + e], P)}${segment([-30, 0, 58 - e], [30, 0, 58 - e], P)}"/>` + box(-2, -2, 4, 4, H - 7 + d, 7 - d, P, { tone: "mid" }) + box(-9, -7, 18, 14, H - 12 + d, 5, P, { tone: "hi", lit: true }) + `<path class="spr" style="stroke-width:2" d="${zig(z + 9, H - 12 + d)}"/>` + tint("tA", S(cylinder(0, 0, 13, z - 9, 18, P, 40, 1), { tone: "hi" })) + tag("yy", [13, 0, z], P, 1.2, .3, "start", "cA"); },
    box(44, -5, 8, 10, 0, H, P) + box(-52, -5, 104, 10, H, 7, P, { tone: "hi" })]);
}

/* 3.3 A field of rabbits and a field of foxes */
{
  const { P, a, b, base } = PAIR, peg = (c, i, cls) => { const x = c - 45 + (i % 8) * 12.8, y = 45 - Math.floor(i / 8) * 12.8; return { d: depthOf([x, y, 0], P), s: (g) => tint(cls, S(cylinder(x, y, 3.6, 1, 8 * g, P, 18, .6), { tone: "hi" })) }; };
  const A = Array.from({ length: 64 }, (_, i) => peg(a, i, "tA")), B = Array.from({ length: 64 }, (_, i) => peg(b, i, "tB"));
  const fill = (G, n) => G.map((q, i) => ({ q, g: Math.min(1, n - i) })).filter((q) => q.g > .06).sort((x, y) => x.q.d - y.q.d).map((q) => q.q.s(q.g)).join("");
  FIG.prey = make(P, 620, 372, [base, (s, m) => fill(A, 15 * m.y) + fill(B, 15 * m.z), tag("ny", [a, 66, 0], P, 0, 2, "middle", "cA") + tag("nz", [b, 66, 0], P, 0, 2, "middle", "cB")]);
}

/* 5.3 Two planes and the line where they meet */
{
  const u = 9.6, O = [0, 0, 58], PL = { x: -84, y: -84, w: 168, d: 168, r: 8 }, at = (q) => [O[0] - (q[1] - 1) * u, O[1] - (q[0] - 2) * u, O[2] + q[2] * u];
  const P = fitProjection([...boxCorners(PL, -17, 0), [-60, -60, 116], [50, -40, 116]], 560, 470, { pad: 12, azimuth: 62, elevation: 20 });
  const X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((q) => q / l); }, S0 = unit([-3, 2, 1]), W = [unit(X3([1, 1, 1], S0)), unit(X3([1, 2, -1], S0))];
  FIG.cross = make(P, 560, 470, [bench(PL, P) + S(cylinder(u, 2 * u, 6, 0, 3, P, 30, .6), { tone: "mid" }) + S(cylinder(u, 2 * u, 2.2, 3, 55, P, 20), { tone: "mid" }) + [[3.4, 0, 0], [0, 3.4, 0], [0, 0, 3.4]].map((e, i) => `<path class="ink thin" d="${segment(at([0, 0, 0]), at(e), P)}"/>` + tag("ax" + (i + 1), at(e.map((q) => q * 1.12)), P, 0, .3, "middle", "sm")).join("") + orb(at([0, 0, 0]), 3, P, "orbK"),
    (s, m) => { const mid = m.p, q = (a, w, b) => mid.map((v, i) => v + a * S0[i] + b * w[i]), half = []; W.forEach((w, i) => [1, -1].forEach((g) => { const c = at(q(0, w, 1.6 * g)); half.push({ d: depthOf([c[0], c[1], 0], P) + c[2] * .4, s: paint(poly3([q(-4.6, w, 0), q(4.6, w, 0), q(4.6, w, 3.3 * g), q(-4.6, w, 3.3 * g)].map(at), P), i ? "facetB" : "facetA") }); }));
      const rod = `<path class="rod cK" d="${segment(at(q(-5.2, S0, 0)), at(q(5.2, S0, 0)), P)}"/>`, foot = `<path class="ink thin dash" d="${segment([at(m.v)[0], at(m.v)[1], 0], at(m.v), P)}"/>` + D(pointsAt([[at(m.v)[0], at(m.v)[1], 0]], P), { size: 1.4, tone: "hi" });
      return foot + half.sort((a, b) => a.d - b.d).map((h) => h.s).join("") + rod + orb(at(m.p), 4.4, P, "orbK") + orb(at(m.v), 7, P, "orbB") + tag("vv", at(m.v), P, .9, -.5, "start", "cB"); }]);
}

/* 6.1 A hundred customers and two shops */
{
  const { P, a, b, base } = PAIR, peg = (c, i, cls) => { const x = c - 45 + (i % 10) * 10, y = 45 - Math.floor(i / 10) * 10; return { d: depthOf([x, y, 0], P), s: (g) => tint(cls, S(cylinder(x, y, 3, 1, 7 * g, P, 16, .5), { tone: "hi" })) }; };
  const A = Array.from({ length: 100 }, (_, i) => peg(a, i, "tA")), B = Array.from({ length: 100 }, (_, i) => peg(b, i, "tB")), fill = (G, n) => G.map((q, i) => ({ q, g: Math.min(1, n - i) })).filter((q) => q.g > .06).sort((x, y) => x.q.d - y.q.d).map((q) => q.q.s(q.g)).join("");
  FIG.market = make(P, 620, 372, [base, (s, m) => fill(A, m.a) + fill(B, m.b), tag("na", [a, 66, 0], P, 0, 2, "middle", "cA") + tag("nb", [b, 66, 0], P, 0, 2, "middle", "cB")]);
}

/* 7.1 A carriage on a rail, tied to a peg */
{
  const R = 80, PL = { x: -92, y: -92, w: 184, d: 184, r: 8 }, P = fitProjection([...boxCorners(PL, -17, 0), [0, -80, 20]], 560, 430, { pad: 12, azimuth: 45, elevation: 42 });
  FIG.proj = make(P, 560, 430, [bench(PL, P, { plate: false }) + sheetOf(0, 0, 84, P),
    (s, m) => { const O = [-34, 34], u = 104 / Math.max(9.6, Math.abs(s.v) * Math.hypot(s.a1, s.a2) * 1.02), A = (q) => [O[0] + q[0] * u, O[1] - q[1] * u], l = Math.hypot(s.a1, s.a2), d = [s.a1 / l, s.a2 / l], fit = (g) => { let k = g > 0 ? 400 : 400; for (const [o, e, lim] of [[O[0], g * d[0], 82], [O[1], -g * d[1], 82]]) if (Math.abs(e) > 1e-9) k = Math.min(k, ((e > 0 ? lim : -lim) - o) / e); return [O[0] + g * d[0] * k, O[1] - g * d[1] * k]; };
      const c = A([s.v * s.a1, s.v * s.a2]), bb = A([s.b1, s.b2]), pp = A(m.p), inn = c.every((q) => Math.abs(q) < 80);
      const gr = []; for (let i = -14; i < 15; i++) { const gx = O[0] + i * u, gy = O[1] + i * u; if (Math.abs(gx) < 83) gr.push(lineOnTop([gx, -84], [gx, 84], 1, P)); if (Math.abs(gy) < 83) gr.push(lineOnTop([-84, gy], [84, gy], 1, P)); }
      return L(gr.join(""), { tone: "faint" }) + L(lineOnTop([O[0], -84], [O[0], 84], 1, P) + lineOnTop([-84, O[1]], [84, O[1]], 1, P), { tone: "mid" }) + flatBar(fit(-1), fit(1), 3.4, 1, 3, P, { tone: "mid" }) + tint("tA", flatBar(O, A([s.a1, s.a2]), 1.6, 4, 1.6, P)) + S(cylinder(pp[0], pp[1], 5, 4, .8, P, 28), { tone: "hi" }) + `<path class="str sB${m.ok ? "" : " dash"}" d="${segment([c[0], c[1], 9], [bb[0], bb[1], 9], P)}"/>` + tint("tB", S(cylinder(bb[0], bb[1], 4, 1, 14, P, 24, .6), { tone: "hi" })) + (inn ? S(cylinder(c[0], c[1], 7, 4, 6, P, 32, .8), { tone: "hi", lit: true }) : "") + S(cylinder(O[0], O[1], 3, 4, 2, P, 20), { tone: "mid" }) + tag("bt", [bb[0], bb[1], 15], P, 0, -.6, "middle", "cB") + tag("va", [c[0], c[1], 10], P, 0, 1.9, "middle"); }]);
}

/* 8.3 Heat from one point on a long bar */
{
  const PL = { x: -118, y: -40, w: 236, d: 80, r: 8 }, X = (x) => x * 26, n = 40;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-20, 0, 102], [104, 0, 92]], 590, 380, { pad: 14, azimuth: 66, elevation: 24 });
  FIG.spread = make(P, 590, 380, [bench(PL, P, { plate: false }) + [-80, -26, 26, 80].map((x) => box(x - 4, -8, 8, 16, 0, 16, P)).join(""),
    (s, m) => { const pt = s.which === "point"; return Array.from({ length: n }, (_, i) => { const v = m.at(-4 + 8 * (i + .5) / n); return heatBox(X(-4 + 8 * i / n), -9, 26 * 8 / n, 18, 16, 18, pt ? Math.min(1, v / .8) : (1 + v) / 2, P); }).join(""); },
    (s, m) => { const pt = s.which === "point", z = (v) => (pt ? 42 + 42 * v : 66 + 22 * v), pts = Array.from({ length: 161 }, (_, i) => { const x = -4 + i / 20; return [X(x), 0, z(m.at(x))]; }), [cx, cy] = iso([X(s.x), 0, z(m.u)], P); return L(segment([X(-4), 0, z(0)], [X(4), 0, z(0)], P), { tone: "lo", free: true }) + wire(pts, P) + (pt ? L(segment([X(-m.sd), 0, 40], [X(-m.sd), 0, z(m.at(m.sd))], P) + segment([X(m.sd), 0, 40], [X(m.sd), 0, z(m.at(m.sd))], P), { tone: "mid", free: true }) : "") + `<circle class="peg cB" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5"/>` + tag("temp", [X(s.x), 0, z(m.u)], P, 0, -.8, "middle", "cB"); },
    [-4, -2, 0, 2, 4].map((k) => tag("n" + k, [X(k), 40, 0], P, 0, 1.4, "middle", "sm")).join("")]);
}
