/* Figures for the sections added later: 1.3, 1.8, 2.7, 3.1, 3.2, 4.3, 4.5, 5.1, 5.5 and 8.2. */

/* 1.3 Three stacks of coins */
{
  const PL = { x: -104, y: -44, w: 208, d: 88, r: 8 }, X = [-62, 0, 62], H = 122;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-62, 0, H + 16], [62, 0, H + 16]], 560, 420, { pad: 14, azimuth: 62, elevation: 26 });
  const stack = (x, v, k, cls) => { const h = v * k, c = 3.6, n = Math.max(1, Math.ceil(h / c - 1e-6)), p = 1000 * k; let o = ""; for (let i = 0; i < n; i++) { const z = 1.6 + i * c, d = Math.min(c, h - i * c); if (d > .05) o += tint(z - 1.6 + .1 < p ? "tK" : cls, S(cylinder(x + (i * 7 % 5 - 2) * .22, (i * 3 % 5 - 2) * .22, 18, z, d, P, 36, .3), { tone: "mid" })); } return o; };
  FIG.bank = make(P, 560, 420, [bench(PL, P) + X.map((x) => S(cylinder(x, 0, 24, 0, 1.6, P, 44, .4), { tone: "mid" }) + L(ring(x, 0, 21, 1.6, P, 40), { tone: "faint" })).join(""),
    (s, m) => { const k = (H - 6) / Math.max(1800, m.b), z = (v) => 1.6 + v * k; return stack(X[0], m.y, k, "tA") + stack(X[1], m.e, k, "tS") + stack(X[2], m.b, k, "tB") + tag("sy", [X[0], 0, z(m.y)], P, 0, -.9, "middle", "cA") + tag("se", [X[1], 0, z(m.e)], P, 0, -.9, "middle") + tag("sb", [X[2], 0, z(m.b)], P, 0, -.9, "middle", "cB"); },
    tag("ny", [X[0], 44, 0], P, 0, 1.5, "middle", "sm") + tag("ne", [X[1], 44, 0], P, 0, 1.5, "middle", "sm") + tag("nb", [X[2], 44, 0], P, 0, 1.5, "middle", "sm")]);
}

/* 1.8 A ladder that slides, a rope that is pulled out */
{
  const u = 19, PL = { x: -36, y: -34, w: 154, d: 68, r: 8 }, H = 5.3 * u;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-10, 0, H + 14]], 560, 440, { pad: 14, azimuth: 66, elevation: 22 });
  const dot = (p, cls, r) => { const [x, y] = iso(p, P); return `<circle class="peg ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; };
  const wall = box(-14, -26, 14, 46, 0, H + 8, P, { tone: "mid" }, 1.5) + L(Array.from({ length: 6 }, (_, i) => segment([0, 20, (i) * u], [0, i % 5 ? 15 : 11, i * u], P)).join(""), { tone: "mid", free: "end" }) + L([1, 2, 3, 4].map((i) => segment([-14, 20, i * u], [0, 20, i * u], P)).join(""), { tone: "faint" });
  FIG.ladder = make(P, 560, 440, [bench(PL, P, { plate: false }) + box(0, 14, 108, 6, 0, 1.4, P) + L(Array.from({ length: 6 }, (_, i) => lineOnTop([i * u, 14], [i * u, i % 5 ? 17 : 20], 1.4, P)).join(""), { tone: "mid", free: "end" }),
    wall,
    (s, m) => { const a = [0, 0], t = s.t * u;
      if (s.which === "slide") { const z = m.y * u, l = s.y0, nx = Math.max(1, Math.round(l * 2)), side = (y) => { const w = 1.5, dx = t, dz = -z, q = Math.hypot(dx, dz), ox = -dz / q * w, oz = dx / q * w; const f = poly3([[ox, y, z + oz], [t + ox, y, oz], [t - ox, y, -oz + .4], [-ox, y, z - oz]], P); return paint(f, "bmT") + L(f, { tone: "lit" }); };
        return side(-7) + `<path class="link" d="${Array.from({ length: nx }, (_, i) => { const g = (i + .5) / nx; return segment([t * g, -7, z * (1 - g)], [t * g, 7, z * (1 - g)], P); }).join("")}"/>` + side(7) + `<path class="str sA" d="${segment([1, 12, 0], [1, 12, z], P)}"/>` + dot([1, 12, z], "cA", 5) + tag("len", [t / 2, 7, z / 2], P, .7, -.2, "start") + tag("yy", [0, 20, z], P, -.8, .3, "end", "cA") + tag("tt", [t, 20, 1.4], P, 0, 1.4, "middle"); }
      const z = s.y0 * u; return `<path class="str sA" style="stroke-width:3.4" d="${segment([2, 0, z], [t, 0, 5], P)}"/>` + box(-1, -4, 5, 8, z - 3, 6, P, { tone: "hi" }) + box(t - 7, -9, 14, 18, 0, 5, P, { tone: "hi", lit: true }, 2) + dot([t, 0, 6], "cA", 4) + `<path class="str s0" d="${segment([1, 12, 0], [1, 12, z], P)}"/>` + tag("yy", [t / 2, 0, (z + 5) / 2], P, .7, -.5, "start", "cA") + tag("len", [0, 20, z], P, -.8, .3, "end") + tag("tt", [t, 20, 1.4], P, 0, 1.4, "middle"); }]);
}

/* 2.7 A sheet held up by two poles */
{
  const u = 30, x0 = -4, x1 = 2, W = (x1 - x0) * u / 2, D0 = 46, PL = { x: -W - 14, y: -D0 - 14, w: 2 * W + 28, d: 2 * D0 + 28, r: 8 }, X = (x) => (x - (x0 + x1) / 2) * u, Z = (v) => 12 + 78 * (v / (v + 1.1)), nx = 30, ny = 15;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-W, -D0, 60], [X(-3), 0, 126]], 580, 430, { pad: 12, azimuth: 58, elevation: 33 });
  FIG.tent = make(P, 580, 430, [bench(PL, P, { plate: false }) + L(lineOnTop([-W - 9, 0], [W + 9, 0], 0, P) + lineOnTop([X(0), -D0 - 9], [X(0), D0 + 9], 0, P), { tone: "mid" }) + L([-3, -2, -1, 1].map((q) => lineOnTop([X(q), D0 + 6], [X(q), D0 + 10], 0, P)).join(""), { tone: "mid", free: true }),
    (s, m) => { const Q = [], at = (x, y) => [X(x), y * u, Z(Math.min(60, m.Y(x, y)))], dx = (x1 - x0) / nx, dy = 2 * D0 / u / ny;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + i * dx, y = -D0 / u + j * dy, a = at(x, y), b = at(x + dx, y), c = at(x + dx, y + dy), d = at(x, y + dy), h = (a[2] + b[2] + c[2] + d[2]) / 4; Q.push({ d: depthOf([X(x + dx / 2), (y + dy / 2) * u, 0], P), s: `<path class="${x + dx / 2 > 0 ? "sfB" : "sfA"}" style="--e:${Math.round(8 + 80 * (h - 12) / 78)}%" d="${poly3([a, b, c, d], P)}"/>` }); }
      const pole = (x, cls) => ({ d: depthOf([X(x), 0, 0], P) + 3, s: `<path class="link" d="${segment([X(x), 0, 0], [X(x), 0, 104], P)}"/>` + orb([X(x), 0, 106], 6, P, cls) });
      if (s.y0 === 0 || Math.abs(m.same ? 1 : m.Ca) > .004) Q.push(pole(s.a, "orb")); Q.push(pole(s.c, "orbB"));
      return Q.sort((a, b) => a.d - b.d).map((q) => q.s).join("") + tag("pa", [X(s.a), 0, 106], P, 0, -1, "middle", "cA") + (Math.abs(s.a - s.c) > .35 ? tag("pc", [X(s.c), 0, 106], P, 0, -1, "middle", "cB") : ""); },
    [-3, -2, -1, 0, 1].map((n) => tag("n" + n, [X(n), D0 + 14, 0], P, 0, 1.3, "middle", "sm")).join("")]);
}

/* 3.1 Needles that show the slope */
{
  const u = 30, X = (t) => (t - 2) * u, Y = (y) => -(y - 1.5) * u * .8, PL = { x: -78, y: -92, w: 156, d: 190, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0)], 560, 400, { pad: 12, azimuth: 60, elevation: 50 });
  const clip = (a, b) => { /* segment in (t, y), kept inside the sheet */ const lo = -1.6, hi = 4.6, cut = (p, q) => { if (p[1] >= lo && p[1] <= hi) return p; const e = p[1] < lo ? lo : hi, g = (e - p[1]) / (q[1] - p[1]); return [p[0] + g * (q[0] - p[0]), e]; }; if ((a[1] < lo && b[1] < lo) || (a[1] > hi && b[1] > hi)) return null; return [cut(a, b), cut(b, a)]; };
  FIG.field = make(P, 560, 400, [bench(PL, P, { plate: false }) + S(slabOf({ x: -68, y: Y(4.8), w: 136, d: Y(-1.8) - Y(4.8), r: 1 }, 0, 1, P, 2), { tone: "lo", className: "sheet" }) + L(lineOnTop([X(0), Y(4.8)], [X(0), Y(-1.8)], 1, P) + lineOnTop([-68, Y(0)], [68, Y(0)], 1, P), { tone: "mid" }),
    (s, m) => { const k = m.slope, iso2 = m.trap ? clip([-.2, 1 - .2 - k], [4.2, 1 + 4.2 - k]) : [[-.2, 2 - k], [4.2, 2 - k]], lim = m.trap ? clip([-.2, -.2], [4.2, 4.2]) : [[-.2, 2], [4.2, 2]], ln = (q, c) => (q ? `<path class="${c}" d="${lineOnTop([X(q[0][0]), Y(q[0][1])], [X(q[1][0]), Y(q[1][1])], 1, P)}"/>` : "");
      let o = ln(lim, "ink thin") + ln(iso2, "ray r2 dash"); for (let y = 4.5; y >= -1.6; y -= .6) for (let t = 0; t <= 4.01; t += .5) { const f = m.f(t, y), q = Math.hypot(1, f * .8), a = 5.6 / q, b = 5.6 * f * .8 / q, x0 = X(t), y0 = Y(y), hot = Math.abs(f - k) < .16; o += tint(hot ? "tB" : "", flatBar([x0 - a, y0 + b], [x0 + a, y0 - b], 1.1, 1.4, 1.2, P, { tone: hot ? "hi" : "mid" })) + D(pointsAt([[x0, y0, 2.8]], P), { size: .6, tone: "hi" }); }
      return o; },
    (s, m) => { const n = 80, pts = Array.from({ length: n + 1 }, (_, i) => { const t = 4 * i / n; return [t, m.at(t)]; }), at = (q) => [X(q[0]), Y(q[1]), 3.4], done = pts.filter((q) => q[0] <= s.t + 1e-9); return `<path class="exact" d="${poly3(pts.map(at), P, false)}"/>` + (done.length > 1 ? `<path class="str sA" d="${poly3([...done, [s.t, m.y]].map(at), P, false)}"/>` : "") + orb([X(s.t), Y(m.y), 8], 6.5, P); },
    [0, 1, 2, 3, 4].map((n) => tag("n" + n, [X(n), 92, 0], P, 0, 1, "middle", "sm")).join("") + tag("yax", [X(0), Y(4.8), 1], P, 0, -.6, "middle", "sm")]);
}

/* 3.2 The map of B and C */
{
  const u = 19, X = (b) => b * u, Y = (c) => -(c - 1) * u, PL = { x: -92, y: -92, w: 184, d: 184, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [0, -76, 40]], 560, 440, { pad: 12, azimuth: 45, elevation: 42 });
  const area = (pts, cls) => paint(poly3(pts.map(([b, c]) => [X(b), Y(c), 1]), P), cls), arc = (a, b) => Array.from({ length: 41 }, (_, i) => { const q = a + (b - a) * i / 40; return [q, q * q / 4]; });
  const zones = { sink: [[0, 0], [4.2, 0], [4.2, 4.41], ...arc(4.2, 0)], source: [[0, 0], [-4.2, 0], [-4.2, 4.41], ...arc(-4.2, 0)], spin: [[0, 0], ...arc(0, 4.2), [4.2, 5.2], [0, 5.2]], spout: [[0, 0], ...arc(0, -4.2), [-4.2, 5.2], [0, 5.2]], saddle: [[-4.2, 0], [4.2, 0], [4.2, -3.2], [-4.2, -3.2]] };
  const rim = Array.from({ length: 41 }, (_, i) => { const q = -4.2 + 8.4 * i / 40; return [X(q), Y(q * q / 4), 1]; });
  FIG.map = make(P, 560, 440, [bench(PL, P, { plate: false }) + S(slabOf({ x: X(-4.3), y: Y(5.3), w: 8.6 * u, d: 8.6 * u, r: 1 }, 0, 1, P, 2), { tone: "lo", className: "sheet" }) + area(zones.sink, "zA2") + area(zones.spin, "zA") + area(zones.source, "zB2") + area(zones.spout, "zB") + area(zones.saddle, "zK"),
    (s, m) => (zones[m.kind] ? area(zones[m.kind], "zOn") : ""),
    L(lineOnTop([X(-4.3), Y(0)], [X(4.3), Y(0)], 1, P) + lineOnTop([X(0), Y(-3.3)], [X(0), Y(5.3)], 1, P), { tone: "mid" }) + wire(rim, P) + [["spin", 1.5, 4.4], ["spout", -1.5, 4.4], ["sink", 3.2, .9], ["source", -3.2, .9], ["saddle", 0, -1.7]].map(([k, b, c]) => tag("z" + k, [X(b), Y(c), 1], P, 0, .3, "middle", "sm on")).join(""),
    (s, m) => { const p = [X(s.B), Y(s.C)]; return S(cylinder(p[0], p[1], 5, 1, 2, P, 24, .4), { tone: "mid" }) + `<path class="link" d="${segment([p[0], p[1], 3], [p[0], p[1], 26], P)}"/>` + orb([p[0], p[1], 30], 7.5, P, m.stable ? "orb" : m.kind === "center" ? "orbK" : "orbB"); },
    tag("axB", [92, Y(0), 0], P, .5, .7) + tag("axC", [X(0), -92, 0], P, .4, -.2)]);
}

/* 4.3 The same two matrices in both orders */
{
  const { P, H, a, b, base } = PAIR, F = [[0, 0], [1, 0], [1, .34], [.36, .34], [.36, .72], [.8, .72], [.8, 1.04], [.36, 1.04], [.36, 1.5], [0, 1.5]];
  const ap = (M, [x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
  const side = (c, M, cls, u) => { let R = F.map((q) => { const [x, y] = ap(M, q); return [c + x * u, -y * u]; }), ar = 0; R.forEach((q, i) => { const n = R[(i + 1) % R.length]; ar += q[0] * n[1] - n[0] * q[1]; }); const tip = ap(M, [0, 1.5]); return gridOn(c, 0, H, u, P) + `<path class="exact" d="${poly3(F.map(([x, y]) => [c + x * u, -y * u, 1]), P)}"/>` + (Math.abs(ar) < 2 ? flatBar(R[0], R[8], .9, 1, 2, P) + flatBar(R[0], R[1], .9, 1, 2, P) : tint(cls, S(extrude(ar > 0 ? R : R.reverse(), 1, 4.5, P), { tone: "hi" }))) + S(cylinder(c + tip[0] * u, -tip[1] * u, 2.6, 5.5, 4, P, 20), { tone: "hi", lit: true }); };
  const size = (m) => (H - 3) / Math.max(2.2, ...[m.AB, m.BA].flatMap((M) => F.flatMap((q) => ap(M, q).map(Math.abs))));
  FIG.product = make(P, 620, 372, [base, (s, m) => { const u = size(m); return side(a, m.AB, "tA", u) + side(b, m.BA, "tB", u); }, tag("ab", [a, H + 12, 0], P, 0, 2, "middle", "cA") + tag("ba", [b, H + 12, 0], P, 0, 2, "middle", "cB")]);
}

/* 4.5 A mirror and a turntable */
{
  const R = 74, u = 23, PL = { x: -90, y: -90, w: 180, d: 180, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [0, -R, 50], [-R, 0, 50]], 560, 440, { pad: 12, azimuth: 45, elevation: 40 });
  const at = (x, y) => [x * u, -y * u];
  FIG.mirror = make(P, 560, 440, [bench(PL, P, { plate: false }) + S(cylinder(0, 0, R + 6, 0, 4, P, 84, .8), { tone: "mid" }) + S(cylinder(0, 0, R, 4, .4, P, 84), { tone: "lo", className: "sheet" }) + L(Array.from({ length: 72 }, (_, i) => { const g = i * Math.PI / 36, r = i % 9 ? (i % 2 ? R - 2.4 : R - 4) : R - 8; return lineOnTop([r * Math.cos(g), r * Math.sin(g)], [R * Math.cos(g), R * Math.sin(g)], 4.4, P); }).join(""), { tone: "mid" }) + L(lineOnTop([-R, 0], [R, 0], 4.4, P) + lineOnTop([0, -R], [0, R], 4.4, P), { tone: "faint" }),
    (s, m) => { const arm = (q, cls) => tint(cls, flatBar([0, 0], at(...q), 2, 5, 2.4, P)) + S(cylinder(...at(...q), 3.6, 5, 6, P, 24), { tone: "hi", lit: true }), vv = [s.x, s.y], ww = [m.w1, m.w2], ln = Math.hypot(...vv) * u;
      const circ = ln > 1 ? `<path class="exact" d="${ring(0, 0, ln, 4.6, P, 72)}"/>` : "", list = [{ d: depthOf([...at(vv[0] / 2, vv[1] / 2), 0], P), s: arm(vv, "tA") }, { d: depthOf([...at(ww[0] / 2, ww[1] / 2), 0], P), s: arm(ww, "tB") }];
      if (s.which === "mirror") { const e = [-m.s, m.c], p = [e[0] * R * .96, -e[1] * R * .96], n = [-p[0], -p[1]], g = poly3([[...p, 4.6], [...n, 4.6], [...n, 40], [...p, 40]], P); const front = (q) => q[0] * m.c + q[1] * m.s, vd = depthOf([m.c * 10, -m.s * 10, 0], P) >= 0 ? 1 : -1; const back = list.filter((_, i) => front(i ? ww : vv) * vd < 0), fr = list.filter((_, i) => front(i ? ww : vv) * vd >= 0); return circ + back.map((q) => q.s).join("") + paint(g, "pane") + L(g, { tone: "lit" }) + fr.map((q) => q.s).join("") + joint([0, 0], 4.4, 4.4, P); }
      const f = Math.atan2(vv[1], vv[0]), n = Math.max(2, Math.round(s.th / 4)), r = Math.max(14, ln * .5), arcp = Array.from({ length: n + 1 }, (_, i) => { const g = f + s.th * Math.PI / 180 * i / n; return [r * Math.cos(g), -r * Math.sin(g), 4.6]; }); return circ + (s.th > 1 && ln > 1 ? wire(arcp, P, "ink thin") : "") + list.sort((x, y) => x.d - y.d).map((q) => q.s).join("") + joint([0, 0], 4.4, 4.4, P); },
    (s, m) => (Math.hypot(s.x, s.y) > .05 ? tag("vin", [...at(s.x, s.y), 11], P, 0, -.6, "middle", "cA") + tag("vout", [...at(m.w1, m.w2), 11], P, 0, -.6, "middle", "cB") : "")]);
}

/* 5.1 A plane of reachable right sides */
{
  const u = 12.5, O = [-34, 34, 14], PL = { x: -84, y: -84, w: 168, d: 168, r: 8 }, v3 = (q) => [O[0] + q[0] * u, O[1] - q[1] * u, O[2] + q[2] * u];
  const P = fitProjection([...boxCorners(PL, -17, 0), v3([1, 8, 8]), v3([4, 8, 9.6]), v3([-2, 0, 8])], 560, 470, { pad: 12, azimuth: 62, elevation: 24 });
  const dot = (p, cls, r) => { const [x, y] = iso(p, P); return `<circle class="peg ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; };
  const c1 = [1, 4, 2], c2 = [0, 3, 3], mix = (a, b) => [0, 1, 2].map((i) => a * c1[i] + b * c2[i]);
  const patch = [mix(-.9, .25), mix(1.6, -1.05), mix(1.6, 1.25), mix(-.5, 2.35)];
  const rod = (a, b, cls, w = 5) => `<path class="rod ${cls}" style="stroke-width:${w}" d="${segment(v3(a), v3(b), P)}"/>`;
  FIG.colsp = make(P, 560, 470, [bench(PL, P) + box(O[0] - 5, O[1] - 5, 10, 10, 0, O[2], P) + L(gridLines(), { tone: "faint" }),
    (s, m) => { const viewUp = depthOf([2, 1, 0], P) + .9 > 0, b = [s.b1, s.b2, s.b3], above = m.test > 1e-9, plane = paint(poly3(patch.map(v3), P), "facetA") + L([.5, 1, 1.5].map((q) => { const a = mix(q - .5, 0), g = mix(0, 1); return segment(v3([a[0] - g[0] * .2, a[1] - g[1] * .2, a[2] - g[2] * .2]), v3([a[0] + g[0] * 1.2, a[1] + g[1] * 1.2, a[2] + g[2] * 1.2]), P); }).join(""), { tone: "faint", free: true });
      const drop = m.ok ? "" : `<path class="ink thin dash" d="${segment(v3(b), v3(m.p), P)}"/>` + dot(v3(m.p), "cK", 3.4), bar = rod([0, 0, 0], b, "cB") + dot(v3(b), "cB", 6), cols = rod([0, 0, 0], c1, "cA") + rod([0, 0, 0], c2, "cA") + dot(v3(c1), "cA", 4.4) + dot(v3(c2), "cA", 4.4);
      return (above === viewUp || m.ok ? plane + cols + drop + bar : drop + bar + plane + cols) + dot(v3([0, 0, 0]), "cK", 4) + tag("c1", v3(c1), P, .7, .6, "start", "cA sm") + tag("c2", v3(c2), P, -.7, -.2, "end", "cA sm") + tag("bt", v3(b), P, 0, -1, "middle", "cB"); }]);
  function gridLines() { return [-60, -30, 0, 30, 60].map((q) => lineOnTop([q, -84], [q, 84], 0, P) + lineOnTop([-84, q], [84, q], 0, P)).join(""); }
}

/* 5.5 Two perpendicular pairs of lines */
{
  const { P, H, a, b, base } = PAIR;
  const half = (c, u, R, d1, d2, q, p, cl) => { const A = (z) => [c + z[0] * u, -z[1] * u], ray = (d, cls) => { const g = R * .98 / Math.max(Math.abs(d[0]), Math.abs(d[1])); return `<path class="ray ${cls}" d="${lineOnTop(A([-d[0] * g, -d[1] * g]), A([d[0] * g, d[1] * g]), 1, P)}"/>`; }; const e = [q[0] - p[0], q[1] - p[1]];
    return ray(d1, "r1") + ray(d2, "r2") + tint("tA", flatBar(A([0, 0]), A(p), 2, 2, 2, P)) + tint("tB", flatBar(A(p), A(q), 1.6, 2, 2, P)) + tint("tK", flatBar(A([0, 0]), A(q), 1.2, 4, 1.6, P)) + joint(A([0, 0]), 3.2, 1.6, P) + S(cylinder(...A(q), 3, 5.4, 4, P, 20), { tone: "hi", lit: true }); };
  FIG.four = make(P, 620, 372, [base,
    (s, m) => { const u = H / 3.6; return gridOn(a, 0, H, u, P) + half(a, u, 3.6, [1, 2], [-2, 1], [s.x, s.y], m.r); },
    (s, m) => { const u = H / 17; return gridOn(b, 0, H, u * 5, P) + half(b, u, 17, [1, 3], [-3, 1], [s.b1, s.b2], m.p) + `<path class="target" d="${ring(b + m.w1 * u, -m.w2 * u, 5, 1.2, P, 28)}"/>`; },
    tag("rin", [-128, H + 12, 0], P, .3, 1.6, "start") + tag("rout", [b, H + 12, 0], P, 0, 2, "middle")]);
}

/* 8.2 A balanced wheel, and its arrows laid end to end */
{
  const { P, H, a, b, base } = PAIR, r = 38;
  FIG.fft = make(P, 620, 372, [bench(PAIR.PL, P, { plate: false }) + S(cylinder(a, 0, H, 0, 3, P, 64, .6), { tone: "mid" }) + S(cylinder(a, 0, H - 4, 3, .4, P, 64), { tone: "lo", className: "sheet" }) + L(ring(a, 0, r, 3.4, P, 64), { tone: "lo" }) + L(lineOnTop([a - H + 4, 0], [a + H - 4, 0], 3.4, P) + lineOnTop([a, -H + 4], [a, H - 4], 3.4, P), { tone: "faint" }) + sheetOf(b, 0, H, P),
    (s, m) => { const seen = new Map(); m.pts.forEach((q, j) => { const k = q.map((v) => v.toFixed(4)).join(); if (!seen.has(k)) seen.set(k, { q, js: [] }); seen.get(k).js.push(j); }); const cells = Array.from({ length: s.N }, (_, j) => { const g = 2 * Math.PI * j / s.N; return ring(a + r * Math.cos(g), -r * Math.sin(g), 4.4, 3.4, P, 24); }).join("");
      const L2 = [...seen.values()].map(({ q, js }) => ({ p: [a + r * q[0], -r * q[1]], h: js.length, js })).sort((x, y) => depthOf([...x.p, 0], P) - depthOf([...y.p, 0], P));
      return L(cells, { tone: "mid" }) + L2.map(({ p }) => tint("tA", flatBar([a, 0], p, .8, 3.6, 1, P))).join("") + joint([a, 0], 4, 3.4, P) + L2.map(({ p, h, js }) => tint("tA", S(cylinder(p[0], p[1], 4, 3.4, 5 * h, P, 24, .5), { tone: "hi" })) + (s.N <= 9 ? tag("n" + js[0], [p[0] * 1 + (p[0] - a) * .26, p[1] * 1.26, 3.4], P, 0, .3, "middle", "sm on") : "")).join(""); },
    (s, m) => { const xs = m.chain.map((q) => q[0]), ys = m.chain.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), u = Math.min(46, (2 * H - 14) / Math.max(x1 - x0, y1 - y0, .5)), A = (q) => [b + (q[0] - (x0 + x1) / 2) * u, -(q[1] - (y0 + y1) / 2) * u];
      return gridOn(b, 0, H, u, P) + m.chain.slice(1).map((q, j) => tint(j % 2 ? "tB" : "tA", flatBar(A(m.chain[j]), A(q), 1.5, 1.4, 1.8, P))).join("") + S(cylinder(...A(m.chain[0]), 3.4, 1.4, 4, P, 20), { tone: "mid" }) + S(cylinder(...A(m.chain[s.N]), 2.2, m.size < 1e-6 ? 5.4 : 1.4, 5, P, 20), { tone: "hi", lit: true }); },
    tag("whl", [a, H + 12, 0], P, 0, 2, "middle") + tag("chn", [b, H + 12, 0], P, 0, 2, "middle")]);
}
