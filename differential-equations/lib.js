// Shared pieces: numerics, math typesetting, plots, sliders, problem cards.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (tag, props = {}, ...kids) => {
  if (props['aria-label']) props = { ...props, 'aria-label': tr(props['aria-label']) };
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'class' ? e.className = v : k === 'html' ? e.innerHTML = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v === true ? e.setAttribute(k, '') : v !== false && v != null && e.setAttribute(k, v);
  e.append(...kids.flat(9).filter((x) => x != null).map(tr)); return e;
};
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* math text: "$..$" is typeset, "$$..$$" is a display line */
const tex = (s, display = false) => window.katex ? katex.renderToString(trMath(s), { displayMode: display, throwOnError: false }) : `<code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;
const rich = (s) => tr(s).replace(/\$\$([^]+?)\$\$/g, (_, m) => `<div class="mathline">${tex(m, true)}</div>`).replace(/\$([^$]+?)\$/g, (_, m) => tex(m));
const put = (el, s) => { if (el._s !== s) { el._s = s; el.innerHTML = rich(s); } };

/* number formatting */
const fx = (v, d = 2) => { if (!isFinite(v)) return '\\infty'; const s = Math.abs(v) >= 1e5 || (v !== 0 && Math.abs(v) < 10 ** -d / 2) ? null : String(+v.toFixed(d)); if (s) return s === '-0' ? '0' : s; const [m, e] = v.toExponential(2).split('e'); return `${+m}\\times10^{${+e}}`; };
const ft = (v, d = 2) => !isFinite(v) ? 'none' : (Math.abs(v) >= 1e5 || (v !== 0 && Math.abs(v) < 10 ** -d / 2)) ? v.toExponential(1).replace(/e([+-])(\d+)/, (_, s, d) => ' × 10' + (s === '-' ? '⁻' : '') + [...d].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')).replace('-', '−') : String(+v.toFixed(d)).replace('-', '−');
const sg = (v, d = 2) => (v < 0 ? '-' : '+') + fx(Math.abs(v), d);      // signed term inside a sum
const co = (v, d = 2) => Math.abs(v - 1) < 1e-9 ? '' : Math.abs(v + 1) < 1e-9 ? '-' : fx(v, d); // coefficient
const term = (v, body, d = 2) => Math.abs(v) < 1e-12 ? '' : (v < 0 ? '-' : '+') + (Math.abs(Math.abs(v) - 1) < 1e-9 ? '' : fx(Math.abs(v), d)) + body;

/* ---------- numerics ---------- */
const Num = {
  rk4(f, t, y, dt) {
    const n = y.length, a = f(t, y), p = (k, s) => y.map((v, i) => v + s * k[i]);
    const b = f(t + dt / 2, p(a, dt / 2)), c = f(t + dt / 2, p(b, dt / 2)), d = f(t + dt, p(c, dt));
    const o = new Array(n); for (let i = 0; i < n; i++) o[i] = y[i] + dt / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]); return o;
  },
  // y' = f(x, y) from (x0, y0) both ways, stopping outside the window
  curve(f, x0, y0, [xa, xb], [ya, yb], n = 400) {
    const pad = (yb - ya) * .6, go = (dir) => { const out = [], end = dir > 0 ? xb : xa; let x = x0, y = [y0], dx = (xb - xa) / n * dir; while ((end - x) * dir > 1e-9) { if ((end - x) * dir < Math.abs(dx)) dx = end - x; let sub = Math.min(64, 1 + Math.ceil(Math.abs(f(x, y[0])) * Math.abs(dx) / ((yb - ya) / 60))); for (let i = 0; i < sub; i++) { y = Num.rk4((t, v) => [f(t, v[0])], x, y, dx / sub); x += dx / sub; } if (!isFinite(y[0]) || y[0] > yb + pad || y[0] < ya - pad) { if (isFinite(y[0])) out.push([x, y[0]]); break; } out.push([x, y[0]]); } return out; };
    return [...go(-1).reverse(), [x0, y0], ...go(1)];
  },
  // m y'' + b y' + k y = F cos(w t), exact, as a function of t
  osc(m, b, k, F, w, y0, v0) {
    const w0 = Math.sqrt(k / m), g = b / (2 * m), D = k - m * w * w; let p, q, sec = 0; // yp = p cos + q sin, or sec*t*sin
    if (!F) { p = q = 0; } else if (b === 0 && Math.abs(D) < 1e-9 * k) { p = q = 0; sec = F / (2 * m * w); } else { const d = D * D + b * b * w * w; p = F * D / d; q = F * b * w / d; }
    const c0 = y0 - p, c1 = v0 - q * w, disc = g * g - w0 * w0; let hom;
    if (Math.abs(disc) < 1e-7 * w0 * w0) hom = (t) => Math.exp(-g * t) * (c0 + (c1 + g * c0) * t);
    else if (disc < 0) { const wd = Math.sqrt(-disc), B = (c1 + g * c0) / wd; hom = (t) => Math.exp(-g * t) * (c0 * Math.cos(wd * t) + B * Math.sin(wd * t)); }
    else { const s = Math.sqrt(disc), r1 = -g + s, r2 = -g - s, A = (c1 - r2 * c0) / (r1 - r2), B = c0 - A; hom = (t) => A * Math.exp(r1 * t) + B * Math.exp(r2 * t); }
    return (t) => hom(t) + p * Math.cos(w * t) + q * Math.sin(w * t) + sec * t * Math.sin(w * t);
  },
  // y'' + p y' + q y = 0, exact, for any real p and q
  lin2(p, q, y0, v0) {
    const g = p / 2, d = g * g - q; if (Math.abs(d) < 1e-9) return (t) => Math.exp(-g * t) * (y0 + (v0 + g * y0) * t);
    if (d < 0) { const w = Math.sqrt(-d), B = (v0 + g * y0) / w; return (t) => Math.exp(-g * t) * (y0 * Math.cos(w * t) + B * Math.sin(w * t)); }
    const s = Math.sqrt(d), r1 = -g + s, r2 = -g - s, A = (v0 - r2 * y0) / (r1 - r2); return (t) => A * Math.exp(r1 * t) + (y0 - A) * Math.exp(r2 * t);
  },
  // e^{At} for a two by two matrix [a, b, c, d]
  expm([a, b, c, d], t) {
    const h = (a + d) / 2, q = ((a - d) / 2) ** 2 + b * c, s = Math.sqrt(Math.abs(q)), e = Math.exp(h * t), C = q >= 0 ? Math.cosh(s * t) : Math.cos(s * t), S = s < 1e-9 ? t : q > 0 ? Math.sinh(s * t) / s : Math.sin(s * t) / s;
    return [e * (C + S * (a - h)), e * S * b, e * S * c, e * (C + S * (d - h))];
  },
  gamma(x) { if (x < .5) return Math.PI / (Math.sin(Math.PI * x) * Num.gamma(1 - x)); x -= 1; const g = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7]; let a = .9999999999998099; g.forEach((v, i) => a += v / (x + i + 1)); const t = x + 7.5; return Math.sqrt(2 * Math.PI) * t ** (x + .5) * Math.exp(-t) * a; },
  amp: (m, b, k, F, w) => F / Math.hypot(k - m * w * w, b * w),
  // unit-gain second order system y'' + 2 z wn y' + wn^2 y = wn^2 u : impulse, step and ramp responses
  so(z, wn) {
    const o = Num.osc(1, 2 * z * wn, wn * wn, 0, 0, 0, wn * wn), s0 = Num.osc(1, 2 * z * wn, wn * wn, 0, 0, -1, 0);
    const imp = (t) => t < 0 ? 0 : o(t), step = (t) => t < 0 ? 0 : 1 + s0(t), ramp = (t) => t < 0 ? 0 : t - imp(t) / (wn * wn) - 2 * z / wn * step(t);
    return { imp, step, ramp };
  },
  eig(a, b, c, d) { const T = a + d, D = a * d - b * c, q = T * T / 4 - D; return q >= 0 ? { real: true, l1: T / 2 + Math.sqrt(q), l2: T / 2 - Math.sqrt(q), T, D } : { real: false, re: T / 2, im: Math.sqrt(-q), T, D }; },
  kind(a, b, c, d, eps = 1e-9) {
    const e = Num.eig(a, b, c, d), { T, D } = e, q = T * T - 4 * D;
    if (Math.abs(D) < eps) return 'line of equilibria'; if (D < 0) return 'saddle';
    if (Math.abs(T) < eps) return 'center'; const s = T < 0 ? 'stable' : 'unstable';
    if (Math.abs(q) < eps) return (Math.abs(b) + Math.abs(c) + Math.abs(a - d) < eps) ? s + ' star' : s + ' degenerate node';
    return q < 0 ? s + ' spiral' : s + ' node';
  },
};

/* ---------- colours follow the page theme ---------- */
const Theme = { list: new Set(), cache: {}, get(n) { return this.cache[n] ??= this.read(n); }, read(n) { this.probe ??= document.body.appendChild(h('i', { style: 'position:absolute;visibility:hidden' })); this.probe.style.color = `var(--${n})`; return getComputedStyle(this.probe).color; }, flip() { this.cache = {}; for (const f of this.list) f(); } };
new MutationObserver(() => Theme.flip()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => Theme.flip());

/* ---------- plot ---------- */
const nice = (span, n) => { const r = span / n, p = 10 ** Math.floor(Math.log10(r)), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
class Plot {
  constructor({ title, x, y, xl = 'x', yl = 'y', ratio = .62, equal = false, keys = [], label, draw, drag, max = 460, yticks = true }) {
    Object.assign(this, { x, y, xl, yl, ratio, equal, draw, max, yticks });
    this.cv = h('canvas', { role: 'img', 'aria-label': label || title || '', class: drag ? 'grab' : '' });
    this.cap = h('div', { class: 'cap' }); this.el = h('div', { class: 'plot' }, this.cap, this.cv); this.title = title; this.keys(keys);
    this.g = this.cv.getContext('2d');
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.cv);
    Theme.list.add(() => this.paint()); document.fonts?.ready.then(() => this.paint());
    if (drag) {
      let on = false; const at = (e) => { const r = this.cv.getBoundingClientRect(); drag(Math.max(this.x[0], Math.min(this.x[1], this.ix(e.clientX - r.left))), Math.max(this.y[0], Math.min(this.y[1], this.iy(e.clientY - r.top)))); };
      this.cv.addEventListener('pointerdown', (e) => { on = true; this.cv.setPointerCapture(e.pointerId); at(e); });
      this.cv.addEventListener('pointermove', (e) => on && at(e)); for (const n of ['pointerup', 'pointercancel']) this.cv.addEventListener(n, () => on = false);
    }
  }
  keys(k) { this.cap.innerHTML = (this.title ? `<b>${rich(this.title)}</b>` : '') + k.map(([c, t, s = '']) => `<span class="key"><i class="${s}" style="--c:var(--${c})"></i>${rich(t)}</span>`).join(''); }
  size() { const w = this.cv.clientWidth; if (!w) return; const H = Math.min(this.max, Math.round(w * this.ratio)), d = Math.min(2, devicePixelRatio || 1); this.w = w; this.hh = H; this.cv.style.height = H + 'px'; this.cv.width = w * d; this.cv.height = H * d; this.d = d; this.paint(); }
  get box() { return { l: this.yticks ? 40 : 14, r: 12, t: 27, b: 32 }; }
  px(v) { const b = this.box; return b.l + (v - this.x[0]) / (this.x[1] - this.x[0]) * (this.w - b.l - b.r); }
  py(v) { const b = this.box; return this.hh - b.b - (v - this.y[0]) / (this.y[1] - this.y[0]) * (this.hh - b.t - b.b); }
  ix(p) { const b = this.box; return this.x[0] + (p - b.l) / (this.w - b.l - b.r) * (this.x[1] - this.x[0]); }
  iy(p) { const b = this.box; return this.y[0] + (this.hh - b.b - p) / (this.hh - b.t - b.b) * (this.y[1] - this.y[0]); }
  paint() {
    if (!this.w || !this.cv.isConnected) return; const g = this.g, b = this.box; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.w, this.hh);
    g.lineWidth = 1; g.font = '500 13px Archivo, sans-serif'; g.fillStyle = Theme.get('soft'); const xw = g.measureText(tr(this.xl)).width;
    const L = b.l, R = this.w - b.r, T = b.t, B = this.hh - b.b, line = (x1, y1, x2, y2, c) => { g.strokeStyle = Theme.get(c); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const sx = nice(this.x[1] - this.x[0], Math.max(3, this.w / 85)), sy = nice(this.y[1] - this.y[0], Math.max(3, this.hh / 60));
    g.textAlign = 'center'; for (let v = Math.ceil(this.x[0] / sx - 1e-9) * sx; v <= this.x[1] + 1e-9; v += sx) { const p = this.px(v); line(p, T, p, B, 'rule'); if (p < R - 14 - xw) g.fillText(ft(Math.abs(v) < sx / 1e3 ? 0 : v, 3), p, B + 17); }
    g.textAlign = 'right'; for (let v = Math.ceil(this.y[0] / sy - 1e-9) * sy; v <= this.y[1] + 1e-9; v += sy) { const p = this.py(v); line(L, p, R, p, 'rule'); if (this.yticks) g.fillText(ft(Math.abs(v) < sy / 1e3 ? 0 : v, 3), L - 6, p + 4); }
    if (this.y[0] <= 0 && this.y[1] >= 0) line(L, this.py(0), R, this.py(0), 'rule2'); if (this.x[0] <= 0 && this.x[1] >= 0) line(this.px(0), T, this.px(0), B, 'rule2');
    g.fillStyle = Theme.get('ink'); g.font = '650 13px Archivo, sans-serif'; g.textAlign = 'right'; g.fillText(tr(this.xl), R, B + 17); g.textAlign = 'left'; g.fillText(tr(this.yl), 6, 13);
    g.save(); g.beginPath(); g.rect(L, T, R - L, B - T); g.clip(); this.draw?.(this); g.restore();
  }
  line(pts, c = 'pen', w = 2.6, dash) { const g = this.g; g.strokeStyle = Theme.get(c); g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash(dash || []); g.beginPath(); let pen = false; for (const [x, y] of pts) { if (!isFinite(y) || !isFinite(x)) { pen = false; continue; } const q = Math.max(-4e3, Math.min(8e3, this.py(y))), p = this.px(x); pen ? g.lineTo(p, q) : g.moveTo(p, q); pen = true; } g.stroke(); g.setLineDash([]); }
  fn(f, c, w, dash, n = 500) { const a = [], [x0, x1] = this.x; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; a.push([x, f(x)]); } this.line(a, c, w, dash); }
  dot(x, y, c = 'pen', r = 6, open) { const g = this.g; g.beginPath(); g.arc(this.px(x), this.py(y), r, 0, 7); g.fillStyle = Theme.get(open ? 'panel' : c); g.fill(); g.lineWidth = 2.4; g.strokeStyle = Theme.get(open ? c : 'panel'); g.stroke(); }
  cross(x, y, c = 'pen', r = 6) { const g = this.g, p = this.px(x), q = this.py(y); g.strokeStyle = Theme.get(c); g.lineWidth = 3; g.beginPath(); g.moveTo(p - r, q - r); g.lineTo(p + r, q + r); g.moveTo(p + r, q - r); g.lineTo(p - r, q + r); g.stroke(); }
  text(s, x, y, c = 'ink', dx = 8, dy = -8, align = 'left') { s = tr(s); const g = this.g; g.font = '600 14px Archivo, sans-serif'; const w = g.measureText(s).width; let p = this.px(x) + dx; g.textAlign = align; if (align === 'left' && p + w > this.w - 14) p = this.w - 14 - w; const q = Math.max(32, Math.min(this.hh - 40, this.py(y) + dy)); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = Theme.get('panel'); g.strokeText(s, p, q); g.fillStyle = Theme.get(c); g.fillText(s, p, q); }
  // field(x, y) returns [dx, dy]; every mark has the same length on screen
  field(f, c = 'faint', step = 26, arrow = false) {
    const g = this.g, b = this.box, W = this.w - b.l - b.r, H = this.hh - b.t - b.b, kx = W / (this.x[1] - this.x[0]), ky = H / (this.y[1] - this.y[0]), nx = Math.round(W / step), ny = Math.round(H / step), len = step * .36;
    g.strokeStyle = g.fillStyle = Theme.get(c); g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); const tips = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = b.l + (i + .5) * W / nx, q = b.t + (j + .5) * H / ny; let [u, v] = f(this.ix(p), this.iy(q)); u *= kx; v *= -ky; const m = Math.hypot(u, v); if (!isFinite(m) || m < 1e-9) continue; u *= len / m; v *= len / m; g.moveTo(p - u, q - v); g.lineTo(p + u, q + v); if (arrow) tips.push([p + u, q + v, Math.atan2(v, u)]); }
    g.stroke(); for (const [p, q, a] of tips) { g.beginPath(); g.moveTo(p + 2.5 * Math.cos(a), q + 2.5 * Math.sin(a)); g.lineTo(p + 5 * Math.cos(a + 2.4), q + 5 * Math.sin(a + 2.4)); g.lineTo(p + 5 * Math.cos(a - 2.4), q + 5 * Math.sin(a - 2.4)); g.fill(); }
  }
}

/* ---------- controls ---------- */
const Store = {};               // every slider by id, so state can be saved and presets can drive it
function slider(id, label, min, max, step, value, on) {
  const r = h('input', { type: 'range', id, min, max, step }), n = h('input', { type: 'number', id: id + '-n', min, max, step, inputmode: 'decimal' });
  const lab = h('label', { for: id }); put(lab, label); r.value = n.value = value; n.setAttribute('aria-label', lab.textContent);
  const o = { v: +value, el: h('div', { class: 'slide' }, lab, r, n), set(v, quiet) { v = Math.max(+r.min, Math.min(+r.max, v)); o.v = v; r.value = v; n.value = +v.toFixed(4); if (!quiet) on?.(v); }, range(a, b, s, v, l) { for (const e of [r, n]) { e.min = a; e.max = b; e.step = s; } if (l) { put(lab, l); n.setAttribute('aria-label', lab.textContent); } o.set(v, true); } };
  r.addEventListener('input', () => { o.v = +r.value; n.value = o.v; on?.(o.v); });
  n.addEventListener('input', () => { if (n.value !== '' && isFinite(+n.value) && +n.value >= +r.min && +n.value <= +r.max) { o.v = +n.value; r.value = o.v; on?.(o.v); } });
  n.addEventListener('change', () => o.set(n.value === '' ? o.v : +n.value));
  return Store[id] = o;
}
function choice(id, label, opts, value, on) {
  const s = h('select', { id }, opts.map(([v, t]) => h('option', { value: v }, t))); s.value = value;
  const o = { v: value, el: h('div', { class: 'slide', style: 'display:grid;grid-template-columns:minmax(0,1fr);gap:6px' }, h('label', { for: id }, label), s), set(v, quiet) { o.v = s.value = v; if (!quiet) on?.(v); } };
  s.addEventListener('change', () => { o.v = s.value; on?.(o.v); }); return Store[id] = o;
}
const btn = (t, on, c = '') => h('button', { type: 'button', class: 'btn ' + c, onclick: on }, t);
function readout(rows) { const d = {}; const el = h('dl', { class: 'out' }); for (const [k, l] of rows) { d[k] = h('dd'); el.append(h('dt', { html: rich(l) }), d[k]); } return { el, set(o) { for (const k in o) put(d[k], String(o[k])); } }; }
const mathbox = (cls = 'eq') => { const e = h('div', { class: cls }); return { el: e, set: (s) => put(e, `$$${s}$$`) }; };

/* animation: runs only while its chapter is on screen */
class Loop {
  constructor(tick, host, noun = '') { this.noun = noun; this.tick = tick; this.play = !still.matches; this.seen = false; this.b = btn('', () => { this.play = !this.play; this.sync(); }); new IntersectionObserver((e) => { this.seen = e.at(-1).isIntersecting; this.sync(); }).observe(host); this.sync(); }
  sync() { this.b.textContent = tr((this.play ? 'Pause' : 'Play') + this.noun); if (this.play && this.seen && !this.f) { this.last = 0; this.f = requestAnimationFrame((t) => this.run(t)); } }
  run(t) { this.f = 0; if (!this.play || !this.seen) return; const dt = this.last ? Math.min(.05, (t - this.last) / 1000) : .016; this.last = t; this.tick(dt); this.f = requestAnimationFrame((q) => this.run(q)); }
}

/* worked steps, revealed one at a time */
function steps(title, intro) {
  const ol = h('ol', { class: 'steps' }), next = btn('Next step', () => { n++; show(); }, 'main'), all = btn('Show all', () => { n = items.length; show(); }), hide = btn('Start again', () => { n = 1; show(); });
  let n = 1, items = []; const show = () => { items.forEach((e, i) => e.hidden = i >= n); next.hidden = all.hidden = n >= items.length; hide.hidden = n < items.length; };
  return { el: h('div', { class: 'prose' }, h('h3', {}, title), intro ? h('p', { html: rich(intro) }) : null, ol, h('div', { class: 'btns' }, next, all, hide)), set(list) { while (items.length < list.length) { const e = h('li'); items.push(e); ol.append(e); } while (items.length > list.length) items.pop().remove(); list.forEach((s, i) => put(items[i], s)); show(); } };
}

/* a problem that checks its own answer */
function problem(pick, onRight) {
  const box = h('form', { class: 'check', novalidate: true }); let done = false;
  const load = () => {
    done = false; const p = pick(), id = 'a' + Math.random().toString(36).slice(2), fb = h('div', { class: 'fb', role: 'status' }), how = h('div', { class: 'para', hidden: true, html: rich(p.how) }); let field, val;
    if (p.opts) { field = h('div', { class: 'opts', role: 'radiogroup', 'aria-label': 'Answers' }, p.opts.map((o, i) => h('label', {}, h('input', { type: 'radio', name: id, value: i }), h('span', { html: rich(o) })))); val = () => { const c = $('input:checked', field); return c ? +c.value : null; }; }
    else { const inp = h('input', { type: 'text', id, inputmode: 'text', autocomplete: 'off' }); field = h('div', {}, h('label', { for: id, html: rich(p.ask) + '<br>' }), inp); val = () => { const s = inp.value.trim().replace('−', '-').replace(',', '.'); if (!s) return null; const m = s.match(/^(-?[\d.]+)\s*\/\s*([\d.]+)$/); return m ? m[1] / m[2] : +s; }; }
    const right = (v) => p.opts ? v === p.ans : Math.abs(v - p.ans) <= Math.max(Math.abs(p.ans) * .015, p.tol ?? .006);
    const reveal = btn('Show working', () => { how.hidden = !how.hidden; reveal.textContent = tr(how.hidden ? 'Show working' : 'Hide working'); });
    box.onsubmit = (e) => { e.preventDefault(); const v = val(); if (v === null) { fb.className = 'fb bad'; fb.textContent = tr(p.opts ? 'Pick an answer first.' : 'Type a number first.'); return; } if (Number.isNaN(v)) { fb.className = 'fb bad'; fb.textContent = tr('That is not a number. Use a decimal such as 1.25 or a fraction such as 5/4.'); return; } const ok = right(v); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = tr(ok ? 'Correct.' : p.opts ? 'Not that one. Try another, or open the working.' : 'Not yet. Check the working, or try again.'); if (!done && ok) { done = true; onRight?.(how.hidden); } };
    box.replaceChildren(h('div', { class: 'para', html: rich(p.q) }), field, h('div', { class: 'btns' }, h('button', { class: 'btn main', type: 'submit' }, 'Check answer'), reveal, btn('New numbers', load)), fb, how);
  };
  load(); return { el: box, load };
}
if (typeof module !== 'undefined') module.exports = { Num };
