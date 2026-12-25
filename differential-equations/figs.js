// The three machines. Each one is drawn from the same numbers the equations use.
const Figs = (() => {
  const S = (p, o) => K.solidSvg(p, o), L = (d, o) => K.lineSvg(d, o), D = (p, o) => K.dotsSvg(p, o);
  const el = (root, name) => root.querySelector(`[data-part="${name}"]`);
  const pathOf = (pts, P, close) => pts.map((p, i) => { const [x, y] = K.iso(p, P); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join('') + (close ? 'Z' : '');
  const near = (P) => (a, b) => K.depthOf([a[0], a[1], 0], P) - K.depthOf([b[0], b[1], 0], P);

  // outline of the smallest convex shape around some screen points
  function hullPath(pts) {
    const q = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    return 'M' + [...half(q), ...half(q.reverse())].map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  }
  function base(PL, P, { h = 10, foot = 6, inset = 18, ruler = 0 } = {}) {
    const at = (p) => K.iso(p, P), o = [`<path class="iso-halo" d="${K.haloOf(PL, -h - foot, h, P)}"/>`];
    for (const [x, y] of K.corners(PL, inset).sort(near(P))) {
      o.push(S(K.cylinder(x, y, 8, -h - foot, 2, P, 28), { tone: 'lo' }), S(K.cylinder(x, y, 5.6, -h - foot + 2, foot - 2, P, 28), { tone: 'mid' }));
    }
    o.push(S(K.slabOf(PL, -h, h, P, 8, 1.6), { tone: 'mid', inner: L(K.sideSeam(PL, -h + 3, P, 8), { tone: 'faint' }) }));
    o.push(L(K.planOutline(K.insetPlan(PL, 4), 0, P), { tone: 'lo' }));
    const sc = K.corners(PL, 11);
    o.push(L(sc.map(([x, y]) => K.ring(x, y, 2.2, 0, P, 16)).join(''), { tone: 'mid' }), D(sc.map(([x, y]) => at([x, y, 0])), { size: .7 }));
    {
      const st = { x: PL.x + 26, y: PL.y + PL.d - 14, w: (ruler || PL.w - 52), d: 7, r: 1 };
      o.push(S(K.slabOf(st, 0, .8, P, 3), { tone: 'lo' }));
      const t = K.topTicks(st.x + 4, st.x + st.w - 4, 4, 5, st.y, .8, [2.2, 4.2], P);
      o.push(L(t.minor, { tone: 'lo' }), L(t.major, { tone: 'mid' }));
    }
    return o.join('');
  }
  const bolt = (x, y, z, r, P) => S(K.cylinder(x, y, r, z, r * .7, P, 6), { tone: 'mid' }) + L(K.ring(x, y, r * .5, z + r * .7, P, 12), { tone: 'lo' });

  /* ---------- 1. Oscillator with a pen recorder: m y'' + b y' + k y = F cos(wt) ---------- */
  function rig(host) {
    const PL = { x: -196, y: -50, w: 264, d: 100, r: 9 }, Z0 = 60, U = 10;
    const P = K.fitProjection([...K.boxCorners(PL, -16, 0), [0, 0, 204], [-190, 0, 96]], 640, 600, { pad: 20, azimuth: 60 });
    const at = (p) => K.iso(p, P);
    const PAPER = { x0: -176, x1: -52, z0: 36, z1: 84, y: 14 }, PENX = -58, SPEED = 14;
    const recBox = { x: -190, y: -24, w: 148, d: 50, r: 4 };
    const o = [base(PL, P)];
    // recorder housing
    o.push(S(K.slabOf(recBox, 0, 24, P, 5, 1), { tone: 'mid', inner: L(K.sideSeam(recBox, 4, P, 5) + K.sideSeam(recBox, 20, P, 5), { tone: 'faint' }) }));
    o.push(L(K.planOutline(K.insetPlan(recBox, 3), 24, P), { tone: 'faint' }));
    // vents and a name plate on the front of the housing
    const fy = recBox.y + recBox.d;
    for (let i = 0; i < 9; i++) o.push(L(pathOf([[-180 + i * 5, fy, 8], [-180 + i * 5, fy, 16], [-178 + i * 5, fy, 16], [-178 + i * 5, fy, 8]], P, true), { tone: 'lo' }));
    o.push(L(pathOf([[-128, fy, 8], [-96, fy, 8], [-96, fy, 16], [-128, fy, 16]], P, true), { tone: 'mid' }));
    o.push(D([[-126, fy, 12], [-98, fy, 12]].map(at), { size: .6 }));
    o.push(K.faceTextSvg(K.sideMatrix([-112, fy], 10.6, P, 'left'), "y(t)", { size: 5, tone: 'hi', anchor: 'middle' }));
    // speed knob
    o.push(L(K.sideRing([-74, fy, 12], 6, 'y', P) + K.sideRing([-74, fy, 12], 4, 'y', P), { tone: 'mid' }), L(pathOf([[-74, fy, 12], [-74, fy, 16]], P), { tone: 'hi' }), D([at([-74, fy, 12])], { size: .8, tone: 'hi' }));
    o.push(L([-58, -50].map((x) => K.sideRing([x, fy, 12], 2, 'y', P)).join(''), { tone: 'mid' }));
    // back frame, rollers and paper
    const back = { x: -168, y: 2, w: 108, d: 5, r: 1 };
    o.push(S(K.slabOf(back, 24, 66, P, 2, .5), { tone: 'mid' }));
    const roller = (x) => {
      const y = 8, r = 6, q = [];
      q.push(S(K.cylinder(x, y, 7.6, 24, 3, P, 28), { tone: 'mid' }), S(K.cylinder(x, y, 2.4, 27, 5, P, 16), { tone: 'mid' }));
      q.push(S(K.cylinder(x, y, 7.4, 32, 3, P, 28), { tone: 'mid' }), S(K.cylinder(x, y, r, 35, 50, P, 32), { tone: 'hi' }));
      q.push(S(K.cylinder(x, y, 7.4, 85, 3, P, 28), { tone: 'mid' }), S(K.cylinder(x, y, 4.6, 88, 6, P, 24), { tone: 'mid' }), L(K.knurl(x, y, 4.6, 88, 94, 26, P), { tone: 'lo' }), D([at([x, y, 94])], { size: .8 }));
      return q.join('');
    };
    o.push(roller(PAPER.x0));
    const q = (x0, x1) => [[x0, PAPER.y, PAPER.z0], [x1, PAPER.y, PAPER.z0], [x1, PAPER.y, PAPER.z1], [x0, PAPER.y, PAPER.z1]];
    o.push(roller(PAPER.x1));
    o.push(`<path class="paper" d="${pathOf(q(PAPER.x0, PAPER.x1), P, true)}"/>`);
    let h = ''; for (let z = -20; z <= 20; z += 5) h += pathOf([[PAPER.x0, PAPER.y, Z0 + z], [PAPER.x1, PAPER.y, Z0 + z]], P);
    o.push(`<path class="paper-grid" d="${h}"/><path class="paper-grid" data-part="times"/><path class="paper-zero" d="${pathOf([[PAPER.x0, PAPER.y, Z0], [PAPER.x1, PAPER.y, Z0]], P)}"/>`);
    o.push(`<path class="trace" data-part="trace"/>`);
    // rig: footings, far post, dashpot
    const post = (x) => {
      const p = [];
      p.push(S(K.slabOf({ x: x - 9, y: -11, w: 18, d: 22, r: 2 }, 0, 4, P, 4, .5), { tone: 'mid' }));
      for (const [bx, by] of [[x - 5.5, -7.5], [x + 5.5, -7.5], [x - 5.5, 7.5], [x + 5.5, 7.5]].sort(near(P))) p.push(bolt(bx, by, 4, 1.5, P));
      p.push(S(K.cylinder(x, 0, 5.4, 4, 5, P, 28), { tone: 'mid' }), S(K.cylinder(x, 0, 3.4, 9, 141, P, 28), { tone: 'mid', inner: L([40, 110].map((z) => K.sideArc(x, 0, 3.4, z, P, 16)).join(''), { tone: 'faint' }) }));
      return p.join('');
    };
    o.push(post(-32));
    // scale post with end stops, behind the mass
    const sc = { x: 42, y: -22, w: 10, d: 4, r: .6 };
    o.push(S(K.slabOf({ x: 38, y: -28, w: 18, d: 16, r: 2 }, 0, 4, P, 3, .5), { tone: 'mid' }), S(K.slabOf(sc, 4, 90, P, 2, .4), { tone: 'mid' }));
   
    let mn = '', mj = ''; for (let i = -20; i <= 20; i++) { const z = Z0 + i, big = i % 5 === 0; const d = pathOf([[sc.x, sc.y + sc.d, z], [sc.x + (big ? 5 : 2.6), sc.y + sc.d, z]], P); if (big) mj += d; else mn += d; }
    o.push(L(mn, { tone: 'lo' }), L(mj, { tone: 'mid' }));
    // dashpot
    o.push(S(K.cylinder(0, 0, 14, 0, 3, P, 36), { tone: 'mid' }));
    o.push(D([0, 1, 2, 3, 4, 5].map((i) => at([11.6 * Math.cos(i * Math.PI / 3), 11.6 * Math.sin(i * Math.PI / 3), 3])), { size: .7 }));
    o.push(S(K.cylinder(0, 0, 9, 3, 25, P, 36), { tone: 'hi', inner: L(K.sideArc(0, 0, 9, 7, P, 24) + K.sideArc(0, 0, 9, 24, P, 24), { tone: 'faint' }) }));
    o.push(S(K.cylinder(0, 0, 10.4, 28, 5, P, 36), { tone: 'mid', inner: L(K.knurl(0, 0, 10.4, 28, 33, 40, P), { tone: 'lo' }) }));
    o.push(L(K.ring(0, 0, 3.2, 33, P, 20), { tone: 'mid' }));
    o.push(`<g data-part="prod"></g>`);
    // valve that sets b
    o.push(S(K.slabOf({ x: 9, y: 6, w: 13, d: 13, r: 1.5 }, 0, 14, P, 3, .5), { tone: 'mid' }), S(K.cylinder(15.5, 12.5, 2, 14, 4, P, 16), { tone: 'mid' }), S(K.cylinder(15.5, 12.5, 6, 18, 4, P, 28), { tone: 'hi' }), L(K.knurl(15.5, 12.5, 6, 18, 22, 30, P), { tone: 'lo' }));
    o.push(`<path class="iso-line" data-tone="lit" data-free="true" data-part="valve" style="stroke-width:1.6"/>`);
    // everything that rides on the mass
    o.push(`<g data-part="low"></g><g data-part="spring"></g>`);
    o.push(post(32));
    // crossbeam, guide, driver
    const beam = { x: -44, y: -8, w: 88, d: 16, r: 2 };
    const top = [];
    top.push(S(K.slabOf(beam, 150, 8, P, 3, .6), { tone: 'mid', inner: L(K.sideSeam(beam, 152, P, 3), { tone: 'faint' }) }));
    top.push([-32, 32].map((x) => bolt(x, 0, 158, 3.4, P)).join(''), D([-40, 40].flatMap((x) => [at([x, -4, 158]), at([x, 4, 158])]), { size: .7 }));
    // motor and wheel stand behind the rod
    const W = { x: 0, y: -4, z: 184, r: 16 };
    top.push(S(K.slabOf({ x: -9, y: -8, w: 18, d: 3, r: .8 }, 158, 22, P, 2, .4), { tone: 'mid' }));

    const disc = (y, r) => { const pts = []; for (let i = 0; i < 64; i++) { const a = i * Math.PI / 32; pts.push([W.x + r * Math.cos(a), y, W.z + r * Math.sin(a)]); } return pts; };
    top.push(`<path class="wheel-side" d="${hullPath([...disc(W.y - 4, W.r), ...disc(W.y, W.r)].map(at))}"/><path class="wheel-face" d="${pathOf(disc(W.y, W.r), P, true)}"/>`);
    let wt = ''; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, r0 = W.r - (i % 3 ? 1.6 : 3); wt += pathOf([[W.x + r0 * Math.cos(a), W.y, W.z + r0 * Math.sin(a)], [W.x + W.r * Math.cos(a), W.y, W.z + W.r * Math.sin(a)]], P); }
    top.push(L(wt, { tone: 'lo' }), `<path class="iso-line" data-tone="mid" data-part="spokes"/>`);
    top.push(`<g data-part="yoke"></g>`);
    o.push(`<g data-part="topset">${top.join('')}</g>`);
    // pen arm is nearest of all
    o.push(`<g data-part="arm"></g>`);
    host.innerHTML = K.figureSvg({ width: 640, height: 600, label: tr('A test rig. A stack of weights hangs from a spring between two posts, with an oil damper below it. A wheel at the top moves the upper end of the spring. An arm carries a pen that draws the height of the weights on moving paper.'), body: o.join('') });
    const part = Object.fromEntries(['times', 'trace', 'prod', 'valve', 'low', 'spring', 'spokes', 'yoke', 'arm'].map((n) => [n, el(host, n)]));
    // moving groups that keep their shape
    part.arm.innerHTML = (() => {
      const a = [];
      a.push(S(K.slabOf({ x: -8, y: 13, w: 16, d: 9, r: 1.4 }, Z0 - 4, 7, P, 3, .5), { tone: 'mid' }), D([[-4, 17.5], [4, 17.5]].map(([x, y]) => at([x, y, Z0 + 3])), { size: .8 }));
      a.push(S(K.slabOf({ x: PENX - 2, y: 18, w: 50 - 2 + 4, d: 3, r: .8 }, Z0 - 1.5, 3, P, 2, .3), { tone: 'hi', lit: true }));
      a.push(S(K.slabOf({ x: PENX - 3, y: 16.5, w: 6, d: 6, r: 1 }, Z0 - 3, 6, P, 3, .4), { tone: 'hi', lit: true }), D([at([PENX, 19.5, Z0 + 3])], { size: 1, tone: 'hi' }));
      const [px, py] = at([PENX, PAPER.y, Z0]);
      a.unshift(`<circle class="pen" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.6"/>`);
      return a.join('');
    })();
    let discs = -1;
    function lowArt(n) {
      const a = [];
      const plate = { x: -14, y: -14, w: 28, d: 28, r: 3 };
      a.push(S(K.slabOf({ x: 4, y: -16.6, w: 42, d: 2.6, r: .6 }, Z0 - 1, 2, P, 2), { tone: 'hi', lit: true }));
      a.push(S(K.slabOf(plate, Z0 - 4, 5, P, 4, .6), { tone: 'mid' }));
      for (let i = 0; i < n; i++) a.push(S(K.cylinder(0, 0, 13, Z0 + 1 + i * 3, 3, P, 44), { tone: 'hi' }));
      const zt = Z0 + 1 + n * 3;
      a.push(L(K.ring(0, 0, 9.6, zt, P, 36), { tone: 'faint' }), D([0, 1, 2, 3].map((i) => at([7.4 * Math.cos(i * Math.PI / 2 + .6), 7.4 * Math.sin(i * Math.PI / 2 + .6), zt])), { size: .8 }));
      a.push(S(K.cylinder(0, 0, 4, zt, 2.4, P, 6), { tone: 'mid' }), S(K.cylinder(0, 0, 1.5, zt + 2.4, Z0 + 32 - zt - 2.4, P, 14), { tone: 'mid' }));
      return a.join('');
    }
    function springSvg(z0, z1, k) {
      const N = 8, R = 8, a = K.towardViewer(P), th = 2.2 * Math.pow(k / 6, .25), segs = [], n = N * 28;
      let cur = null;
      for (let i = 0; i <= n; i++) {
        const u = i / n, ang = u * N * 2 * Math.PI, end = Math.min(1, Math.min(u, 1 - u) * 14), r = R * end;
        const p = [r * Math.cos(ang), r * Math.sin(ang), z0 + (z1 - z0) * (.06 + .88 * u)], f = p[0] * a[0] + p[1] * a[1] >= 0;
        if (!cur || cur.f !== f) { const prev = cur && cur.pts.at(-1); cur = { f, pts: prev ? [prev] : [] }; segs.push(cur); }
        cur.pts.push(p);
      }
      const draw = (f) => { const d = segs.filter((s) => s.f === f).map((s) => pathOf(s.pts, P)).join(''); return `<path class="wire-edge" d="${d}" style="stroke-width:${(th + 1.7).toFixed(2)}"/><path class="wire-core" data-f="${f}" d="${d}" style="stroke-width:${th.toFixed(2)}"/>`; };
      const hook = pathOf([[0, 0, z0], [0, 0, z0 + (z1 - z0) * .06]], P) + pathOf([[0, 0, z1 - (z1 - z0) * .06], [0, 0, z1]], P);
      return `<path class="wire-edge" d="${hook}" style="stroke-width:${(th + 1.7).toFixed(2)}"/><path class="wire-core" d="${hook}" style="stroke-width:${th.toFixed(2)}"/>` + draw(false) + draw(true);
    }
    const hist = [];
    return {
      reset() { hist.length = 0; },
      set({ m, b, k, y, s, F, phase, t }) {
        const n = Math.round(m / .5);
        if (n !== discs) { discs = n; part.low.innerHTML = lowArt(n); }
        const lim = Math.max(-1.8, Math.min(1.8, y)), dz = lim * U, sz = Math.max(-1.2, Math.min(1.2, s)) * U;
        const mv = K.translateAlong(P, [0, 0, dz]);
        part.low.setAttribute('transform', mv); part.arm.setAttribute('transform', mv);
        part.prod.innerHTML = S(K.cylinder(0, 0, 2.2, 33, Z0 - 4 + dz - 33, P, 18), { tone: 'hi' }) + S(K.cylinder(0, 0, 3.6, Z0 - 7 + dz, 3, P, 6), { tone: 'mid' });
        const za = 140 + sz;
        part.spring.innerHTML = springSvg(Z0 + 32 + dz, za - 3, k) + S(K.cylinder(0, 0, 3, za - 3, 3, P, 20), { tone: 'mid' }) + (150 > za ? S(K.cylinder(0, 0, 1.8, za, 150 - za, P, 14), { tone: 'mid' }) : '');
        const a = b / 8 * 4.7 - 2.35 + Math.PI / 2;
        part.valve.setAttribute('d', pathOf([[15.5, 12.5, 22], [15.5 + 5.4 * Math.cos(a), 12.5 + 5.4 * Math.sin(a), 22]], P));
        // wheel, crank pin and slotted yoke: the pin height is s(t)
        const r = F / k * U, px = W.x + r * Math.sin(phase), pz = W.z + r * Math.cos(phase);
        let sp = ''; for (let i = 0; i < 4; i++) { const q = phase + i * Math.PI / 2; sp += pathOf([[W.x + 3 * Math.sin(q), W.y, W.z + 3 * Math.cos(q)], [W.x + 12.6 * Math.sin(q), W.y, W.z + 12.6 * Math.cos(q)]], P); }
        part.spokes.setAttribute('d', sp + pathOf(disc(W.y, 3), P, true) + pathOf(disc(W.y, 12.6), P, true));
        const [cx, cy] = at([px, 1, pz]);
        const bar = (z, h) => S(K.slabOf({ x: -17, y: -1.5, w: 34, d: 3, r: .8 }, z, h, P, 2, .3), { tone: 'hi' });
        part.yoke.innerHTML = S(K.cylinder(0, 0, 4, 158, 5, P, 24), { tone: 'mid' }) + S(K.cylinder(0, 0, 1.8, 163, Math.max(.1, W.z + sz - 5 - 163), P, 14), { tone: 'mid' }) + bar(W.z + sz - 5, 2.4)
          + S(K.slabOf({ x: -17, y: -1.5, w: 2.4, d: 3, r: .4 }, W.z + sz - 2.6, 5.2, P, 2), { tone: 'hi' })
          + `<circle class="pin" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.4"/>`
          + S(K.slabOf({ x: 14.6, y: -1.5, w: 2.4, d: 3, r: .4 }, W.z + sz - 2.6, 5.2, P, 2), { tone: 'hi' }) + bar(W.z + sz + 2.6, 2.4);
        hist.push([t, lim]);
        const span = (PENX - PAPER.x0) / SPEED;
        while (hist.length && t - hist[0][0] > span) hist.shift();
        part.trace.setAttribute('d', hist.length > 1 ? pathOf(hist.map(([tt, yy]) => [PENX - (t - tt) * SPEED, PAPER.y, Z0 + yy * U]), P) : '');
        let g = ''; for (let i = Math.ceil(t - span - 1); i <= t + 1; i++) { const x = PENX - (t - i) * SPEED; if (x > PAPER.x0 && x < PAPER.x1) g += pathOf([[x, PAPER.y, PAPER.z0], [x, PAPER.y, PAPER.z1]], P); }
        part.times.setAttribute('d', g);
      },
    };
  }

  /* ---------- 2. Stirred salt tank: S' = r c - (r/V) S ---------- */
  function tank(host) {
    const PL = { x: -120, y: -62, w: 240, d: 124, r: 9 }, T = { x: -46, y: -36, w: 92, d: 72, r: 5 };
    const P = K.fitProjection([...K.boxCorners(PL, -16, 0), [-46, 0, 152], [46, 0, 152]], 640, 540, { pad: 18, azimuth: 52 });
    const at = (p) => K.iso(p, P), Z = 8, H = 84;
    const o = [base(PL, P, { ruler: 140 })];
    // feed column on the far left
    o.push(S(K.slabOf({ x: -108, y: -20, w: 30, d: 40, r: 3 }, 0, 5, P, 4, .6), { tone: 'mid' }));
    for (const [x, y] of [[-104, -15], [-82, -15], [-104, 15], [-82, 15]].sort(near(P))) o.push(bolt(x, y, 5, 1.7, P));
    o.push(S(K.cylinder(-93, 0, 7, 5, 6, P, 30), { tone: 'mid' }), S(K.cylinder(-93, 0, 4.4, 11, 95, P, 28), { tone: 'hi', inner: L([30, 78].map((z) => K.sideArc(-93, 0, 4.4, z, P, 18)).join(''), { tone: 'faint' }) }));
    const nut = (z) => o.push(S(K.cylinder(-93, 0, 6.4, z, 3.4, P, 30), { tone: 'mid', inner: L(K.knurl(-93, 0, 6.4, z, z + 3.4, 30, P), { tone: 'lo' }) }));
    nut(44); o.push(S(K.cylinder(-93, 0, 7, 47.4, 14.6, P, 30), { tone: 'mid' })); nut(62);
    // tank stand
    for (const [x, y] of K.corners(T, 8).sort(near(P))) o.push(S(K.cylinder(x, y, 5, 0, 6, P, 24), { tone: 'mid' }));
    o.push(S(K.slabOf(K.insetPlan(T, -3), 6, 2.6, P, 6, .5), { tone: 'mid' }));
    // glass: far walls, liquid, near edges
    const c = [[T.x, T.y], [T.x + T.w, T.y], [T.x + T.w, T.y + T.d], [T.x, T.y + T.d]];
    const ZB = 8.6, ZT = ZB + H;
    o.push(`<path class="glass" d="${pathOf([[...c[3], ZB], [...c[0], ZB], [...c[0], ZT], [...c[3], ZT]], P, true)}"/><path class="glass" d="${pathOf([[...c[0], ZB], [...c[1], ZB], [...c[1], ZT], [...c[0], ZT]], P, true)}"/>`);
    o.push(L(pathOf([[...c[0], ZB], [...c[0], ZT]], P), { tone: 'lo' }));
    const LV = ZB + 66;
    o.push(`<g data-part="liquid"><path class="water" d="${pathOf([[...c[1], ZB], [...c[2], ZB], [...c[3], ZB], [...c[3], LV], [...c[0], LV], [...c[1], LV]], P, true)}"/><path class="brine" data-part="brine" d="${pathOf([[...c[1], ZB], [...c[2], ZB], [...c[3], ZB], [...c[3], LV], [...c[0], LV], [...c[1], LV]], P, true)}"/><path class="water-top" d="${pathOf(c.map((q) => [...q, LV]), P, true)}"/></g>`);
    o.push(`<g data-part="shaft"></g><g data-part="grains"></g><path class="ripple" data-part="ripple"/>`);
    // level marks on the near left face
    let mk = ''; for (let i = 0; i <= 16; i++) { const z = ZB + i * 5, w = i % 4 ? 3 : 6; mk += pathOf([[T.x, T.y + T.d, z], [T.x + w, T.y + T.d, z]], P); }
    o.push(L(mk, { tone: 'mid' }));
    o.push(L(pathOf([[...c[1], ZB], [...c[1], ZT]], P) + pathOf([[...c[2], ZB], [...c[2], ZT]], P) + pathOf([[...c[3], ZB], [...c[3], ZT]], P) + pathOf([[...c[1], ZB], [...c[2], ZB], [...c[3], ZB]], P), { tone: 'hi' }));
    // lid bridge, motor, dial
    const rimo = K.insetPlan(T, -2);
    o.push(L(K.planOutline(rimo, ZT, P) + K.planOutline(K.insetPlan(T, 2), ZT, P), { tone: 'hi' }));
    const br = { x: T.x - 5, y: -9, w: T.w + 10, d: 18, r: 2 };
    o.push(S(K.slabOf(br, ZT, 5, P, 3, .6), { tone: 'mid' }), D([[-46, -5], [-46, 5], [46, -5], [46, 5]].map(([x, y]) => at([x, y, ZT + 5])), { size: .8 }));
    // inlet pipe over the top and its spout
    o.push(S(K.cylinder(-93, 0, 6.4, 106, 7, P, 28), { tone: 'mid' }));
    o.push(S(K.slabOf({ x: -90, y: -3.4, w: 60, d: 6.8, r: 3 }, 106, 6.6, P, 5, .5), { tone: 'hi' }));
    o.push(S(K.slabOf({ x: -66, y: -6, w: 12, d: 12, r: 1.6 }, 104, 11, P, 3, .5), { tone: 'mid' }), S(K.cylinder(-60, 0, 2, 115, 4, P, 14), { tone: 'mid' }), S(K.cylinder(-60, 0, 7, 119, 4, P, 30), { tone: 'hi' }), L(K.knurl(-60, 0, 7, 119, 123, 30, P), { tone: 'lo' }));
    o.push(`<path class="iso-line" data-tone="lit" data-free="true" data-part="valve" style="stroke-width:1.6"/>`);
    o.push(S(K.cylinder(8, 0, 12, ZT + 5, 3, P, 36), { tone: 'mid' }), S(K.cylinder(8, 0, 10, ZT + 8, 20, P, 36), { tone: 'mid', inner: L(K.knurl(8, 0, 10, ZT + 12, ZT + 24, 34, P) + K.sideArc(8, 0, 10, ZT + 12, P, 24) + K.sideArc(8, 0, 10, ZT + 24, P, 24), { tone: 'lo' }) }), S(K.cylinder(8, 0, 8, ZT + 28, 3, P, 32), { tone: 'mid' }), L(K.ring(8, 0, 5, ZT + 31, P, 24), { tone: 'lo' }), D([0, 1, 2].map((i) => at([8 + 6.4 * Math.cos(i * 2.1), 6.4 * Math.sin(i * 2.1), ZT + 31])), { size: .7 }));
    // outlet, tap and drain cup on the right
    o.push(S(K.slabOf({ x: 49, y: -4, w: 34, d: 8, r: 3 }, 12, 8, P, 5, .5), { tone: 'hi' }), S(K.slabOf({ x: 49, y: -8, w: 4, d: 16, r: 1.4 }, 8.6, 15, P, 3, .4), { tone: 'mid' }));
    o.push(S(K.slabOf({ x: 60, y: -6.4, w: 11, d: 12.8, r: 1.6 }, 10.4, 11, P, 3, .5), { tone: 'mid' }), S(K.cylinder(65.5, 0, 2, 21.4, 4, P, 14), { tone: 'mid' }), S(K.cylinder(65.5, 0, 6.4, 25.4, 3.6, P, 28), { tone: 'hi' }), L(K.knurl(65.5, 0, 6.4, 25.4, 29, 28, P), { tone: 'lo' }));
    o.push(S(K.cylinder(92, 0, 13, 0, 3, P, 36), { tone: 'mid' }), L(K.ring(92, 0, 10, 3, P, 32) + K.ring(92, 0, 5, 3, P, 24), { tone: 'lo' }));
    o.push(`<path class="stream" data-part="out" d="${pathOf([[84, 0, 15], [88, 0, 13], [90.5, 0, 8], [91, 0, 3]], P)}"/>`);
    // salt meter in front
    const M = { x: -4, y: 49, r: 0 };
    o.push(S(K.cylinder(76, 40, 17, 0, 9, P, 56, .8), { tone: 'hi' }), L(K.knurl(76, 40, 17, 5.6, 9, 70, P), { tone: 'lo' }), L(K.ring(76, 40, 14, 9, P, 48), { tone: 'lo' }));
    const tk = K.radialTicks(76, 40, 14, 25, 5, 9, [1.6, 3.4], P, -2.3, 4.6);
    o.push(L(tk.minor, { tone: 'lo' }), L(tk.major, { tone: 'mid' }), `<path class="iso-line" data-tone="lit" data-part="needle" style="stroke-width:1.8"/>`, S(K.cylinder(76, 40, 2, 9, 1.2, P, 16), { tone: 'mid' }));
    host.innerHTML = K.figureSvg({ width: 640, height: 540, label: tr('A glass tank on a bench. Brine runs in from a pipe on the left, a stirrer mixes it, and the mixture leaves through a tap on the right at the same rate. A round dial in front shows the salt concentration.'), body: o.join('') });
    const part = Object.fromEntries(['brine', 'grains', 'ripple', 'shaft', 'valve', 'out', 'needle'].map((n) => [n, el(host, n)]));
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const g = Array.from({ length: 160 }, () => [T.x + 5 + rnd() * (T.w - 10), T.y + 5 + rnd() * (T.d - 10), ZB + 4 + rnd() * 58, rnd() * 6.28]);
    return {
      set({ conc, cmax, r, t }) {
        const f = Math.max(0, Math.min(1, conc / cmax));
        part.brine.style.opacity = (.75 * f).toFixed(3);
        const n = Math.round(f * g.length); let d = '';
        for (let i = 0; i < n; i++) { const a = t * (.4 + r * .08), dx = g[i][0], dy = g[i][1], q = [dx * Math.cos(.12 * Math.sin(a + g[i][3])) + 1.5 * Math.sin(a + g[i][3]), dy + 1.5 * Math.cos(a + g[i][3]), g[i][2] + 1.6 * Math.sin(a * 1.3 + g[i][3])]; const [x, y] = at(q); d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7"/>`; }
        part.grains.innerHTML = d;
        const a = t * 3; let s = S(K.cylinder(8, 0, 1.6, ZB + 12, H - 12, P, 12), { tone: 'mid' });
        const bl = [0, 1, 2].map((i) => a + i * 2.094).map((q) => [[8, 0], [8 + 17 * Math.cos(q - .16), 17 * Math.sin(q - .16)], [8 + 17 * Math.cos(q + .16), 17 * Math.sin(q + .16)]]);
        s = bl.map((b) => S(K.extrude(b, ZB + 12, 2.4, P), { tone: 'mid' })).join('') + s + S(K.cylinder(8, 0, 3.4, ZB + 11, 5, P, 18), { tone: 'mid' });
        part.shaft.innerHTML = s;
        const [ix, iy] = [-27, 0], w = (t * .8) % 1; let rp = ''; if (r > 0) for (const q of [w, (w + .5) % 1]) rp += K.ring(ix, iy, 2 + q * 12, LV, P, 30);
        part.ripple.setAttribute('d', rp + (r > 0 ? pathOf([[ix - 3, 0, 106], [ix, 0, 101], [ix, 0, LV]], P) : ''));
        part.valve.setAttribute('d', pathOf([[-60, 0, 123], [-60 + 6 * Math.cos(r * .5), 6 * Math.sin(r * .5), 123]], P));
        part.out.style.strokeWidth = (r > 0 ? 1 + r * .5 : 0);
        const an = -2.3 + 4.6 * f; part.needle.setAttribute('d', pathOf([[76, 40, 10], [76 + 11.5 * Math.sin(an), 40 - 11.5 * Math.cos(an), 10]], P));
      },
    };
  }

  /* ---------- 3. Bar with a row of thermometers: u_t = a u_xx ---------- */
  function bar(host, N = 25) {
    const PL = { x: -170, y: -46, w: 340, d: 92, r: 9 }, X0 = -132, LEN = 264, HMAX = 88;
    const P = K.fitProjection([...K.boxCorners(PL, -16, 0), [X0, 0, 136], [X0 + LEN, 0, 136]], 760, 520, { pad: 18, azimuth: 62 });
    const at = (p) => K.iso(p, P), o = [base(PL, P)];
    for (const x of [-60, 60]) o.push(S(K.slabOf({ x: x - 7, y: -13, w: 14, d: 26, r: 2 }, 0, 16, P, 3, .5), { tone: 'mid' }), S(K.slabOf({ x: x - 5, y: -10, w: 10, d: 20, r: 1 }, 16, 2, P, 2), { tone: 'lo' }));
    const ice = (x0) => {
      const q = [S(K.slabOf({ x: x0 - 13, y: -22, w: 26, d: 44, r: 2.6 }, 0, 6, P, 4, .6), { tone: 'mid' })];
      for (const [x, y] of [[x0 - 8, -17], [x0 + 8, -17], [x0 - 8, 17], [x0 + 8, 17]].sort(near(P))) q.push(bolt(x, y, 6, 1.7, P));
      for (let i = 0; i < 6; i++) q.push(S(K.slabOf({ x: x0 - 9 + (i % 2) * 0, y: -16 + i * 5.4, w: 18, d: 4, r: .6 }, 6, 34, P, 2, .3), { tone: 'hi' }));
      return q.join('');
    };
    const cap = (x0) => S(K.slabOf({ x: x0 - 13, y: -22, w: 26, d: 44, r: 2.6 }, 0, 44, P, 4, .8), { tone: 'mid', inner: L([12, 32].map((z) => K.sideSeam({ x: x0 - 13, y: -22, w: 26, d: 44, r: 2.6 }, z, P, 4)).join(''), { tone: 'faint' }) }) + D([[x0 - 8, -17], [x0 + 8, -17], [x0 - 8, 17], [x0 + 8, 17]].map(([x, y]) => at([x, y, 44])), { size: .8 });
    const both = (x0) => `<g data-ends="cold">${ice(x0)}</g><g data-ends="ins" style="display:none">${cap(x0)}</g>`;
    o.push(both(X0 - 14));
    const w = LEN / N;
    for (let i = 0; i < N; i++) o.push(`<g class="seg" data-i="${i}">${S(K.slabOf({ x: X0 + i * w, y: -10, w: w + .02, d: 20, r: .1 }, 18, 13, P, 1), { tone: 'mid' })}<path class="hot" d="${pathOf([[X0 + i * w, 10, 18], [X0 + (i + 1) * w, 10, 18], [X0 + (i + 1) * w, 10, 31], [X0 + i * w, 10, 31]], P, true)}"/><path class="hot" d="${pathOf([[X0 + i * w, 10, 31], [X0 + (i + 1) * w, 10, 31], [X0 + (i + 1) * w, -10, 31], [X0 + i * w, -10, 31]], P, true)}"/></g>`);
    for (let i = 0; i < N; i++) {
      const x = X0 + (i + .5) * w;
      o.push(S(K.cylinder(x, 0, 4, 31, 3, P, 20), { tone: 'mid' }));
      o.push(`<g data-tube="${i}"></g>`);
      const s = K.cylinder(x, 0, 2.7, 34, HMAX + 8, P, 18);
      o.push(`<path class="tube-glass" d="${s.outline}"/>`, S(K.cylinder(x, 0, 3.4, 34 + HMAX + 8, 2.4, P, 18), { tone: 'mid' }));
    }
    o.push(both(X0 + LEN + 14));
    host.innerHTML = K.figureSvg({ width: 760, height: 520, label: tr('A metal bar held between two end blocks. Twenty-five glass thermometers stand along it, and the height of the column in each one is the temperature of the bar at that place.'), body: o.join('') });
    const tubes = [...host.querySelectorAll('[data-tube]')], hot = [...host.querySelectorAll('.seg')];
    return { N, ends(ins) { for (const g of host.querySelectorAll('[data-ends]')) g.style.display = (g.dataset.ends === 'ins') === ins ? '' : 'none'; }, set(u) { // u: function of x in 0..1, returns 0..1
      for (let i = 0; i < N; i++) {
        const v = Math.max(0, Math.min(1.08, u((i + .5) / N))), x = X0 + (i + .5) * w;
        tubes[i].innerHTML = `<g class="merc">${S(K.cylinder(x, 0, 2.7, 34, Math.max(.4, v * HMAX), P, 18), { tone: 'hi' })}</g>`;
        hot[i].style.setProperty('--h', v.toFixed(3));
      }
    } };
  }
  /* ---------- 4. Two carts joined by springs: M x'' + K x = 0 ---------- */
  function carts(host) {
    const PL = { x: -196, y: -48, w: 392, d: 96, r: 9 }, REST = [-60, 60], U = 24, ZS = 24, W = 174;
    const P = K.fitProjection([...K.boxCorners(PL, -16, 0), [-W, 0, 62], [W, 0, 62], [60, 0, 66]], 760, 470, { pad: 18, azimuth: 62 });
    const at = (p) => K.iso(p, P), o = [base(PL, P)], a = K.towardViewer(P);
    for (const y of [-20, 14]) { const r = { x: -160, y, w: 320, d: 6, r: 1 }; o.push(S(K.slabOf(r, 0, 5, P, 2, .5), { tone: 'mid', inner: L(K.sideSeam(r, 1.6, P, 2), { tone: 'faint' }) })); }
    let tm = '', tj = ''; for (let i = -30; i <= 30; i++) { const x = i * 4.8, d = pathOf([[x, 20, 5], [x, i % 5 ? 18.4 : 16.6, 5]], P); if (i % 5) tm += d; else tj += d; } o.push(L(tm, { tone: 'lo' }), L(tj, { tone: 'mid' }));
    const wall = (x0) => { const f = { x: x0 - 13, y: -32, w: 26, d: 64, r: 3 }, b = { x: x0 - 6, y: -24, w: 12, d: 48, r: 2 }, q = [S(K.slabOf(f, 0, 6, P, 4, .6), { tone: 'mid' })]; for (const [x, y] of K.corners(f, 5).sort(near(P))) q.push(bolt(x, y, 6, 1.8, P)); q.push(S(K.slabOf(b, 6, 46, P, 4, .6), { tone: 'mid', inner: L(K.sideSeam(b, 12, P, 4) + K.sideSeam(b, 46, P, 4), { tone: 'faint' }) })); return q.join(''); };
    o.push(wall(-W), '<g data-part="live"></g>', wall(W));
    host.innerHTML = K.figureSvg({ width: 760, height: 470, label: tr('Two carts on rails between two walls. A spring joins each cart to its wall and a third spring joins the carts to each other. Weights stacked on each cart set its mass.'), body: o.join('') });
    const live = el(host, 'live');
    const circ = (x, y, z, r) => Array.from({ length: 36 }, (_, i) => [x + r * Math.cos(i * Math.PI / 18), y, z + r * Math.sin(i * Math.PI / 18)]);
    const wheel = (x, y) => { const r = 5.5, z = 10.5; return `<path class="wheel-side" d="${hullPath([...circ(x, y - 3, z, r), ...circ(x, y, z, r)].map(at))}"/><path class="wheel-face" d="${pathOf(circ(x, y, z, r), P, true)}"/>` + L(pathOf(circ(x, y, z, 2), P, true), { tone: 'mid' }) + D([at([x, y, z])], { size: .7 }); };
    function cart(x, n) {
      const q = [], b = { x: x - 25, y: -25, w: 50, d: 46, r: 3 };
      for (const dx of [-14, 14]) q.push(wheel(x + dx, -15));
      q.push(S(K.slabOf(b, 13, 17, P, 4, .8), { tone: 'hi', inner: L(K.sideSeam(b, 16, P, 4) + K.sideSeam(b, 27, P, 4), { tone: 'faint' }) }), L(K.planOutline(K.insetPlan(b, 3), 30, P), { tone: 'faint' }), D(K.corners(b, 5.5).map(([u, v]) => at([u, v, 30])), { size: .8 }));
      for (const dx of [-14, 14]) q.push(wheel(x + dx, 24.4));
      for (let i = 0; i < n; i++) q.push(S(K.cylinder(x, -2, 14, 30 + i * 3.6, 3.6, P, 44), { tone: 'hi' }));
      const z = 30 + n * 3.6; q.push(L(K.ring(x, -2, 10, z, P, 36), { tone: 'faint' }), S(K.cylinder(x, -2, 3.6, z, 3, P, 6), { tone: 'mid' }));
      q.push(S(K.slabOf({ x: x - 1.4, y: 21, w: 2.8, d: 2.4, r: .4 }, 14, 13, P, 2), { tone: 'hi', lit: true })); return q.join('');
    }
    function spring(x0, x1, k) {
      if (k <= 0) return ''; const N = 9, R = 7.5, th = 2 * Math.pow(k / 6, .25), segs = [], n = N * 26; let cur = null; const e = Math.max(2, (x1 - x0) * .06);
      for (let i = 0; i <= n; i++) { const u = i / n, g = u * N * 2 * Math.PI, r = R * Math.min(1, Math.min(u, 1 - u) * 14), dy = r * Math.cos(g), dz = r * Math.sin(g), f = dy * a[1] * .87 + dz * .5 >= 0, p = [x0 + e + (x1 - x0 - 2 * e) * u, dy, ZS + dz]; if (!cur || cur.f !== f) { const v = cur && cur.pts.at(-1); cur = { f, pts: v ? [v] : [] }; segs.push(cur); } cur.pts.push(p); }
      const draw = (f) => { const d = segs.filter((s) => s.f === f).map((s) => pathOf(s.pts, P)).join(''); return `<path class="wire-edge" d="${d}" style="stroke-width:${(th + 1.7).toFixed(2)}"/><path class="wire-core" data-f="${f}" d="${d}" style="stroke-width:${th.toFixed(2)}"/>`; };
      const hk = pathOf([[x0, 0, ZS], [x0 + e, 0, ZS]], P) + pathOf([[x1 - e, 0, ZS], [x1, 0, ZS]], P);
      return `<path class="wire-edge" d="${hk}" style="stroke-width:${(th + 1.7).toFixed(2)}"/><path class="wire-core" d="${hk}" style="stroke-width:${th.toFixed(2)}"/>` + draw(false) + draw(true);
    }
    return { set({ x1, x2, m1, m2, k, c }) { const lim = (v) => Math.max(-1.35, Math.min(1.35, v)) * U, A = REST[0] + lim(x1), B = REST[1] + lim(x2); live.innerHTML = spring(-W + 6, A - 25, k) + cart(A, Math.round(m1 / .5)) + spring(A + 25, B - 25, c) + cart(B, Math.round(m2 / .5)) + spring(B + 25, W - 6, k); } };
  }
  return { rig, tank, bar, carts };
})();
if (typeof module !== 'undefined') module.exports = Figs;
