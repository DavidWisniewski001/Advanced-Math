import * as k from "./iso-kit.js";
import * as G from "./lathe.js";
import { M } from "./core.js";
// The six machines. k = kit/iso-kit, G = kit/lathe (Anatomy, MIT). World units: x, y on the floor, z up.
const S = (p, o) => k.solidSvg(p, o), Ln = (d, o) => k.lineSvg(d, o), Dt = (p, o) => k.dotsSvg(p, o);
const near = (P) => (a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const poly = (pts, P) => "M" + pts.map((p) => k.iso(p, P).map((n) => n.toFixed(2)).join(" ")).join("L") + "Z";
const disc = (o, axis, len, r, P, style = { tone: "mid" }) => S(G.disc(0, len, r, G.frameAlong(o, axis), P), style);
const box = (x, y, w, d, z, h, P, style = { tone: "mid" }, r = 1, bevel = 0.4) => S(k.slabOf({ x, y, w, d, r }, z, h, P, 3, bevel), style);

function bench(B, P, { ruler = true, plateAt = null } = {}) {
  const o = [`<path class="iso-halo" d="${k.haloOf(B, -17, 12, P)}"/>`];
  for (const [x, y] of k.corners(B, 20).sort(near(P))) o.push(S(k.cylinder(x, y, 7, -17, 1.6, P, 28), { tone: "lo" }), S(k.cylinder(x, y, 5.4, -15.4, 3.4, P, 28), { tone: "mid" }));
  o.push(S(k.slabOf(B, -12, 12, P, 8, 1.6), { tone: "mid", inner: Ln(k.sideSeam(B, -8.5, P, 8), { tone: "faint" }) }), Ln(k.planOutline(k.insetPlan(B, 5), 0, P), { tone: "lo" }));
  const sc = k.corners(B, 10);
  o.push(Ln(sc.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }), Dt(sc.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.5 }));
  if (ruler) {
    const st = { x: B.x + 18, y: B.y + B.d - 15, w: B.w - 36, d: 7, r: 1 };
    o.push(S(k.slabOf(st, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    const t = k.topTicks(st.x + 4, st.x + st.w - 4, 4, 5, st.y, 0.6, [2, 3.6], P);
    o.push(Ln(t.minor, { tone: "lo" }), Ln(t.major, { tone: "mid" }));
  }
  if (plateAt) {
    const pl = { x: plateAt[0], y: plateAt[1], w: 30, d: 13, r: 1.4 };
    o.push(S(k.slabOf(pl, 0, 0.8, P, 4), { tone: "lo" }), Ln(k.planOutline(k.insetPlan(pl, 1.6), 0.8, P), { tone: "faint" }));
    [[18, 4], [21, 6.6], [12, 9.2]].forEach(([w, y]) => o.push(Ln(k.lineOnTop([pl.x + 4.5, pl.y + y], [pl.x + 4.5 + w, pl.y + y], 0.8, P), { tone: "lo", free: true })));
  }
  return o.join("");
}

// A face-up dial: static body here, needle from needleOf(). Full scale is 5/6 of half a turn each way.
function dialBody(x, y, R, z, P, h = 9) {
  const top = z + h, t = k.radialTicks(x, y, R - 3, 40, 5, top, [1.3, 2.8], P, -Math.PI * 5 / 6, Math.PI * 5 / 3);
  return S(k.cylinder(x, y, R + 2.4, z, 2, P, 56), { tone: "mid" }) + S(k.cylinder(x, y, R, z + 2, h - 2, P, 64, 0.8), { tone: "hi", crease: "lo" }) +
    Ln(k.knurl(x, y, R, top - 3.4, top, 84, P, 0), { tone: "lo" }) + Ln(k.sideArc(x, y, R, top - 3.4, P, 40), { tone: "faint" }) +
    Ln(k.ring(x, y, R - 2.2, top, P, 64), { tone: "lo" }) + Ln(t.minor, { tone: "lo" }) + Ln(t.major, { tone: "mid" });
}
// Zero points away from the viewer, up the page.
function needleOf(x, y, R, top, share, P) {
  const v = clamp(share, -1.06, 1.06) * Math.PI * 5 / 6, dx = Math.sin(v), dy = -Math.cos(v);
  return `<path class="iso-line" data-tone="lit" data-free="both" style="stroke-width:1.5" d="${k.lineOnTop([x - dx * 3.4, y - dy * 3.4], [x + dx * (R - 4), y + dy * (R - 4)], top, P)}"/>` + S(k.cylinder(x, y, 1.6, top, 1, P, 16), { tone: "hi" });
}
// Vertical spring, split into the half behind its axis and the half in front.
function upCoil(cx, cy, z0, z1, r, turns, P) {
  const half = [[], []]; let run = [], side = null;
  const n = Math.round(turns * 18);
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = k.depthOf([c, s, 0], P) > 0 ? 1 : 0;
    const e = r * clamp(Math.min(i, n - i) / 12, 0.28, 1), q = k.iso([cx + e * c, cy + e * s, z0 + ((z1 - z0) * i) / n], P);
    if (side === null) side = f;
    run.push(q);
    if (f !== side) { half[side].push(run); run = [q]; side = f; }
  }
  half[side].push(run);
  return half.map((h) => h.filter((r) => r.length > 1).map((r) => k.pathOf(r)).join(""));
}
const screwsOn = (pts, P, size = 0.5) => Dt(pts.map((p) => k.iso(p, P)), { size });
const W0 = 600;

// ---------- 1. Damped-area comb ----------
function figArea(s) {
  const B = { x: -158, y: -56, w: 322, d: 112, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-140, -26, 146], [118, -26, 146]], W0, 372, { pad: 20, azimuth: 60 });
  const N = 48, X0 = -136, DX = 5.0, dt = 8 / N, beam = [{ y: -30, z: 98, u: 24 }, { y: 6, z: 42, u: 26 }], D = [138, 28];
  const post = (x, b) => {
    const o = [S(k.cylinder(x, b.y + 4, 6.4, 0, 2, P, 28), { tone: "mid" }), S(k.cylinder(x, b.y + 4, 4.6, 2, 4, P, 28), { tone: "mid" }), S(k.cylinder(x, b.y + 4, 2.9, 6, b.z - 6, P, 24), { tone: "mid", crease: "none", inner: Ln([14, 22].map((z) => k.sideArc(x, b.y + 4, 2.9, z, P, 14)).join(""), { tone: "faint" }) })];
    return o.join("");
  };
  const endCap = (x, b) => box(x - 5, b.y - 2, 10, 12, b.z - 4, 12, P, { tone: "mid" }, 1.6, 0.5) + screwsOn([[x - 2, b.y + 1, b.z + 8], [x + 2, b.y + 7, b.z + 8]], P);
  const comb = (b, val, lit) => {
    const hang = [], stand = [];
    for (let i = 0; i < N; i++) {
      const v = clamp(val((i + 0.5) * dt) * b.u, -b.z + 2, 52), x = X0 + i * DX, st = lit ? { tone: "hi", lit: true } : { tone: "mid" };
      if (v < -0.25) hang.push(S(k.slabOf({ x, y: b.y + 1, w: 3.6, d: 6, r: 0.5 }, b.z + v, -v, P, 1), st));
      if (v > 0.25) stand.push(S(k.slabOf({ x, y: b.y + 1, w: 3.6, d: 6, r: 0.5 }, b.z + 4, v, P, 1), st));
    }
    const plan = { x: X0 - 4, y: b.y, w: N * DX + 6, d: 8, r: 0.8 };
    const t = k.sideTicks(X0 - 0.7, X0 - 0.7 + N * DX, DX * 3, 2, b.y + 8, b.z + 4, [1.5, 3], P);
    return hang.join("") + S(k.slabOf(plan, b.z, 4, P, 3, 0.4), { tone: "mid" }) + Ln(t.minor, { tone: "lo" }) + Ln(t.major, { tone: "mid" }) + stand.join("");
  };
  const back = bench(B, P, { plateAt: [-150, 18] });
  const [b0, b1] = beam, xL = X0 - 8, xR = X0 + N * DX + 6;
  const dial = S(k.slabOf({ x: D[0] - 24, y: D[1] - 24, w: 48, d: 48, r: 5 }, 0, 5, P, 6, 0.8), { tone: "mid" }) + screwsOn(k.corners({ x: D[0] - 24, y: D[1] - 24, w: 48, d: 48 }, 4).map(([x, y]) => [x, y, 5]), P) + dialBody(D[0], D[1], 20, 5, P);
  return {
    h: 372, layers: ["base", "comb", "dial", "needle"], back, dial,
    base: back,
    draw(L) {
      L.base(back + post(xL, b0) + endCap(xL, b0)); // far posts first
      L.comb(comb(b0, (t) => M.g(s, t), false) + post(xR, b0) + endCap(xR, b0) + post(xL, b1) + endCap(xL, b1) + comb(b1, (t) => s.p * Math.exp(-s.p * t) * M.g(s, t), true) + post(xR, b1) + endCap(xR, b1));
      L.dial(dial);
      L.needle(needleOf(D[0], D[1], 20, 14, M.phi(s), P));
    },
  };
}

// ---------- 2. Shaken spring ----------
function figOsc(s) {
  const B = { x: -92, y: -62, w: 184, d: 124, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-66, -10, 240], [66, -10, 240], [70, 0, 200], [-70, 0, 200]], W0, 440, { pad: 18, azimuth: 62 });
  const ZC = 196, Y = 9, REST = 58, MH = 24;
  const col = (x) => S(k.slabOf({ x: x - 9, y: -11, w: 18, d: 18, r: 3 }, 0, 6, P, 5, 0.6), { tone: "mid" }) + screwsOn([[x - 6, -8, 6], [x + 6, -8, 6], [x - 6, 4, 6], [x + 6, 4, 6]], P) + S(k.cylinder(x, -2, 5.6, 6, 6, P, 28), { tone: "mid" }) + S(k.cylinder(x, -2, 3.8, 12, 143, P, 28), { tone: "mid", crease: "none", inner: Ln([26, 60, 100, 140].map((z) => k.sideArc(x, -2, 3.8, z, P, 16)).join(""), { tone: "faint" }) });
  const scale = { x: 34, y: -8, w: 9, d: 3, r: 0.6 };
  const ticks = [];
  for (let z = 24, i = 0; z <= 148; z += 4, i++) ticks.push(k.segment([34, -5, z], [34 + (i % 5 ? 2.6 : 5), -5, z], P));
  const cross = (z, h, y0, d) => S(k.slabOf({ x: -66, y: y0, w: 132, d, r: 2.4 }, z, h, P, 4, 0.7), { tone: "mid" }) + screwsOn([-61, -50, 50, 61].map((x) => [x, y0 + d / 2, z + h]), P);
  const stat = bench(B, P, { plateAt: [-80, 24] }) +
    S(k.cylinder(0, Y, 26, 0, 3, P, 48, 0.6), { tone: "mid" }) + Ln(k.ring(0, Y, 21, 3, P, 48), { tone: "lo" }) + S(k.cylinder(0, Y, 13, 3, 4, P, 40, 0.6), { tone: "mid" }) +
    col(-56) + box(-22, -36, 44, 26, ZC - 20, 40, P, { tone: "mid" }, 4, 0.8) +
    [0, 1, 2, 3, 4].map((i) => box(-19 + i * 8.4, -34, 4, 21, ZC + 20, 5, P, { tone: "mid" }, 0.6, 0)).join("") +
    S(k.slabOf(scale, 0, 155, P, 2, 0.3), { tone: "mid" }) + Ln(ticks.filter((_, i) => i % 5).join(""), { tone: "lo" }) + Ln(ticks.filter((_, i) => !(i % 5)).join(""), { tone: "mid" }) +
    col(56) + cross(155, 9, -8, 11) + box(-34, -9, 68, 6, 164, 66, P, { tone: "mid" }, 3, 0.6) + screwsOn([[-29, -3, 170], [29, -3, 170], [-29, -3, 224], [29, -3, 224]], P, 0.8) + cross(230, 7, -10, 11) +
    disc([0, -3, ZC], [0, 1, 0], 2.4, 7, P);
  const face = G.frameAlong([0, -0.6, ZC], [0, 1, 0]);
  const guide = box(-7, 3, 14, 12, 154, 11, P, { tone: "mid" }, 2, 0.5) + screwsOn([[-4.5, 12.5, 165], [4.5, 12.5, 165]], P);
  return {
    h: 440, layers: ["base", "wheel", "drive", "mass"], timed: true, T: 20,
    draw(L, t) {
      if (!this.done) { L.base(stat); this.done = 1; }
      if (this.key !== JSON.stringify(s)) { // one scale for both motions, so the drawing stays honest
        let big = 0.4; for (let i = 0; i <= 800; i++) big = Math.max(big, Math.abs(M.osc(s, i * this.T / 800).y));
        this.unit = Math.min(26 / big, 12 / Math.max(0.05, s.A / (s.a * s.a)), 26); this.key = JSON.stringify(s);
      }
      const r = M.osc(s, t), R = (s.A / (s.a * s.a)) * this.unit, u = r.support * this.unit, y = r.y * this.unit, pin = ZC + u, px = Math.sin(s.w * t) * R;
      const w = S(G.disc(0, 4.4, 25, face, P), { tone: "mid" }) + Ln(G.circleOf(face, 4.4, 21.5, P), { tone: "lo" });
      const holes = Array.from({ length: 6 }, (_, i) => { const a = s.w * t + (i + 0.5) * Math.PI / 3; return Ln(k.sideRing([Math.sin(a) * 15, 3.8, ZC + Math.cos(a) * 15], 2.6, "y", P), { tone: "lo" }); }).join("");
      L.wheel(w + holes + disc([0, 3.8, ZC], [0, 1, 0], 1.4, 3, P));
      const ends = [[-24, 6], [24, 6]].map(([x]) => x);
      L.drive(disc([px, 3.8, pin], [0, 1, 0], 3, 2.8, P, { tone: "hi" }) + S(k.cylinder(0, Y, 1.7, 165, pin - 5 - 165, P, 16), { tone: "mid", crease: "none" }) + box(-24, 6.4, 48, 4, pin - 5, 10, P, { tone: "hi" }, 1, 0.4) +
        Ln(poly([[-21, 10.4, pin - 2.6], [21, 10.4, pin - 2.6], [21, 10.4, pin + 2.6], [-21, 10.4, pin + 2.6]], P), { tone: "mid" }) + disc([px, 9, pin], [0, 1, 0], 2.6, 2.3, P, { tone: "hi" }) + screwsOn(ends.map((x) => [x > 0 ? 22.6 : -22.6, 10.4, pin]), P) + guide);
      const top = REST + MH + 6 + y, hook = 146 + u; // spring runs from the hook to the mass eye
      const [bk, ft] = upCoil(0, Y, top, hook, 6.4, 8, P);
      L.mass(S(k.cylinder(0, Y, 1.7, hook, 154 - hook > 0.5 ? 154 - hook : 0.5, P, 16), { tone: "mid", crease: "none" }) + S(k.cylinder(0, Y, 4, hook - 1, 2, P, 20), { tone: "mid" }) +
        box(16, 4, 20, 3, REST + MH / 2 + y - 1, 2, P, { tone: "hi", lit: true }, 0.8, 0) + Ln(bk, { tone: "mid" }) +
        S(k.cylinder(0, Y, 19, REST + y, MH, P, 56, 0.9), { tone: "hi", lit: true, inner: Ln([5, MH - 5].map((q) => k.sideArc(0, Y, 19, REST + y + q, P, 40)).join(""), { tone: "lo" }) }) + Ln(k.ring(0, Y, 14, REST + MH + y, P, 40), { tone: "lo" }) + S(k.cylinder(0, Y, 4.4, REST + MH + y, 4, P, 24), { tone: "hi" }) + S(k.cylinder(0, Y, 2, REST + MH + 4 + y, 3, P, 16), { tone: "hi" }) + `<path class="iso-line" data-tone="hi" style="stroke-width:1.2" d="${ft}"/>`);
    },
  };
}

// ---------- 3. Spring and mass for the L–C circuit ----------
function figLC(s) {
  const B = { x: -160, y: -52, w: 320, d: 140, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-140, -20, 60], [140, -10, 92]], W0, 350, { pad: 20, azimuth: 58 });
  const D = [52, 48];
  const rail = (y) => S(k.slabOf({ x: -112, y, w: 206, d: 5, r: 1 }, 0, 5, P, 3, 0.4), { tone: "mid" }) + screwsOn([-104, -54, -4, 46, 88].map((x) => [x, y + 2.5, 5]), P, 0.4);
  const stat = bench(B, P, { plateAt: [-146, 44] }) +
    box(-140, -34, 30, 60, 0, 8, P, { tone: "mid" }, 3, 0.7) + screwsOn([[-136, -30, 8], [-114, -30, 8], [-136, 22, 8]], P) + box(-136, -22, 18, 38, 8, 40, P, { tone: "mid" }, 2.4, 0.7) + screwsOn([[-132, -18, 48], [-122, -18, 48], [-132, 12, 48], [-122, 12, 48]], P) +
    disc([-118, -3, 27], [1, 0, 0], 4, 13, P) + disc([-114, -3, 27], [1, 0, 0], 2, 4, P) +
    rail(-24) + rail(13);
  const xs = 118;
  const pot = box(100, -26, 44, 46, 0, 7, P, { tone: "mid" }, 3, 0.7) + screwsOn([[104, -22, 7], [140, -22, 7], [104, 16, 7], [140, 16, 7]], P) + box(xs - 12, -13, 30, 20, 7, 8, P, { tone: "mid" }, 2, 0.4) +
    S(G.disc(-14, 20, 17, G.frameAlong([xs, -3, 27], [1, 0, 0]), P), { tone: "mid", inner: Ln([-9, 0, 9, 15].map((q) => G.arcOf(G.frameAlong([xs, -3, 27], [1, 0, 0]), q, 17, P)).join(""), { tone: "lo" }) }) + Ln(G.circleOf(G.frameAlong([xs, -3, 27], [1, 0, 0]), 20, 12, P), { tone: "lo" }) + Dt(G.dotsOf(G.frameAlong([xs, -3, 27], [1, 0, 0]), 20, 14.6, 8, P, { all: true }), { size: 0.6 });
  return {
    h: 350, layers: ["base", "spring", "mass", "front", "needle"], timed: true, T: 16,
    draw(L, t) {
      if (this.key !== JSON.stringify(s)) {
        let q = 0.3, i = 0.3; for (let j = 0; j <= 600; j++) { const r = M.lc(s, j * this.T / 600); q = Math.max(q, Math.abs(r.Q)); i = Math.max(i, Math.abs(r.I)); }
        this.u = Math.min(30, 34 / q); this.full = [1, 2, 5, 10, 20, 50].find((v) => v >= i) || 100; this.key = JSON.stringify(s); L.base(stat);
      }
      const r = M.lc(s, t), x = -4 + r.Q * this.u, w = 46;
      const turns = Math.round(5 + s.C * 3), c = k.coil(-114, x - w / 2 - 2, [-3, 27], 9, turns, "x", P);
      L.spring(screwsOn([[-114, 6, 27]], P, 1.2) + Ln(c.back, { tone: "mid" }) + `<path class="iso-line" data-tone="hi" style="stroke-width:1.1" d="${c.front}"/>`);
      const n = Math.max(1, Math.round(s.L * 2)), o = [];
      o.push(S(k.slabOf({ x: x - w / 2, y: -28, w, d: 50, r: 3 }, 5, 6, P, 5, 0.6), { tone: "hi", lit: true }), Dt([-18, -6, 6, 18].map((q) => k.iso([x + q, 19.4, 11], P)), { size: 0.45 }));
      o.push(disc([x - w / 2 - 2, -3, 27], [1, 0, 0], 6, 11, P, { tone: "hi" }), box(x - 19, -20, 38, 34, 11, 32, P, { tone: "hi", lit: true }, 2.4, 0.7));
      o.push(Ln(k.sideSeam({ x: x - 19, y: -20, w: 38, d: 34, r: 2.4 }, 17, P, 3) + k.sideSeam({ x: x - 19, y: -20, w: 38, d: 34, r: 2.4 }, 37, P, 3), { tone: "lo" }));
      for (let i = 0; i < n; i++) o.push(S(k.slabOf({ x: x - 13, y: -14, w: 26, d: 22, r: 2 }, 43 + i * 4.4, 4, P, 4, 0.4), { tone: "hi" }));
      o.push(S(k.cylinder(x, -3, 2.4, 43 + n * 4.4 - 0.4, 6, P, 20), { tone: "hi" }), disc([x + 19, -3, 27], [1, 0, 0], 4, 5, P, { tone: "hi" }), disc([x + 23, -3, 27], [1, 0, 0], Math.max(0.5, xs - 14 - x - 23), 2.2, P, { tone: "mid" }));
      L.mass(o.join(""));
      // force gauge: the column stands as tall as |E| still being applied
      const share = Math.abs(r.E) / 10, h = 38;
      L.front(dialBody(D[0], D[1], 21, 0, P, 11) + pot + S(k.cylinder(xs + 3, -3, 7, 44, 3, P, 28), { tone: "mid" }) + S(k.cylinder(xs + 3, -3, 5.4, 47, h + 1, P, 24), { tone: "mid", crease: "none" }) + (share > 0.01 ? `<g class="cause">${S(k.cylinder(xs + 3, -3, 4, 47, h * share, P, 24), { tone: "hi", lit: true })}</g>` : "") + Ln([0.25, 0.5, 0.75].map((q) => k.sideArc(xs + 3, -3, 5.4, 47 + h * q, P, 14)).join(""), { tone: "mid" }) + S(k.cylinder(xs + 3, -3, 6, 47 + h + 1, 2.4, P, 24), { tone: "mid" }));
      L.needle(needleOf(D[0], D[1], 21, 11, r.I / this.full, P));
    },
  };
}

// ---------- 4. Air-cored transformer ----------
function figTr(s) {
  const B = { x: -164, y: -84, w: 328, d: 168, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-60, -36, 84], [100, -36, 84]], W0, 380, { pad: 18, azimuth: 56 });
  const Y = -34, Z = 44, M1 = [-6, 52], M2 = [62, 52];
  const coilAt = (x, len, lit) => {
    const F = G.frameAlong([x, Y, Z], [1, 0, 0]), o = [];
    const cradle = (q) => box(q - 3, Y - 20, 6, 40, 8, 20, P, { tone: "mid" }, 1.2, 0.4);
    o.push(box(x - 2, Y - 24, len + 4, 48, 4, 5, P, { tone: "mid" }, 2, 0.5), cradle(x + 5));
    o.push(S(G.disc(0, 3, 32, F, P), { tone: "mid" }));
    const turns = Math.round((len - 6) / 2.6), arcs = [];
    for (let i = 1; i < turns; i++) arcs.push(G.arcOf(F, 3 + (i * (len - 6)) / turns, 26, P));
    o.push(S(G.disc(3, len - 3, 26, F, P), { tone: "hi", lit, inner: Ln(arcs.join(""), { tone: lit ? "lit" : "mid" }) }), S(G.disc(len - 3, len, 32, F, P), { tone: "mid" }));
    o.push(Ln(G.circleOf(F, len, 28.5, P), { tone: "lo" }), `<path d="${G.circleOf(F, len, 15, P)}" style="fill:var(--anatomy-shade-0);stroke:var(--anatomy-mid);stroke-width:.6"/>`, Ln(G.circleOf(F, len, 18, P), { tone: "lo" }), Dt(G.dotsOf(F, len, 23, 8, P, { all: true }), { size: 0.7 }));
    return o.join("");
  };
  const wire = (pts) => Ln(k.onTop(pts, 0, P), { tone: "hi" }) + screwsOn([pts[0], pts[pts.length - 1]].map(([x, y]) => [x, y, 0]), P, 1.3);
  const res = (x, y, n) => box(x - 4, y - 7, 6, 14, 0, 11, P, { tone: "mid" }, 1, 0.3) + S(G.disc(2, 34, 6.4, G.frameAlong([x, y, 12], [1, 0, 0]), P), { tone: "mid", inner: Ln(Array.from({ length: n }, (_, i) => G.arcOf(G.frameAlong([x, y, 12], [1, 0, 0]), 5 + (i * 26) / Math.max(1, n - 1), 6.4, P)).join(""), { tone: "mid" }) }) + box(x + 34, y - 7, 6, 14, 0, 11, P, { tone: "mid" }, 1, 0.3) + screwsOn([[x + 37, y, 11]], P);
  const cell = (x, y) => S(k.cylinder(x, y, 9, 4, 30, P, 36, 0.7), { tone: "mid", inner: Ln(k.sideArc(x, y, 9, 10, P, 24) + k.sideArc(x, y, 9, 28, P, 24), { tone: "lo" }) }) + S(k.cylinder(x, y, 2.6, 34, 3, P, 20), { tone: "mid" });
  const rails = [-22, 18].map((dy) => S(k.slabOf({ x: -18, y: Y + dy - 2, w: 162, d: 4, r: 1 }, 0, 4, P, 3, 0.3), { tone: "mid" })).join("");
  const stat = bench(B, P, { ruler: false }) +
    wire([[-124, -20], [-124, 20]]) + wire([[-124, 60], [-124, 68], [-99, 68], [-99, 52]].map((p) => p)) + wire([[-55, 52], [-28, 52]]) + wire([[-6, 28], [-6, 8], [-52, 8], [-52, -8]]) + wire([[-124, -58], [-124, -70], [-66, -70], [-66, -60]]) +
    wire([[62, 28], [62, 4], [30, 4], [30, -14]]) + wire([[84, 52], [98, 52]]) + wire([[140, 52], [152, 52], [152, -56], [144, -56]]) +
    box(-142, -56, 36, 34, 0, 4, P, { tone: "mid" }, 3, 0.6) + cell(-132, -39) + cell(-114, -39) + Ln(k.segment([-132, -39, 37], [-114, -39, 37], P), { tone: "hi" }) + screwsOn([[-132, -39, 37], [-114, -39, 37]], P, 1.3);
  const front = box(-134, 20, 20, 40, 0, 4, P, { tone: "mid" }, 2, 0.6) + screwsOn([[-131, 23, 4], [-117, 23, 4], [-117, 57, 4]], P) + box(-128, 25, 8, 5, 4, 8, P, { tone: "mid" }, 1, 0.3) + res(-97, 52, 5) + dialBody(M1[0], M1[1], 20, 0, P, 9) + dialBody(M2[0], M2[1], 20, 0, P, 9) + res(100, 52, 5);
  return {
    h: 380, layers: ["base", "coils", "front", "blade", "needles"], timed: true, T: 3,
    draw(L, t) {
      if (this.key !== JSON.stringify(s)) {
        this.m = M.tr(s); this.key = JSON.stringify(s);
        const pick = (v) => [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((q) => q >= v) || 200;
        this.f1 = pick(s.E / s.R1); this.f2 = pick(Math.abs(this.m.I2(this.m.peak)));
        L.base(stat + coilAt(-72, 40, false) + rails);
        L.coils(coilAt(-28 + (0.97 - s.k) * 128, 40, true)); L.front(front);
      }
      // the knife blade falls in the last instant before t = 0
      const a = t <= 0 ? 0.95 : 0, tip = [-124, 28 + 26 * Math.cos(a), 9 + 26 * Math.sin(a)];
      L.blade(disc([-124, 28, 9], [0, Math.cos(a), Math.sin(a)], 26, 1.6, P, { tone: "hi" }) + box(-128, 50, 8, 5, 4, 6, P, { tone: "mid" }, 1, 0.3) + disc(tip, [0, Math.cos(a), Math.sin(a)], 8, 2.8, P, { tone: "hi" }));
      L.needles(`<g class="cause">${needleOf(M1[0], M1[1], 20, 9, t <= 0 ? 0 : this.m.I1(t) / this.f1, P)}</g>` + needleOf(M2[0], M2[1], 20, 9, t <= 0 ? 0 : this.m.I2(t) / this.f2, P));
    },
  };
}

// ---------- 5. Lagged bar with thermometers ----------
function figBar(s) {
  const B = { x: -166, y: -44, w: 332, d: 100, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-110, 0, 122], [130, 0, 122]], W0, 360, { pad: 20, azimuth: 60 });
  const X0 = -108, LEN = 244, CM = 30, sx = LEN / CM, y0 = -8, y1 = 8, z0 = 26, z1 = 42, H = 66;
  const tubes = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
  const vee = (x) => box(x - 7, -14, 14, 28, 0, 5, P, { tone: "mid" }, 2, 0.4) + box(x - 5, -11, 10, 22, 5, 15, P, { tone: "mid" }, 1.4, 0.4) + screwsOn([[x, 12.4, 5]], P);
  const stat = bench(B, P, { plateAt: [-152, 20] }) + vee(-78) + vee(14) + vee(104) +
    box(-152, -22, 40, 44, 0, 6, P, { tone: "mid" }, 3, 0.7) + screwsOn([[-148, -18, 6], [-148, 18, 6], [-116, 18, 6]], P) + box(-148, -18, 34, 36, 6, 46, P, { tone: "mid" }, 3, 0.8) +
    [0, 1, 2, 3, 4].map((i) => box(-145 + i * 6, -15, 3, 30, 52, 7, P, { tone: "mid" }, 0.6, 0)).join("") +
    disc([-131, 18, 30], [0, 1, 0], 5, 8, P) + Ln(k.sideRing([-131, 23, 30], 5.4, "y", P, 32), { tone: "lo" }) + Ln(k.segment([-131, 23, 30], [-128, 23, 35.6], P), { tone: "hi", free: true }) +
    S(k.slabOf({ x: X0 - 6, y: -12, w: LEN + 6, d: 24, r: 1.4 }, 20, 6, P, 3, 0.4), { tone: "mid" }) + S(k.slabOf({ x: X0 - 6, y: y0, w: LEN + 6, d: 16, r: 0.6 }, z0, z1 - z0, P, 1, 0.4), { tone: "hi" });
  const endBlock = box(X0 + LEN - 2, -18, 16, 36, 0, 56, P, { tone: "mid" }, 2.4, 0.7) + screwsOn([[X0 + LEN + 2, -13, 56], [X0 + LEN + 2, 13, 56], [X0 + LEN + 10, -13, 56], [X0 + LEN + 10, 13, 56]], P);
  return {
    h: 360, layers: ["base", "glow", "tubes"], timed: true, T: 600, tubes, X0, sx,
    draw(L, t) {
      if (!this.done) { L.base(stat); this.done = 1; }
      const lo = Math.min(0, s.T0, s.T1), hi = Math.max(100, s.T0, s.T1), at = (x) => M.heat(s, x, t), rise = (x) => Math.abs(at(x) - s.T0) / Math.max(1, Math.abs(s.T1 - s.T0));
      const n = 61, g = [];
      for (let i = 0; i < n; i++) {
        const a = X0 + (i * (LEN - 2)) / n, b = X0 + ((i + 1) * (LEN - 2)) / n + (i < n - 1 ? 0.6 : 0), q = rise(((i + 0.5) * CM) / n);
        if (q < 0.004) continue;
        const tint = (base) => `style="fill:color-mix(in srgb, var(--${s.T1 < s.T0 ? "cause" : "answer"}) ${(q * 100).toFixed(1)}%, var(${base}))"`;
        g.push(`<path d="${poly([[a, y0, z1], [b, y0, z1], [b, y1, z1], [a, y1, z1]], P)}" ${tint("--anatomy-top")}/><path d="${poly([[a, y1, z0], [b, y1, z0], [b, y1, z1], [a, y1, z1]], P)}" ${tint("--anatomy-shade-3")}/>`);
      }
      L.glow(`<g class="heat">${g.join("")}</g>` + Ln(k.segment([X0, y1, z1], [X0 + LEN - 2, y1, z1], P) + k.segment([X0, y1, z0], [X0 + LEN - 2, y1, z0], P) + k.segment([X0, y0, z1], [X0 + LEN - 2, y0, z1], P), { tone: "hi" }));
      const o = tubes.map((c) => {
        const x = X0 + c * sx, h = (H * (at(c) - lo)) / (hi - lo);
        return S(k.cylinder(x, 0, 5, z1, 3, P, 24), { tone: "mid" }) + S(k.cylinder(x, 0, 3.4, z1 + 3, H + 4, P, 20), { tone: "mid", crease: "none" }) + S(k.cylinder(x, 0, 2.3, z1 + 3, Math.max(0.6, h), P, 18), { tone: "hi", lit: true, className: "merc" }) +
          Ln([0.25, 0.5, 0.75].map((q) => k.sideArc(x, 0, 3.4, z1 + 3 + H * q, P, 12)).join(""), { tone: "lo" }) + S(k.cylinder(x, 0, 3.8, z1 + 7 + H, 2, P, 20), { tone: "mid" });
      });
      const px = X0 + s.x * sx; // the probe: a clip on the front of the bar, riding the ruler
      o.push(endBlock, box(px - 5, 34, 10, 13, 0.6, 5, P, { tone: "hi", lit: true }, 1.4, 0.4), S(k.cylinder(px, 40, 1.8, 5.6, 26, P, 16), { tone: "hi", lit: true, crease: "none" }), box(px - 2.4, 8, 4.8, 34, 31, 4, P, { tone: "hi", lit: true }, 1, 0.3), S(k.cylinder(px, 40, 3, 35, 3, P, 18), { tone: "hi", lit: true }));
      L.tubes(o.join(""));
    },
  };
}

// ---------- 6. Hammer and rolling mass ----------
function figHam(s) {
  const B = { x: -160, y: -58, w: 320, d: 142, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-34, -30, 122], [-34, 30, 122]], W0, 380, { pad: 18, azimuth: 58 });
  const AX = -31, AZ = 104, ARM = 70, D = [66, 52];
  const roller = (x) => box(x, -30, 22, 60, 0, 6, P, { tone: "mid" }, 2, 0.6) + box(x + 2, -27, 18, 54, 6, 17, P, { tone: "mid" }, 5, 0.8) + screwsOn([[x + 6, -22, 23], [x + 16, -22, 23], [x + 6, 22, 23], [x + 16, 22, 23]], P);
  const post = (y) => S(k.slabOf({ x: AX - 9, y: y - 8, w: 18, d: 16, r: 2.4 }, 0, 6, P, 4, 0.6), { tone: "mid" }) + screwsOn([[AX - 6, y - 5, 6], [AX + 6, y + 5, 6], [AX - 6, y + 5, 6]], P) + S(k.slabOf({ x: AX - 5, y: y - 3, w: 10, d: 6, r: 1.6 }, 6, AZ + 6 - 6, P, 3, 0.5), { tone: "mid" });
  const stat = bench(B, P, { plateAt: [-146, 42] }) + post(-33) +
    S(k.slabOf({ x: -124, y: -21, w: 248, d: 42, r: 1 }, 0, 11, P, 2, 0.4), { tone: "mid", inner: Ln(k.segment([-124, 21, 4], [124, 21, 4], P), { tone: "faint" }) });
  const last = roller(118) + dialBody(D[0], D[1], 21, 0, P, 11);
  return {
    h: 380, layers: ["base", "belt", "arm", "cart", "front", "needle"], timed: true, T: 8,
    draw(L, t) {
      if (!this.done) { L.base(stat); L.front(last + post(33) + disc([AX, 36, AZ], [0, 1, 0], 4, 5, P) + screwsOn([[AX, 40, AZ]], P, 0.8)); this.done = 1; }
      if (this.key !== JSON.stringify(s)) { this.key = JSON.stringify(s); const v = M.blows(s, this.T).v; this.full = [1, 2, 5, 10, 20, 50, 100].find((q) => q >= v) || 200; this.sc = 22 / Math.max(2, v / 4); }
      const r = M.blows(s, t), gap = 13, off = (r.x * this.sc) % gap, seams = [];
      for (let x = 122 - off; x > -122; x -= gap) seams.push(k.lineOnTop([x, -21], [x, 21], 11, P));
      L.belt(Ln(seams.join(""), { tone: "mid" }) + roller(-140));
      const ph = (t % s.h) / s.h, a = t <= 0 ? 0 : ph < 0.62 ? 1.05 * Math.sin((ph / 0.62) * Math.PI / 2) : 1.05 * (1 - ((ph - 0.62) / 0.38) ** 2);
      const dir = [-Math.sin(a), 0, -Math.cos(a)], perp = [Math.cos(a), 0, -Math.sin(a)], tip = [AX + dir[0] * ARM, 0, AZ + dir[2] * ARM], F = [tip[0] - perp[0] * 11, 0, tip[2] - perp[2] * 11];
      L.arm(disc([AX, -30, AZ], [0, 1, 0], 26, 2.6, P) + disc([AX, 0, AZ], dir, ARM - 7, 2.4, P, { tone: "mid" }) + `<g class="cause">${disc(F, perp, 20, 8, P, { tone: "hi", lit: true })}${disc([F[0] + perp[0] * 20, 0, F[2] + perp[2] * 20], perp, 2, 6.6, P, { tone: "hi", lit: true })}</g>` + disc([AX, -6, AZ], [0, 1, 0], 12, 6, P) + disc([AX, 6, AZ], [0, 1, 0], 26, 2.6, P));
      const h = 16 + s.m * 5, wheels = (y) => [-8, 20].map((x) => disc([x, y, 15.4], [0, 1, 0], 3, 4.4, P) + screwsOn([[x, y + 3, 15.4]], P, 0.6)).join("");
      const plan = { x: -18, y: -15, w: 48, d: 30, r: 2.6 };
      L.cart(wheels(-18) + box(-20, -15, 52, 30, 16, 5, P, { tone: "hi", lit: true }, 2, 0.5) + S(k.slabOf(plan, 21, h, P, 4, 0.8), { tone: "hi", lit: true, inner: Ln(k.sideSeam(plan, 26, P, 4) + k.sideSeam(plan, 21 + h - 5, P, 4), { tone: "lo" }) }) + Ln(k.planOutline(k.insetPlan(plan, 4), 21 + h, P, 4), { tone: "lo" }) + screwsOn(k.corners(plan, 7).map(([x, y]) => [x, y, 21 + h]), P, 0.7) + wheels(15));
      L.needle(needleOf(D[0], D[1], 21, 11, r.v / this.full, P));
    },
  };
}

// Flat faces for shapes that tilt or bend, using the kit's own fills.
const face = (pts, P, shade, lit) => `<path d="${poly(pts, P)}" style="fill:${lit ? `var(--anatomy-lit-${shade === "top" ? "top" : "shade"})` : `var(--anatomy-${shade === "top" ? "top" : "shade-" + shade})`};stroke:var(--anatomy-${lit ? "lit" : "mid"});stroke-width:var(--anatomy-weight);stroke-linejoin:round"/>`;

// ---------- 7. Relay that shorts out a resistor ----------
function figRelay(s) {
  const B = { x: -164, y: -84, w: 328, d: 168, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [20, -40, 96], [110, -40, 96]], W0, 380, { pad: 18, azimuth: 56 });
  const Y = -30, HX = 24, HZ = 78, CX = 66, D = [10, 48];
  const wire = (pts) => Ln(k.onTop(pts, 0, P), { tone: "hi" }) + screwsOn([pts[0], pts[pts.length - 1]].map(([x, y]) => [x, y, 0]), P, 1.3);
  const cell = (x, y) => S(k.cylinder(x, y, 9, 4, 30, P, 36, 0.7), { tone: "mid", inner: Ln(k.sideArc(x, y, 9, 10, P, 24) + k.sideArc(x, y, 9, 28, P, 24), { tone: "lo" }) }) + S(k.cylinder(x, y, 2.6, 34, 3, P, 20), { tone: "mid" });
  const RF = G.frameAlong([-92, 48, 13], [1, 0, 0]);
  const stat = bench(B, P, { ruler: false, plateAt: [-60, -66] }) +
    wire([[-124, -22], [-124, 18]]) + wire([[-124, 58], [-124, 68], [-96, 68], [-96, 54]]) + wire([[-50, 48], [-14, 48]]) + wire([[34, 48], [66, 48], [66, 0]]) + wire([[66, -58], [66, -72], [-124, -72], [-124, -58]]) +
    wire([[-96, 68], [-96, 76], [118, 76], [118, 0]]) + wire([[-32, 48], [-32, 14], [98, 14], [98, 2]]) +
    box(-142, -56, 36, 34, 0, 4, P, { tone: "mid" }, 3, 0.6) + cell(-132, -39) + cell(-114, -39) + Ln(k.segment([-132, -39, 37], [-114, -39, 37], P), { tone: "hi" }) + screwsOn([[-132, -39, 37], [-114, -39, 37]], P, 1.3) +
    box(16, Y - 26, 114, 52, 0, 6, P, { tone: "mid" }, 3, 0.7) + screwsOn([[21, Y - 21, 6], [21, Y + 21, 6], [125, Y - 21, 6], [125, Y + 21, 6]], P) +
    box(HX - 6, Y - 14, 9, 28, 6, HZ - 6, P, { tone: "mid" }, 1, 0.5) + screwsOn([[HX - 1.5, Y - 9, HZ], [HX - 1.5, Y + 9, HZ]], P);
  const coil = () => {
    const o = [S(k.cylinder(CX, Y, 24, 6, 3, P, 56, 0.5), { tone: "mid" })], arcs = [];
    for (let z = 11.4; z < 58; z += 2.6) arcs.push(k.sideArc(CX, Y, 19, z, P, 36));
    o.push(S(k.cylinder(CX, Y, 19, 9, 50, P, 56), { tone: "hi", lit: true, inner: Ln(arcs.join(""), { tone: "lit" }) }), S(k.cylinder(CX, Y, 24, 59, 3, P, 56, 0.5), { tone: "mid" }), Ln(k.ring(CX, Y, 20, 62, P, 48), { tone: "lo" }), S(k.cylinder(CX, Y, 8, 62, 7, P, 36, 0.6), { tone: "hi" }));
    return o.join("");
  };
  const block = box(98, Y - 16, 26, 32, 6, 34, P, { tone: "mid" }, 2, 0.6) + Ln(k.sideSeam({ x: 98, y: Y - 16, w: 26, d: 32, r: 2 }, 14, P, 3), { tone: "lo" }) + S(k.cylinder(111, Y, 5, 40, 24, P, 28), { tone: "mid", inner: Ln(k.sideArc(111, Y, 5, 46, P, 16), { tone: "lo" }) }) + S(k.cylinder(111, Y, 3.4, 64, 2.6, P, 24, 0.4), { tone: "hi" });
  const front = box(-134, 18, 20, 40, 0, 4, P, { tone: "mid" }, 2, 0.6) + screwsOn([[-131, 21, 4], [-117, 21, 4], [-117, 55, 4]], P) + box(-128, 23, 8, 5, 4, 8, P, { tone: "mid" }, 1, 0.3) +
    box(-98, 40, 6, 16, 0, 12, P, { tone: "mid" }, 1, 0.3) + S(G.disc(0, 38, 7.5, RF, P), { tone: "mid", inner: Ln([5, 12, 19, 26, 33].map((q) => G.arcOf(RF, q, 7.5, P)).join(""), { tone: "mid" }) }) + box(-54, 40, 6, 16, 0, 12, P, { tone: "mid" }, 1, 0.3) + screwsOn([[-51, 48, 12]], P) + dialBody(D[0], D[1], 22, 0, P, 9);
  return {
    h: 380, layers: ["base", "relay", "arm", "front", "blade", "needle"], timed: true, T: 0.2,
    draw(L, t) {
      if (this.key !== JSON.stringify(s)) {
        this.m = M.relay(s); this.key = JSON.stringify(s); this.full = [5, 10, 20, 50, 100].find((q) => q >= this.m.end) || 200;
        L.base(stat); L.relay(coil() + block); L.front(front);
      }
      const shut = t >= this.m.t1, a = shut ? 0 : 0.2, th = 5, len = 98, c = Math.cos(a), q = Math.sin(a), y0 = Y - 11, y1 = Y + 11;
      const at = (u, v) => [HX - 4 + u * c - v * q, HZ - 9 + u * q + v * c]; // hinged at the head of the post
      const [A, C1, C2, E] = [at(3, 0), at(len, 0), at(len, th), at(3, th)], pt = ([x, z], y) => [x, y, z];
      L.arm(face([pt(A, y1), pt(C1, y1), pt(C2, y1), pt(E, y1)], P, 2) + face([pt(C1, y0), pt(C1, y1), pt(C2, y1), pt(C2, y0)], P, 0) + face([pt(E, y0), pt(C2, y0), pt(C2, y1), pt(E, y1)], P, "top") +
        screwsOn([pt(at(10, th), Y - 6), pt(at(10, th), Y + 6), pt(at(len - 8, th), Y)], P, 0.9) + disc([HX - 1, y0 - 3, HZ - 6.5], [0, 1, 0], 28, 3.4, P, { tone: "hi" }));
      const b = t <= 0 ? 0.95 : 0, tip = [-124, 26 + 26 * Math.cos(b), 9 + 26 * Math.sin(b)];
      L.blade(disc([-124, 26, 9], [0, Math.cos(b), Math.sin(b)], 26, 1.6, P, { tone: "hi" }) + box(-128, 48, 8, 5, 4, 6, P, { tone: "mid" }, 1, 0.3) + disc(tip, [0, Math.cos(b), Math.sin(b)], 8, 2.8, P, { tone: "hi" }));
      L.needle(needleOf(D[0], D[1], 22, 9, this.m.I(t) / this.full, P));
    },
  };
}

// ---------- 8. Iron beam ----------
function figBeam(s) {
  const B = { x: -160, y: -56, w: 320, d: 128, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -17, 0), [-130, 0, 128], [140, 0, 128]], W0, 370, { pad: 20, azimuth: 60 });
  const X0 = -132, Z = 92, FW = 13, FT = 4, WEB = 19, BOT = -WEB - FT * 2, D = [118, 44], n = 56;
  const support = (x, roller) => box(x - 12, -22, 24, 44, 0, 6, P, { tone: "mid" }, 3, 0.7) + screwsOn([[x - 8, -17, 6], [x + 8, -17, 6], [x - 8, 17, 6], [x + 8, 17, 6]], P) + box(x - 8, -16, 16, 32, 6, Z + BOT - 16, P, { tone: "mid" }, 2, 0.6) + box(x - 9, -17, 18, 34, Z + BOT - 10, 3, P, { tone: "mid" }, 1, 0.3) +
    (roller ? disc([x, -15, Z + BOT - 3.5], [0, 1, 0], 30, 3.5, P, { tone: "hi" }) : box(x - 3, -15, 6, 30, Z + BOT - 7, 7, P, { tone: "hi" }, 0.6, 0.2));
  const base = bench(B, P, { plateAt: [-146, 24] });
  return {
    h: 370, layers: ["base", "under", "beam", "over", "needle"],
    draw(L) {
      const m = M.beam(s), len = 60 + 24 * s.l, X = (x) => X0 + (x / s.l) * len, scale = Math.min(26 / Math.max(m.max, 1e-6), 2.2), zAt = (x) => Z - m.y(x) * scale;
      this.scale = scale; this.full = [2, 5, 10, 20, 50, 100, 200, 500].find((q) => q >= m.max) || 1000;
      const xs = Array.from({ length: n + 1 }, (_, i) => (s.l * i) / n), hang = X(m.c), zc = zAt(m.c), discs = Math.round(s.W / 5);
      L.base(base + dialBody(D[0], D[1], 20, 0, P, 9));
      const rod = (y) => S(k.cylinder(hang, y, 1.5, 16, zc - 14, P, 14), { tone: "mid", crease: "none" });
      const mass = []; for (let i = 0; i < discs; i++) mass.push(S(k.cylinder(hang, 0, 14, 16 + i * 3.4, 3, P, 44, 0.4), { tone: "hi", lit: true }));
      L.under(support(X(0), false) + support(X(s.l), true) + (s.W ? `<g class="cause">${box(hang - 17, -21, 34, 42, 12, 4, P, { tone: "hi" }, 3, 0.5)}${rod(-18)}${mass.join("")}</g>` : ""));
      const line = (dz, y) => xs.map((x) => [X(x), y, zAt(x) + dz]), strip = (za, zb, y) => [...line(za, y), ...line(zb, y).reverse()], flat = (dz, ya, yb) => [...line(dz, ya), ...line(dz, yb).reverse()];
      const e = X(s.l), sec = [[-FW, 0], [FW, 0], [FW, -FT], [2, -FT], [2, -FT - WEB], [FW, -FT - WEB], [FW, BOT], [-FW, BOT], [-FW, -FT - WEB], [-2, -FT - WEB], [-2, -FT], [-FW, -FT]].map(([y, z]) => [e, y, zAt(s.l) + z]);
      L.beam(face(flat(-FT - WEB, 2, FW), P, "top", true) + face(strip(-FT, -FT - WEB, 2), P, 1, true) + face(strip(-FT - WEB, BOT, FW), P, 2, true) + face(flat(0, -FW, FW), P, "top", true) + face(strip(0, -FT, FW), P, 2, true) + face(sec, P, 0, true));
      const bricks = [], hb = s.w * 1.3;
      if (s.w) for (let i = 0; i < 16; i++) { const x = (s.l * (i + 0.5)) / 16; if (!s.W || Math.abs(X(x) - hang) > 5 + len / 32) bricks.push([X(x), S(k.slabOf({ x: X(x) - len / 32 + 0.8, y: -8, w: len / 16 - 1.6, d: 16, r: 0.8 }, zAt(x), 2 + hb, P, 2, 0.3), { tone: "hi", lit: true })]); }
      const saddle = s.W ? box(hang - 5, -21, 10, 42, zc, 5, P, { tone: "hi" }, 1.4, 0.5) + rod(18) + screwsOn([[hang, -18, zc + 5], [hang, 18, zc + 5]], P, 1) : "", put = (f) => bricks.filter(f).map((b) => b[1]).join("");
      L.over(`<g class="cause">${put((b) => b[0] < hang)}${saddle}${put((b) => b[0] >= hang)}</g>`);
      L.needle(needleOf(D[0], D[1], 20, 9, m.max / this.full, P));
    },
  };
}
const FIGS = { relay: figRelay, beam: figBeam, area: figArea, osc: figOsc, lc: figLC, tr: figTr, bar: figBar, ham: figHam };

export { FIGS };
