// The three isometric machines: pin bed, clamp-meter bench, spiral stair. Built with the Anatomy kit.
// World axes: +x is Re, -y is Im (so Im runs away from the viewer), z is up.
import { tx } from "./i18n.js";
import * as k from "./iso-kit.js";
import { C, TAU, num, cx, deg, lab, near as close, tex, hueOf, HUES, S } from "./core.js";
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const s = k.solidSvg, L = (d, tone = "lo", more) => k.lineSvg(d, { tone, ...more }), D = (pts, size = 0.8, tone = "mid") => k.dotsSvg(pts, { size, tone });
const css = document.createElement("style");
css.textContent = `.iso{--anatomy-paper:light-dark(#fbfbf8,#34343a);--anatomy-face:light-dark(#fff,#404047);--anatomy-top:light-dark(#fff,#45454d);--anatomy-shade-0:light-dark(#c4c3bc,#1f1f24);--anatomy-shade-1:light-dark(#d2d1ca,#26262b);--anatomy-shade-2:light-dark(#dfded8,#2d2d33);--anatomy-shade-3:light-dark(#ebeae5,#35353c);--anatomy-lit-top:light-dark(#fff,#5a5a63);--anatomy-lit-shade:light-dark(#ecebe6,#3c3c44);--anatomy-hi:light-dark(#1d1c18,#f0eee6);--anatomy-mid:light-dark(#5d5b52,#a9a69b);--anatomy-lo:light-dark(#8f8c80,#7b7972);--anatomy-faint:light-dark(#c3c1b8,#56555a);--anatomy-lit:light-dark(#000,#fff);--anatomy-dot:light-dark(#17150f,#f0eee6);--anatomy-weight:.8px}
.iso-svg{overflow:visible}.iso-svg path,.iso-svg circle{vector-effect:non-scaling-stroke}.iso-fill{fill:var(--anatomy-paper)}.iso-top{fill:var(--anatomy-top)}${[0, 1, 2, 3].map((i) => `.iso-shade[data-shade="${i}"]{fill:var(--anatomy-shade-${i})}`).join("")}
.iso-solid[data-lit]>.iso-top{fill:var(--anatomy-lit-top)}.iso-halo{fill:#000;opacity:.26;filter:blur(9px)}
.iso-line,.iso-edge{fill:none;stroke:var(--anatomy-lo);stroke-width:var(--anatomy-weight);stroke-linecap:round;stroke-linejoin:round}${["hi", "mid", "lo", "faint", "lit"].map((t) => `.iso-line[data-tone=${t}],.iso-edge[data-tone=${t}],.iso-solid[data-tone=${t}]>.iso-edge{stroke:var(--anatomy-${t})}`).join("")}
.iso-dots circle{fill:var(--anatomy-dot);opacity:.7}.iso-face-text{fill:var(--anatomy-hi);font:600 1em "Source Sans 3",sans-serif}
.tag text{font:700 24px "Source Sans 3",sans-serif;fill:#17150f;text-anchor:middle}.tag rect{fill:#ffd60a;stroke:#17150f;stroke-width:1}.tag.off rect{fill:#fff}
.tube0{fill:none;stroke:#5e0a22;stroke-linecap:butt}.tube1{fill:none;stroke:#e0315d;stroke-linecap:butt}.tube2{fill:none;stroke:#ff9db4;stroke-linecap:butt}.turn{stroke:#7d1130;stroke-width:1.1;fill:none}
.grab{fill:transparent;cursor:grab;touch-action:none;outline:none}.grab:focus-visible{stroke:#ffd60a;stroke-width:4}
@media(max-width:600px){.tag text{font-size:32px}.tag rect{transform:scale(1.35);transform-box:fill-box;transform-origin:center}}`;
document.head.append(css);

const byDepth = (P) => (a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P);
// A heavy base: feet, bevelled slab, groove, corner screws and a drawer front, all under the working surface z = 0.
function base(plan, h, P, { drawer = true } = {}) {
  const foot = 9, out = [`<path class="iso-halo" d="${k.haloOf(plan, -h - foot, h, P)}"/>`];
  for (const [x, y] of k.corners(plan, 24).sort(byDepth(P))) {
    out.push(s(k.cylinder(x, y, 13, -h - foot, 3, P, 32), { tone: "mid" }), s(k.cylinder(x, y, 9, -h - foot + 3, foot - 3, P, 28), { tone: "mid" }));
  }
  const near = plan.y + plan.d, right = plan.x + plan.w;
  const seam = L(k.sideSeam(plan, -h + 5, P, 8), "faint") + L(k.sideSeam(plan, -6, P, 8), "faint");
  out.push(s(k.slabOf(plan, -h, h, P, 8, 1.6), { tone: "hi", inner: seam }));
  if (drawer) {
    // Drawer front on the near face, with a knurled pull and a label holder.
    const c = plan.x + plan.w / 2, w = Math.min(120, plan.w * 0.42), z0 = -h + 8, z1 = -9;
    out.push(s(k.slabOf({ x: c - w / 2, y: near, w, d: 2.4, r: 0.6 }, z0, z1 - z0, P, 2, 0.4), { tone: "mid" }));
    const face = (x, z) => k.iso([x, near + 2.4, z], P), box = (a, b, lo, hi) => k.pathOf([face(a, lo), face(b, lo), face(b, hi), face(a, hi)], true);
    out.push(L(box(c - w / 2 + 6, c - w / 2 + 34, z0 + 3, z1 - 3), "mid"), L([c - w / 2 + 10, c - w / 2 + 20].map((x, i) => k.segment([x, near + 2.4, z0 + 4 + i * 0], [x, near + 2.4, z1 - 3], P)).join(""), "faint", { free: true }));
    out.push(s(k.slabOf({ x: c - 14, y: near + 2.4, w: 28, d: 5, r: 2 }, (z0 + z1) / 2 - 1.6, 3.2, P, 4, 0.4), { tone: "hi" }));
    out.push(D([c + w / 2 - 6, c + w / 2 - 14].map((x) => face(x, (z0 + z1) / 2)), 1.1));
    for (const v of [plan.x + 34, right - 34]) out.push(L([0, 6, 12].map((t) => box(v - 8 + t, v - 5.5 + t, z0 + 1, z1 - 1)).join(""), "lo"));
  }
  out.push(L(k.planOutline(k.insetPlan(plan, 6), 0, P), "lo"));
  const scr = k.corners(plan, 13);
  out.push(L(scr.map(([x, y]) => k.ring(x, y, 3.4, 0, P, 20)).join(""), "mid"), L(scr.map(([x, y]) => k.lineOnTop([x - 2.4, y - 2.4], [x + 2.4, y + 2.4], 0, P)).join(""), "mid"));
  return out.join("");
}
const frame = (host, W, H, label, body) => { host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`; return host.firstChild; };
// Ease a value every frame while it is moving and on screen.
function loop(host, tick) {
  let id = 0, last = 0, seen = true;
  const run = (now) => { const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; id = tick(dt) && seen ? requestAnimationFrame(run) : 0; if (!id) last = 0; };
  const kick = () => { if (!id && seen) id = requestAnimationFrame(run); };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
  watch.observe(host);
  return kick;
}

/* 1. Pin bed. Height = |f|/(1+|f|), so 0 is the floor, 1 is half way and infinity is the top. Hue = arg f. */
export function pinBed() {
  const host = $("pins"), W = 760, HH = 640, N = 25, PITCH = 10.4, PIN = 8.6, TOP = 128, HALF = (N * PITCH) / 2, SPAN = 2.4;
  const plan = { x: -HALF - 34, y: -HALF - 34, w: 2 * HALF + 68, d: 2 * HALF + 68, r: 12 }, BASE = 34;
  const P = k.fitProjection([...k.boxCorners(plan, -BASE - 9, 0), [-HALF - 14, -HALF - 14, TOP + 16], [HALF + 14, -HALF - 14, TOP + 16]], W, HH, { pad: 16, azimuth: 58, elevation: 33 });
  // Every function carries the number c, set by the slider.
  const sq = (z) => C.mul(z, z), root = (c) => (c >= 0 ? `±${num(Math.sqrt(c))}` : `±${num(Math.sqrt(-c))}i`), K = (c) => [c, 0];
  const F = [
    { t: "$\\dfrac{1}{z^2+c}$", f: (z, c) => C.div([1, 0], C.add(sq(z), K(c))), s: (c) => (c ? tx`z² + c = 0 at z = ${root(-c)}, so that is where the poles stand. ${c > 0 ? tx("Lower c and they slide together along the imaginary axis.") : tx("c is negative, so they sit on the real axis.")}` : tx("At c = 0 the two poles meet at 0 and merge into one of order 2.")) },
    { t: "$z^2-c$", f: (z, c) => C.sub(sq(z), K(c)), s: (c) => (c ? tx`z² = c at z = ${root(c)}, so the pins drop to the floor there.` : tx("At c = 0 the two zeros merge into one of order 2.")) },
    { t: "$\\dfrac{z^2-c}{z^2+c}$", f: (z, c) => (c ? C.div(C.sub(sq(z), K(c)), C.add(sq(z), K(c))) : [1, 0]), s: (c) => (c ? tx`Zeros at ${root(c)} and poles at ${root(-c)}. Change the sign of c and they swap places.` : tx("At c = 0 top and bottom cancel, and f is 1 everywhere.")) },
    { t: "$z^3-c$", f: (z, c) => C.sub(C.mul(z, sq(z)), K(c)), s: (c) => (c ? tx`Three zeros, evenly spaced at distance ${num(Math.cbrt(Math.abs(c)))} from 0. Bring c to 0 and they merge.` : tx("One zero of order 3. Go round it once and the colours repeat three times.")) },
    { t: "$e^{cz}$", f: (z, c) => C.exp(C.k(z, c)), s: (c) => (c ? tx`No zeros and no poles for any c. On this bed its size reaches ${num(Math.exp(Math.abs(c) * 2.4), 1)}, and a bigger |c| makes the colour bands narrower.` : tx("At c = 0 this is the constant 1.")) },
    { t: "$e^{c/z}$", f: (z, c) => (c ? C.exp(C.div(K(c), z)) : [1, 0]), s: (c) => (c ? tx`An essential singularity at 0. ${c > 0 ? tx("It towers on the right of 0 and drops flat on the left.") : tx("Flipping the sign of c swapped the high side and the low side.")}` : tx("At c = 0 the singularity is gone.")) },
  ];
  let cc = null;
  const PL = { ins: $("pinc") };
  const A = -HALF - 12, B = HALF + 12, posts = [[A, A], [B, A], [A, B]].sort(byDepth(P));
  const body = [base(plan, BASE, P)];
  const well = { x: -HALF - 3, y: -HALF - 3, w: 2 * HALF + 6, d: 2 * HALF + 6, r: 2 };
  body.push(s(k.slabOf(well, 0, 3, P, 3, 0.5), { tone: "mid" }));
  // Rulers along the near edges, marked every 0.2 with a long tick at each whole number.
  const u = HALF / (SPAN * (N / (N - 1)));
  const strip = { x: -HALF - 3, y: HALF + 9, w: 2 * HALF + 6, d: 9, r: 1 }, strip2 = { x: HALF + 9, y: -HALF - 3, w: 9, d: 2 * HALF + 6, r: 1 };
  body.push(s(k.slabOf(strip, 0, 1, P, 2), { tone: "mid" }), s(k.slabOf(strip2, 0, 1, P, 2), { tone: "mid" }));
  const ta = k.topTicks(-2 * u, 2 * u + 0.1, u / 5, 5, strip.y, 1, [3, 6], P), tb = k.topTicks(-2 * u, 2 * u + 0.1, u / 5, 5, strip2.x, 1, [3, 6], P, "y");
  body.push(L(ta.minor + tb.minor, "lo"), L(ta.major + tb.major, "hi"));
  // Three guide posts with collars, and two rails that carry the height scale at the top.
  const post = ([x, y]) => [s(k.cylinder(x, y, 8, 0, 3, P, 28), { tone: "hi" }), s(k.cylinder(x, y, 6, 3, 5, P, 24), { tone: "mid" }), L(k.knurl(x, y, 6, 3, 8, 26, P), "lo"), s(k.cylinder(x, y, 3.4, 8, TOP - 8, P, 20), { tone: "mid", inner: L([1, 2, 3, 4, 6, 7, 8, 9].map((i) => k.sideArc(x, y, 3.4, 3 + ((TOP - 3) * i) / 10, P, 12)).join(""), "faint") + L(k.sideArc(x, y, 3.4, 3 + (TOP - 3) / 2, P, 12), "hi") })].join("");
  body.push(posts.slice(0, 1).map(post).join(""));
  const railA = { x: A, y: A - 3, w: B - A, d: 6, r: 1 }, railB = { x: A - 3, y: A, w: 6, d: B - A, r: 1 };
  body.push(posts.slice(1).map(post).join(""), s(k.slabOf(railA, TOP, 6, P, 2, 0.5), { tone: "hi" }), s(k.slabOf(railB, TOP, 6, P, 2, 0.5), { tone: "hi" }));
  for (const [x, y] of posts) body.push(s(k.cylinder(x, y, 7, TOP, 8, P, 28), { tone: "hi" }), L(k.knurl(x, y, 7, TOP, TOP + 8, 28, P), "lo"), s(k.cylinder(x, y, 4, TOP + 8, 3, P, 20), { tone: "mid" }), D([k.iso([x, y, TOP + 11], P)], 0.9));
  frame(host, W, HH, tx("A bed of 625 square pins on a heavy base. Pin height shows the size of f and pin colour shows its angle."), body.join(""));
  const cv = document.createElement("canvas"); host.append(cv);
  const g = cv.getContext("2d");
  const pins = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (i - (N - 1) / 2) * PITCH, y = (j - (N - 1) / 2) * PITCH, z = [(2 * SPAN * i) / (N - 1) - SPAN, SPAN - (2 * SPAN * j) / (N - 1)], q = PIN / 2;
    pins.push({ z, h: 0, to: 0, c: 0, dist: Math.hypot(z[0], z[1]), depth: k.depthOf([x, y, 0], P), p: [[x + q, y - q], [x + q, y + q], [x - q, y + q], [x - q, y - q]].map(([a, b]) => k.iso([a, b, 3], P)) });
  }
  pins.sort((a, b) => a.depth - b.depth);
  const up = k.iso([0, 0, 0], P)[1] - k.iso([0, 0, 1], P)[1], tones = Array.from({ length: HUES }, (_, i) => { const t = (i / HUES) * TAU - Math.PI; return [hueOf(t, 0.76, 0.155), hueOf(t, 0.6, 0.14), hueOf(t, 0.48, 0.12)]; });
  let clock = 9, over = null, which = () => S.pinfn ?? 0;
  const target = (o, z) => { const w = o.f(z, cc()), r = C.abs(w); return [Number.isFinite(r) ? r / (1 + r) : 1, Number.isFinite(r) ? C.arg(w) : 0, r, w]; };
  function paint() {
    const w = Math.round(host.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!w) return;
    if (cv.width !== w) { cv.width = w; cv.height = Math.round((w * HH) / W); }
    g.setTransform(w / W, 0, 0, w / W, 0, 0); g.clearRect(0, 0, W, HH); g.lineJoin = "round"; g.lineWidth = 0.55; g.strokeStyle = "rgba(20,18,10,.55)";
    for (const a of pins) {
      const h = (2 + a.h * (TOP - 6)) * up, [p0, p1, p2, p3] = a.p, t = a.c === null ? ["#eee", "#ccc", "#aaa"] : tones[a.c];
      const face = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
      face([p0, p1, [p1[0], p1[1] - h], [p0[0], p0[1] - h]], t[2]);
      face([p1, p2, [p2[0], p2[1] - h], [p1[0], p1[1] - h]], t[1]);
      const top = [p0, p1, p2, p3].map(([x, y]) => [x, y - h]);
      face(top, a === over ? "#fff" : t[0]); a.top = top;
    }
  }
  const kick = loop(host, (dt) => {
    clock += dt; let live = false;
    for (const a of pins) {
      const wait = a.dist * 0.16; if (clock < wait) { live = true; continue; }
      if (a.next !== undefined) { a.c = a.next; a.next = undefined; }
      const d = a.to - a.h; if (Math.abs(d) > 0.0008) { a.h += d * (1 - Math.exp(-dt / 0.13)); live = true; } else a.h = a.to;
    }
    paint(); return live;
  });
  const read = $("pinread");
  function load(i, wave) {
    const o = F[i]; S.pinfn = i; over = null; read.textContent = o.s(cc());
    for (const a of pins) { const [h, t] = target(o, a.z); a.to = h; a.next = Math.floor(((t + Math.PI) / TAU) * HUES + 0.5) % HUES; if (calm.matches) { a.h = h; } }
    clock = calm.matches || !wave ? 99 : 0; kick();
  }
  $("pinpick").innerHTML = F.map((o, i) => `<button type="button" id="pinfn-${i}">${tex(o.t)}</button>`).join("");
  const press = () => [...$("pinpick").children].forEach((b, j) => b.setAttribute("aria-pressed", j === which()));
  [...$("pinpick").children].forEach((b, i) => b.addEventListener("click", () => { load(i, true); press(); }));
  const box = lab(PL.ins); PL.ins.className = ""; [...PL.ins.children].forEach((e) => (e.hidden = true)); PL.ins.append(box.ins);
  cc = box.slide("pinval", tx("The number $c$"), [-2, 2, 0.05, 1], () => load(which()), { name: "c" });
  $("hue").style.background = `linear-gradient(90deg,${Array.from({ length: 25 }, (_, i) => hueOf((i / 24) * TAU - Math.PI, 0.72, 0.155)).join(",")})`;
  cv.addEventListener("pointermove", (e) => {
    const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * W, y = ((e.clientY - b.top) / b.height) * HH;
    let hit = null;
    for (const a of pins) { if (!a.top) continue; const [t0, t1, t2, t3] = a.top; const poly = [t3, t0, a.p[0], a.p[1], a.p[2], t2]; let inn = false; for (let i = 0, j = 5; i < 6; j = i++) if (poly[i][1] > y !== poly[j][1] > y && x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) inn = !inn; if (inn) hit = a; }
    if (hit === over) return; over = hit;
    const o = F[which()];
    if (hit) { const [, t, r, w] = target(o, hit.z); read.textContent = `z = ${cx(hit.z)}: ${Number.isFinite(r) ? tx`f(z) = ${r > 999 ? tx("very large") : cx(w)}, size ${r > 999 ? tx("over 999") : num(r)}, angle ${deg(t)}` : tx("f is not defined here")}`; } else read.textContent = o.s(cc());
    kick();
  });
  cv.addEventListener("pointerleave", () => { over = null; read.textContent = F[which()].s(cc()); kick(); });
  const fit = new ResizeObserver(paint); fit.observe(host);
  load(which(), true); press();
}

/* 2. Residue bench. The dial shows (1/2πi)∮f dz, integrated numerically along the ring. */
export function bench() {
  const LB = lab($("f-bench")), host = document.createElement("div"); host.id = "bench"; host.className = "iso"; LB.pic.append(host);
  const W = 760, HH = 560, U = 44, BASE = 30, RZ = 17;
  const plan = { x: -172, y: -112, w: 452, d: 224, r: 12 };
  const P = k.fitProjection([...k.boxCorners(plan, -BASE - 9, 0), [-100, -100, 96], [220, -60, 60]], W, HH, { pad: 14, azimuth: 66, elevation: 38 });
  const at = ([re, im], z = 0) => [re * U, -im * U, z], poles = [{ z: [-2, 0.9], c: 2, n: "A" }, { z: [0.1, -0.8], c: 1, n: "B" }, { z: [1.9, 0.8], c: -3, n: "C" }];
  if (S.rods) poles.forEach((p, i) => (p.z = S.rods[i]));
  if (S.res) poles.forEach((p, i) => (p.c = S.res[i]));
  const ring = S.ring ?? { c: [-0.9, 0.1], a: 1.75, b: 1.45 };
  const DIAL = [222, 0], DR = 45, DZ = 26;
  const plate = { x: -156, y: -96, w: 312, d: 192, r: 4 }, top = [];
  top.push(base(plan, BASE, P), s(k.slabOf(plate, 0, 2, P, 4, 0.6), { tone: "hi" }));
  let grid = ""; for (let i = -3; i <= 3; i++) grid += k.lineOnTop([i * U, plate.y], [i * U, plate.y + plate.d], 2, P); for (let j = -2; j <= 2; j++) grid += k.lineOnTop([plate.x, j * U], [plate.x + plate.w, j * U], 2, P);
  top.push(L(grid, "faint"), L(k.lineOnTop([plate.x, 0], [plate.x + plate.w, 0], 2, P) + k.lineOnTop([0, plate.y], [0, plate.y + plate.d], 2, P), "mid"));
  const tk = k.topTicks(-3 * U, 3 * U + 0.1, U / 5, 5, plate.y, 2, [3, 6], P); top.push(L(tk.minor, "lo"), L(tk.major, "mid"));
  top.push(D(k.corners(plate, 6).map(([x, y]) => k.iso([x, y, 2], P)), 1));
  // Meter: pedestal, puck, bezel, scale from -6 to 6 over 270 degrees, zero crown, two binding posts.
  const [dx, dy] = DIAL, DT = DZ + 14;
  const ped = { x: dx - 34, y: dy - 34, w: 68, d: 68, r: 6 };
  const legend = { x: dx - 26, y: 78, w: 52, d: 16, r: 1.5 };
  top.push([[dx - 38, -82], [dx + 38, -82]].map(([x, y]) => s(k.cylinder(x, y, 9, 0, 4, P, 28), { tone: "hi" }) + s(k.cylinder(x, y, 6.5, 4, 9, P, 24), { tone: "mid" }) + L(k.knurl(x, y, 6.5, 4, 13, 24, P), "lo") + s(k.cylinder(x, y, 3, 13, 4, P, 18), { tone: "hi" })).join(""));
  top.push(s(k.slabOf(ped, 0, 8, P, 6, 0.8), { tone: "mid" }), D(k.corners(ped, 6).map(([x, y]) => k.iso([x, y, 8], P)), 1), s(k.cylinder(dx, dy, 24, 8, DZ - 8, P, 48), { tone: "mid", inner: L(k.sideArc(dx, dy, 24, 14, P, 30) + k.sideArc(dx, dy, 24, 20, P, 30), "faint") }));
  top.push(s(k.cylinder(dx, dy, DR, DZ, 14, P, 80, 1), { tone: "hi" }), L(k.knurl(dx, dy, DR, DZ, DZ + 7, 110, P, 0.3), "lo"), L(k.sideArc(dx, dy, DR, DZ + 7, P, 50), "mid"), L(k.ring(dx, dy, DR - 4, DT, P, 80), "mid"));
  const SP = (Math.PI * 3) / 4, ticks = k.radialTicks(dx, dy, DR - 6, 24, 2, DT, [3, 6], P, -SP, SP * 2); // half steps minor, whole steps major
  top.push(L(k.onTop(Array.from({ length: 61 }, (_, i) => { const a = -SP + (SP * 2 * i) / 60; return [dx + Math.sin(a) * (DR - 6), dy - Math.cos(a) * (DR - 6)]; }), DT, P), "mid"), L(ticks.minor, "lo"), L(ticks.major, "hi"));
  for (const v of [-6, -3, 0, 3, 6]) { const a = (v / 6) * SP, r = DR - 19; const [X, Y] = k.iso([dx + Math.sin(a) * r, dy - Math.cos(a) * r, DT], P); top.push(`<text x="${X}" y="${Y + 4}" text-anchor="middle" style="font:700 13px 'Source Sans 3',sans-serif;fill:var(--anatomy-hi)">${v < 0 ? "−" + -v : v}</text>`); }
  top.push(s(k.slabOf(legend, 0, 1.2, P, 3), { tone: "mid" }), L(k.planOutline(k.insetPlan(legend, 2), 1.2, P), "faint"), D([[legend.x + 5, 86], [legend.x + 47, 86]].map(([x, y]) => k.iso([x, y, 1.2], P)), 0.9));
  top.push(`<text transform="${k.topMatrix([dx, 89], 1.2, P, "x")}" text-anchor="middle" style="font:700 8px 'Source Sans 3',sans-serif;fill:var(--anatomy-hi)">∮ ÷ 2πi</text>`);
  // Rods: collar, nut, rod with seam rings, terminal cap and a residue tag.
  const rod = (p) => { const [x, y] = at(p.z), [X, Y] = k.iso([x, y, 92], P); return s(k.cylinder(x, y, 11, 2, 3, P, 32), { tone: "hi" }) + s(k.extrude(k.circleRing(x, y, 8, 6), 5, 5, P), { tone: "mid" }) + s(k.cylinder(x, y, 4.6, 10, 58, P, 24), { tone: "hi", inner: L([26, 42, 58].map((z) => k.sideArc(x, y, 4.6, z, P, 14)).join(""), "lo") }) + s(k.cylinder(x, y, 7, 68, 5, P, 28), { tone: "hi" }) + L(k.knurl(x, y, 7, 68, 73, 24, P), "lo") + s(k.cylinder(x, y, 3.4, 73, 4, P, 18), { tone: "mid" }) + `<g class="tag ${inside(p) ? "" : "off"}"><rect x="${X - 34}" y="${Y - 20}" width="68" height="30" rx="3"/><text x="${X}" y="${Y + 3}">${p.n} ${p.c > 0 ? "+" : p.c < 0 ? "−" : ""}${+Math.abs(p.c).toFixed(1)}</text></g>`; };
  const inside = (p) => ((p.z[0] - ring.c[0]) / ring.a) ** 2 + ((p.z[1] - ring.c[1]) / ring.b) ** 2 < 1;
  const svg = frame(host, W, HH, tx("A bench with three upright rods, a red ring that slides round them, and a dial that reads the sum of the residues inside the ring."), top.join("") + `<g data-live></g><g data-needle></g><path class="grab" tabindex="0" role="button" aria-label="${tx("Ring. Drag it, or use the arrow keys.")}"/>`);
  svg.setAttribute("role", "group");
  const live = svg.querySelector("[data-live]"), needle = svg.querySelector("[data-needle]"), grab = svg.querySelector(".grab");
  const scale = Math.hypot(...k.axisVector(P, [1, 0, 0])) || 1;
  let extra = !!S.extra, moved = null, value = 0, shown = S.dial ?? 0;
  const f = (z) => poles.reduce((q, p) => C.add(q, C.div([p.c, 0], C.sub(z, p.z))), extra ? C.k(C.mul(z, z), 0.5) : [0, 0]);
  const gam = (t) => C.add(ring.c, [ring.a * Math.cos(t), ring.b * Math.sin(t)]);
  function measure() { const n = 4000; let q = [0, 0]; for (let i = 0; i < n; i++) { const t = (i / n) * TAU; q = C.add(q, C.mul(f(gam(t)), [-ring.a * Math.sin(t), ring.b * Math.cos(t)])); } q = C.k(q, TAU / n); return [q, C.div(q, [0, TAU])]; }
  const clear = () => Math.min(...poles.filter((p) => p.c).map((p) => { let m = 9; for (let i = 0; i < 360; i++) m = Math.min(m, C.abs(C.sub(gam((i / 360) * TAU), p.z))); return m; }), 9);
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), sg = (v) => num(v, v % 1 ? 1 : 0);
  const res = (p, v) => { const old = sg(p.c); p.c = Math.round(lim(v, -3, 3) * 10) / 10; S.res = poles.map((q) => q.c); LB.touch(tx`the residue of ${p.n}`, old, sg(p.c)); draw(); };
  const shift = (p, z) => { const old = cx(p.z); const was = value; moved = null; p.z = [lim(z[0], -3, 3), lim(z[1], -1.9, 1.9)]; moved = was; LB.touch(tx`rod ${p.n}`, old, cx(p.z)); draw(); moved = null; };
  poles.forEach((p) => LB.fields(p.n, "", [[tx("residue") + " ", () => p.c, (v) => res(p, v), "", 1], [tx("at") + " ", () => p.z[0], (v) => shift(p, [v, p.z[1]]), " + "], ["", () => p.z[1], (v) => shift(p, [p.z[0], v]), " i"]]));
  LB.point(tx("Ring"), "fr", () => ring.c, (c) => put(c));
  const size = LB.slide("ringsize", tx("Ring size"), [0.5, 1.4, 0.01, 1], (v) => { ring.a = 1.75 * v; ring.b = 1.45 * v; draw(); }, { name: tx("the ring size") });
  ring.a = 1.75 * size(); ring.b = 1.45 * size();
  const add = document.createElement("button"); add.type = "button"; add.id = "rx"; add.innerHTML = tex(tx("Add $\\tfrac12 z^2$ to $f$")); add.setAttribute("aria-pressed", extra); LB.ins.append(add);
  add.addEventListener("click", () => { LB.touch(tx("the extra term ½z²"), extra ? tx("on") : tx("off"), extra ? tx("off") : tx("on")); S.extra = extra = !extra; add.setAttribute("aria-pressed", extra); draw(); });
  const home = { c: [-0.9, 0.1], rods: [[-2, 0.9], [0.1, -0.8], [1.9, 0.8]], res: [2, 1, -3] };
  LB.inits.push(() => { poles.forEach((p, i) => { p.z = home.rods[i]; p.c = home.res[i]; }); S.res = home.res.slice(); S.extra = extra = false; add.setAttribute("aria-pressed", false); put(home.c); });
  LB.goals([
    [tx("Make the dial read 0 with at least two rods inside, none of them with residue 0."), () => { const q = poles.filter(inside); return clear() > 0.09 && q.length > 1 && q.every((p) => p.c) && Math.abs(q.reduce((t, p) => t + p.c, 0)) < 0.01; }],
    [tx("Make the loop integral equal to $4\\pi i \\approx 12.57i$."), () => clear() > 0.09 && close(poles.filter(inside).reduce((t, p) => t + p.c, 0), 2, 0.01)],
    [tx("Change the dial by moving a rod while the ring stays still."), () => moved !== null && Math.abs(moved - value) > 0.5],
  ]);
  function draw() {
    S.rods = poles.map((p) => p.z);
    S.ring = { c: ring.c, a: ring.a, b: ring.b };
    const n = 56, items = poles.map((p) => ({ d: k.depthOf([...at(p.z).slice(0, 2), 0], P), svg: rod(p) }));
    const w = 15, pt = (t) => at(gam(t), RZ);
    // Shadow of the ring on the plate, then ring segments and rods in depth order. Rods are upright, so floor depth settles every overlap.
    const shadow = `<path d="${k.pathOf(Array.from({ length: 80 }, (_, i) => k.iso(at(gam((i / 80) * TAU), 2), P)), true)}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="13"/>`;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, m = (a + b) / 2, e = (b - a) * 0.12, seg = (p, q) => k.pathOf([p, (p * 2 + q) / 3, (p + 2 * q) / 3, q].map((t) => k.iso(pt(t), P)));
      const [mx, my] = k.iso(pt(m), P), [qx, qy] = k.iso(pt(m + 0.02), P), l = Math.hypot(qx - mx, qy - my), nx = -(qy - my) / l, ny = (qx - mx) / l, mark = i % 14 === 7;
      const wind = mark ? "" : `<path class="turn" d="M${(mx + nx * 6.6).toFixed(1)} ${(my + ny * 6.6).toFixed(1)}L${(mx - nx * 6.6).toFixed(1)} ${(my - ny * 6.6).toFixed(1)}"/>`;
      const chev = mark ? `<path d="M${mx - 5 * ny - 5 * nx} ${my + 5 * nx - 5 * ny}L${mx + 5 * ny} ${my - 5 * nx}L${mx - 5 * ny + 5 * nx} ${my + 5 * nx + 5 * ny}" transform="" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : "";
      items.push({ d: k.depthOf([...pt(m).slice(0, 2), 0], P), svg: `<path class="tube0" stroke-width="${w}" d="${seg(a, b)}"/><path class="tube1" stroke-width="${w - 2}" d="${seg(a - e, b + e)}"/><path class="tube2" stroke-width="2.4" transform="translate(0 -3.6)" d="${seg(a - e, b + e)}"/>${wind}${chev}` });
    }
    live.innerHTML = shadow + items.sort((a, b) => a.d - b.d).map((o) => o.svg).join("");
    grab.setAttribute("d", k.pathOf(Array.from({ length: 48 }, (_, i) => k.iso(pt((i / 48) * TAU), P)), true));
    const [q, v] = measure(), bad = clear() < 0.09, ins = poles.filter(inside);
    value = bad ? value : v[0];
    const loopOf = (p) => (inside(p) ? 1 : 0);
    LB.show([[tx("Dial, ∮ ÷ 2πi"), bad ? tx("undefined") : num(v[0])], [tx("∮ f dz, measured"), bad ? tx("undefined") : cx(q)], [tx("Inside the ring"), ins.map((p) => p.n).join(", ") || tx("none")]],
      bad ? tx("The ring touches a rod. The integral isn’t defined on a path through a pole.") : ins.length ? tx("Only what is inside counts. Slide or resize the ring without crossing a rod and the dial won’t move.") : tx("No pole inside, so Cauchy’s theorem gives 0."), [
        ...poles.map((p) => tx`Rod ${p.n}: residue ${sg(p.c)}, circled ${loopOf(p) ? tx("once") : tx("0 times")}, adds <b class="z">${sg(p.c * loopOf(p))}</b>`),
        ...(extra ? [tx`½z² has no pole, adds <b class="z">0</b>`] : []),
        tx`Sum of residues inside: ${ins.map((p) => (p.c < 0 ? `(${sg(p.c)})` : sg(p.c))).join(" + ") || "0"} = <b>${sg(ins.reduce((t, p) => t + p.c, 0))}</b>`,
        `2πi × ${sg(ins.reduce((t, p) => t + p.c, 0))} = <b>${num(TAU * ins.reduce((t, p) => t + p.c, 0))}i</b>${bad ? "" : tx(", as measured round the ring")}`,
      ]);
    kick();
  }
  const hand = (v) => { const a = (Math.max(-6.6, Math.min(6.6, v)) / 6) * SP, u = [Math.sin(a), -Math.cos(a)]; const tip = k.iso([dx + u[0] * (DR - 10), dy + u[1] * (DR - 10), DT + 1], P), l = k.iso([dx - u[1] * 2.6 - u[0] * 9, dy + u[0] * 2.6 - u[1] * 9, DT + 1], P), r = k.iso([dx + u[1] * 2.6 - u[0] * 9, dy - u[0] * 2.6 - u[1] * 9, DT + 1], P); needle.innerHTML = `<path d="${k.pathOf([tip, l, r], true)}" fill="#e0315d" stroke="#5e0a22" stroke-width=".8"/>` + s(k.cylinder(dx, dy, 4, DT, 3, P, 20), { tone: "hi" }); };
  const kick = loop(host, (dt) => { const d = value - shown; if (Math.abs(d) < 0.004 || calm.matches) { shown = value; hand(shown); return false; } shown += d * (1 - Math.exp(-dt / 0.16)); hand(shown); return true; });
  const ax = k.axisVector(P, [1, 0, 0]), ay = k.axisVector(P, [0, 1, 0]), det = ax[0] * ay[1] - ax[1] * ay[0];
  const put = (c) => { const old = cx(ring.c); ring.c = [Math.max(-2.6, Math.min(2.6, c[0])), Math.max(-1.7, Math.min(1.7, c[1]))]; LB.touch(tx("the ring’s centre"), old, cx(ring.c)); draw(); };
  let from = null;
  grab.addEventListener("pointerdown", (e) => { grab.setPointerCapture(e.pointerId); from = { x: e.clientX, y: e.clientY, c: ring.c }; e.preventDefault(); grab.focus({ preventScroll: true }); });
  grab.addEventListener("pointermove", (e) => { if (!from) return; const r = W / svg.getBoundingClientRect().width, X = (e.clientX - from.x) * r, Y = (e.clientY - from.y) * r; put([from.c[0] + (X * ay[1] - Y * ay[0]) / det / U, from.c[1] - (ax[0] * Y - ax[1] * X) / det / U]); });
  for (const n of ["pointerup", "pointercancel"]) grab.addEventListener(n, () => (from = null));
  grab.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (d) { e.preventDefault(); put(C.add(ring.c, d)); } });
  hand(shown); draw();
}

/* 3. Spiral stair. A tread's height is arg z; the floor disc shows z itself. */
export function stair() {
  const LS = lab($("f-stair")), host = document.createElement("div"); host.id = "stair"; host.className = "iso"; LS.pic.append(host);
  const W = 760, HH = 700, PER = 24, FROM = -26, TO = 50, RISE = 2.55, R0 = 13, R1 = 66, LIFT = 12, BASE = 24, DISC = 104;
  const plan = { x: -124, y: -124, w: 248, d: 248, r: 14 }, zOf = (t) => LIFT + ((t / TAU) * PER - FROM) * RISE, TOP = zOf((TO / PER) * TAU);
  const P = k.fitProjection([...k.boxCorners(plan, -BASE - 9, 0), [0, 0, TOP + 18], [-33, -57, TOP + 22], [R1, 0, TOP + 10]], W, HH, { pad: 14, azimuth: 60, elevation: 30 });
  const dir = (t, r) => [r * Math.cos(t), -r * Math.sin(t)];
  const body = [base(plan, BASE, P), s(k.cylinder(0, 0, DISC, 0, 4, P, 96, 0.8), { tone: "hi" })];
  const tk = k.radialTicks(0, 0, DISC - 3, 72, 6, 4, [4, 9], P); body.push(L(k.ring(0, 0, DISC - 3, 4, P, 96), "mid"), L(tk.minor, "lo"), L(tk.major, "hi"));
  body.push(L(k.ring(0, 0, 80, 4, P, 80), "mid"), L(k.lineOnTop([-80, 0], [80, 0], 4, P) + k.lineOnTop([0, -80], [0, 80], 4, P), "lo"));
  for (const [x, y] of k.corners(plan, 28)) body.push(s(k.cylinder(x, y, 6, 0, 3, P, 24), { tone: "mid" }));
  const items = [], step = TAU / PER;
  for (let i = FROM; i < TO; i++) {
    const a = i * step, b = a + step, z = zOf(a), pts = [dir(a, R0 - 2), dir(b + 0.03, R0 - 2), ...[1, 0.5, 0].map((t) => dir(a + (step + 0.03) * t, R1))];
    const m = a + step / 2, [px, py] = dir(m, R1 - 4), [ux, uy] = dir(m + step, R1 - 4), key = k.depthOf([...dir(m, 45), 0], P);
    const nose = L(k.lineOnTop(dir(a + 0.04, R0 + 6), dir(a + 0.04, R1 - 3), z + RISE, P), "faint", { free: true });
    const rail = [k.iso([px, py, z + RISE + 17], P), k.iso([ux, uy, z + 2 * RISE + 17], P)];
    const baluster = s(k.cylinder(px, py, 1, z + RISE, 17, P, 10), { tone: "mid" });
    const bar = i < TO - 1 ? `<path d="${k.pathOf(rail)}" fill="none" stroke="var(--anatomy-hi)" stroke-width="4" stroke-linecap="round"/><path d="${k.pathOf(rail)}" fill="none" stroke="var(--anatomy-top)" stroke-width="2" stroke-linecap="round"/>` : "";
    const lit = a > -Math.PI - 0.01 && a < Math.PI - 0.01;
    items.push({ key, z, i, near: key > 0, svg: `<g class="tread" ${lit ? "data-main" : ""}>${s(k.extrude(pts, z, RISE + 0.6, P, { convex: true }), { tone: "hi", inner: "" })}${nose}${baluster}${bar}</g>` });
  }
  // Column pieces sit between the far and near halves. Within each half, lower and farther treads are painted first.
  const view = (o) => o.key * 1 + o.z * Math.sin(Math.PI / 6);
  const far = items.filter((o) => !o.near).sort((a, b) => view(a) - view(b)), near = items.filter((o) => o.near).sort((a, b) => view(a) - view(b));
  const column = s(k.cylinder(0, 0, 14, 4, 5, P, 32), { tone: "hi" }) + s(k.cylinder(0, 0, 9, 9, TOP + 8 - 9, P, 32), { tone: "hi", inner: L(Array.from({ length: 13 }, (_, i) => k.sideArc(0, 0, 9, 20 + i * 17, P, 18)).join(""), "faint") }) + s(k.cylinder(0, 0, 12, TOP + 8, 5, P, 32), { tone: "hi" }) + L(k.knurl(0, 0, 12, TOP + 8, TOP + 13, 34, P), "lo") + s(k.cylinder(0, 0, 5, TOP + 13, 5, P, 24), { tone: "mid" });
  const svg = frame(host, W, HH, tx("A spiral stair with a red walker. The walker's height is the angle of z; a marker on the floor disc shows z."), body.join("") + `<g data-mark></g>` + `<g data-far>${far.map((o) => o.svg).join("")}</g>${column}<g data-near>${near.map((o) => o.svg).join("")}</g>`);
  const st = document.createElement("style"); st.textContent = `.cut .tread:not([data-main]){opacity:.13}.tread{transition:opacity .3s}.tread.thin,.cut .tread.thin:not([data-main]){opacity:.1}.tread[data-main] .iso-top{fill:light-dark(#fff,#6a6a75)}`; host.append(st);
  far.forEach((o, i) => (o.el = svg.querySelector("[data-far]").children[i])); near.forEach((o, i) => (o.el = svg.querySelector("[data-near]").children[i]));
  const man = document.createElementNS("http://www.w3.org/2000/svg", "g"), spot = svg.querySelector("[data-mark]");
  let cut = !!S.cut;
  const row = document.createElement("div"); row.className = "row"; row.innerHTML = tx`<button type="button" id="cut">Principal branch only</button>`; LS.ins.append(row);
  const btn = row.firstChild; btn.addEventListener("click", () => { LS.touch(tx("the branch"), cut ? tx("principal") : tx("whole stair"), cut ? tx("whole stair") : tx("principal")); cut = S.cut = !cut; draw(); });
  const ang = LS.slide("walk", tx("Total angle walked, $\\theta$"), [-360, 720, 5, 300], () => draw(), { d: 0, unit: "°", name: tx("the angle walked") });
  const len = LS.slide("wlen", tx("Length $|z|$"), [0.25, 4, 0.05, 1], () => draw(), { name: tx("the length $|z|$") });
  LS.inits.push(() => { cut = S.cut = false; draw(); });
  LS.goals([
    [tx("Stand at $z = 1$ but read $\\log z = 2\\pi i$."), () => !cut && ang() === 360 && close(len(), 1, 0.001)],
    [tx("Make $\\log z = 1 + \\tfrac{\\pi}{2}i$. (Type the length.)"), () => close(len(), Math.E, 0.02) && close(ang(), 90, 0.5)],
    [tx("On the principal branch, walk past 180° and make the angle used negative."), () => cut && ang() > 180 && ang() < 360],
  ]);
  function draw() {
    btn.setAttribute("aria-pressed", cut); svg.classList.toggle("cut", cut);
    const t = (ang() * Math.PI) / 180, onCut = cut && Math.abs(Math.abs(((ang() % 360) + 360) % 360) - 180) < 0.01;
    const pr = t - TAU * Math.round(t / TAU), h = cut ? (onCut ? Math.PI : pr) : t, r = len(), z = C.cis(t, r);
    const i = Math.max(FROM, Math.min(TO - 1, Math.floor((h / TAU) * PER + 1e-6))), tz = zOf(i * step) + RISE + 0.6, [x, y] = dir(h + 0.06, 40), list = k.depthOf([x, y, 0], P) > 0 ? near : far;
    const paint = (o) => { const c = o.querySelectorAll(".iso-shade,.iso-fill,.iso-top"); c.forEach((e) => (e.style.fill = e.classList.contains("iso-top") ? "#ff7c9a" : e.dataset.shade === "0" || e.dataset.shade === "1" ? "#a3153c" : "#d92a56")); };
    const [bx, by] = k.iso([x, y, tz + 24], P);
    man.innerHTML = s(k.cylinder(x, y, 6.5, tz, 2.6, P, 24), { tone: "hi" }) + s(k.cylinder(x, y, 3.4, tz + 2.6, 16, P, 18), { tone: "hi" }) + s(k.cylinder(x, y, 5, tz + 17, 2, P, 20), { tone: "hi" }) + `<circle cx="${bx}" cy="${by}" r="${9}" fill="#e0315d" stroke="#5e0a22" stroke-width="1"/><circle cx="${bx - 2.5}" cy="${by - 3}" r="2.6" fill="#ffb3c4"/>`;
    paint(man);
    // Just after its own tread and the one ahead, so the next tread's edge never covers it.
    const own = Math.max(list.findIndex((o) => o.i === i), ...[1, -1].map((d) => list.findIndex((o) => o.i === i + d)));
    if (own >= 0) list[own].el.after(man);
    // Fade whatever stands between the viewer and the walker.
    const m = man.getBBox(), order = [...far, null, ...near], here = own < 0 ? 0 : order.indexOf(list[own]);
    order.forEach((o, n) => {
      if (!o) return;
      o.box ??= o.el.getBBox();
      const b = o.box; o.el.classList.toggle("thin", n > here && b.x < m.x + m.width && b.x + b.width > m.x && b.y < m.y + m.height && b.y + b.height > m.y);
    });
    const [fx, fy] = dir(t, 80);
    spot.innerHTML = L(k.lineOnTop([0, 0], [fx, fy], 4, P), "hi") + s(k.cylinder(fx, fy, 8, 4, 4, P, 28), { tone: "hi" }) + (cut ? `<path d="${k.lineOnTop([0, 0], [-DISC, 0], 4, P)}" stroke="#e0315d" stroke-width="4"/>` : "");
    paint(spot.querySelector(".iso-solid"));
    const lg = [Math.log(r), h];
    LS.show([[tx("z on the floor"), cx(z)], ["log z", onCut ? tx("undefined") : cx(lg, 3)]],
      cut ? (onCut ? tx("This is the cut. The branch isn’t defined on the negative real axis.") : tx("One turn of the stair is kept, from −π to π. Crossing the cut drops you a full turn.")) : tx("Add 360° and z doesn’t change, but log z gains 2πi. Change the length and only the real part moves."), onCut ? [tx`180° is the cut itself. Step to 175° or 185° to see both sides.`] : [
        tx`Real part: ln ${num(r)} = <b class="z">${num(lg[0], 3)}</b>`,
        tx`Imaginary part: ${num((h * 180) / Math.PI, 0)}° in radians = <b class="r">${num(h, 3)}</b>${cut && Math.abs(h - t) > 0.01 ? tx`, after taking off ${num((t - h) / TAU, 0)} full turn${Math.abs(Math.round((t - h) / TAU)) > 1 ? "s" : ""}` : ""}`,
        tx`Check: e<sup>log z</sup> has length e<sup>${num(lg[0], 3)}</sup> = ${num(r)} and angle ${num(h, 3)}, which is ${cx(z)} again`,
      ]);
  }
  draw();
}
