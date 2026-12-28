// Figure geometry. Each factory returns { draw(values, progress) } and paints one <svg> with the isometric kit.
const S = solidSvg, L = lineSvg, D = dotsSvg;
const W = 600;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const between = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const near = (points, P) => [...points].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));
const lineX = (P, x0, x1, y, z) => lineOnTop([x0, y], [x1, y], z, P);
const lineY = (P, x, y0, y1, z) => lineOnTop([x, y0], [x, y1], z, P);

function bench(P, plan, h) {
  const out = [`<path class="iso-halo" d="${haloOf(plan, -h - 5, h, P)}"/>`];
  for (const [x, y] of near(corners(plan, 14), P)) {
    out.push(S(cylinder(x, y, 6.4, -h - 5, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5, -h - 3.4, 3.4, P, 24), { tone: "mid" }));
  }
  out.push(S(slabOf(plan, -h, h, P, 8, 1.4), { tone: "mid", inner: L(sideSeam(plan, -h + 2.4, P, 8), { tone: "faint" }) }));
  out.push(L(planOutline(insetPlan(plan, 3.5), 0, P), { tone: "faint" }));
  const screws = corners(plan, 7.5);
  out.push(L(screws.map(([x, y]) => ring(x, y, 1.8, 0, P, 14)).join(""), { tone: "lo" }), D(screws.map(([x, y]) => iso([x, y, 0], P)), { size: 0.5 }));
  return out.join("");
}
const topText = (P, x, y, z, text, size, tone = "mid", anchor = "middle") => faceTextSvg(topMatrix([x, y], z, P, "x"), String(text), { size, tone, anchor });
const frontText = (P, x, y, z, text, size, tone = "mid") => faceTextSvg(sideMatrix([x, y], z, P, "left"), String(text), { size, tone, anchor: "middle" });

/* ---------- Spindle board: held number on the raised back row, number to add on the front row ---------- */
function spindleBoard(svg) {
  const H = 440, XS = [-75, -25, 25, 75], R = 16, T = 4, RZ = 30, POST = 78, FY = 45, PEAK = RZ + POST + 3;
  const BASE = { x: -104, y: -26, w: 208, d: 105, r: 7 }, RISER = { x: -99, y: -22, w: 198, d: 44, r: 4 }, BH = 20;
  const P = fitProjection([...boxCorners(BASE, -BH - 5, 0), ...boxCorners(RISER, 0, PEAK + 12)], W, H, { pad: 16, azimuth: 66, elevation: 30 });
  const F = BASE.y + BASE.d;
  const still = [bench(P, BASE, BH)];
  still.push(S(slabOf(RISER, 0, 6, P, 5, 0.6), { tone: "mid" }), S(slabOf(insetPlan(RISER, 1.4), 6, RZ - 9, P, 5), { tone: "mid", crease: "none" }), S(slabOf(RISER, RZ - 3, 3, P, 5, 0.6), { tone: "mid" }));
  // recessed panels in the riser's face, one per spindle
  const face = RISER.y + RISER.d - 1.4;
  for (const x of XS) {
    const box = (w, z0, z1) => [[x - w, face, z0], [x + w, face, z0], [x + w, face, z1], [x - w, face, z1]].map((p, i) => (i ? "L" : "M") + iso(p, P).map((n) => n.toFixed(1)).join(" ")).join("") + "Z";
    still.push(L(box(19, 9, 24), { tone: "faint" }), D([[x - 16.6, face, 11.4], [x + 16.6, face, 11.4], [x - 16.6, face, 21.6], [x + 16.6, face, 21.6]].map((p) => iso(p, P)), { size: 0.45 }));
    const win = [[x - 9, F, -17.4], [x + 9, F, -17.4], [x + 9, F, -2.4], [x - 9, F, -2.4]].map((q) => iso(q, P).map((n) => n.toFixed(1)).join(" "));
    still.push(`<path class="win" d="M${win.join("L")}Z"/>`);
    still.push(D([[x - 12, F, -10], [x + 12, F, -10]].map((p) => iso(p, P)), { size: 0.5 }));
  }
  still.push(L(planOutline(insetPlan(RISER, 2.6), RZ, P), { tone: "faint" }));
  for (const [x, y] of corners(RISER, 6)) still.push(L(ring(x, y, 1.6, RZ, P, 12), { tone: "lo" }), D([iso([x, y, RZ], P)], { size: 0.45 }));
  const names = [1000, 100, 10, 1];
  XS.forEach((x, i) => still.push(topText(P, x, 74.5, 0, names[i], 8, "hi")));
  const seat = (x, y, z) => S(cylinder(x, y, 5.4, z, 1.8, P, 24), { tone: "mid" });
  const rod = (x, y, z0, z1) => S(cylinder(x, y, 1.7, z0, z1 - z0, P, 14), { tone: "mid" });
  const cap = (x, y, z) => S(cylinder(x, y, 2.5, z, 2, P, 14), { tone: "mid" });
  const disc = (x, y, z, h, lit, top) => S(cylinder(x, y, R, z, h, P, 36, h > 2 ? 0.5 : 0), { tone: "hi", lit, crease: "lo" }) + (top ? L(ring(x, y, R - 3.4, z + h, P, 36) + ring(x, y, 3.6, z + h, P, 18), { tone: "faint" }) : "");
  // one spindle with discs at given heights, painted bottom to top so the rod threads them
  const spindle = (x, y, z0, len, discs) => {
    const out = [seat(x, y, z0)]; let z = z0 + 1.8;
    discs.sort((a, b) => a.z - b.z).forEach((d, i) => { const end = z0 + len; if (d.z > z && z < end) out.push(rod(x, y, z, Math.min(d.z, end))); out.push(disc(x, y, d.z, d.h, d.lit, i === discs.length - 1 || discs[i + 1].z > d.z + d.h + 0.1)); z = d.z + d.h; });
    if (z < z0 + len) out.push(rod(x, y, z, z0 + len), cap(x, y, z0 + len));
    return out.join("");
  };
  const stack = (n, z0, lit, h = T) => Array.from({ length: n }, (_, i) => ({ z: z0 + 1.8 + i * h, h, lit }));
  svg.innerHTML = `<g>${still.join("")}</g><g></g>`;
  const live = svg.lastChild;
  return { draw({ a, b }, p) {
    const B = digitsOf(b); let hold = digitsOf(a);
    const k = Math.max(0, Math.ceil(p) - 1), f = p - k;
    for (let s = 1; s <= k; s++) hold = digitsOf(hold[0] * 1000 + hold[1] * 100 + hold[2] * 10 + hold[3] + B[s] * 10 ** (3 - s));
    const place = k + 1, rear = hold.map((n) => stack(n, RZ, false)), front = [0, 1, 2, 3].map((i) => (i < place ? [] : stack(B[i], 0, false)));
    const flying = [];
    let shown = hold.slice();
    if (f > 0) {
      const n = B[place], x = XS[place], lit = stack(n, 0, true);
      const carries = []; { const c = hold.slice(); c[place] += n; for (let i = place; i > 0 && c[i] > 9; i--) { carries.push(i); c[i] -= 10; c[i - 1] += 1; } }
      const g = carries.length ? f / 0.5 : f;
      const seatTop = RZ + hold[place] * T;
      if (g < 0.35) front[place] = lit.map((d) => ({ ...d, z: d.z + between(g, 0, 0.35) * PEAK }));
      else if (g < 0.62) { front[place] = []; const y = mix(FY, 0, between(g, 0.35, 0.62)); lit.forEach((d, i) => flying.push(disc(x, y, d.z + PEAK, T, true, i === n - 1))); }
      else { front[place] = []; rear[place].push(...lit.map((d) => ({ ...d, z: d.z + mix(PEAK, seatTop, between(g, 0.62, 1)) }))); }
      if (g >= 0.999) { shown = hold.slice(); shown[place] += n; }
      carries.forEach((from, i) => {
        const span = 0.5 / carries.length, c = (f - 0.5 - i * span) / span;
        if (c <= 0) return;
        const total = rear[from].length, keep = rear[from].slice(0, total - 10), base = RZ + 1.8 + keep.length * T;
        rear[from] = keep; const X = mix(XS[from], XS[from - 1], between(c, 0.3, 0.7)), h = mix(T, T / 10, between(c, 0.3, 0.7));
        const target = RZ + 1.8 + rear[from - 1].length * T;
        if (c >= 1) { rear[from - 1].push({ z: target, h: T, lit: true }); shown[from] -= 10; shown[from - 1] += 1; return; }
        const z = c < 0.3 ? mix(base, PEAK, between(c, 0, 0.3)) : c < 0.7 ? PEAK : mix(PEAK, target, between(c, 0.7, 1));
        const ten = Array.from({ length: 10 }, (_, j) => ({ z: z + j * h, h, lit: true }));
        if (c < 0.3) rear[from].push(...ten); else if (c < 0.7) ten.forEach((d, j) => flying.push(disc(X, 0, d.z, d.h, true, j === 9))); else rear[from - 1].push(...ten);
      });
    }
    const out = [];
    XS.forEach((x, i) => out.push(spindle(x, 0, RZ, POST, rear[i])));
    XS.forEach((x, i) => { if (i) out.push(spindle(x, FY, 0, 42, front[i])); });
    out.push(...flying);
    let lead = true;
    XS.forEach((x, i) => { if (shown[i]) lead = false; out.push(frontText(P, x, F, -14.4, shown[i], 12, lead && i < 3 ? "faint" : "hi")); });
    live.innerHTML = out.join("");
  } };
}

/* ---------- Measuring bench: number line from -100 to 1000 with a pointer carriage ---------- */
function measuringBench(svg) {
  const H = 330, U = 0.25, X = (n) => (n - 450) * U;
  const BASE = { x: -156, y: -40, w: 316, d: 106, r: 6 }, BH = 9;
  const P = fitProjection([...boxCorners(BASE, -BH - 5, 12)], W, H, { pad: 12, azimuth: 66, elevation: 38 });
  const still = [bench(P, BASE, BH)];
  const LEDGE = { x: -146, y: -34, w: 296, d: 14, r: 1.5 }, SHELF = { x: -146, y: -20, w: 296, d: 14, r: 1.5 }, RULE = { x: -146, y: -4, w: 296, d: 17, r: 1 };
  still.push(S(slabOf(LEDGE, 0, 7, P, 3, 0.4), { tone: "mid" }), S(slabOf(SHELF, 0, 1.4, P, 3), { tone: "lo" }));
  still.push(S(slabOf(RULE, 0, 1, P, 3), { tone: "mid", crease: "none" }));
  const minor = [], major = [];
  for (let n = -100; n <= 1000; n += 20) (n % 100 === 0 ? major : minor).push(lineY(P, X(n), RULE.y, RULE.y + (n % 100 === 0 ? 5 : 3.2), 1));
  still.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "hi" }));
  for (let n = 0; n <= 1000; n += 100) still.push(topText(P, X(n), RULE.y + 14.6, 1, n, 7.6, "hi"));
  const RAILS = [28, 50];
  for (const y of RAILS) {
    still.push(S(slabOf({ x: -134, y, w: 268, d: 5, r: 1 }, 0, 4, P, 3, 0.4), { tone: "mid" }));
    still.push(D(Array.from({ length: 9 }, (_, i) => iso([-124 + i * 31, y + 2.5, 4], P)), { size: 0.45 }));
  }
  const stop = (x) => S(slabOf({ x, y: 25, w: 6, d: 33, r: 1.2 }, 0, 8, P, 3, 0.5), { tone: "mid" }) + D([iso([x + 3, 29, 8], P), iso([x + 3, 54, 8], P)], { size: 0.5 }) + L(ring(x + 3, 41.5, 1.7, 8, P, 12), { tone: "lo" });
  still.push(stop(-140));
  const screw = S(slabOf({ x: -134, y: 40, w: 268, d: 3, r: 1.2 }, 4, 3, P, 3), { tone: "mid", crease: "none" }) + L(Array.from({ length: 66 }, (_, i) => lineY(P, -132 + i * 4, 40.4, 42.6, 7)).join(""), { tone: "lo" });
  still.push(screw);
  svg.innerHTML = `<g>${still.join("")}</g><g></g><g>${stop(134)}</g>`;
  const live = svg.children[1];
  const bar = (from, to, y, z, lit, text) => {
    const x0 = X(Math.min(from, to)), w = Math.abs(to - from) * U; if (w < 0.05) return "";
    const plan = { x: x0, y, w, d: 11, r: Math.min(0.8, w / 3) };
    return S(slabOf(plan, z, 6, P, 3, w > 3 ? 0.4 : 0), { tone: "hi", lit, crease: "lo" }) + (w > String(text).length * 5.4 + 2 ? topText(P, x0 + w / 2, y + 8.6, z + 6, text, 8, "hi") : "");
  };
  const sled = (x) => {
    const out = [], plan = { x: x - 12, y: 25, w: 24, d: 33, r: 2.4 };
    out.push(S(slabOf({ x: x - 0.9, y: -21, w: 1.8, d: 50, r: 0.5 }, 9, 1.6, P, 2), { tone: "hi", lit: true }));
    out.push(S(slabOf(plan, 4, 6, P, 4, 0.6), { tone: "hi", crease: "lo" }), L(planOutline(insetPlan(plan, 2.4), 10, P), { tone: "faint" }));
    out.push(S(slabOf({ x: x - 4.5, y: 26.5, w: 9, d: 8, r: 1 }, 10, 2.4, P, 3, 0.4), { tone: "hi", lit: true }), D([iso([x - 2.6, 30.5, 12.4], P), iso([x + 2.6, 30.5, 12.4], P)], { size: 0.5 }));
    out.push(D([[-9, 55], [9, 55], [-9, 28], [9, 28]].map(([dx, y]) => iso([x + dx, y, 10], P)), { size: 0.5 }));
    out.push(S(cylinder(x, 46, 5.6, 10, 5, P, 28, 0.4), { tone: "hi", crease: "lo" }), L(knurl(x, 46, 5.6, 10, 15, 30, P), { tone: "lo" }), L(ring(x, 46, 3.6, 15, P, 20), { tone: "faint" }));
    return out.join("");
  };
  return { draw({ a, b, mode }, p) {
    const m = subModel({ a, b, mode }), n = m.steps.length, out = [];
    const k = Math.max(0, Math.ceil(p) - 1), f = ease(p - k);
    const at = mix(m.steps[k].from, m.steps[k].hold, f);
    // back ledge: what was taken away; front shelf: the amount the problem asks for
    const taken = m.steps.map((s, i) => (s.by < 0 && (i < k || (i === k && f > 0)) ? bar(s.from, i < k ? s.hold : at, -33, 7, i === k, -s.by) : ""));
    out.push(taken.reverse().join(""));
    if (mode !== "split" && k === 1 && f > 0) out.push(bar(m.steps[1].from, at, -19, 1.4, true, m.gap));
    out.push(bar(a - b, a, -19, 1.4, false, b));
    out.push(sled(X(at)));
    live.innerHTML = out.join("");
    return at;
  } };
}

/* ---------- Counting tray: one lane per bag, a bridge that counts what it has passed ---------- */
function countingTray(svg, { bays, slots, slot }) {
  const H = 400, ROW = 12, DEEP = 9 * ROW, GAP = 5;
  const starts = []; let w = 0; bays.forEach((_, i) => { starts.push(w); w += slots[i] * slot + GAP; }); w -= GAP;
  const BASE = { x: -20, y: -20, w: w + 40, d: DEEP + 50, r: 7 }, BH = 9;
  const P = fitProjection([...boxCorners(BASE, -BH - 5, 0), [w / 2, -12, 20]], W, H, { pad: 14, azimuth: bays.length > 2 ? 66 : 62, elevation: 42 });
  const still = [bench(P, BASE, BH)];
  still.push(S(slabOf({ x: -6, y: -4, w: w + 12, d: DEEP + 8, r: 2 }, 0, 1.2, P, 3, 0.3), { tone: "mid" }));
  const lanes = [], wells = [];
  bays.forEach((_, i) => {
    const plan = { x: starts[i], y: 0, w: slots[i] * slot, d: DEEP, r: 0.6 };
    lanes.push(planOutline(plan, 1.2, P, 2));
    for (let r = 1; r < 9; r++) lanes.push(lineX(P, plan.x, plan.x + plan.w, r * ROW, 1.2));
    for (let r = 0; r < 9; r++) for (let c = 0; c < slots[i]; c++) wells.push(iso([plan.x + (c + 0.5) * slot, (r + 0.5) * ROW, 1.2], P));
  });
  still.push(L(lanes.join(""), { tone: "faint" }), D(wells, { size: 0.5, tone: "lo" }));
  const railY = [-14, DEEP + 22];
  for (const y of railY) still.push(S(slabOf({ x: -14, y: y - 2, w: w + 28, d: 4, r: 1 }, 0, 2, P, 3, 0.3), { tone: "mid" }), D(Array.from({ length: 7 }, (_, i) => iso([-8 + (i * (w + 16)) / 6, y, 2], P)), { size: 0.45 }));
  bays.forEach((v, i) => still.push(topText(P, starts[i] + (slots[i] * slot) / 2, DEEP + 16, 0, v, 10, "hi")));
  const piece = (value, x, y) => {
    const s = slot * 0.4;
    if (value === 100) return S(slabOf({ x: x - s, y: y - 4.4, w: s * 2, d: 8.8, r: 0.8 }, 1.2, 5, P, 2, 0.5), { tone: "hi", crease: "lo" }) + L(planOutline({ x: x - s + 1.4, y: y - 3, w: s * 2 - 2.8, d: 6, r: 0.4 }, 6.2, P, 2), { tone: "faint" });
    if (value === 10) return S(slabOf({ x: x - s, y: y - 4.4, w: s * 2, d: 8.8, r: 0.8 }, 1.2, 2.4, P, 2, 0.4), { tone: "hi", crease: "lo" }) + L(lineX(P, x - s, x + s, y - 1.5, 3.6) + lineX(P, x - s, x + s, y + 1.5, 3.6), { tone: "faint" });
    return S(cylinder(x, y, s, 1.2, 1.3, P, 20), { tone: "hi", crease: "lo" }) + L(ring(x, y, s * 0.62, 2.5, P, 14), { tone: "faint" });
  };
  const hole = (x, y) => `<path class="owed" d="${ring(x, y, slot * 0.4, 1.2, P, 20)}"/>` + L(lineOnTop([x - slot * 0.2, y], [x + slot * 0.2, y], 1.2, P), { tone: "red", free: true });
  const bridge = () => {
    const out = [], [y0, y1] = railY;
    for (const y of [y0, y1]) out.push(S(slabOf({ x: -4, y: y - 4, w: 8, d: 8, r: 1.2 }, 2, 3, P, 3, 0.4), { tone: "hi" }), S(slabOf({ x: -2, y: y - 2.4, w: 4, d: 4.8, r: 0.8 }, 5, 11, P, 3), { tone: "hi", crease: "none" }));
    out.push(S(slabOf({ x: -2.4, y: y0 - 5, w: 4.8, d: y1 - y0 + 10, r: 1.4 }, 16, 4, P, 4, 0.5), { tone: "hi", lit: true }));
    out.push(D([y0, y1].flatMap((y) => [iso([0, y - 2, 20], P), iso([0, y + 2, 20], P)]), { size: 0.5 }));
    out.push(S(cylinder(0, (y0 + y1) / 2, 4, 20, 3, P, 24, 0.3), { tone: "hi", crease: "lo" }), L(knurl(0, (y0 + y1) / 2, 4, 20, 23, 22, P), { tone: "lo" }));
    return out.join("");
  };
  svg.innerHTML = `<g>${still.join("")}</g><g></g><g></g>`;
  const cols = svg.children[1], gantry = svg.children[2]; gantry.innerHTML = bridge();
  let key = "", list = [];
  const build = (n, m, mode) => {
    const d = digitsOf(n), up = Math.ceil(n / 10);
    list = [];
    bays.forEach((value, i) => {
      const place = 3 - Math.log10(value), round = mode === "round";
      const count = round ? (value === 10 ? up : up * 10 - n) : d[place];
      const owed = round && value === 1;
      for (let c = 0; c < count; c++) {
        const x = starts[i] + (c + 0.5) * slot;
        let html = ""; for (let r = 0; r < m; r++) html += owed ? hole(x, (r + 0.5) * ROW) : piece(value, x, (r + 0.5) * ROW);
        list.push({ x, by: (owed ? -1 : 1) * value * m, html: `<g class="m${value}">${html}</g>` });
      }
    });
    cols.innerHTML = list.map((c) => c.html).join("");
    list.forEach((c, i) => (c.el = cols.children[i]));
  };
  const stops = [-9, ...bays.map((_, i) => starts[i] + slots[i] * slot + (i < bays.length - 1 ? GAP / 2 : 8))];
  return { draw({ n, m, mode }, p) {
    const now = [n, m, mode].join();
    if (now !== key) { gantry.remove(); build(n, m, mode); key = now; svg.append(gantry); }
    const k = Math.min(bays.length - 1, Math.floor(p)), x = mix(stops[k], stops[k + 1], p >= bays.length ? 1 : p - k);
    gantry.setAttribute("transform", translateAlong(P, [x, 0, 0]));
    let total = 0, next = null;
    for (const c of list) { const done = c.x < x; c.el.toggleAttribute("data-counted", done); if (done) total += c.by; else if (!next) next = c.el; }
    if (gantry.nextSibling !== next || gantry.parentNode !== (next ? cols : svg)) (next ? cols : svg).insertBefore(gantry, next);
    return total;
  } };
}

/* ---------- Cutting table: a square board, a strip that swings round, and the corner left over ---------- */
function cuttingTable(svg) {
  const H = 430, U = 1.2, TH = 7;
  const BASE = { x: -24, y: -24, w: 172, d: 164, r: 7 }, BH = 10;
  const P = fitProjection([...boxCorners(BASE, -BH - 5, 0), [0, 0, 16]], W, H, { pad: 14, azimuth: 45, elevation: 38 });
  const still = [bench(P, BASE, BH)];
  const RX = { x: -2, y: -17, w: 136, d: 14, r: 1 }, RY = { x: -17, y: -2, w: 14, d: 124, r: 1 };
  const minor = [], major = [];
  still.push(S(slabOf(RX, 0, 1.2, P, 3), { tone: "mid", crease: "lo" }), S(slabOf(RY, 0, 1.2, P, 3), { tone: "mid", crease: "lo" }));
  for (let n = 0; n <= 110; n += 2) (n % 10 ? minor : major).push(lineY(P, n * U, -3, n % 10 ? -4.8 : -6.2, 1.2));
  for (let n = 0; n <= 100; n += 2) (n % 10 ? minor : major).push(lineX(P, -3, n % 10 ? -4.8 : -6.2, n * U, 1.2));
  still.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "hi" }));
  for (let n = 20; n <= 100; n += 20) still.push(topText(P, n * U, -8.4, 1.2, n, 6.4, "hi"), faceTextSvg(topMatrix([-8.4, n * U], 1.2, P, "y"), String(n), { size: 6.4, tone: "hi", anchor: "middle" }));
  still.push(D([iso([0, -15, 1.2], P), iso([132, -15, 1.2], P), iso([-15, 0, 1.2], P), iso([-15, 120, 1.2], P)], { size: 0.5 }));
  const mat = [planOutline({ x: 0, y: 0, w: 110 * U, d: 100 * U, r: 0 }, 0, P, 1)];
  for (let g = 10; g < 110; g += 10) mat.push(lineY(P, g * U, 0, 100 * U, 0));
  for (let g = 10; g < 100; g += 10) mat.push(lineX(P, 0, 110 * U, g * U, 0));
  still.push(L(mat.join(""), { tone: "faint" }));
  svg.innerHTML = `<g>${still.join("")}</g><g></g>`;
  const live = svg.lastChild;
  // a rectangular board piece turned by `turn` about its centre, with a line every ten units
  const board = (cx, cy, w, d, z, turn, lit, offX, offY) => {
    const c = Math.cos(turn), s = Math.sin(turn), at = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    const lines = [];
    for (let g = Math.ceil(offX / 10) * 10; g < offX + w / U - 0.01; g += 10) { const x = (g - offX) * U - w / 2; if (x > -w / 2 + 0.05) lines.push(lineOnTop(at(x, -d / 2), at(x, d / 2), z + TH, P)); }
    for (let g = Math.ceil(offY / 10) * 10; g < offY + d / U - 0.01; g += 10) { const y = (g - offY) * U - d / 2; if (y > -d / 2 + 0.05) lines.push(lineOnTop(at(-w / 2, y), at(w / 2, y), z + TH, P)); }
    const ringPts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => at(x, y));
    return S(extrude(ringPts, z, TH, P, { bevel: 0 }), { tone: "hi", lit, crease: "lo", inner: L(lines.join(""), { tone: "faint" }) });
  };
  const cursorX = (n) => S(slabOf({ x: n * U - 1.6, y: -19, w: 3.2, d: 5.4, r: 0.8 }, 1.2, 4, P, 2, 0.3), { tone: "hi", lit: true });
  const cursorY = (n) => S(slabOf({ x: -19, y: n * U - 1.6, w: 5.4, d: 3.2, r: 0.8 }, 1.2, 4, P, 2, 0.3), { tone: "hi", lit: true });
  return { draw({ n, d }, p) {
    const lo = n - d, f = clamp01(p), g = ease(p - 1), out = [];
    const swing = between(f, 0.2, 0.8), lift = 16 * (between(f, 0, 0.22) - between(f, 0.78, 1));
    const A = n * U, B = lo * U, q = d * U;
    out.push(cursorX(n + d * swing), cursorY(n - d * swing));
    out.push(board(A / 2, B / 2, A, B, 0, 0, false, 0, 0));
    const cx = mix(B / 2, A + q / 2, swing), cy = mix(B + q / 2, B / 2, swing) + Math.sin(swing * Math.PI) * 26;
    const strip = board(cx, cy, B, q, lift, (-swing * Math.PI) / 2, p > 0 && p <= 1, 0, 0);
    const away = 7 * between(f, 0, 0.3) * (1 - g);
    const corner = board(B + q / 2, B + q / 2 + away, q, q, 0, 0, p > 1, 0, 0);
    out.push(lift > 0.01 ? corner + strip : strip + corner);
    live.innerHTML = out.join("");
  } };
}
