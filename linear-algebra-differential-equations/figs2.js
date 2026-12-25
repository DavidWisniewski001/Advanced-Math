/* Figures for Chapters 1 to 5, 7 and 8, and matrix powers. Same kit and same rules as figs.js. */
const orb = (p3, r, P, cls = "orb") => { const [x, y] = iso(p3, P); return `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><circle class="shine" cx="${(x - r * .32).toFixed(1)}" cy="${(y - r * .36).toFixed(1)}" r="${(r * .26).toFixed(1)}"/>`; };
const box = (x, y, w, d, z, h, P, o = { tone: "mid" }, r = 1) => (h > .02 ? S(slabOf({ x, y, w, d, r }, z, h, P, 2), o) : "");
const wire = (pts, P, cls = "ink") => `<path class="${cls}" d="${poly3(pts, P, false)}"/>`;
const flatBar = (a, b, w, z, h, P, o = { tone: "hi" }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .8) return ""; const x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return S(extrude([[a[0] - y * w, a[1] + x * w], [a[0] + y * w, a[1] - x * w], [b[0] + y * w, b[1] - x * w], [b[0] - y * w, b[1] + x * w]], z, h, P), o); };
const joint = (p, r, z, P) => S(cylinder(p[0], p[1], r, z, 2, P, 20), { tone: "mid" }) + D(pointsAt([[p[0], p[1], z + 2]], P), { size: .7, tone: "hi" });
const flag = (p, z, key, P) => { const [x, y] = p; return `<path class="target" d="${ring(x, y, 6, z, P, 32)}"/>` + L(segment([x, y, z], [x, y, z + 32], P), { tone: "lit", free: "end" }) + paint(poly3([[x, y, z + 32], [x + 12, y, z + 28], [x, y, z + 24]], P), "flag") + (key ? tag(key, [x, y, z + 32], P, 0, -.5, "middle") : ""); };
const heatBox = (x, y, w, d, z, h, q, P) => `<g class="heat" style="--h:${(100 * Math.max(0, Math.min(1, q))).toFixed(0)}%">${box(x, y, w, d, z, h, P, { tone: "hi" })}</g>`;
/* a square sheet with a grid whose spacing u can change; y2 points away from the viewer */
const sheetOf = (cx, cy, H, P) => S(slabOf({ x: cx - H, y: cy - H, w: 2 * H, d: 2 * H, r: 1 }, 0, 1, P, 2), { tone: "lo", className: "sheet" });
const gridOn = (cx, cy, H, u, P) => { const l = [], n = Math.floor(H / u + 1e-6); for (let i = -n; i <= n; i++) if (i) l.push(lineOnTop([cx + i * u, cy - H], [cx + i * u, cy + H], 1, P), lineOnTop([cx - H, cy + i * u], [cx + H, cy + i * u], 1, P)); return L(l.join(""), { tone: "faint" }) + L(lineOnTop([cx - H, cy], [cx + H, cy], 1, P) + lineOnTop([cx, cy - H], [cx, cy + H], 1, P), { tone: "mid" }); };
/* an upright board facing the viewer; bx, bz give a point on its face */
function boardOf(W, H, P) {
  const legs = [-W + 14, W - 22].map((x) => box(x, -20, 8, 34, 0, 5, P) + box(x + 1, -14, 6, 6, 5, H + 4, P)).join("");
  return legs + S(slabOf({ x: -W, y: -7, w: 2 * W, d: 7, r: 1 }, 8, H, P, 2, .5), { tone: "mid", className: "sheet" }) + D(pointsAt([[-W + 5, 0, 13], [W - 5, 0, 13], [-W + 5, 0, H + 3], [W - 5, 0, H + 3]], P), { size: .6 });
}

/* 1.4 Tank with a tap, a drain and a bucket */
{
  const PL = { x: -96, y: -54, w: 192, d: 112, r: 8 }, U = 7, Z = 14, top = Z + 14 * U + 4;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-60, -40, top + 40], [40, 0, top + 40]], 560, 440, { pad: 16, azimuth: 60, elevation: 24 });
  const T = { x: -38, y: -30, w: 72, d: 56, r: 2 }, x1 = 34, y1 = 26, x0 = -38;
  const back = bench(PL, P) + box(-44, -36, 84, 68, 0, 12, P, { tone: "mid" }, 4) + box(-38, -30, 72, 56, 12, 2, P) + L(segment([x0 + 1, -29, Z], [x0 + 1, -29, top], P) + segment([x0, -30, top], [x1, -30, top], P) + segment([x0, -30, top], [x0, y1, top], P), { tone: "lo" });
  const face = poly3([[x0, y1, Z], [x1, y1, Z], [x1, y1, top], [x0, y1, top]], P), side = poly3([[x1, y1, Z], [x1, -30, Z], [x1, -30, top], [x1, y1, top]], P);
  const tk = Array.from({ length: 15 }, (_, i) => segment([x1, y1, Z + i * U], [x1 - (i % 5 ? 4 : 8), y1, Z + i * U], P)).join("");
  const tap = box(-66, -10, 9, 9, 0, top + 24, P) + box(-66, -9, 62, 7, top + 18, 7, P) + box(-10, -9, 7, 7, top + 10, 8, P);
  FIG.bath = make(P, 560, 440, [back, tap,
    (s, m) => (s.q > .01 ? `<path class="pour" style="stroke-width:${(1 + .55 * s.q).toFixed(2)}" d="${segment([-6.5, -5, top + 10], [-6.5, -5, Z + m.y * U], P)}"/>` : ""),
    (s, m) => tint("tA", box(x0 + 1.6, -28.4, 68.8, 52.8, Z, m.y * U, P, { tone: "hi" }, 2)),
    paint(face, "glass") + paint(side, "glass") + L(face + side, { tone: "mid" }) + L(tk, { tone: "mid", free: "end" }),
    (s) => knob(-61, -5, top + 25, 7, 4, s.q * .5, P) + box(6, y1, 12, 3, Z, 12, P) + box(9, y1 + 3, 6, 14, Z + 2, 6, P) + knob(12, y1 + 10, Z + 8, 4.6, 4, s.k * 1.2, P),
    (s, m) => (m.out > .02 ? `<path class="pour" style="stroke-width:${(1 + .55 * m.out / 1.5).toFixed(2)}" d="${segment([12, y1 + 17, Z + 3], [12, y1 + 17, 0], P)}"/>` : ""),
    box(58, -26, 5, 9, 0, top + 2, P) + L(Array.from({ length: 15 }, (_, i) => segment([58, -17, Z + i * U], [58 + (i % 5 ? 2.4 : 5), -17, Z + i * U], P)).join(""), { tone: "mid", free: "end" }),
    (s, m) => S(slabOf({ x: 40, y: -20, w: 22, d: 5, r: 1 }, Z + m.yInf * U - 1.5, 3, P, 2), { tone: "hi", lit: true }) + tag("rest", [63, -18, Z + m.yInf * U], P, .4, .3),
    (s) => box(60, 14, 28, 28, 0, 20, P) + (s.D > 0 ? S(cylinder(74, 28, 9, 20, 16, P, 28, .6), { tone: "mid" }) + (s.t < 1 ? tint("tA", S(cylinder(74, 28, 7.4, 36, .4, P, 28), { tone: "hi" })) : L(ring(74, 28, 7.4, 36, P, 28), { tone: "lo" })) : ""),
    (s, m) => tag("level", [x0, y1, Z + m.y * U], P, -.5, .3, "end", "cA") + tag("dose", [74, 42, 0], P, 0, 1.3, "middle")]);
}

/* 1.5 A house that follows the outside temperature late and less */
{
  const PL = { x: -112, y: -56, w: 224, d: 112, r: 8 }, Z0 = 58, U = 34;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-100, -50, 104], [70, -50, 120]], 580, 400, { pad: 16, azimuth: 62, elevation: 25 });
  const meter = (x, y, v, cls) => { const tk = Array.from({ length: 9 }, (_, i) => segment([x + 7, y + 4, Z0 + (i - 4) * U / 4], [x + 7 - (i % 2 ? 3 : 5), y + 4, Z0 + (i - 4) * U / 4], P)).join("");
    return box(x - 9, y - 6, 18, 12, 0, 8, P) + box(x - 7, y - 2, 14, 6, 8, 92, P, { tone: "mid" }, 2) + L(tk, { tone: "mid", free: "end" }) + tint(cls, box(x - 3.5, y + 4, 5, 2, 16, Z0 + v * U - 16, P, { tone: "hi" }, .6) + S(cylinder(x - 1, y + 5, 5, 10, 8, P, 24), { tone: "hi" })); };
  FIG.house = make(P, 580, 400, [bench(PL, P, { plate: false }) + L([-34, -12, 10, 32].map((y) => lineOnTop([-100, y], [14, y], 0, P)).join(""), { tone: "faint" }),
    (s) => { const w = 2 + 14 / (1 + 1.6 * s.k), wall = (x, y, a, b) => S(slabOf({ x, y, w: a, d: b, r: .6 }, 0, 66, P, 2, .5), { tone: "mid" }); return wall(-100, -50, 114, w) + wall(-100, -50 + w, w, 98 - w); },
    (s, m) => meter(-46, -8, m.y, "tA"),
    (s) => { const w = 2 + 14 / (1 + 1.6 * s.k); return S(slabOf({ x: 14 - w, y: -50 + w, w, d: 98 - w, r: .6 }, 0, 22, P, 2, .5), { tone: "mid" }); },
    (s, m) => meter(66, -8, m.inp, "tB") + orb([88, -40, 84 + 24 * m.inp], 11, P, "sun"),
    tag("inside", [-46, 46, 0], P, 0, 2.2, "middle", "cA") + tag("outside", [66, 46, 0], P, 0, 2.2, "middle", "cB")]);
}

/* 1.7 A pond of fish */
{
  const PL = { x: -104, y: -78, w: 208, d: 156, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [70, -60, 30]], 560, 392, { pad: 14, azimuth: 54, elevation: 40 });
  const pond = { x: -92, y: -66, w: 150, d: 132, r: 26 }, spots = []; let q = 7;
  const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  while (spots.length < 100) { const x = -84 + 134 * rnd(), y = -58 + 116 * rnd(); if (spots.length < 60 ? spots.every((p) => Math.hypot(p[0] - x, p[1] - y) > 10.5) : spots.every((p) => Math.hypot(p[0] - x, p[1] - y) > 7)) if (Math.hypot(Math.max(0, Math.abs(x + 17) - 49), Math.max(0, Math.abs(y) - 40)) < 21) spots.push([x, y, rnd() * 6.28]); }
  const swim = ([x, y, a]) => { const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c, 1.4]; return paint(poly3([at(5, 0), at(2, 2), at(-2, 1.3), at(-5, 2.4), at(-5, -2.4), at(-2, -1.3), at(2, -2)], P), "fish"); };
  const body = spots.map((p, i) => ({ i, svg: swim(p) }));
  FIG.fish = make(P, 560, 392, [bench(PL, P) + tint("tA", S(slabOf(pond, -3, 4, P, 8), { tone: "mid" })) + L(planOutline(insetPlan(pond, 5), 1, P, 8), { tone: "faint" }),
    (s, m) => { const n = Math.min(100, 25 * m.y); return body.filter((b) => b.i < n).map((b) => { const g = Math.min(1, n - b.i); return g < 1 ? `<g opacity="${(.15 + .7 * g).toFixed(2)}">${b.svg}</g>` : b.svg; }).join(""); },
    [-40, -14, 12, 38].map((y) => box(62, y, 5, 5, 0, 12, P)).join("") + box(60, -52, 32, 104, 12, 3, P, { tone: "mid" }, 2) + L(Array.from({ length: 12 }, (_, i) => lineOnTop([60, -44 + i * 8], [92, -44 + i * 8], 15, P)).join(""), { tone: "faint" }),
    (s) => { const r = 3 + 16 * Math.sqrt(s.h); return s.h > 0 ? `<path class="target" d="${ring(48 - r, 4, r, 15, P, 36)}"/>` + L(Array.from({ length: 5 }, (_, i) => { const a = (i - 2) / 3 * r, b = Math.sqrt(r * r - a * a); return segment([48 - r + a, 4 - b, 15], [48 - r + a, 4 + b, 15], P) + segment([48 - r - b, 4 + a, 15], [48 - r + b, 4 + a, 15], P); }).join(""), { tone: "lo" }) + box(48, 2.5, 34, 3, 15, 2.4, P, { tone: "hi", lit: true }) : box(70, -40, 3, 70, 15, 2.4, P, { tone: "hi" }); },
    tag("pop", [-17, 66, 0], P, 0, 1.4, "middle", "cA") + tag("net", [76, 52, 12], P, .6, .6, "start")]);
}

/* 2.5 One loop: source, resistor, coil, capacitor, and two needles */
{
  const PL = { x: -112, y: -80, w: 224, d: 160, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-90, -60, 40]], 580, 420, { pad: 14, azimuth: 52, elevation: 38 });
  const a = [-86, -56], b = [86, -56], c = [86, 8], d = [-86, 8], tr = (p, q) => lineOnTop(p, q, 2, P), hub = [0, 46];
  FIG.rlc = make(P, 580, 420, [bench(PL, P, { plate: false }) + S(slabOf({ x: -102, y: -70, w: 204, d: 140, r: 3 }, 0, 2, P, 3, .4), { tone: "mid", className: "pcb" }),
    (s, m) => `<path class="trace" style="stroke-width:${(2 + 4 * Math.min(1, Math.abs(m.i))).toFixed(2)}" d="${tr(a, b) + tr(b, c) + tr(c, d) + tr(d, a)}"/>`,
    (s) => box(-20, -62, 40, 12, 2, 5 + 2 * s.R, P, { tone: "hi" }) + L([-12, -8, -4, 12].map((x) => lineOnTop([x, -62], [x, -50], 7 + 2 * s.R, P)).join(""), { tone: "mid" }),
    (s) => { const h = coil(56, 118, [0, 12], 6 + s.L, 7, "x", P, 18); const sh = (z) => z; return `<g transform="translate(0,0)">${[...Array(7)].map((_, i) => { const y = -44 + i * 6.4, r = 5 + 1.2 * s.L; return `<path class="coil front" style="stroke-width:${(1.2 + .4 * s.L).toFixed(2)}" d="${poly3(Array.from({ length: 25 }, (_, k) => { const g = k / 24 * 2 * Math.PI; return [86 + r * Math.cos(g), y + 6.4 * k / 24, 4 + r + r * Math.sin(g)]; }), P, false)}"/>`; }).join("")}</g>`; },
    (s) => { const w = 8 + 4 * s.C; return box(-w, 3, 2 * w, 3, 2, 14, P, { tone: "hi" }) + box(-w, 10, 2 * w, 3, 2, 14, P, { tone: "hi" }); },
    S(cylinder(-86, -24, 13, 2, 16, P, 32, .8), { tone: "mid" }) + L(ring(-86, -24, 9, 18, P, 30), { tone: "lo" }) + `<path class="ink thin" d="${poly3(Array.from({ length: 25 }, (_, k) => [-93 + 14 * k / 24, -24 - 4 * Math.sin(k / 24 * 6.283), 18]), P, false)}"/>`,
    S(cylinder(hub[0], hub[1], 27, 2, 5, P, 56, .8), { tone: "mid" }) + S(cylinder(hub[0], hub[1], 24, 7, .4, P, 56), { tone: "lo", className: "sheet" }) + L(Array.from({ length: 24 }, (_, i) => { const g = i / 24 * 2 * Math.PI, r = i % 6 ? 21 : 18.5; return lineOnTop([hub[0] + r * Math.cos(g), hub[1] + r * Math.sin(g)], [hub[0] + 24 * Math.cos(g), hub[1] + 24 * Math.sin(g)], 7.4, P); }).join(""), { tone: "mid" }),
    (s, m) => { const nd = (g, z, cls, l) => tint(cls, flatBar(hub, [hub[0] + l * Math.cos(g), hub[1] - l * Math.sin(g)], 1.6, z, 1.4, P)); return nd(s.w * s.t - m.lag, 8, "tA", 21) + nd(s.w * s.t, 10, "tB", 21) + S(cylinder(hub[0], hub[1], 3.4, 11.4, 2, P, 20), { tone: "hi", lit: true }); },
    tag("res", [0, -62, 16], P, 0, -.9, "middle", "sm") + tag("ind", [96, -26, 4], P, 1.1, .4, "start", "sm") + tag("cap", [-34, 10, 4], P, 0, .9, "end", "sm") + tag("src", [-86, -24, 18], P, 0, -2.1, "middle", "sm") + tag("vn", [40, 58, 2], P, .6, -.4, "start", "cB sm") + tag("in", [40, 58, 2], P, .6, .8, "start", "cA sm")]);
}

/* 2.2 A turntable that follows e^((a + iw)t) */
{
  const u = 36, PL = { x: -98, y: -92, w: 196, d: 196, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0)], 560, 412, { pad: 14, azimuth: 45, elevation: 42 });
  FIG.crank = make(P, 560, 412, [bench(PL, P, { plate: false }) + S(cylinder(0, -10, 76, 0, 5, P, 80, .8), { tone: "mid" }) + S(cylinder(0, -10, 73, 5, .4, P, 80), { tone: "lo", className: "sheet" }) + L(ring(0, -10, u, 5.4, P, 64), { tone: "lo" }) + L(ring(0, -10, 2 * u, 5.4, P, 80), { tone: "faint" }) + L(lineOnTop([-73, -10], [73, -10], 5.4, P) + lineOnTop([0, -83], [0, 63], 5.4, P), { tone: "mid" }),
    box(-90, 80, 180, 8, 0, 4, P) + L(Array.from({ length: 21 }, (_, i) => lineOnTop([(i - 10) * u / 5, 88], [(i - 10) * u / 5, 88 - (i % 5 ? 2.4 : 4.6)], 4, P)).join(""), { tone: "mid", free: "end" }),
    (s, m) => { const at = (z) => [z[0] * u, -10 - z[1] * u, 5.4], pts = Array.from({ length: 241 }, (_, i) => at(m.at(s.t * i / 240))), p = [m.x * u, -10 - m.y * u];
      return wire(pts, P) + `<path class="link" d="${lineOnTop(p, [p[0], 84], 5.4, P)}"/>` + tint("tA", flatBar([0, -10], p, 2.2, 6.4, 2, P)) + joint([0, -10], 5, 5.4, P) + S(cylinder(p[0], p[1], 3, 5.4, 6, P, 20), { tone: "hi", lit: true }) + box(p[0] - 5, 78, 10, 12, 4, 6, P, { tone: "hi", lit: true }); },
    tag("re", [0, 100, 0], P, 0, 1.4, "middle") + tag("one", [u, -10, 5.4], P, .3, -.5, "start", "sm") + tag("im", [0, -83, 5.4], P, .3, -.4, "start", "sm")]);
}

/* 3.3 A ball on a track shaped by the equation */
{
  const u = 40, W = 92, PL = { x: -104, y: -40, w: 208, d: 80, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-W, -14, 118], [W, 14, 118]], 560, 380, { pad: 14, azimuth: 68, elevation: 24 });
  const z = (m, y) => Math.min(104, 34 + 11 * m.hill(y));
  FIG.ball = make(P, 560, 380, [bench(PL, P, { plate: false }),
    (s, m) => { const n = 60, xs = Array.from({ length: n + 1 }, (_, i) => -W + 2 * W * i / n), top = xs.map((x) => [x, z(m, x / u)]); let o = paint(poly3([[W, 14, 0], [W, -14, 0], [W, -14, top[n][1]], [W, 14, top[n][1]]], P), "trk2");
      for (let i = 0; i < n; i++) { const [a, p] = top[i], [b, q] = top[i + 1]; o += `<path class="trk" style="--s:${(9 + 9 * Math.max(-1, Math.min(1, (p - q) / (b - a)))).toFixed(0)}%" d="${poly3([[a, -14, p], [b, -14, q], [b, 14, q], [a, 14, p]], P)}"/>`; }
      o += paint(poly3([[-W, 14, 0], ...top.map(([x, h]) => [x, 14, h]), [W, 14, 0]], P), "trk1") + L(segment([-W, -14, top[0][1]], [-W, 14, top[0][1]], P) + segment([W, -14, top[n][1]], [W, 14, top[n][1]], P) + segment([W, -14, 0], [W, -14, top[n][1]], P) + poly3(top.map(([x, h]) => [x, -14, h]), P, false) + poly3([[-W, 14, 0], ...top.map(([x, h]) => [x, 14, h]), [W, 14, 0]], P), { tone: "mid" });
      const mark = (y, good) => { const x = y * u, h = z(m, y); return L(segment([x, 14, 0], [x, 14, h], P), { tone: "lo" }) + `<path class="${good ? "good" : "badp"}" d="${ring(x, 0, 6.4, h + .4, P, 28)}"/>`; };
      return o + mark(0, s.a <= 0) + (s.a > 0 ? mark(m.Y, true) + mark(-m.Y, true) : ""); },
    (s, m) => { const x = m.y * u; return orb([x, 0, z(m, m.y) + 9], 10, P) + tag("ball", [x, 0, z(m, m.y) + 9], P, 0, -1.3, "middle", "cA"); },
    [-2, -1, 0, 1, 2].map((n) => tag("n" + n, [n * u, 40, 0], P, 0, 1.4, "middle", "sm")).join("")]);
}

/* 3.3 A damped pendulum that can go over the top */
{
  const PL = { x: -88, y: -52, w: 176, d: 104, r: 8 }, H = 92, R = 60;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-74, 0, H + 74], [74, 0, H + 74]], 520, 470, { pad: 12, azimuth: 66, elevation: 20 });
  const at = (a, r, y = 0) => [r * Math.sin(a), y, H - r * Math.cos(a)];
  FIG.swing = make(P, 520, 470, [bench(PL, P) + box(-14, -36, 28, 24, 0, 6, P, { tone: "mid" }, 3) + box(-6, -30, 12, 10, 6, H + 4, P) + S(slabOf({ x: -9, y: -33, w: 18, d: 16, r: 2 }, H - 8, 18, P, 2, .6), { tone: "mid" }) + S(slabOf({ x: -3, y: -17, w: 6, d: 17, r: 2 }, H - 3, 6, P, 2, .6), { tone: "mid" }) + L(sideRing([0, -16, H], R + 10, "y", P, 72), { tone: "lo" }) + L(Array.from({ length: 24 }, (_, i) => { const g = i * Math.PI / 12; return segment(at(g, R + 10, -16), at(g, R + (i % 6 ? 6 : 2), -16), P); }).join(""), { tone: "mid", free: "end" }),
    (s, m) => { const pts = Array.from({ length: 60 }, (_, i) => at(m.at(Math.max(0, s.t - 1.6) + (Math.min(s.t, 1.6)) * i / 59)[0], R)); return wire(pts, P, "trail"); },
    (s, m) => { const g = m.y, b = at(g, R), n = [Math.cos(g) * 1.8, 0, Math.sin(g) * 1.8], e = at(g, -12), q = (p, k) => [p[0] + k * n[0], p[1], p[2] + k * n[2]]; const f = poly3([q(e, 1), q(b, 1), q(b, -1), q(e, -1)], P);
      return paint(f, "bmT") + L(f, { tone: "lit" }) + paint(sideRing([0, 1, H], 5, "y", P, 28), "bmT") + L(sideRing([0, 1, H], 5, "y", P, 28), { tone: "mid" }) + D(pointsAt([[0, 1, H]], P), { size: 1, tone: "hi" }) + orb(b, 12, P) + tag("bob", b, P, 0, 2, "middle", "cA"); },
    tag("top", [0, -16, H + R + 10], P, 0, -.6, "middle", "sm")]);
}

/* 3.4 A pegboard: exact curve, Euler and Runge-Kutta */
{
  const W = 104, H = 124, PL = { x: -112, y: -34, w: 224, d: 68, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-W, 0, H + 10], [W, 0, H + 10]], 580, 392, { pad: 14, azimuth: 68, elevation: 20 });
  const X = (t) => -92 + 92 * t;
  FIG.euler = make(P, 580, 392, [bench(PL, P, { plate: false }) + boardOf(W, H, P),
    (s, m) => { const v = [...m.E, ...m.R, 0, 1, m.exact(2)], lo = Math.min(...v), hi = Math.max(...v), k = (H - 22) / Math.max(1, hi - lo), Z = (q) => 18 + (q - lo) * k, at = (t, q, y = 1) => [X(t), y, Z(q)];
      let o = L(segment(at(0, 0), at(2, 0), P), { tone: "mid", free: true }) + L([0, 1, 2].map((t) => segment([X(t), 1, 10], [X(t), 1, H + 4], P)).join(""), { tone: "faint", free: true });
      o += wire(Array.from({ length: 101 }, (_, i) => at(i / 50, m.exact(i / 50))), P);
      o += `<path class="str sB" d="${poly3(m.R.map((q, i) => at(i * m.h, q, 2)), P, false)}"/>` + `<path class="str sA" d="${poly3(m.E.map((q, i) => at(i * m.h, q, 4)), P, false)}"/>`;
      const peg = (cls, A, r, y) => A.map((q, i) => { const [x, yy] = iso(at(i * m.h, q, y), P); return `<circle class="peg ${cls}" cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}"/>`; }).join("");
      return o + peg("cB", m.R, 3.4, 3) + peg("cA", m.E, 4.4, 5) + tag("eu", at(2, m.E[m.E.length - 1], 5), P, -.2, 1.3, "end", "cA") + tag("rk", at(2, m.R[m.R.length - 1], 3), P, -.6, -.5, "end", "cB") + [0, 1, 2].map((t) => tag("n" + t, [X(t), 1, 8], P, 0, 1.1, "middle", "sm")).join(""); }]);
}

/* 4.1 Two columns laid tip to tail */
{
  const PL = { x: -98, y: -90, w: 196, d: 180, r: 8 }, H = 82;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-80, -80, 34]], 560, 412, { pad: 12, azimuth: 45, elevation: 42 });
  FIG.columns = make(P, 560, 412, [bench(PL, P, { plate: false }) + sheetOf(0, 0, H, P),
    (s, m) => { const u = H / Math.max(8.4, Math.abs(m.p1) + .6, Math.abs(m.p2) + .6, Math.abs(2 * s.x) + .6), A = (p) => [p[0] * u, -p[1] * u], o = [0, 0], one = A(m.one), end = A([m.p1, m.p2]);
      return gridOn(0, 0, H, u, P) + flag(A([s.b1, s.b2]), 1, "b", P) + tint("tA", flatBar(o, one, 3, 2, 2.4, P)) + tint("tB", flatBar(one, end, 3, 4.4, 2.4, P)) + joint(o, 5, 1.6, P) + joint(one, 4, 4.4, P) + S(cylinder(end[0], end[1], 3, 6.8, 3, P, 20), { tone: "hi", lit: true }) +
        (Math.abs(s.x) > .2 ? tag("one", [one[0] / 2, one[1] / 2, 5], P, .9, .3, "start", "cA") : "") + (Math.abs(s.y) > .2 ? tag("two", [(one[0] + end[0]) / 2, (one[1] + end[1]) / 2, 7], P, .9, .4, "start", "cB") : ""); }]);
}

/* 4.2 The matrix as towers; elimination knocks some to zero */
{
  const PL = { x: -96, y: -72, w: 192, d: 144, r: 8 }, X = [-74, -34, 6, 56], Y = [-56, -14, 28], k = 2.6;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-74, -52, 30], [70, -52, 30]], 580, 430, { pad: 14, azimuth: 60, elevation: 44 });
  FIG.elim = make(P, 580, 430, [bench(PL, P, { plate: false }) + Y.map((y) => X.map((x) => L(planOutline({ x, y, w: 26, d: 26, r: 2 }, 0, P), { tone: "faint" })).join("")).join("") + L(lineOnTop([44, -62], [44, 60], 0, P), { tone: "lo", free: true }),
    (s, m) => Y.map((y, i) => X.map((x, j) => { const v = m.M[i][j], a = Math.min(60, Math.abs(v) * k), piv = i === j && j < 3 && (s.step === 3 || (s.step >= 0 && i === 0)) && Math.abs(v) > 1e-9; return (a > .02 ? tint(v > 0 ? "tA" : "tB", S(slabOf({ x, y, w: 26, d: 26, r: 2 }, 0, a, P, 3, .6), { tone: "hi", lit: false })) : "") + (piv ? `<path class="target" d="${planOutline({ x: x + 4, y: y + 4, w: 18, d: 18, r: 2 }, a, P)}"/>` : "") + tag(`c${i}${j}`, [x + 13, y + 13, a], P, 0, .35, "middle", "on"); }).join("")).join(""),
    [0, 1, 2].map((i) => tag("row" + i, [-86, Y[i] + 13, 0], P, -.6, .3, "end", "sm")).join("") + tag("rhs", [69, 58, 0], P, 0, 2.4, "middle", "sm")]);
}

/* two sheets side by side, input and output */
const PAIR = { PL: { x: -130, y: -66, w: 260, d: 132, r: 8 }, H: 54, a: -65, b: 65 };
PAIR.P = fitProjection([...boxCorners(PAIR.PL, -17, 0)], 620, 372, { pad: 10, azimuth: 58, elevation: 44 });
PAIR.base = bench(PAIR.PL, PAIR.P, { plate: false }) + sheetOf(PAIR.a, 0, PAIR.H, PAIR.P) + sheetOf(PAIR.b, 0, PAIR.H, PAIR.P);
/* 4.4 Area in, area out */
{
  const { P, H, a, b, base } = PAIR;
  const para = (c, u, M, cls) => { const p = (x, y) => [c + (M[0][0] * x + M[0][1] * y) * u, -(M[1][0] * x + M[1][1] * y) * u]; let R = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], ar = 0; R.forEach((q, i) => { const n = R[(i + 1) % 4]; ar += q[0] * n[1] - n[0] * q[1]; }); if (Math.abs(ar) < 1) return flatBar(p(0, 0), p(1, 1), .8, 1, 2, P); return tint(cls, S(extrude(ar > 0 ? R : R.reverse(), 1, 4, P), { tone: "hi" })); };
  const ext = (M) => Math.max(1.6, ...[[1, 0], [0, 1], [1, 1]].map(([x, y]) => Math.max(Math.abs(M[0][0] * x + M[0][1] * y), Math.abs(M[1][0] * x + M[1][1] * y))));
  const unit = (c, u) => `<path class="target" d="${poly3([[c, 0, 5.4], [c + u, 0, 5.4], [c + u, -u, 5.4], [c, -u, 5.4]], P)}"/>`;
  FIG.inverse = make(P, 620, 372, [base,
    (s, m) => { const u = (H - 3) / ext(m.A); return gridOn(a, 0, H, u, P) + para(a, u, m.A, "tA") + unit(a, u); },
    (s, m) => { if (m.sing) return gridOn(b, 0, H, 20, P); const e = ext(m.inv), u = (H - 3) / Math.min(e, 30); return (e > 30 ? "" : gridOn(b, 0, H, u, P) + para(b, u, m.inv, "tB") + unit(b, u)); },
    tag("A", [a, H + 12, 0], P, 0, 2, "middle", "cA") + tag("inv", [b, H + 12, 0], P, 0, 2, "middle", "cB")]);
  /* 5.3 Move along the nullspace and nothing happens on the right */
  FIG.nulls = make(P, 620, 372, [base,
    (s, m) => { const u = H / 7.6, A = (p) => [a + p[0] * u, -p[1] * u], e = [H / u * .98, 0]; const ln = (px) => { const t = []; for (const x of [-7.4, 7.4]) t.push([x, -(x - px) / 2]); return lineOnTop(A(t[0]), A(t[1]), 1, P); };
      return gridOn(a, 0, H, u, P) + (m.sing ? `<path class="ray r2" d="${ln(0)}"/><path class="ray r2 dash" d="${ln(s.p)}"/>` : "") + tint("tK", flatBar(A([0, 0]), A([s.p, 0]), 2, 2, 2, P)) + tint("tB", flatBar(A([s.p, 0]), A([m.v1, m.v2]), 2, 4, 2, P)) + joint(A([0, 0]), 3.4, 1.6, P) + S(cylinder(...A([m.v1, m.v2]), 3, 6, 4, P, 20), { tone: "hi", lit: true }); },
    (s, m) => { const R = Math.max(4, Math.abs(m.w1), Math.abs(m.w2)) + 1, u = H / R, A = (p) => [b + p[0] * u, -p[1] * u], ray = (d, cls) => { const g = R * .98 / Math.max(Math.abs(d[0]), Math.abs(d[1])); return `<path class="ray ${cls}" d="${lineOnTop(A([-d[0] * g, -d[1] * g]), A([d[0] * g, d[1] * g]), 1, P)}"/>`; };
      return gridOn(b, 0, H, u * (R > 12 ? 5 : 1), P) + ray([1, 3], "r1") + (m.sing ? "" : ray([2, s.d], "r1")) + tint("tA", flatBar(A([0, 0]), A([m.w1, m.w2]), 2, 2, 2, P)) + joint(A([0, 0]), 3.4, 1.6, P) + S(cylinder(...A([m.w1, m.w2]), 3, 4, 4, P, 20), { tone: "hi", lit: true }); },
    tag("inp", [a, H + 12, 0], P, 0, 2, "middle", "cB") + tag("outp", [b, H + 12, 0], P, 0, 2, "middle", "cA")]);
  /* 7.2 The circle and its image */
  FIG.svd = make(P, 620, 372, [base,
    (s, m) => { const u = H / 1.25, c = (g, r = 1) => [a + r * u * Math.cos(g), -r * u * Math.sin(g)], v = m.ang; return gridOn(a, 0, H, u, P) + S(cylinder(a, 0, u, 1, 3, P, 64), { tone: "mid" }) + tint("tA", flatBar([a, 0], c(v), 1.7, 4, 1.4, P)) + tint("tB", flatBar([a, 0], c(v + Math.PI / 2), 1.7, 4, 1.4, P)) + tint("tK", flatBar([a, 0], c(m.T), 1.1, 5.4, 1.4, P)) + S(cylinder(...c(m.T), 2.6, 4, 5, P, 18), { tone: "hi", lit: true }) + joint([a, 0], 3, 6, P); },
    (s, m) => { const R = Math.max(1.5, m.s1) * 1.12, u = H / R, A = (p) => [b + p[0] * u, -p[1] * u], n = 64, sg = m.D < 0 ? -1 : 1, pts = Array.from({ length: n }, (_, i) => A(m.map(-sg * i / n * 2 * Math.PI)));
      const flat = m.s2 * u < .8; return gridOn(b, 0, H, u, P) + (flat ? flatBar(A(m.map(m.ang)), A(m.map(m.ang + Math.PI)), 1, 1, 3, P, { tone: "mid" }) : S(extrude(pts, 1, 3, P), { tone: "mid" })) + tint("tA", flatBar([b, 0], A(m.map(m.ang)), 1.7, 4, 1.4, P)) + tint("tB", flatBar([b, 0], A(m.map(m.ang + Math.PI / 2)), 1.7, 4, 1.4, P)) + tint("tK", flatBar([b, 0], A(m.out), 1.1, 5.4, 1.4, P)) + S(cylinder(...A(m.out), 2.6, 4, 5, P, 18), { tone: "hi", lit: true }) + joint([b, 0], 3, 6, P); },
    tag("circle", [a, H + 12, 0], P, 0, 2, "middle") + tag("ell", [b, H + 12, 0], P, 0, 2, "middle")]);
}

/* 5.4 Three rods and the box they span */
{
  const u = 10, PL = { x: -88, y: -88, w: 176, d: 176, r: 8 }, O = [-8, 14, 40];
  const P = fitProjection([...boxCorners(PL, -17, 0), [0, 0, 130], [-60, -60, 100]], 540, 470, { pad: 12, azimuth: 20, elevation: 26 });
  const at = (v) => [O[0] + v[0] * u, O[1] - v[1] * u, O[2] + v[2] * u], add = (...a) => a.reduce((s, v) => s.map((x, i) => x + v[i]), [0, 0, 0]);
  FIG.rods = make(P, 540, 470, [bench(PL, P) + L([-60, -30, 0, 30, 60].map((k) => lineOnTop([k, -76], [k, 76], 0, P) + lineOnTop([-76, k], [76, k], 0, P)).join(""), { tone: "faint", free: true }) + S(cylinder(O[0], O[1], 8, 0, 4, P, 28, .6), { tone: "mid" }) + S(cylinder(O[0], O[1], 2.4, 4, O[2] - 6, P, 16), { tone: "mid" }),
    (s, m) => { const a = U1, b = U2, c = [s.x, s.y, s.z], z = [0, 0, 0], sh = (v) => { const p = at(v); return [p[0], p[1], 0]; }, quad = (o, p, q) => [o, add(o, p), add(o, p, q), add(o, q)];
      const F = [quad(z, a, b), quad(c, a, b), quad(z, a, c), quad(b, a, c), quad(z, b, c), quad(a, b, c)];
      const depth = (Q) => Q.reduce((t, v) => { const p = at(v); return t + p[0] * Math.cos(P.azimuth || .7) + p[1] * Math.sin(P.azimuth || .7) + p[2] * .5; }, 0);
      let o = paint(poly3([z, a, add(a, b), add(a, b, c), add(b, c), c].map(sh), P), "shade");
      o += F.map((Q) => ({ Q, d: depth(Q) })).sort((p, q) => p.d - q.d).map(({ Q }) => paint(poly3(Q.map(at), P), "facet")).join("");
      const rod = (v, cls) => `<path class="rod ${cls}" d="${segment(at(z), at(v), P)}"/>`; const lines = [[a, b], [a, c], [b, a], [b, c], [c, a], [c, b], [add(a, b), c], [add(a, c), b], [add(b, c), a]];
      o += L(lines.map(([p, q]) => segment(at(p), at(add(p, q)), P)).join(""), { tone: "lo" });
      return o + rod(a, "cA") + rod(b, "cK") + rod(c, "cB") + orb(at(a), 5, P, "orb") + orb(at(b), 5, P, "orbK") + orb(at(c), 5, P, "orbB") + orb(at(z), 4, P, "orbK") + tag("u1", at(a), P, .7, -.3, "start", "cA") + tag("u2", at(b), P, .7, -.3) + tag("u3", at(c), P, .7, -.3, "start", "cB"); }]);
}

/* 5.6 Four posts and six cords; height is voltage */
{
  const PL = { x: -96, y: -96, w: 192, d: 192, r: 8 }, k = 4.4, B = 30, N = { 1: [-62, -62], 2: [-62, 66], 3: [66, -62], 4: [4, 4] };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-62, -62, 118]], 560, 460, { pad: 14, azimuth: 25, elevation: 32 });
  const post = (n) => { const [x, y] = N[n]; return S(cylinder(x, y, 7, 0, 4, P, 24, .6), { tone: "mid" }) + S(cylinder(x, y, 1.7, 4, 95, P, 12), { tone: "mid" }) + L(Array.from({ length: 5 }, (_, i) => sideArc(x, y, 1.7, B + (i - 1) * 5 * k, P, 8)).join(""), { tone: "hi" }); };
  const at = (n, m) => [...N[n], B + m.v[n - 1] * k], ed = (i, m) => { const [a, b] = EDGES[i], cls = ["cA", "cK", "cB", "cA", "cA", "cK"][i], p = at(a, m), q = at(b, m); return `<path class="cordb" d="${segment([...N[a], 0], [...N[b], 0], P)}"/><path class="str s0" d="${segment(p, q, P)}"/>` + tag("e" + i, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], P, 0, -.35, "middle", "sm"); };
  const ride = (n, m) => tint(n === 4 ? "tB" : "tA", S(cylinder(...N[n], 6.6, B + m.v[n - 1] * k - 1.6, 3.2, P, 28), { tone: "hi" })) + tag("v" + n, [...N[n], 100], P, 0, -.5, "middle");
  FIG.graph = make(P, 560, 460, [bench(PL, P) + post(1), (s, m) => ride(1, m) + ed(0, m) + ed(1, m) + ed(3, m), post(2) + post(3), (s, m) => ed(2, m), post(4), (s, m) => ed(4, m) + ed(5, m) + ride(2, m) + ride(3, m) + ride(4, m)]);
}

/* 6.2 Towers that grow by the rule */
{
  const PL = { x: -108, y: -34, w: 216, d: 68, r: 8 }, X = (k) => -98 + 15 * k;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-98, -12, 118], [98, -12, 118]], 580, 392, { pad: 14, azimuth: 66, elevation: 24 });
  FIG.powers = make(P, 580, 392, [bench(PL, P, { plate: false }) + Array.from({ length: 13 }, (_, k) => L(planOutline({ x: X(k), y: -8, w: 11, d: 16, r: 1 }, 0, P), { tone: "faint" })).join(""),
    (s, m) => { const top = Math.max(...m.seq.slice(0, s.k + 1).map((q) => Math.max(q[0], q[1])), 1e-9), h = 100 / top; let o = "";
      for (let k = 0; k <= s.k; k++) { const v = m.seq[k][1]; o += tint(k === s.k ? "tB" : "", box(X(k), -8, 11, 16, 0, v * h, P, { tone: k === s.k ? "hi" : "mid" })); if (v * h > .02 && v <= 21 && Number.isInteger(v)) o += L(Array.from({ length: v - 1 }, (_, i) => segment([X(k), 8, (i + 1) * h], [X(k) + 11, 8, (i + 1) * h], P)).join(""), { tone: "lo" }); }
      if (s.k < 12) o += tint("tA", box(X(s.k + 1), -8, 11, 16, 0, m.x * h, P, { tone: "hi" })) + tag("nxt", [X(s.k + 1) + 5.5, 0, m.x * h], P, 0, -.7, "middle", "cA");
      return o + tag("cur", [X(s.k) + 5.5, 0, m.y * h], P, s.k < 12 ? -.5 : 0, -.7, s.k < 12 ? "end" : "middle", "cB"); },
    [0, 3, 6, 9, 12].map((k) => tag("n" + k, [X(k) + 5.5, 34, 0], P, 0, 1.3, "middle", "sm")).join("")]);
}

/* 7.1 Four pegs, four springs, one straight rod */
{
  const W = 104, H = 122, PL = { x: -112, y: -34, w: 224, d: 68, r: 8 }, X = (t) => -80 + 40 * t, k = 3.7, Z = (v) => 18 + v * k;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-W, 0, H + 10], [W, 0, H + 10]], 580, 392, { pad: 14, azimuth: 68, elevation: 20 });
  const dot = (p, cls, r) => { const [x, y] = iso(p, P); return `<circle class="peg ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; };
  FIG.fit = make(P, 580, 392, [bench(PL, P, { plate: false }) + boardOf(W, H, P) + L([0, 5, 10, 15, 20, 25].map((v) => segment([-W, .2, Z(v)], [W, .2, Z(v)], P)).join(""), { tone: "faint" }),
    (s, m) => { const f = (t) => s.C + s.D * t, clip = (v) => Math.max(-2, Math.min(28, v)); let t0 = -.4, t1 = 4.4; const lim = (v) => (v - s.C) / s.D; if (Math.abs(s.D) > 1e-9) { const a = lim(-2), b = lim(28), lo = Math.min(a, b), hi = Math.max(a, b); t0 = Math.max(t0, lo); t1 = Math.min(t1, hi); }
      let o = TT.map((t, i) => { const a = Z(clip(m.b[i])), b = Z(clip(f(t))), n = 8, w = Math.abs(a - b) < 1 ? 0 : 4.5; const pts = [[X(t), 3, a]]; for (let j = 1; j < 2 * n; j++) pts.push([X(t) + (j % 2 ? w : -w), 3, a + (b - a) * j / (2 * n)]); pts.push([X(t), 3, b]); return `<path class="spr" style="stroke-width:${(1 + Math.min(2, Math.abs(m.e[i]) / 6)).toFixed(2)}" d="${poly3(pts, P, false)}"/>`; }).join("");
      if (t1 > t0) { const a = [X(t0), Z(f(t0))], b = [X(t1), Z(f(t1))], g = 2; const q = poly3([[a[0], 5, a[1] - g], [b[0], 5, b[1] - g], [b[0], 5, b[1] + g], [a[0], 5, a[1] + g]], P); o += paint(q, "bmT") + L(q, { tone: "lit" }); }
      return o + TT.map((t, i) => dot([X(t), 5, Z(clip(m.b[i]))], "cA", 5.5) + (f(t) <= 28 && f(t) >= -2 ? dot([X(t), 6, Z(f(t))], "cK", 2.6) : "") + tag("b" + i, [X(t), 5, Z(clip(m.b[i]))], P, .6, -.3, "start", "cA sm")).join(""); },
    TT.map((t) => tag("n" + t, [X(t), 1, 8], P, 0, 1.1, "middle", "sm")).join("")]);
}

/* 7.2 The energy surface */
{
  const PL = { x: -88, y: -88, w: 176, d: 176, r: 8 }, H = 66, n = 14;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-H, -H, 128], [H, H, 128]], 540, 470, { pad: 12, azimuth: 40, elevation: 28 });
  FIG.bowl = make(P, 540, 470, [bench(PL, P) + L(planOutline({ x: -H, y: -H, w: 2 * H, d: 2 * H, r: 1 }, 0, P) + lineOnTop([-H, 0], [H, 0], 0, P) + lineOnTop([0, -H], [0, H], 0, P), { tone: "faint" }),
    (s, m) => { const mx = Math.max(4, Math.abs(m.en(1, 1)), Math.abs(m.en(1, -1)), Math.abs(m.en(1, 0)), Math.abs(m.en(0, 1))), k = 56 / mx, Z = (x, y) => 66 + k * m.en(x, y), at = (x, y) => [x * H, -y * H, Z(x, y)], Q = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -1 + 2 * i / n, y = -1 + 2 * j / n, d = 2 / n, e = m.en(x + d / 2, y + d / 2); Q.push({ d: depthOf([(x + d / 2) * H, -(y + d / 2) * H, 0], P), s: `<path class="${e >= 0 ? "sfA" : "sfB"}" style="--e:${(20 + 70 * Math.min(1, Math.abs(e) / mx)).toFixed(0)}%" d="${poly3([at(x, y), at(x + d, y), at(x + d, y + d), at(x, y + d)], P)}"/>` }); }
      Q.push({ d: depthOf([s.x * H, -s.y * H, 0], P) + 4, s: orb([s.x * H, -s.y * H, Z(s.x, s.y) + 5], 7, P, "orbK") });
      return L(segment([0, 0, 0], [0, 0, 66], P), { tone: "lo" }) + Q.sort((a, b) => a.d - b.d).map((q) => q.s).join("") + tag("en", [s.x * H, -s.y * H, Z(s.x, s.y) + 5], P, 0, -1.1, "middle"); },
    tag("ax1", [H + 22, 0, 0], P, .3, .6) + tag("ax2", [0, -H - 22, 0], P, .4, -.2)]);
}

/* 7.3 A light string with one weight */
{
  const PL = { x: -112, y: -38, w: 224, d: 76, r: 8 }, X = (x) => -90 + 180 * x, T0 = 92, k = 74;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-96, -8, T0 + 14], [96, 8, T0 + 14]], 580, 372, { pad: 14, azimuth: 68, elevation: 20 });
  FIG.line = make(P, 580, 372, [bench(PL, P, { plate: false }) + [-1, 1].map((g) => box(g * 95 - 6, -10, 12, 20, 0, 5, P) + box(g * 95 - 4, -5, 8, 10, 5, T0 + 3, P) + S(cylinder(g * 95, 0, 3, T0 + 8, 5, P, 20), { tone: "mid" })).join("") + L(segment([X(0), 0, T0], [X(1), 0, T0], P), { tone: "mid", free: true }),
    (s, m) => { const z = (x) => T0 - k * m.at(x), w = 9 + 7 * Math.cbrt(s.P), x = X(s.a), h = w * .8, zt = z(s.a); return box(x - w / 2, -w / 2, w, w, Math.max(1, zt - 9 - h), h, P, { tone: "hi", lit: true }, 1.4) + L(segment([x, 0, zt - 9], [x, 0, zt], P), { tone: "lit" }) + wire([[X(0), 0, T0], [x, 0, zt], [X(1), 0, T0]], P, "ink cord2") + (() => { const [cx, cy] = iso([X(s.x), 0, z(s.x)], P); return `<circle class="peg cB" cx="${cx}" cy="${cy}" r="4.6"/>`; })() + tag("load", [x, 0, zt], P, 0, -.8, "middle"); },
    box(-90, 24, 180, 8, 0, 2, P) + L(Array.from({ length: 11 }, (_, i) => lineOnTop([X(i / 10), 32], [X(i / 10), i % 5 ? 29 : 26], 2, P)).join(""), { tone: "mid", free: "end" }) + [0, 5, 10].map((i) => tag("x" + i, [X(i / 10), 38, 0], P, 0, 1.2, "middle", "sm")).join("")]);
}

/* 7.4 A four by four plate of towers; the edge is held, the middle finds its level */
{
  const PL = { x: -88, y: -88, w: 176, d: 176, r: 8 }, c = (i) => -76 + 39 * i, k = 4.2;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-76, -76, 52]], 560, 440, { pad: 14, azimuth: 45, elevation: 38 });
  FIG.plate = make(P, 560, 440, [bench(PL, P, { plate: false }),
    (s, m) => { const V = [], cell = (i, j, v, key) => V.push({ i, j, v, key }); /* i goes east, j goes south */
      for (const i of [1, 2]) { cell(i, 0, s.n, i === 1 ? "N" : ""); cell(i, 3, s.s, i === 1 ? "S" : ""); cell(0, i, s.w, i === 1 ? "W" : ""); cell(3, i, s.e, i === 1 ? "E" : ""); }
      cell(1, 1, m.nw, "nw"); cell(2, 1, m.ne, "ne"); cell(1, 2, m.sw, "sw"); cell(2, 2, m.se, "se"); for (const [i, j] of [[0, 0], [3, 0], [0, 3], [3, 3]]) cell(i, j, null, "");
      /* screen left is west: x grows east-south, so place east along +x-y */
      const pos = (i, j) => [c(i), c(j)];
      return V.sort((a, b) => a.i + a.j - b.i - b.j).map(({ i, j, v, key }) => { const [x, y] = pos(i, j); if (v === null) return box(x, y, 35, 35, 0, 2, P, { tone: "lo" }, 2); const inside = i % 3 && j % 3, h = 4 + v * k; return heatBox(x, y, 35, 35, 0, h, v / 10, P) + (inside ? `<path class="target" d="${planOutline({ x: x + 4, y: y + 4, w: 27, d: 27, r: 2 }, h, P)}"/>` : "") + (key ? tag(key, [x + 17.5, y + 17.5, h], P, 0, .35, "middle", "on") : ""); }).join(""); }]);
}

/* 8.1 One fin per sine wave, and their sum in front */
{
  const PL = { x: -104, y: -84, w: 208, d: 168, r: 8 }, X = (x) => 92 * x / Math.PI, Y = (i) => -72 + i * 9.4;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-92, -72, 84], [92, 60, 84]], 580, 440, { pad: 12, azimuth: 60, elevation: 30 });
  const fin = (f, y, z0, k, th, cls) => { const n = 120, pts = Array.from({ length: n + 1 }, (_, i) => { const x = -Math.PI + 2 * Math.PI * i / n; return [X(x), y, z0 + k * f(x)]; }); return `<path class="${cls}" d="${poly3([[X(-Math.PI), y, 0], ...pts, [X(Math.PI), y, 0]], P)}"/>`; };
  FIG.sumOf = make(P, 580, 440, [bench(PL, P, { plate: false }) + Array.from({ length: 12 }, (_, i) => L(lineOnTop([-92, Y(i)], [92, Y(i)], 0, P), { tone: "faint" })).join(""),
    (s, m) => { const a = s.which === "jump" ? 26 : 24; return m.ks.map((q, i) => fin((x) => m.W.b(q) * m.W.fn(q * x), Y(i), 32, a, 0, "fin " + (i % 2 ? "fB" : "fA"))).join("") + tag("k1", [X(Math.PI), Y(0), 32], P, .7, .2, "start", "sm") + (s.N > 1 ? tag("kn", [X(Math.PI), Y(s.N - 1), 32], P, .7, .4, "start", "sm") : ""); },
    (s, m) => { const jump = s.which === "jump", z0 = jump ? 34 : 6, k = jump ? 24 : 19, y = 58, at = (x, v) => [X(x), y, z0 + k * v], ex = jump ? [[-Math.PI, -1], [0, -1], [0, 1], [Math.PI, 1]] : [[-Math.PI, Math.PI], [0, 0], [Math.PI, Math.PI]];
      const [cx, cy] = iso(at(s.x, m.y), P); return fin(m.at, y, z0, k, 0, "fin fS") + `<path class="exact" d="${poly3(ex.map((q) => at(...q)), P, false)}"/><circle class="peg cB" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5"/>`; },
    tag("sum", [0, 84, 0], P, 0, 1.5, "middle")]);
}

/* 8.3 A bar between two blocks of ice */
{
  const PL = { x: -112, y: -40, w: 224, d: 80, r: 8 }, X = (x) => -84 + 168 * x, n = 28;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-90, -10, 100], [90, 10, 100]], 580, 372, { pad: 14, azimuth: 66, elevation: 24 });
  FIG.bar = make(P, 580, 372, [bench(PL, P, { plate: false }) + tint("tA", box(-106, -22, 22, 44, 0, 42, P, { tone: "hi" }, 3)) + [-50, 0, 50].map((x) => box(x - 4, -8, 8, 16, 0, 16, P)).join(""),
    (s, m) => Array.from({ length: n }, (_, i) => heatBox(X(i / n), -9, 168 / n, 18, 16, 18, m.u((i + .5) / n, s.t), P)).join(""),
    tint("tA", box(84, -22, 22, 44, 0, 42, P, { tone: "hi" }, 3)),
    (s, m) => { const z = (v) => 42 + 50 * v, pts = Array.from({ length: 121 }, (_, i) => [X(i / 120), 0, z(m.u(i / 120, s.t))]), [cx, cy] = iso([X(s.x), 0, z(m.y)], P); return L(segment([X(0), 0, 42], [X(1), 0, 42], P), { tone: "lo", free: true }) + wire(pts, P) + L(segment([X(s.x), 0, 34], [X(s.x), 0, z(m.y)], P), { tone: "mid", free: true }) + `<circle class="peg cB" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5"/>` + tag("temp", [X(s.x), 0, z(m.y)], P, 0, -.8, "middle", "cB"); },
    tag("ice", [-95, 40, 0], P, 0, 1.4, "middle", "sm") + tag("ice", [95, 40, 0], P, 0, 1.4, "middle", "sm")]);
}

/* 8.4 A plucked string and its two travelling halves */
{
  const PL = { x: -112, y: -40, w: 224, d: 80, r: 8 }, X = (x) => -90 + 180 * x, Z = 56, k = 38;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-96, -8, 100], [96, 8, 100]], 580, 372, { pad: 14, azimuth: 68, elevation: 22 });
  FIG.pluck = make(P, 580, 372, [bench(PL, P, { plate: false }) + S(slabOf({ x: -104, y: -20, w: 208, d: 40, r: 10 }, 0, 10, P, 6, 1.2), { tone: "mid" }) + L(planOutline({ x: -98, y: -15, w: 196, d: 30, r: 7 }, 10, P, 6), { tone: "faint" }) + [-1, 1].map((g) => box(g * 95 - 5, -12, 10, 24, 10, 8, P) + box(g * 95 - 3, -6, 6, 12, 18, Z - 16, P)).join("") + L(segment([X(0), 0, Z], [X(1), 0, Z], P), { tone: "lo", free: true }),
    (s, m) => { const W = (f) => Array.from({ length: 181 }, (_, i) => [X(i / 180), 0, Z + k * f(i / 180)]), [cx, cy] = iso([X(s.x), 0, Z + k * m.y], P); return `<path class="str sA dash" d="${poly3(W((x) => m.L(x, s.t)), P, false)}"/><path class="str sB dash" d="${poly3(W((x) => m.R(x, s.t)), P, false)}"/>` + wire(W((x) => m.u(x, s.t)), P, "ink cord2") + `<circle class="peg cK" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.6"/>`; },
    (s) => box(X(s.p) - 3, 16, 6, 4, 10, 6, P, { tone: "hi", lit: true }) + tag("pk", [X(s.p), 40, 0], P, 0, 1.4, "middle", "sm")]);
}

/* 8.6 Slices of input, each fading, and the tower that adds them */
{
  const PL = { x: -116, y: -36, w: 232, d: 72, r: 8 }, n = 30, X = (i) => -106 + 5.2 * i;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-106, -10, 88], [100, -10, 100]], 600, 380, { pad: 14, azimuth: 66, elevation: 26 });
  FIG.conv = make(P, 600, 380, [bench(PL, P, { plate: false }) + S(slabOf({ x: -110, y: -14, w: 164, d: 28, r: 2 }, 0, 4, P, 2), { tone: "mid" }) + box(70, -18, 36, 36, 0, 4, P, { tone: "mid" }, 3),
    (s, m) => { let o = ""; const h = 6 / n, k = 78 / Math.max(1.6, s.F); for (let i = 0; i < n; i++) { const tau = (i + .5) * h, v = tau <= s.t ? m.slice(tau) : 0; if (v > 0) o += tint("tA", box(X(i) + .3, -8, 4.6, 16, 4, k * v, P, { tone: "hi" }, .4)); } const e = Math.round(s.T / h); return o + `<path class="exact" d="${poly3([[X(0), 8, 4], [X(0), 8, 4 + k * s.F], [X(e), 8, 4 + k * s.F], [X(e), 8, 4]], P)}"/>`; },
    (s, m) => { const x = X(Math.min(n, s.t / 6 * n)); return `<path class="now2" d="${segment([x, 14, 4], [x, 14, 82], P)}"/>` + tag("nowl", [x, 14, 82], P, 0, -.4, "middle", "sm"); },
    (s, m) => tint("tB", box(76, -12, 24, 24, 4, 78 / Math.max(1.6, 1.2 * m.peak) * m.y, P, { tone: "hi" }, 2)) + tag("tot", [88, 0, 4 + 78 / Math.max(1.6, 1.2 * m.peak) * m.y], P, 0, -1, "middle", "cB"),
    tag("sl", [-28, 36, 0], P, 0, 1.4, "middle", "cA")]);
}
