// Three isometric machines drawn with the Anatomy kit. Each returns static art plus a draw(state) that moves the parts.
import * as k from './iso-kit.js';
import * as G from './lathe.js';
import { T } from './i18n.js';
const TAU = Math.PI * 2, S = k.solidSvg, L = k.lineSvg, D = k.dotsSvg;
const slab = (x, y, w, d, z, h, P, o = {}) => S(k.slabOf({ x, y, w, d, r: o.r ?? 1 }, z, h, P, o.steps ?? 3, o.bevel ?? 0.4), { tone: o.tone ?? 'mid', crease: o.crease, lit: o.lit, inner: o.inner });
const poly = (pts, P, closed) => k.pathOf(pts.map(p => k.iso(p, P)), closed);
// rectangle and circle outlines on a vertical face y = const
const rectY = (x0, z0, x1, z1, y, P) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], P, true);
const circY = (x, y, z, r, P, n = 28) => poly(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * TAU), y, z + r * Math.sin(i / n * TAU)]), P, true);
const frameY = (x, y, z) => G.frameAlong([x, y, z], [0, 1, 0]);
const at = (g, P, v) => g.setAttribute('transform', k.translateAlong(P, v));
const feet = (plan, z, P, inset = 16) => k.corners(plan, inset).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P)).map(([x, y]) => S(k.cylinder(x, y, 7, z, 1.6, P, 28), { tone: 'lo' }) + S(k.cylinder(x, y, 5.4, z + 1.6, 4.4, P, 28), { tone: 'mid' })).join('');
const base = (plan, z, h, P) => `<path class="iso-halo" d="${k.haloOf(plan, z - 6, h, P)}"/>` + feet(plan, z - 6, P) + S(k.slabOf(plan, z, h, P, 8, 1.4), { tone: 'mid', inner: L(k.sideSeam(plan, z + 3, P, 8), { tone: 'faint' }) }) + L(k.planOutline(k.insetPlan(plan, 4), z + h, P), { tone: 'lo' }) + k.corners(plan, 9).map(([x, y]) => L(k.ring(x, y, 2.2, z + h, P, 16)) + D(k.pointsAt([[x, y, z + h]], P))).join('');
const mount = (host, w, h, label, body) => { host.innerHTML = k.figureSvg({ width: w, height: h, label: T(label), body }); return id => host.querySelector(`[data-p="${id}"]`); };
const dyn = (id, body = '') => `<g data-p="${id}">${body}</g>`;
const dynLine = (id, tone, extra = '') => `<path data-p="${id}" class="iso-line" data-tone="${tone}" data-free="" ${extra}/>`;

/* 1. Harmonic synthesizer: six cranks, one cord, one pen. */
export function synthesizer(host) {
  const N = 6, X = n => -128 + 46 * n, ZW = 138, ZI = 172, ZM = 205, CR = 11.5, YC = 13.6, PX = X(5) + 57.5, NIB = PX - 12, Z0 = 52, PER = 132;
  const BASE = { x: -182, y: -30, w: 382, d: 68, r: 9 };
  const P = k.fitProjection([...k.boxCorners(BASE, -20, 0), ...k.boxCorners({ x: -172, y: -9, w: 372, d: 14 }, 0, 249)], 720, 500, { pad: 8, azimuth: 71, elevation: 19 });
  const out = [base(BASE, -14, 14, P)];
  // name plate on the base
  out.push(slab(-40, 24, 80, 9, 0, 1, P, { tone: 'lo' }), L(k.planOutline({ x: -38, y: 25.4, w: 76, d: 6.2, r: 1 }, 1, P), { tone: 'faint' }), D(k.pointsAt([[-36, 28.5, 1], [36, 28.5, 1]], P)));
  // board, posts, rails
  out.push(slab(-168, -7, 354, 7, 0, 240, P, { r: .6, inner: L(rectY(-158, 109, 176, 232, 0, P), { tone: 'faint' }) }));
  out.push(D(k.pointsAt([-120, -60, 0, 60, 120].map(x => [x, 0, 236]), P), { size: .5 }));
  for (const x of [-172, 184]) {
    out.push(slab(x, -9, 9, 13, 0, 240, P, { tone: 'mid' }));
    for (const z of [8, 104, 232]) out.push(L(circY(x + 4.5, 4, z, 1.8, P, 14)), D(k.pointsAt([[x + 4.5, 4, z]], P)));
  }
  out.push(slab(-174, -11, 370, 17, 240, 6, P, { bevel: .8 }), D(k.pointsAt([-168, -90, 0, 90, 188].map(x => [x, 0, 246]), P)));
  out.push(slab(-162, 0, 344, 5, 98, 7, P, { tone: 'mid' }));
  out.push(D(k.pointsAt([-157, -105, -59, -13, 33, 79, 125, 177].map(x => [x, 5, 101.5]), P)));
  // paper on its platen
  out.push(slab(-152, 0, 326, 1.2, 9, 86, P, { r: .1, tone: 'lo', crease: 'none' }));
  out.push(`<path class="paper" d="${rectY(-150, 11, 172, 93, 1.2, P)}"/>`);
  out.push(L([28, 40, 64, 76].map(z => k.segment([-150, 1.2, z], [172, 1.2, z], P)).join(''), { tone: 'faint' }), L(k.segment([-150, 1.2, Z0], [172, 1.2, Z0], P), { tone: 'lo' }));
  out.push(dynLine('feed', 'lo'), dynLine('ghost', 'mid', 'style="stroke-width:1.2;stroke-dasharray:3 3"'), dynLine('trace', 'lit', 'style="stroke-width:2.6"'));
  // take-up and supply rolls
  for (const x of [-154, 176]) {
    out.push(slab(x - 6, 0, 12, 13, 4, 4, P, { tone: 'mid' }), S(k.cylinder(x, 6.5, 5.4, 8, 87, P, 28), { tone: 'mid', inner: L([k.sideArc(x, 6.5, 5.4, 12, P, 20), k.sideArc(x, 6.5, 5.4, 91, P, 20)].join(''), { tone: 'faint' }) }), S(k.cylinder(x, 6.5, 2.4, 95, 3, P, 18), { tone: 'mid' }));
  }
  // cord anchor
  out.push(slab(X(0) - CR - 4, 0, 8, 17, 160, 8, P), D(k.pointsAt([[X(0) - CR, 4, 168], [X(0) - CR, YC, 168]], P)));
  // wheels
  for (let n = 0; n < N; n++) {
    const x = X(n);
    out.push(S(G.disc(0, 4, 6, frameY(x, 0, ZW), P), { tone: 'mid' }));
    const F = frameY(x, 4, ZW);
    out.push(S(G.disc(0, 3, 19.5, F, P, { bevel: .6 }), { tone: 'hi' }), L(G.circleOf(F, 3, 17.6, P), { tone: 'lo' }), L(G.spokesOf(F, 3, 17.6, 19.4, 24, P), { tone: 'lo' }), L(G.circleOf(F, 3, 4, P), { tone: 'lo' }));
    out.push(dynLine('spk' + n, 'lo'), dynLine('slot' + n, 'mid', 'style="stroke-width:1.6"'));
    out.push(slab(x - 8, 0, 16, 1.2, 107, 9, P, { r: .4, tone: 'lo' }), k.faceTextSvg(k.sideMatrix([x, 1.2], 109, P, 'left'), (n + 1) + '×', { size: 6.6, tone: 'hi', anchor: 'middle' }));
  }
  // yokes with stems, crank pins
  for (let n = 0; n < N; n++) {
    const x = X(n);
    const y = slab(x - 21.5, 9, 43, 2.4, ZW - 4, 8, P, { r: .6, tone: 'hi' }) + `<path class="slotfill" d="${rectY(x - 19.6, ZW - 2, x + 19.6, ZW + 2, 11.4, P)}"/>` + slab(x - 1.8, 9, 3.6, 2.4, ZW + 4, ZM - ZW - 4, P, { r: .4, tone: 'hi', crease: 'none' }) + D(k.pointsAt([[x - 20.5, 11.4, ZW], [x + 20.5, 11.4, ZW]], P));
    out.push(slab(x - 5, 0, 10, 8.8, 163, 6, P, { tone: 'mid' }), dyn('yoke' + n, y));
    out.push(slab(x - 5, 11.6, 10, 2, 163, 6, P, { r: .5, tone: 'mid' }), D(k.pointsAt([[x - 3.6, 13.6, 166], [x + 3.6, 13.6, 166]], P)));
    out.push(dyn('pin' + n, S(G.disc(0, 4.8, 1.9, frameY(x, 8.4, ZW), P), { tone: 'hi', lit: true })));
  }
  // pulleys: fixed idlers, then moving ones, then the cord, then caps
  const pulley = (x, z) => { const F = frameY(x, 11.6, z); return S(G.disc(0, 1.2, 13, F, P), { tone: 'mid' }) + S(G.disc(1.2, 2.9, 11, F, P), { tone: 'mid' }); };
  const cap = (x, z) => { const F = frameY(x, 11.6, z); return S(G.disc(2.9, 4, 8.6, F, P), { tone: 'mid' }) + L(G.circleOf(F, 4, 6.8, P), { tone: 'faint' }) + S(G.disc(4, 5.4, 2.4, F, P), { tone: 'mid' }) + D(G.dotsOf(F, 4, 4.8, 5, P, { all: true })); };
  const fixed = [...Array.from({ length: N }, (_, n) => [X(n) + 23, ZI]), [X(5) + 46, ZM]];
  for (const [x, z] of fixed) out.push(S(G.disc(0, 11.6, 3.4, frameY(x, 0, z), P), { tone: 'mid' }), pulley(x, z));
  for (let n = 0; n < N; n++) out.push(dyn('mov' + n, pulley(X(n), ZM)));
  out.push(dynLine('cord', 'lit', 'style="stroke-width:1.7"'));
  for (const [x, z] of fixed) out.push(cap(x, z));
  for (let n = 0; n < N; n++) out.push(dyn('cap' + n, cap(X(n), ZM)));
  // pen carriage on two guide rods
  for (const x of [PX - 4, PX + 4]) out.push(S(k.cylinder(x, 5, 1.2, 5, 93, P, 14), { tone: 'mid', crease: 'none' }));
  out.push(slab(PX - 8, 2, 16, 6, 2, 4, P));
  out.push(dyn('pen', S(G.disc(0, 6.5, 1.1, frameY(NIB, 1.5, Z0), P), { tone: 'hi', lit: true, crease: 'none' }) + S(G.disc(6.5, 14, 2.3, frameY(NIB, 1.5, Z0), P), { tone: 'hi' }) + slab(NIB - 1, 9.5, 9, 3, Z0 - 1.5, 3, P, { r: .5, tone: 'hi' }) + slab(PX - 7, 7, 14, 10, Z0 - 6, 12, P, { r: 1.4, tone: 'hi', bevel: .6 }) + D(k.pointsAt([[PX - 5, 17, Z0 + 4], [PX + 5, 17, Z0 + 4], [PX - 5, 17, Z0 - 4], [PX + 5, 17, Z0 - 4]], P)) + L(circY(PX, 17, Z0, 2.6, P, 18), { tone: 'lo' })));
  // hand crank on the right-hand post
  const HF = G.frameOf([193, -2.5, ZW], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  out.push(S(G.disc(0, 3, 13, HF, P, { bevel: .5 }), { tone: 'hi' }), L(G.circleOf(HF, 3, 10.8, P)), S(G.disc(3, 5, 3, HF, P), { tone: 'mid' }), dyn('knob', S(G.disc(3, 13, 2.3, HF, P), { tone: 'hi' })));
  const get = mount(host, 720, 500, 'A harmonic synthesizer. Six crank wheels stand in a row on an upright board, turning at one to six times the base speed. Each moves a pulley up and down. A single cord runs over all six pulleys, so its free end adds the six motions, and a pen on that end draws the total on moving paper.', out.join(''));
  const g = {}; for (const id of ['feed', 'ghost', 'trace', 'cord', 'pen', 'knob']) g[id] = get(id);
  const w = Array.from({ length: N }, (_, n) => ({ spk: get('spk' + n), slot: get('slot' + n), yoke: get('yoke' + n), pin: get('pin' + n), mov: get('mov' + n), cap: get('cap' + n) }));
  let ghostKey = '';
  return function draw({ b, th, target }) {
    let peak = 0; const f = t => b.reduce((a, v, i) => a + v * Math.sin((i + 1) * t), 0);
    for (let i = 0; i < 200; i++) peak = Math.max(peak, Math.abs(f(i / 200 * TAU)));
    const big = Math.max(...b.map(Math.abs)), u = Math.min(14, 18.5 / 2 / Math.max(peak / 2, 1e-6) , 17 / Math.max(big, 1e-6));
    const c = [[X(0) - CR, YC, 168]];
    for (let n = 0; n < N; n++) {
      const a = b[n] * u, t = (n + 1) * th, d = a * Math.sin(t), x = X(n), up = [0, 0, d];
      const dir = r => [x + r * Math.cos(t), 7, ZW + r * Math.sin(t)];
      w[n].slot.setAttribute('d', poly([dir(-17.6), dir(-4)], P) + poly([dir(4), dir(17.6)], P));
      let s = ''; for (let i = 1; i < 8; i++) { if (i === 4) continue; const q = t + i * TAU / 8; s += poly([[x + 4 * Math.cos(q), 7, ZW + 4 * Math.sin(q)], [x + 17.6 * Math.cos(q), 7, ZW + 17.6 * Math.sin(q)]], P); }
      w[n].spk.setAttribute('d', s);
      at(w[n].yoke, P, up); at(w[n].mov, P, up); at(w[n].cap, P, up); at(w[n].pin, P, [a * Math.cos(t), 0, d]);
      for (let i = 0; i <= 14; i++) { const q = Math.PI * (1 - i / 14); c.push([x + CR * Math.cos(q), YC, ZM + d + CR * Math.sin(q)]); }
      for (let i = 0; i <= 14; i++) { const q = Math.PI * (1 + i / 14); c.push([x + 23 + CR * Math.cos(q), YC, ZI + CR * Math.sin(q)]); }
    }
    for (let i = 0; i <= 14; i++) { const q = Math.PI * (1 - i / 14); c.push([X(5) + 46 + CR * Math.cos(q), YC, ZM + CR * Math.sin(q)]); }
    const v = 2 * u * f(th); c.push([PX, YC, Z0 + 6 + v]);
    g.cord.setAttribute('d', poly(c, P)); at(g.pen, P, [0, 0, v]);
    at(g.knob, P, [0, 8.5 * Math.cos(-th), 8.5 * Math.sin(-th)]);
    const curve = fn => { const pts = []; for (let i = 0; i <= 420; i++) { const x = -150 + (NIB + 150) * i / 420; pts.push([x, 1.2, Z0 + 2 * u * fn(th - (NIB - x) / PER * TAU)]); } return poly(pts, P); };
    g.trace.setAttribute('d', curve(f)); g.ghost.setAttribute('d', target ? curve(target) : '');
    let fd = ''; const off = ((th / TAU * PER) % 11 + 11) % 11; for (let x = NIB - off - Math.floor((NIB - off + 150) / 11) * 11; x < 171; x += 11) fd += poly([[x, 1.2, 11], [x, 1.2, 14]], P) + poly([[x, 1.2, 93], [x, 1.2, 90]], P);
    g.feed.setAttribute('d', fd);
    return { u, sum: f(th) };
  };
}

/* 2. Monochord: one string, two bridges, a pluck hook on a rail. */
export function monochord(host) {
  const BOX = { x: -152, y: -26, w: 304, d: 52, r: 5 }, LX = -122, RX = 122, SZ = 50, U = 38;
  const P = k.fitProjection([...k.boxCorners({ x: -166, y: -34, w: 332, d: 84, r: 1 }, -12, 0), [0, 0, 94], [-150, 0, 60]], 720, 330, { pad: 12, azimuth: 62, elevation: 27 });
  const BASE = { x: -166, y: -36, w: 332, d: 88, r: 8 }, out = [base(BASE, -8, 8, P)];
  for (const x of [-120, 100]) out.push(slab(x, -20, 20, 40, 0, 4, P, { tone: 'lo' }));
  out.push(S(k.slabOf(BOX, 4, 28, P, 6, 1), { tone: 'mid', inner: L(k.sideSeam(BOX, 8, P, 6) + k.sideSeam(BOX, 28, P, 6), { tone: 'faint' }) }));
  for (const x of [-62, 0, 62]) out.push(`<path class="slotfill" d="${circY(x, 26, 18, 7, P)}"/>`, L(circY(x, 26, 18, 8.8, P), { tone: 'lo' }));
  out.push(D(k.pointsAt([-140, -100, -31, 31, 100, 140].flatMap(x => [[x, 26, 10.5], [x, 26, 25.5]]), P), { tone: 'mid' }));
  const T = 32; out.push(L(k.planOutline(k.insetPlan(BOX, 4), T, P), { tone: 'faint' }));
  // ruler: x = 0 to pi in twelfths
  out.push(slab(-128, 13, 256, 8, T, .8, P, { tone: 'lo', crease: 'none' }));
  const tk = k.topTicks(LX, RX, (RX - LX) / 24, 6, 13.6, T + .8, [2.4, 4.6], P); out.push(L(tk.minor, { tone: 'lo' }), L(tk.major, { tone: 'mid' }));
  // bridges, pegs, tail
  out.push(slab(-148, -8, 16, 16, T, 6, P, { bevel: .5 }), S(k.cylinder(-140, 0, 3.4, T + 6, 9, P, 20), { tone: 'hi', inner: L(k.sideArc(-140, 0, 3.4, T + 9, P, 14)) }), slab(-147, -1.2, 14, 2.4, T + 15, 5, P, { r: 1, tone: 'hi' }));
  out.push(slab(LX - 3, -13, 6, 26, T, 12, P, { bevel: .5 }), slab(LX - 1.2, -13, 2.4, 26, T + 12, SZ - T - 12, P, { r: .4, tone: 'hi' }));
  out.push(slab(RX - 3, -13, 6, 26, T, 12, P, { bevel: .5 }), slab(RX - 1.2, -13, 2.4, 26, T + 12, SZ - T - 12, P, { r: .4, tone: 'hi' }));
  out.push(slab(134, -9, 12, 18, T, 7, P, { bevel: .5 }), D(k.pointsAt([[140, -6, T + 7], [140, 6, T + 7]], P)));
  out.push(dynLine('rest', 'lo', 'style="stroke-dasharray:2 3"'), dynLine('shape', 'mid', 'style="stroke-width:1;stroke-dasharray:4 3"'), dynLine('string', 'lit', 'style="stroke-width:2.4"'));
  // rail and pluck hook in front of the box
  out.push(slab(-132, 35, 264, 5, 0, 5, P, { bevel: .4 }), D(k.pointsAt([-126, 126].map(x => [x, 37.5, 5]), P)));
  for (const x of [-138, 132]) out.push(slab(x, 33, 6, 9, 0, 9, P));
  out.push(dyn('hook', slab(-8, 32.4, 16, 10, 5, 7, P, { tone: 'hi', r: 1.4 }) + D(k.pointsAt([[-5, 42.4, 8.5], [5, 42.4, 8.5]], P)) + S(k.cylinder(0, 37.5, 2.2, 12, 6, P, 18), { tone: 'mid' })) + dyn('arm'));
  const get = mount(host, 720, 330, 'A monochord: one string stretched over two bridges on a long sound box with a ruler. A hook on a rail lifts the string at the point p and lets it go.', out.join(''));
  const g = Object.fromEntries(['rest', 'shape', 'string', 'hook', 'arm'].map(i => [i, get(i)]));
  const wx = x => LX + (RX - LX) * x / Math.PI;
  g.rest.setAttribute('d', poly([[LX, 0, SZ], [RX, 0, SZ]], P));
  return function draw({ p, h, u, held }) {
    const pts = [[-140, 0, T + 11], [LX, 0, SZ]]; for (let i = 1; i < 240; i++) { const x = i / 240 * Math.PI; pts.push([wx(x), 0, SZ + U * u(x)]); } pts.push([RX, 0, SZ], [140, 0, T + 7]);
    g.string.setAttribute('d', poly(pts, P)); g.shape.setAttribute('d', poly([[LX, 0, SZ], [wx(p), 0, SZ + U * h], [RX, 0, SZ]], P));
    at(g.hook, P, [wx(p), 0, 0]);
    const top = held ? SZ + U * h - 3 : 24, x = wx(p);
    g.arm.innerHTML = S(k.cylinder(x, 37.5, 1.3, 18, top - 18, P, 14), { tone: 'hi', crease: 'none' }) + S(k.slabOf(held ? { x: x - 1.3, y: -2, w: 2.6, d: 41, r: .6 } : { x: x - 1.3, y: 30, w: 2.6, d: 9, r: .6 }, top, 2.4, P, 2), { tone: 'hi' });
  };
}

/* 3. Heat ring: 48 rods round a circle; height and colour are temperature. */
export function heatRing(host) {
  const N = 48, R = 84, Z = 12, H = 76;
  const P = k.fitProjection([...Array.from({ length: 24 }, (_, i) => [112 * Math.cos(i / 24 * TAU), 112 * Math.sin(i / 24 * TAU), -8]), [-60, -60, 92], [60, 60, 0]], 640, 430, { pad: 12, azimuth: 45, elevation: 34 });
  const out = [`<path class="iso-halo" d="${k.cylinder(0, 0, 110, -10, 8, P, 72).fill}"/>`];
  const three = [0, 1, 2, 3, 4, 5].map(i => [96 * Math.cos(i / 6 * TAU + .3), 96 * Math.sin(i / 6 * TAU + .3)]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [x, y] of three) out.push(S(k.cylinder(x, y, 7, -10, 6, P, 24), { tone: 'mid' }));
  out.push(S(k.cylinder(0, 0, 110, -4, 10, P, 96, 1), { tone: 'mid', inner: L(k.sideArc(0, 0, 110, 0, P, 60), { tone: 'faint' }) }));
  const tk = k.radialTicks(0, 0, 107, 40, 10, 6, [3, 6], P, -Math.PI / 4); out.push(L(k.ring(0, 0, 107, 6, P, 96) + k.ring(0, 0, 101, 6, P, 96), { tone: 'lo' }), L(tk.minor), L(tk.major, { tone: 'hi' }));
  out.push(S(k.cylinder(0, 0, 96, 6, 6, P, 90, .6), { tone: 'mid' }), L(k.ring(0, 0, 91, Z, P, 80), { tone: 'faint' }), L(k.ring(0, 0, 77, Z, P, 72), { tone: 'lo' }));
  out.push(D(Array.from({ length: 12 }, (_, i) => k.iso([70 * Math.cos(i / 12 * TAU), 70 * Math.sin(i / 12 * TAU), Z], P))));
  const rods = Array.from({ length: N }, (_, i) => { const a = i / N * TAU - Math.PI * .75; return { i, x: R * Math.cos(a), y: R * Math.sin(a) }; });
  rods.sort((a, b) => k.depthOf([a.x, a.y, 0], P) - k.depthOf([b.x, b.y, 0], P));
  const back = rods.filter(r => r.x + r.y < 0), front = rods.filter(r => r.x + r.y >= 0);
  const DZ = 34, dial = S(k.cylinder(0, 0, 40, Z, 4, P, 56, .5), { tone: 'mid' }) + D(k.pointsAt([0, 1, 2, 3, 4, 5].map(i => [35 * Math.cos(i / 6 * TAU), 35 * Math.sin(i / 6 * TAU), Z + 4]), P)) + S(k.cylinder(0, 0, 24, Z + 4, 10, P, 40), { tone: 'mid' }) + S(k.cylinder(0, 0, 32, Z + 14, DZ - 14, P, 64, .8), { tone: 'hi', inner: L(k.knurl(0, 0, 32, Z + 14, Z + 20, 90, P) + k.sideArc(0, 0, 32, Z + 20, P, 40), { tone: 'lo' }) }) + L(k.ring(0, 0, 29, Z + DZ, P, 72) + k.ring(0, 0, 24.5, Z + DZ, P, 72), { tone: 'lo' });
  const dt = k.radialTicks(0, 0, 29, 40, 10, Z + DZ, [2, 4.5], P, -Math.PI * .75, Math.PI * 1.5);
  out.push(back.map(r => dyn('r' + r.i)).join(''), dial, L(dt.minor), L(dt.major, { tone: 'hi' }), dynLine('needle', 'lit', 'style="stroke-width:2.2"'), L(k.ring(0, 0, 3, Z + DZ, P, 20), { tone: 'mid' }), front.map(r => dyn('r' + r.i)).join(''));
  const get = mount(host, 640, 430, 'A ring of 48 metal rods on a round base. The height and colour of each rod show the temperature at that point of the ring. A dial in the middle shows the difference between the hottest and coldest rod.', out.join(''));
  const el = rods.map(r => [r, get('r' + r.i)]), needle = get('needle');
  return function draw({ u, spread }) {
    for (const [r, e] of el) { const v = Math.max(0, Math.min(1, u(r.i / N))); e.innerHTML = S(k.cylinder(r.x, r.y, 4.3, Z, 3 + H * v, P, 14), { tone: 'hi' }); e.style.setProperty('--hp', (v * 100).toFixed(1) + '%'); e.setAttribute('class', 'rod'); }
    const a = -Math.PI * .75 + Math.PI * 1.5 * Math.max(0, Math.min(1, spread));
    needle.setAttribute('d', k.lineOnTop([-6 * Math.sin(a), 6 * Math.cos(a)], [22 * Math.sin(a), -22 * Math.cos(a)], Z + DZ + .2, P));
  };
}

/* 4. Hot plate: pins on a disc; height and colour are temperature. */
export function hotPlate(host) {
  const Z = 12, H = 70, RINGS = [[0, 1], [19, 8], [37, 16], [55, 24], [73, 32], [91, 44]], RM = 91;
  const P = k.fitProjection([...Array.from({ length: 24 }, (_, i) => [118 * Math.cos(i / 24 * TAU), 118 * Math.sin(i / 24 * TAU), -8]), [-64, -64, 88], [64, 64, 0]], 640, 430, { pad: 12, azimuth: 45, elevation: 40 });
  const out = [`<path class="iso-halo" d="${k.cylinder(0, 0, 116, -10, 8, P, 72).fill}"/>`];
  const legs = [0, 1, 2, 3, 4, 5].map(i => [102 * Math.cos(i / 6 * TAU + .3), 102 * Math.sin(i / 6 * TAU + .3)]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [x, y] of legs) out.push(S(k.cylinder(x, y, 7, -10, 6, P, 24), { tone: 'mid' }));
  out.push(S(k.cylinder(0, 0, 116, -4, 10, P, 96, 1), { tone: 'mid', inner: L(k.sideArc(0, 0, 116, 0, P, 60), { tone: 'faint' }) }));
  const tk = k.radialTicks(0, 0, 113, 48, 12, 6, [3, 6], P, -Math.PI / 4); out.push(L(k.ring(0, 0, 113, 6, P, 96) + k.ring(0, 0, 107, 6, P, 96), { tone: 'lo' }), L(tk.minor), L(tk.major, { tone: 'hi' }));
  out.push(S(k.cylinder(0, 0, 102, 6, 6, P, 90, .6), { tone: 'mid' }), ...[28, 46, 64, 82].map(r => L(k.ring(0, 0, r, Z, P, 72), { tone: 'faint' })));
  const pins = []; RINGS.forEach(([R, n], j) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; pins.push({ id: j + '_' + i, x: R * Math.cos(a - Math.PI * .75), y: R * Math.sin(a - Math.PI * .75), r: R / RM, a }); } });
  pins.sort((a, b) => k.depthOf([a.x, a.y, 0], P) - k.depthOf([b.x, b.y, 0], P)); out.push(pins.map(p => dyn('p' + p.id)).join(''), dynLine('mark', 'lit', 'style="stroke-width:2.4"'));
  const get = mount(host, 640, 430, 'A round metal plate covered with pins. The height and colour of each pin show the temperature at that point. The outer ring of pins is held at fixed temperatures and the inside has settled.', out.join(''));
  const el = pins.map(p => [p, get('p' + p.id)]), mark = get('mark');
  return function draw({ u, r, th }) {
    for (const [p, e] of el) { const v = Math.max(0, Math.min(1, u(p.r, p.a))); e.innerHTML = S(k.cylinder(p.x, p.y, p.r > .99 ? 4 : 5, Z, 3 + H * v, P, 14), { tone: 'hi' }); e.style.setProperty('--hp', (v * 100).toFixed(1) + '%'); e.setAttribute('class', 'rod'); }
    const a = th - Math.PI * .75, z = Z + 3 + H * Math.max(0, Math.min(1, u(r, th))); mark.setAttribute('d', k.ring(RM * r * Math.cos(a), RM * r * Math.sin(a), 8, z, P, 28) + poly([[RM * r * Math.cos(a), RM * r * Math.sin(a), z], [RM * r * Math.cos(a), RM * r * Math.sin(a), z + 24]], P));
  };
}

/* 5. X-ray scanner: fixed source and detector, the object turns between them. */
export function scanner(host) {
  const K = 9, NR = 25, BASE = { x: -118, y: -74, w: 236, d: 148, r: 10 }, TZ = 10, RZ = TZ + 12, YS = Array.from({ length: NR }, (_, i) => -45 + 90 * i / (NR - 1));
  const P = k.fitProjection([...k.boxCorners(BASE, -20, 0), [-96, -50, 60], [-96, 50, 60], [100, 0, 36]], 660, 400, { pad: 6, azimuth: 40, elevation: 33 });
  const out = [base(BASE, -14, 14, P)];
  // detector wall at the back with its row of reading rods
  out.push(slab(-108, -58, 26, 116, 0, 38, P, { r: 2, bevel: .8, tone: 'mid' }));
  out.push(D(k.pointsAt([[-104, -54, 38], [-104, 54, 38], [-86, -54, 38], [-86, 54, 38]], P)), L(k.planOutline({ x: -101, y: -50, w: 12, d: 100, r: 2 }, 38, P), { tone: 'lo' }));
  out.push(slab(-82, -50, 3, 100, RZ - 5, 10, P, { r: .5, tone: 'lo' }));
  for (let i = 0; i < NR; i++) out.push(dyn('d' + i));
  // turntable
  out.push(S(k.cylinder(0, 0, 58, 0, 4, P, 72, .6), { tone: 'mid' }), S(k.cylinder(0, 0, 52, 4, TZ - 4, P, 72, .6), { tone: 'hi', inner: L(k.knurl(0, 0, 52, 4.6, 7.4, 110, P), { tone: 'lo' }) }), L(k.ring(0, 0, 47, TZ, P, 64), { tone: 'lo' }));
  out.push(dynLine('tick', 'mid'), dynLine('back', 'lit', 'style="stroke-width:1.1;opacity:.75"'), dyn('obj'), dynLine('front', 'lit', 'style="stroke-width:1.1;opacity:.9"'));
  // source block in front
  out.push(slab(84, -54, 22, 108, 0, 28, P, { r: 3, bevel: .8, tone: 'hi' }), L(k.planOutline({ x: 88, y: -48, w: 14, d: 96, r: 2 }, 28, P), { tone: 'lo' }), D(k.pointsAt([[95, -44, 28], [95, 44, 28]], P)));
  out.push(slab(89, -14, 12, 28, 28, 5, P, { r: 2, tone: 'mid' }), S(k.cylinder(95, 0, 3, 33, 4, P, 20), { tone: 'hi', lit: true }));
  const get = mount(host, 660, 400, 'An X-ray scanner on a bench. A row of parallel beams leaves the source block, crosses two round posts on a turntable and reaches a detector wall. A row of rods on the detector rises where more of the beam was absorbed.', out.join(''));
  const g = Object.fromEntries(['tick', 'back', 'front', 'obj'].map(i => [i, get(i)])), rods = YS.map((_, i) => get('d' + i));
  return function draw({ th, posts, read }) {
    const pos = posts.map(p => ({ ...p, X: K * (-p.x * Math.sin(th) + p.y * Math.cos(th)), Y: K * (p.x * Math.cos(th) + p.y * Math.sin(th)), R: K * p.r })).sort((a, b) => k.depthOf([a.X, a.Y, 0], P) - k.depthOf([b.X, b.Y, 0], P));
    let bk = '', fr = '', tk = '';
    for (const y of YS) { let far = -79, near = 84; const hit = pos.filter(p => Math.abs(y - p.Y) < p.R).map(p => [p.X - Math.sqrt(p.R ** 2 - (y - p.Y) ** 2), p.X + Math.sqrt(p.R ** 2 - (y - p.Y) ** 2)]); const end = hit.length ? Math.max(...hit.map(h => h[1])) : -79; bk += poly([[-79, y, RZ], [84, y, RZ]], P); fr += poly([[end, y, RZ], [84, y, RZ]], P); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + th; tk += poly([[47 * Math.cos(a), 47 * Math.sin(a), TZ], [51.4 * Math.cos(a), 51.4 * Math.sin(a), TZ]], P); }
    g.back.setAttribute('d', bk); g.front.setAttribute('d', fr); g.tick.setAttribute('d', tk);
    g.obj.innerHTML = pos.map(p => S(k.cylinder(p.X, p.Y, p.R, TZ, p.h, P, 48, .7), { tone: 'hi' }) + L(k.ring(p.X, p.Y, p.R * .72, TZ + p.h, P, 36), { tone: 'lo' }) + D(k.pointsAt([[p.X, p.Y, TZ + p.h]], P))).join('');
    rods.forEach((e, i) => { const v = read(YS[i] / K); e.innerHTML = S(k.cylinder(-95, YS[i], 1.7, 38, 1.5 + 17 * v, P, 12), { tone: 'hi', lit: v > .01 }); });
  };
}
