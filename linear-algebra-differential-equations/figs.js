/* Figures: isometric machines drawn with the anatomy kit (iso, slabOf, cylinder, solidSvg ... come from it).
   Each figure is a list of layers, painted back to front. A layer is a string (fixed) or a function (redrawn). */
const FIG = {};
const S = (p, o) => solidSvg(p, o), L = (d, o) => lineSvg(d, o), D = (p, o) => dotsSvg(p, o);
const poly3 = (pts, P, close = true) => "M" + pts.map((q) => iso(q, P).map((n) => n.toFixed(1)).join(" ")).join("L") + (close ? "Z" : "");
const paint = (d, cls) => `<path class="${cls}" d="${d}"/>`;
const tint = (cls, body, extra = "") => `<g class="${cls}" ${extra}>${body}</g>`;
/* A label sits beside a part. dx, dy are in label ems so they hold at any width. */
const tag = (key, p3, P, dx = 0, dy = 0, anchor = "start", cls = "") => {
  const [x, y] = iso(p3, P);
  return `<text class="fl ${cls}" data-l="${key}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" dx="${dx}em" dy="${dy}em" text-anchor="${anchor}"></text>`;
};
const linspace = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const near = (pts, P) => [...pts].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));

function bench(PL, P, { plate = true, strip = null } = {}) {
  const out = [`<path class="iso-halo" d="${haloOf(PL, -17, 12, P)}"/>`];
  for (const [x, y] of near(corners(PL, 20), P)) {
    out.push(S(cylinder(x, y, 7, -17, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.4, -15.4, 3.4, P, 24), { tone: "mid" }));
  }
  out.push(S(slabOf(PL, -12, 12, P, 8, 1.6), { tone: "mid", inner: L(sideSeam(PL, -8, P, 8), { tone: "faint" }) }));
  out.push(L(planOutline(insetPlan(PL, 4), 0, P), { tone: "faint" }));
  const sc = corners(PL, 9);
  out.push(L(sc.map(([x, y]) => ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }), D(pointsAt(sc.map(([x, y]) => [x, y, 0]), P), { size: .5 }));
  if (plate) {
    const n = { x: PL.x + PL.w - 44, y: PL.y + PL.d - 14, w: 26, d: 8, r: 1 };
    out.push(S(slabOf(n, 0, .8, P, 3), { tone: "lo" }), D(pointsAt([[n.x + 2, n.y + 4, .8], [n.x + n.w - 2, n.y + 4, .8]], P), { size: .4 }));
    out.push(L([[2, 18], [4, 14], [6, 16]].map(([d, w]) => lineOnTop([n.x + 4.5, n.y + d], [n.x + 4.5 + w, n.y + d], .8, P)).join(""), { tone: "lo", free: true }));
  }
  return out.join("");
}
const knob = (x, y, z, r, h, turn, P) =>
  S(cylinder(x, y, r, z, h, P, 24), { tone: "mid" }) + L(knurl(x, y, r, z, z + h, 26, P), { tone: "lo" }) +
  L(lineOnTop([x, y], [x + r * Math.cos(turn), y + r * Math.sin(turn)], z + h, P), { tone: "lit" }) + D(pointsAt([[x, y, z + h]], P), { size: .6, tone: "hi" });
const arrow = (x0, x1, y, w, P, z = .2) => {
  const s = Math.sign(x1 - x0) || 1, h = Math.min(6, Math.abs(x1 - x0) * .5), n = x1 - s * h;
  return poly3([[x0, y - w / 2, z], [n, y - w / 2, z], [n, y - w * 1.3, z], [x1, y, z], [n, y + w * 1.3, z], [n, y + w / 2, z], [x0, y + w / 2, z]], P);
};
function make(P, w, h, layers) { return { P, w, h, layers }; }

/* 1. Two rooms joined by a sliding door */
{
  const PL = { x: -108, y: -66, w: 216, d: 132, r: 6 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-104, -58, 30], [0, 0, 30]], 560, 366, { pad: 16, azimuth: 56, elevation: 36 });
  const wallY = { x: -104, y: -60, w: 206, d: 5, r: .6 }, wallX = { x: -104, y: -55, w: 5, d: 110, r: .6 };
  let fixed = bench(PL, P, { plate: false });
  const floor = [];
  for (let x = -82; x <= 98; x += 18) if (Math.abs(x) > 3) floor.push(lineOnTop([x, -55], [x, 57], 0, P));
  for (let y = -37; y <= 50; y += 18) floor.push(lineOnTop([-99, y], [102, y], 0, P));
  fixed += L(floor.join(""), { tone: "faint" });
  fixed += S(slabOf(wallY, 0, 26, P, 2, .5), { tone: "mid", inner: L(sideSeam(wallY, 4, P, 2), { tone: "faint" }) });
  const win = (x) => { const y = -55, a = (g, z0, z1) => poly3([[x + g, y, z0], [x + 34 - g, y, z0], [x + 34 - g, y, z1], [x + g, y, z1]], P); return paint(a(0, 9, 22), "glass") + L(a(0, 9, 22), { tone: "mid" }) + L(a(1.6, 10.4, 20.6), { tone: "faint" }) + L(segment([x + 17, y, 9], [x + 17, y, 22], P), { tone: "lo" }); };
  fixed += win(-86) + win(-44) + win(16) + win(58);
  fixed += S(slabOf(wallX, 0, 26, P, 2, .5), { tone: "mid", inner: L(sideSeam(wallX, 4, P, 2), { tone: "faint" }) });
  fixed += S(slabOf({ x: -104, y: 55, w: 206, d: 3, r: .6 }, 0, 2.4, P, 2), { tone: "lo" });
  const rear = S(slabOf({ x: -2.5, y: -55, w: 5, d: 57, r: .4 }, 0, 17, P, 2, .4), { tone: "mid" }) + S(slabOf({ x: 2.5, y: -52, w: 3.4, d: 82, r: .4 }, 0, 1, P, 2), { tone: "lo" }) + S(slabOf({ x: -3.4, y: 0, w: 6.8, d: 4, r: .4 }, 0, 24, P, 2), { tone: "mid" });
  const front = S(slabOf({ x: -2.5, y: 32, w: 5, d: 23, r: .4 }, 0, 17, P, 2, .4), { tone: "mid" }) + S(slabOf({ x: -3.4, y: 30, w: 6.8, d: 4, r: .4 }, 0, 24, P, 2), { tone: "mid" }) + S(slabOf({ x: -3.4, y: 0, w: 6.8, d: 34, r: .4 }, 24, 3.4, P, 2, .4), { tone: "mid" }) + D(pointsAt([[0, 3, 27.4], [0, 31, 27.4]], P), { size: .45 });
  const spots = (s) => { const a = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) a.push([s * (16 + i * 8.6), -46 + j * 13.2]); return a.sort((p, q) => Math.hypot(q[0], q[1] - 17) - Math.hypot(p[0], p[1] - 17)); };
  const person = ([x, y]) => S(cylinder(x, y, 2.5, 0, 6.6, P, 12), { tone: "hi" }) + S(cylinder(x, y, 1.7, 7.2, 3.2, P, 12), { tone: "hi" });
  const crowd = (side) => { const order = spots(side), body = order.map((p, i) => ({ i, p, svg: person(p) })).sort((a, b) => depthOf([...a.p, 0], P) - depthOf([...b.p, 0], P));
    return (n) => body.filter((b) => b.i < n).map((b) => { const f = Math.min(1, n - b.i); return f < 1 ? `<g opacity="${(.15 + .7 * f).toFixed(2)}">${b.svg}</g>` : b.svg; }).join(""); };
  const c1 = crowd(-1), c2 = crowd(1), len = (f) => 12 + 24 * f / (f + 30);
  FIG.rooms = make(P, 560, 366, [fixed,
    (s, m) => { const f = s.a * m.v, g = s.b * m.w; return (f > .01 ? paint(arrow(-len(f) / 2, len(f) / 2, 6, 5, P), "arA") : "") + (g > .01 ? paint(arrow(len(g) / 2, -len(g) / 2, 17, 5, P), "arB") : ""); },
    (s, m) => tint("tA", c1(m.v)), rear,
    (s) => { const open = Math.min(1, (s.a + s.b) / 3), y = 3 - 27 * open; return S(slabOf({ x: 3, y, w: 2.2, d: 28, r: .3 }, 1, 15, P, 2), { tone: "hi", lit: true }) + D(pointsAt([[5.2, y + 24, 8]], P), { size: .9, tone: "hi" }); },
    front, (s, m) => tint("tB", c2(m.w)),
    tag("r1", [-52, 58, 0], P, 0, 2.6, "middle", "cA") + tag("r2", [52, 58, 0], P, 0, 2.6, "middle", "cB") + tag("door", [0, 12, 28], P, 0, -.7, "middle")]);
}

/* 2. Two leaking tanks, a pipe and a balance beam */
{
  const PL = { x: -112, y: -50, w: 224, d: 112, r: 8 }, U = 10.5, Z = 12;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-90, -30, 112], [90, -30, 104]], 560, 400, { pad: 16, azimuth: 62, elevation: 24 });
  const tank = (x0, id) => {
    const T = { x: x0, y: -28, w: 54, d: 48, r: 2 }, top = Z + 8 * U + 6, x1 = x0 + T.w, y1 = 20, I = insetPlan(T, 1.6);
    const back = S(slabOf(insetPlan(T, -3), 0, Z - 2, P, 4, .8), { tone: "mid" }) + S(slabOf(T, Z - 2, 2, P, 3), { tone: "mid" }) +
      L(segment([x0 + 1, -27, Z], [x0 + 1, -27, top], P) + segment([x0, -28, top], [x1, -28, top], P) + segment([x0, -28, top], [x0, y1, top], P), { tone: "lo" });
    const tk = []; for (let i = 0; i <= 8; i++) tk.push(segment([x1, y1, Z + i * U], [x1 - (i % 2 ? 4 : 8), y1, Z + i * U], P));
    const face = poly3([[x0, y1, Z], [x1, y1, Z], [x1, y1, top], [x0, y1, top]], P), side = poly3([[x1, y1, Z], [x1, -28, Z], [x1, -28, top], [x1, y1, top]], P);
    const front = paint(face, "glass") + paint(side, "glass") + L(face + side, { tone: "mid" }) + L(tk.join(""), { tone: "mid", free: "end" });
    const cx = x0 + 18;
    const drain = (s, y) => S(slabOf({ x: cx - 6, y: 20, w: 12, d: 2.4, r: .6 }, Z, 12, P, 2), { tone: "mid" }) + S(slabOf({ x: cx - 3, y: 22, w: 6, d: 14, r: 1.4 }, Z + 2, 6, P, 3), { tone: "mid" }) + knob(cx, 29, Z + 8, 4.4, 4, s.d * 1.5, P) +
      (s.d * y > .01 ? `<path class="pour ${id}" style="stroke-width:${(1 + 2.6 * Math.min(1, s.d * y / 8)).toFixed(2)}" d="${segment([cx, 36, Z + 3], [cx, 36, 0], P)}"/>` : "") ;
    const tray = L(planOutline({ x: cx - 10, y: 30, w: 20, d: 12, r: 2 }, 0, P), { tone: "mid" }) + D(dotGrid(cx - 7, 32.5, 5, 3, 3.5, 0, P), { size: .5, tone: "mid" });
    return { water: (y) => (y > .02 ? tint(id, S(slabOf(I, Z, y * U, P, 3), { tone: "hi" })) : ""), back: tray + back, front, drain };
  };
  const a = tank(-92, "tA"), b = tank(38, "tB");
  const post = S(slabOf({ x: -9, y: -30, w: 18, d: 14, r: 2 }, 0, 5, P, 3, .6), { tone: "mid" }) + S(slabOf({ x: -5, y: -27, w: 10, d: 6, r: .6 }, 5, 100, P, 2), { tone: "mid" }) +
    L(Array.from({ length: 17 }, (_, i) => segment([-5, -21, Z + i * U / 2], [-5 + (i % 2 ? 3 : 6), -21, Z + i * U / 2], P)).join(""), { tone: "mid", free: "end" }) + S(slabOf({ x: -6.5, y: -28.5, w: 13, d: 9, r: 1 }, 105, 3, P, 2, .4), { tone: "mid" });
  const beam = (s, m) => { const X = 30, y0 = -18, y1 = -14, h = 3.4, z = (x) => Z + U * (m.m1 - m.m2 * x / X), q = (x, y, o) => [x, y, z(x) + o];
    const f = poly3([q(-X, y1, -h / 2), q(X, y1, -h / 2), q(X, y1, h / 2), q(-X, y1, h / 2)], P), t = poly3([q(-X, y0, h / 2), q(X, y0, h / 2), q(X, y1, h / 2), q(-X, y1, h / 2)], P), e = poly3([q(X, y1, -h / 2), q(X, y0, -h / 2), q(X, y0, h / 2), q(X, y1, h / 2)], P);
    return paint(f + e, "bmS") + paint(t, "bmT") + L(f + t + e, { tone: "lit" }) + S(slabOf({ x: -4, y: -14, w: 8, d: 3, r: .8 }, Z + U * m.m1 - 4, 8, P, 2), { tone: "hi", lit: true }) + D(pointsAt([[0, -11, Z + U * m.m1]], P), { size: 1.1, tone: "hi" }); };
  const pipe = (s) => { const R = 1.6 + 2 * Math.min(1, s.k / 3);
    return S(slabOf({ x: -38, y: -4 - R, w: 76, d: 2 * R + 2, r: .8 }, Z + 5 - R, 2 * R + 1, P, 2), { tone: "mid" }) + [-38, 34].map((x) => S(slabOf({ x, y: -10, w: 4, d: 14, r: 1 }, Z - 1, 13, P, 2), { tone: "mid" })).join("") +
      S(slabOf({ x: -8, y: -10, w: 16, d: 14, r: 2 }, 0, Z + 12, P, 3, .5), { tone: "mid" }) + S(cylinder(0, -3, 2, Z + 12, 3, P, 16), { tone: "mid" }) + knob(0, -3, Z + 15, 6.6, 4, s.k * 1.05, P); };
  FIG.tanks = make(P, 560, 400, [bench(PL, P) + a.back, (s, m) => a.water(m.y1), a.front, (s, m) => a.drain(s, m.y1), post, beam, pipe,
    b.back, (s, m) => b.water(m.y2), b.front, (s, m) => b.drain(s, m.y2),
    tag("y1", [-65, 20, 104], P, 0, -.7, "middle", "cA") + tag("y2", [65, 20, 104], P, 0, -.7, "middle", "cB") + tag("beam", [0, -21, 108], P, 0, -.8, "middle") + tag("valve", [0, 4, 0], P, 0, 1.2, "middle")]);
}

/* 3. The pen plotter. y1 runs along +x, y2 along -y. */
{
  const u = 9, W = 72, PL = { x: -104, y: -98, w: 208, d: 196, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-90, -88, 34]], 560, 416, { pad: 12, azimuth: 45, elevation: 40 });
  const w3 = (z, h = .4) => [z[0] * u, -z[1] * u, h];
  let fixed = bench(PL, P, { plate: false });
  const paper = { x: -W, y: -W, w: 2 * W, d: 2 * W, r: .5 };
  fixed += S(slabOf(paper, 0, .4, P, 2), { tone: "lo", className: "sheet" });
  const grid = []; for (let i = -7; i <= 7; i++) if (i) grid.push(lineOnTop([i * u, -W], [i * u, W], .4, P), lineOnTop([-W, i * u], [W, i * u], .4, P));
  fixed += L(grid.join(""), { tone: "faint" }) + L(lineOnTop([-W, 0], [W, 0], .4, P) + lineOnTop([0, -W], [0, W], .4, P), { tone: "mid" });
  for (const y of [-86, 80]) {
    fixed += S(slabOf({ x: -90, y, w: 180, d: 6, r: 1 }, 0, 4, P, 2, .4), { tone: "mid" }) + D(pointsAt([-80, -40, 0, 40, 80].map((x) => [x, y + 3, 4]), P), { size: .4 });
    for (const x of [-95, 90]) fixed += S(slabOf({ x, y: y - 2, w: 5, d: 10, r: 1 }, 0, 9, P, 2, .4), { tone: "mid" });
  }
  fixed += [[-W + 6, -W], [W - 6, -W]].map(([x, y]) => S(slabOf({ x: x - 4, y: y - 3, w: 8, d: 7, r: .8 }, .4, 1.6, P, 2), { tone: "mid" })).join("");
  const mark = (z, r) => ring(z[0] * u, -z[1] * u, r, .4, P, 24);
  const clip = ([x, y]) => { const g = 8 / Math.max(Math.abs(x), Math.abs(y)); return lineOnTop([-x * g * u, y * g * u], [x * g * u, -y * g * u], .4, P); };
  const gantry = (s, m) => { const x = m.y1 * u, y = -m.y2 * u, tw = (yy) => S(slabOf({ x: x - 13, y: yy, w: 14, d: 10, r: 1.2 }, 4, 5, P, 2), { tone: "mid" }) + S(slabOf({ x: x - 11, y: yy + 2, w: 7, d: 6, r: 1 }, 9, 14, P, 2), { tone: "mid" });
    return tw(-88) + S(slabOf({ x: x - 11, y: -86, w: 6, d: 172, r: 1 }, 23, 5, P, 2, .4), { tone: "mid" }) + tw(78) + S(slabOf({ x: x - 12.5, y: 77, w: 9, d: 12, r: 1.2 }, 22, 7, P, 2, .4), { tone: "mid" }) + D(pointsAt([[x - 8, 83, 29]], P), { size: .7 }) +
      S(cylinder(x, y, .7, .4, 6, P, 10), { tone: "hi", lit: true }) + S(cylinder(x, y, 2.4, 6.4, 13, P, 18), { tone: "hi", lit: true }) +
      S(slabOf({ x: x - 13, y: y - 6, w: 17, d: 12, r: 1.6 }, 19, 11, P, 3, .5), { tone: "hi", lit: true }) + S(cylinder(x, y, 2.4, 30, 9, P, 18), { tone: "hi", lit: true }) + L(sideArc(x, y, 2.4, 36, P, 12), { tone: "lo" }); };
  FIG.plotter = make(P, 560, 416, [fixed,
    (s, m) => { let o = "";
      if (m.e.real) { const r = Math.sqrt(Math.max(0, s.c)); o += `<path class="ray r1" d="${clip([1, r])}"/>`; if (r > 0) o += `<path class="ray r2" d="${clip([1, -r])}"/>`;
        const g = r > 1 ? 6.4 / r : 6.4; o += tag("x1", w3([-g, -g * r]), P, 0, -.5, "middle", "cA") + (r > 0 ? tag("x2", w3([-g, g * r]), P, 0, -.5, "middle", "cB") : ""); }
      const pts = []; for (let i = 0; i <= 240; i++) pts.push(w3(m.at(m.tt * i / 240)));
      return o + `<path class="ink" d="${poly3(pts, P, false)}"/>` + `<path class="dot0" d="${mark([s.p, s.q], 2.6)}"/>`; },
    gantry, tag("ax1", [96, 0, 0], P, .5, .5, "start") + tag("ax2", [0, -96, 0], P, .4, -.2, "start"),
  ]);
}

/* 4. Mass, spring and dashpot on rails */
function cartFigure(u, drive) {
  const PL = { x: -140, y: -40, w: 324, d: 88, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-130, -20, 50], [176, -20, 46]], 600, 330, { pad: 14, azimuth: 66, elevation: 30 });
  let fixed = bench(PL, P, { plate: false });
  for (const y of [-19, 13]) fixed += S(slabOf({ x: -122, y, w: 186, d: 5, r: .8 }, 0, 4, P, 2, .4), { tone: "mid" }) + D(pointsAt([-112, -60, -8, 52].map((x) => [x, y + 2.5, 4]), P), { size: .4 });
  const st = { x: -58, y: 30, w: 116, d: 9, r: .8 };
  fixed += S(slabOf(st, 0, .8, P, 2), { tone: "lo" });
  const tk = topTicks(-45, 45, 3, 5, 30, .8, [2.4, 5], P); fixed += L(tk.minor, { tone: "lo" }) + L(tk.major, { tone: "mid" });
  fixed += S(slabOf({ x: -130, y: -24, w: 8, d: 48, r: 1.4 }, 0, 40, P, 3, .6), { tone: "mid" }) + S(slabOf({ x: -122, y: -7, w: 3, d: 14, r: 1 }, 14, 14, P, 2), { tone: "mid" }) + D(pointsAt([[-126, -18, 40], [-126, 18, 40]], P), { size: .6 });
  const rest = L(lineOnTop([0, 30], [0, 39], .8, P), { tone: "lit" });
  const X = (m) => m.y * u;
  const springF = (which) => (s, m) => { const c = coil(-119, X(m) - 18, [0, 21], 7.5, 9, "x", P, 20); return `<path class="coil ${which}" style="stroke-width:${(.9 + .13 * s.C).toFixed(2)}" d="${c[which]}"/>`; };
  const cartS = (s, m) => { const x = X(m); let o = "";
    for (const wx of [-11, 11]) o += S(slabOf({ x: x + wx - 5, y: -18, w: 10, d: 3, r: 1 }, 4, 6, P, 2), { tone: "mid" });
    o += S(slabOf({ x: x - 18, y: -21, w: 36, d: 42, r: 2 }, 8, 4, P, 3, .4), { tone: "mid" });
    for (const wx of [-11, 11]) { const c = [x + wx, 21, 8]; o += paint(sideRing(c, 4.2, "y", P), "wheel") + L(sideRing(c, 4.2, "y", P) + sideRing(c, 1.2, "y", P), { tone: "mid" }); }
    o += S(slabOf({ x: x - 16, y: -16, w: 32, d: 32, r: 2 }, 12, 26, P, 3, .8), { tone: "hi", lit: true }) + L(planOutline({ x: x - 12, y: -12, w: 24, d: 24, r: 1 }, 38, P, 3), { tone: "faint" }) + S(cylinder(x, 0, 3.4, 38, 4, P, 20), { tone: "mid" });
    o += S(slabOf({ x: x - 1.2, y: 21, w: 2.4, d: 11, r: .5 }, 9, 2, P, 2), { tone: "hi", lit: true }) + L(segment([x, 32, 9], [x, 32, .8], P), { tone: "lit" }); return o; };
  const bx0 = 68, bx1 = 168, y0 = -10, y1 = 10, z0 = 11, z1 = 31;
  const face = poly3([[bx0, y1, z0], [bx1, y1, z0], [bx1, y1, z1], [bx0, y1, z1]], P), top = poly3([[bx0, y0, z1], [bx1, y0, z1], [bx1, y1, z1], [bx0, y1, z1]], P);
  const pot = (s, m) => { const r0 = X(m) + 18, tip = X(m) + 114; let o = S(slabOf({ x: 74, y: -13, w: 88, d: 26, r: 2 }, 0, 9, P, 3, .5), { tone: "mid" }) + S(slabOf({ x: bx0, y: y0, w: bx1 - bx0, d: 20, r: .6 }, 9, 2, P, 2), { tone: "mid" });
    o += L(segment([bx0, y0, z0], [bx0, y0, z1], P) + segment([bx0, y0, z1], [bx1, y0, z1], P), { tone: "lo" });
    o += `<g class="fluid" style="--k:${(.08 + .055 * s.B).toFixed(3)}"><path d="${face}"/><path d="${top}"/></g>`;
    o += S(slabOf({ x: r0, y: -1.8, w: tip - r0, d: 3.6, r: .5 }, 19.2, 3.6, P, 2), { tone: "hi", lit: true }) + S(slabOf({ x: tip - 3, y: y0 + 1, w: 6, d: 18, r: .6 }, z0 + 1, 18, P, 2), { tone: "hi", lit: true });
    o += paint(face, "glass") + paint(top, "glass") + L(face + top, { tone: "mid" }) + S(slabOf({ x: bx0 - 4, y: -12, w: 4, d: 24, r: .8 }, 9, 5, P, 2), { tone: "mid" }) + S(slabOf({ x: bx1, y: -12, w: 6, d: 24, r: 1 }, 0, 34, P, 2, .4), { tone: "mid" }); return o; };
  const push = drive ? [(s, m) => { const x = X(m), l = m.F * 26; return Math.abs(l) > .6 ? paint(arrow(x + (l > 0 ? 0 : 0), x + l, 0, 7, P, 46), "arB") : ""; }, tag("push", [0, 0, 74], P, 0, 0, "middle", "cB")] : [];
  return make(P, 600, 330, [fixed + rest, springF("back"), springF("front"), cartS, pot,
    (drive ? [-5, 0, 5] : [-3, -2, -1, 0, 1, 2, 3]).map((n) => tag("n" + n, [n * u, 39, 0], P, 0, .95, "middle", "sm")).join("") +
    tag("spring", [-88, 0, 30], P, 0, -.9, "middle") + tag("pot", [122, 0, 31], P, 0, -1.1, "middle"), (s, m) => tag("mass", [X(m), 0, 42], P, 0, -1.6, "middle"), ...push]);
}
FIG.cart = cartFigure(15, false); FIG.shaker = cartFigure(9, true);

/* 5. Resistor network. Height of a ring on its post is the node voltage. */
{
  const h = 6.6, q = 56, PL = { x: -100, y: -100, w: 200, d: 200, r: 8 };
  const N = { 1: [-q, q], 2: [q, -q], 3: [-q, -q], 4: [q, q] }, E = [[1, 2], [1, 3], [3, 2], [1, 4], [2, 4]];
  const P = fitProjection([...boxCorners(PL, -17, 0), [-q, -q, 84]], 560, 440, { pad: 16, azimuth: 45, elevation: 33 });
  let fixed = bench(PL, P, { plate: true });
  fixed += S(slabOf({ x: -92, y: -92, w: 184, d: 172, r: 3 }, 0, 2, P, 3, .4), { tone: "mid", className: "pcb" });
  const Z = 2, trace = (a, b) => `<path class="trace" d="${lineOnTop(a, b, Z, P)}"/>`;
  fixed += E.map(([a, b]) => trace(N[a], N[b])).join("") + trace([-q, q], [-78, q]) + trace([q, -q], [q, -80]) + trace([-q, -q], [-80, -q]);
  const body = ([a, b], c) => { const A = N[a], B = N[b], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, w = 3 + 1.5 * c, at = (s, r) => [mx + ux * s - uy * r, my + uy * s + ux * r];
    const box = (s0, s1, r, z, hh, o) => S(extrude([at(s0, -r), at(s1, -r), at(s1, r), at(s0, r)], z, hh, P), o);
    return [[-15, -11], [11, 15]].map(([s, e]) => box(s, e, 2, Z, 4, { tone: "mid" })).join("") + box(-13, 13, w, Z + 1, 4 + 1.2 * c, { tone: "hi" }) + L([-7, -3.5, 0, 7].map((s) => lineOnTop(at(s, -w), at(s, w), Z + 5 + 1.2 * c, P)).join(""), { tone: "mid" }); };
  const cap = (x, y, v, cls) => S(cylinder(x, y, 8, Z, 2, P, 28), { tone: "mid" }) + S(cylinder(x, y, 7, Z + 2, 20, P, 28, .5), { tone: "mid" }) + L(sideArc(x, y, 7, Z + 5, P, 24), { tone: "lo" }) + `<path class="charge ${cls}" style="opacity:${(.08 + .8 * v / 10).toFixed(2)}" d="${ring(x, y, 5, Z + 22, P, 28)}"/>` + L(ring(x, y, 5, Z + 22, P, 28), { tone: "mid" });
  const post = (n) => { if (n === 4) return S(cylinder(q, q, 6.5, Z, 3, P, 24), { tone: "mid" }) + S(cylinder(q, q, 2.2, Z + 3, 9, P, 16), { tone: "mid" }); const [x, y] = N[n]; let o = S(cylinder(x, y, 6.5, Z, 3, P, 24), { tone: "mid" }) + S(cylinder(x, y, 1.6, Z + 3, 74, P, 12), { tone: "mid" }); o += L([2, 4, 6, 8, 10].map((v) => sideArc(x, y, 1.6, Z + 3 + v * h, P, 8)).join(""), { tone: "hi" }); return o + S(cylinder(x, y, 2.6, Z + 77, 2.4, P, 14), { tone: "mid" }); };
  const rider = (n, v, cls) => { const [x, y] = N[n]; return tint(cls, S(cylinder(x, y, 6.4, Z + 1.6 + v * h, 3, P, 28), { tone: "hi", lit: cls === "tK" })); };
  const cord = (i, v, w) => { const [a, b] = E[i], f = Math.min(1, Math.abs(w[i]) / 10), up = w[i] >= 0; const p = [...N[a], Z + 3 + v[a] * h], r = [...N[b], Z + 3 + v[b] * h];
    const d = up ? segment(p, r, P) : segment(r, p, P); return `<path class="cordb" d="${d}"/><path class="cord" style="stroke-width:${(1 + 4 * f).toFixed(2)};animation-duration:${(3 / (.15 + f)).toFixed(2)}s;opacity:${Math.abs(w[i]) < .005 ? 0 : 1}" d="${d}"/>`; };
  const volts = (s, m) => ({ 1: s.V, 2: m.v2, 3: m.v3, 4: 0 });
  const bat = (s) => S(slabOf({ x: -98, y: 62, w: 26, d: 26, r: 2 }, 2, 22, P, 3, .8), { tone: "mid" }) + L(sideSeam({ x: -98, y: 62, w: 26, d: 26, r: 2 }, 18, P, 3), { tone: "lo" }) + knob(-85, 75, 24, 6.4, 4, -2 + s.V * .4, P);
  FIG.network = make(P, 560, 440, [fixed,
    (s, m) => cap(-82, -58, m.v3, "cB") + body(E[1], s.c2) + body(E[2], s.c3),
    post(3), (s, m) => rider(3, m.v3, "tB"), (s, m) => { const v = volts(s, m); return cord(1, v, m.w) + cord(2, v, m.w); },
    (s, m) => cap(58, -82, m.v2, "cA") + body(E[0], s.c1), post(2) + post(1), (s, m) => cord(0, volts(s, m), m.w),
    (s, m) => bat(s) + rider(1, s.V, "tK") + rider(2, m.v2, "tA") + body(E[3], s.c4) + body(E[4], s.c5),
    post(4) + S(slabOf({ x: q - 9, y: q + 9, w: 18, d: 5, r: 1 }, 2, 4, P, 2), { tone: "mid" }), rider(4, 0, "tK"),
    (s, m) => { const v = volts(s, m); return cord(3, v, m.w) + cord(4, v, m.w); },
    tag("n1", [-q, q, Z + 82], P, 0, -.6, "middle") + tag("n2", [q, -q, Z + 82], P, 0, -.6, "middle", "cA") + tag("n3", [-q, -q, Z + 82], P, 0, -.6, "middle", "cB") + tag("n4", [q + 12, q + 12, 0], P, 0, 1.3, "middle") +
    tag("bat", [-98, 88, 24], P, 1.2, -1.9, "middle") + [["c1", [0, 0]], ["c2", [-q, 0]], ["c3", [0, -q]], ["c4", [0, q]], ["c5", [q, 0]]].map(([k, [x, y]]) => tag(k, [x, y, Z], P, 0, k === "c1" ? 1.9 : 1.7, "middle", "sm")).join("")]);
}

/* 6. The series arm: one link per term, laid tip to tail */
{
  const PL = { x: -100, y: -92, w: 200, d: 184, r: 8 };
  const P = fitProjection([...boxCorners(PL, -17, 0), [-90, -84, 30]], 560, 412, { pad: 12, azimuth: 45, elevation: 42 });
  const G = { turn: { o: [0, 0] }, shear: { o: [-75, 40] } }, W = 88, H = 80;
  let fixed = bench(PL, P, { plate: false }) + S(slabOf({ x: -W, y: -H, w: 2 * W, d: 2 * H, r: 1 }, 0, 1, P, 2), { tone: "lo", className: "sheet" });
  fixed += [[-W + 8, -H], [W - 8, -H], [-W + 8, H], [W - 8, H]].map(([x, y]) => S(slabOf({ x: x - 5, y: y - 3, w: 10, d: 6, r: 1 }, 1, 1.8, P, 2), { tone: "mid" }) + D(pointsAt([[x, y, 2.8]], P), { size: .5 })).join("");
  const REACH = {}; for (const w of ["turn", "shear"]) REACH[w] = linspace(0, 3, 60).map((t) => { const J = series({ which: w, n: 12, t }).joints; return w === "turn" ? Math.max(1.35, ...J.flat().map(Math.abs)) : Math.max(1.2, ...J.map((j) => j[1] * 2), ...J.map((j) => j[0])); });
  /* the grid zooms so the whole arm stays on the table */
  const gridOf = (s) => { const q = s.t / 3 * 60, i = Math.min(59, Math.floor(q)), r = REACH[s.which][i] * (1 - q + i) + REACH[s.which][i + 1] * (q - i); return { o: G[s.which].o, u: (s.which === "turn" ? 74 : 140) / r }; };
  const map = (s) => { const g = gridOf(s); return (z, h = 1) => [g.o[0] + z[0] * g.u, g.o[1] - z[1] * g.u, h]; };
  const bar = (a, b, w, z, h, o) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) return ""; const x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return S(extrude([[a[0] - y * w, a[1] + x * w], [a[0] + y * w, a[1] - x * w], [b[0] + y * w, b[1] - x * w], [b[0] - y * w, b[1] + x * w]], z, h, P), o); };
  FIG.series = make(P, 560, 412, [fixed,
    (s, m) => { const g = gridOf(s), M = map(s), l = [];
      for (let x = g.o[0] - Math.floor((g.o[0] + W) / g.u) * g.u; x < W; x += g.u) l.push(lineOnTop([x, -H], [x, H], 1, P));
      for (let y = g.o[1] - Math.floor((g.o[1] + H) / g.u) * g.u; y < H; y += g.u) l.push(lineOnTop([-W, y], [W, y], 1, P));
      const pts = Array.from({ length: 121 }, (_, i) => M(m.at(s.t * i / 120)));
      const e = M(m.exact);
      return L(l.join(""), { tone: "faint" }) + L(lineOnTop([-W, g.o[1]], [W, g.o[1]], 1, P) + lineOnTop([g.o[0], -H], [g.o[0], H], 1, P), { tone: "mid" }) + `<path class="ink" d="${poly3(pts, P, false)}"/>` + `<path class="target" d="${ring(e[0], e[1], 6, 1, P, 32)}"/>`; },
    (s, m) => { const M = map(s); let o = ""; m.terms.forEach((_, i) => { const a = M(m.joints[i]), b = M(m.joints[i + 1]), z = 2 + i * 1.5, w = Math.max(1.6, 4 - i * .22);
        o += tint(i === 0 ? "tK" : i % 2 ? "tA" : "tB", bar(a, b, w, z, 1.4, { tone: "hi" })) + S(cylinder(a[0], a[1], w + .7, z, 1.8, P, 20), { tone: "mid" }) + D(pointsAt([[a[0], a[1], z + 1.8]], P), { size: .7, tone: "hi" }); });
      const n = m.terms.length, tp = M(m.tip); return S(cylinder(M([0, 0])[0], M([0, 0])[1], 7, 1, 1, P, 24), { tone: "mid" }) + o + S(cylinder(tp[0], tp[1], 2.4, 2 + (n - 1) * 1.5, 3, P, 18), { tone: "hi", lit: true }); },
    (s, m) => { const e = map(s)(m.exact), x = e[0], y = e[1]; return L(segment([x, y, 1], [x, y, 34], P), { tone: "lit", free: "end" }) + paint(poly3([[x, y, 34], [x + 13, y, 30], [x, y, 26]], P), "flag") + tag("exact", [x, y, 34], P, 0, -.5, "middle"); },
    tag("ax1", [W + 8, 0, 0], P, .3, .6, "start") + tag("ax2", [0, -H - 8, 0], P, .4, -.2, "start")]);
}

/* 7. Two masses and three springs in a frame. Positive y is down. */
{
  const u = 10, PL = { x: -80, y: -48, w: 160, d: 96, r: 8 }, TOP = 200, R1 = 126, R2 = 54, MH = 20;
  const P = fitProjection([...boxCorners(PL, -17, 0), [-64, -28, TOP + 16], [64, 10, TOP + 16]], 460, 500, { pad: 14, azimuth: 58, elevation: 24 });
  const spring = (z0, z1, k, r = 9) => { if (k <= 0) return S(cylinder(0, 0, 2, z0, 2.4, P, 12), { tone: "mid" }); const n = 7, st = 24, seg = { b: [], f: [] }; let run = [], was = null;
    for (let i = 0; i <= n * st; i++) { const a = i / st * 2 * Math.PI, p = [r * Math.cos(a), r * Math.sin(a), z0 + (z1 - z0) * i / (n * st)], f = depthOf([p[0], p[1], 0], P) > 0; if (was !== null && f !== was) { run.push(p); seg[was ? "f" : "b"].push(poly3(run, P, false)); run = []; } run.push(p); was = f; } seg[was ? "f" : "b"].push(poly3(run, P, false));
    const w = (.9 + .4 * k).toFixed(2); return `<path class="coil back" style="stroke-width:${w}" d="${seg.b.join("")}"/>` + S(cylinder(0, 0, 1.2, z0, z1 - z0, P, 10), { tone: "lo" }) + `<path class="coil front" style="stroke-width:${w}" d="${seg.f.join("")}"/>`; };
  let fixed = bench(PL, P, { plate: true });
  for (const x of [-58, 48]) { const c = { x, y: -24, w: 10, d: 10, r: 1 }; fixed += S(slabOf(insetPlan(c, -4), 0, 5, P, 3, .5), { tone: "mid" }) + S(slabOf(c, 5, TOP - 5, P, 2), { tone: "mid" }); }
  const tk = (R) => Array.from({ length: 13 }, (_, i) => { const z = R + MH / 2 + (i - 6) * u / 2; return segment([58, -14, z], [58 - (i % 2 ? 3.4 : 6), -14, z], P); }).join("");
  fixed += L(segment([58, -14, 5], [58, -14, TOP], P), { tone: "mid" }) + L(tk(R1) + tk(R2), { tone: "mid", free: "end" }) + L([R1, R2].map((R) => segment([48, -14, R + MH / 2], [58, -14, R + MH / 2], P)).join(""), { tone: "lit" });
  fixed += [-26, 26].map((x) => S(cylinder(x, -4, 1.8, 0, TOP, P, 12), { tone: "mid" })).join("") + S(cylinder(0, 0, 12, 0, 3, P, 28, .4), { tone: "mid" });
  const mass = (z, cls) => { const M = { x: -34, y: -18, w: 68, d: 36, r: 3 }; return tint(cls, S(slabOf(M, z, MH, P, 3, .8), { tone: "hi", inner: L(sideSeam(M, z + 4, P, 3), { tone: "lo" }) })) + L(planOutline(insetPlan(M, 3.5), z + MH, P), { tone: "faint" }) + [-26, 26].map((x) => S(cylinder(x, -4, 4, z + MH, 2.6, P, 18), { tone: "mid" }) + L(ring(x, -4, 1.8, z + MH + 2.6, P, 12), { tone: "mid" })).join("") + S(cylinder(0, 0, 10.5, z + MH, 2, P, 24), { tone: "mid" }); };
  const point = (z) => S(slabOf({ x: 34, y: -12, w: 18, d: 3, r: .6 }, z + MH / 2 - 1, 2, P, 2), { tone: "hi", lit: true });
  const rods = (z) => [-26, 26].map((x) => S(cylinder(x, -4, 1.8, z, Math.max(.1, TOP - z), P, 12), { tone: "mid" })).join("");
  const z1 = (m) => R1 - m.y1 * u, z2 = (m) => R2 - m.y2 * u;
  FIG.springs = make(P, 460, 500, [fixed, (s, m) => spring(3, z2(m), s.k3) + mass(z2(m), "tB") + point(z2(m)) + rods(z2(m) + MH + 2.6) + spring(z2(m) + MH + 2, z1(m), s.k2) + mass(z1(m), "tA") + point(z1(m)) + rods(z1(m) + MH + 2.6) + spring(z1(m) + MH + 2, TOP, s.k1),
    S(slabOf({ x: -64, y: -28, w: 128, d: 42, r: 3 }, TOP, 12, P, 3, 1), { tone: "mid" }) + D(pointsAt([[-54, -19, 212], [54, -19, 212], [-54, 6, 212], [54, 6, 212]], P), { size: .6 }),
    tag("k1", [-40, 18, 172], P, -.4, 0, "end", "sm") + tag("k2", [-40, 18, 98], P, -.4, 0, "end", "sm") + tag("k3", [-40, 18, 26], P, -.4, 0, "end", "sm"),
    (s, m) => tag("m1", [0, 18, z1(m) + 6], P, 0, 0, "middle", "on") + tag("m2", [0, 18, z2(m) + 6], P, 0, 0, "middle", "on")]);
}
