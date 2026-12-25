// Shared pieces: maths text, charts, the lab engine and the practice problems.
import { T } from './i18n.js';
export const PI = Math.PI, TAU = 2 * PI;
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tx = s => T(String(s)).replace(/\$([^$]+)\$/g, (_, m) => window.katex ? katex.renderToString(m, { throwOnError: false }) : esc(m));
export const f = (v, d = 3) => { if (v === Infinity) return '∞'; if (Math.abs(v) < 0.5 * 10 ** -d) v = 0; return v.toFixed(d).replace('-', '−'); };
// the same number for use inside a formula
export const n = (v, d = 3) => { if (Math.abs(v) < 0.5 * 10 ** -d) v = 0; return String(+v.toFixed(d)); };
export const $ = (s, r = document) => r.querySelector(s);
export const integrate = (fn, a, b, m = 2000) => { let s = 0; const h = (b - a) / m; for (let i = 0; i < m; i++) s += fn(a + (i + .5) * h); return s * h; };

/* Typed answers: numbers, fractions, pi, sqrt, + − × / ^ and brackets. */
export function parse(src) {
  const s = src.toLowerCase().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/,/g, '.').replace(/\s+/g, '');
  let i = 0; const eat = t => s.startsWith(t, i) && (i += t.length, true), bad = () => { throw 0; };
  const sum = () => { let v = prod(); for (;;) { if (eat('+')) v += prod(); else if (eat('-')) v -= prod(); else return v; } };
  const prod = () => { let v = sign(); for (;;) { if (eat('*')) v *= sign(); else if (eat('/')) v /= sign(); else if (/^[\d(ps.]/.test(s.slice(i))) v *= pow(); else return v; } };
  const sign = () => eat('-') ? -sign() : eat('+') ? sign() : pow();
  const pow = () => { const v = atom(); return eat('^') ? v ** sign() : v; };
  const atom = () => { if (eat('pi')) return PI; if (eat('sqrt')) return Math.sqrt(atom()); if (eat('(')) { const v = sum(); eat(')') || bad(); return v; } const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) bad(); i += m[0].length; return +m[0]; };
  try { if (!s) return NaN; const v = sum(); return i === s.length ? v : NaN; } catch { return NaN; }
}

/* Charts. o = {t, x:[a,b], y:[c,d], h, xt:[[v,label]], yt, drag, body(X,Y,w)} */
export function chart(host, o) {
  const w = Math.max(260, host.clientWidth || 600), h = o.h || 220, l = o.yt?.length ? 42 : 10, b = o.xt?.length ? 26 : 8, r = 12, t = 10;
  const X = v => l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (w - l - r), Y = v => t + (o.y[1] - v) / (o.y[1] - o.y[0]) * (h - t - b);
  host._x = px => o.x[0] + (px - l) / (w - l - r) * (o.x[1] - o.x[0]);
  const id = host.id + 'c';
  let s = `<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${esc(T(o.t))}"><clipPath id="${id}"><rect x="${l}" y="${t}" width="${w - l - r}" height="${h - t - b}"/></clipPath>`;
  for (const [v, lab] of o.yt || []) s += `<path class="gr" d="M${l} ${Y(v)}H${w - r}"/><text x="${l - 7}" y="${Y(v) + 5}" text-anchor="end">${lab}</text>`;
  for (const [v, lab] of o.xt || []) s += `<path class="gr" d="M${X(v)} ${t}V${h - b}"/><text x="${X(v)}" y="${h - 6}" text-anchor="${X(v) > w - 24 ? 'end' : X(v) < l + 8 ? 'start' : 'middle'}">${lab}</text>`;
  if (!o.bare && (o.y[0] < 0 && o.y[1] > 0 || o.y[0] === 0)) s += `<path class="ax" d="M${l} ${Y(0)}H${w - r}"/>`;
  s += `<g clip-path="url(#${id})">${o.body(X, Y, w, h - b)}</g></svg>`;
  host.innerHTML = s;
}
// A picture made of pixels: p.paint(ctx, width, height, state) on a canvas as wide as its box.
function paintOn(host, p, s) {
  const w = Math.max(260, host.clientWidth || 600), h = Math.round(w * p.ratio), d = Math.min(2, devicePixelRatio || 1); let c = host.firstChild;
  if (!c) { c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', T(p.aria)); c.style.cssText = 'display:block;width:100%'; host.append(c); }
  if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); p.paint(g, w, h, s);
}
export const curve = (X, Y, fn, a, b, cls, m = 500) => { let d = ''; for (let i = 0; i <= m; i++) { const x = a + (b - a) * i / m, y = fn(x); d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); } return `<path class="${cls}" d="${d}"/>`; };
export const area = (X, Y, fn, a, b, sg, cls, m = 600) => { let d = `M${X(a)} ${Y(0)}`; for (let i = 0; i <= m; i++) { const x = a + (b - a) * i / m, y = fn(x); d += `L${X(x).toFixed(1)} ${Y(sg > 0 ? Math.max(0, y) : Math.min(0, y)).toFixed(1)}`; } return `<path class="${cls}" d="${d}L${X(b)} ${Y(0)}Z"/>`; };
export const bar = (X, Y, x, y, w, cls) => `<rect class="${cls}" x="${X(x) - w / 2}" width="${w}" y="${Math.min(Y(0), Y(y))}" height="${Math.max(0, Math.abs(Y(y) - Y(0)))}"/>`;
export const vline = (X, x, h, cls = 'k da') => `<path class="${cls}" d="M${X(x)} 0V${h}"/>`;
export const dot = (x, y, cls, r = 6) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
export const txt = (x, y, s, cls = 'b', a = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}">${T(s)}</text>`;

/* Progress, kept in this browser only. */
const KEY = 'fourier-lesson-1'; let store = { got: {}, solved: {} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v?.got && v?.solved) store = v; } catch { }
export const progress = store; const watchers = [];
export const onProgress = fn => watchers.push(fn);
export const mark = (kind, id) => { if (store[kind][id]) return; store[kind][id] = 1; save(); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { } watchers.forEach(w => w()); };
export const wipe = () => { store.got = {}; store.solved = {}; save(); };
export const totals = { got: 0, solved: 0 };
const cleanups = []; export const onRebuild = fn => cleanups.push(fn);
export const teardown = () => { cleanups.splice(0).forEach(fn => fn()); totals.got = totals.solved = 0; };

/* A lab: pictures on one side, numbers to change and what they do on the other. */
export const labs = {}; export const live = {};
export function lab(id, L) {
  const host = $('#lab-' + id); if (!host) return;
  const s = { ...L.init, ...(live[id] || {}) }, start = { ...L.init };
  const cid = (k, x = '') => `${id}-${k}${x}`;
  host.className = 'lab';
  host.innerHTML = `${L.predict ? `<div class="predict" id="${cid('pre')}"><h3>${T('Predict first')}</h3><p>${tx(L.predict.q)}</p><div class="row">${L.predict.o.map((o, i) => `<button type="button" data-i="${i}">${tx(o)}</button>`).join('')}</div><p class="fb" role="status"></p></div>` : ''}<div class="left"><div class="pic">${(L.pics || []).map((p, i) => `<figure${p.wide ? ' class="wide"' : ''}>${p.t ? `<figcaption id="${cid('cap', i)}">${tx(p.t)}</figcaption>` : ''}<div class="${p.iso ? 'iso' : 'plot'}" id="${cid('pic', i)}"${p.drag ? ' data-drag' : ''}></div></figure>`).join('')}</div><div class="work"><h3>${T('The same calculation, with your numbers')}</h3><ol id="${cid('work')}"></ol></div></div>
  <div class="right"><div class="num"><h3>${T('Change the numbers')}</h3><div class="ctls">${L.controls.map(c => c.opts
    ? `<div class="pick" id="${cid(c.k, '-w')}" role="group" aria-label="${esc(T(c.name).replace(/\$/g, ''))}"><span>${tx(c.name)}</span><div class="row">${c.opts.map(([v, t]) => `<button type="button" data-k="${c.k}" data-v="${v}">${tx(t)}</button>`).join('')}</div></div>`
    : `<div class="ct" id="${cid(c.k, '-w')}"><label for="${cid(c.k)}">${tx(c.name)}</label><input type="number" id="${cid(c.k, '-n')}" aria-label="${esc(T(c.name).replace(/\$/g, ''))}, ${T('exact value')}" min="${c.min}" max="${c.max}" step="${c.step}" inputmode="decimal"><input type="range" id="${cid(c.k)}" min="${c.log ? 0 : c.min}" max="${c.log ? 1000 : c.max}" step="${c.log ? 1 : c.step}"></div>`).join('')}</div>
  <div class="row acts">${L.play ? `<button type="button" class="go" id="${cid('play')}"></button>` : ''}${(L.acts || []).map((a, i) => `<button type="button" id="${cid('act', i)}">${T(a.t)}</button>`).join('')}<button type="button" id="${cid('reset')}">${T('Start over')}</button></div>
  <p class="cause" id="${cid('cause')}">${T('Move a slider to see what it changes.')}</p><dl id="${cid('out')}"></dl><p class="say" id="${cid('say')}" aria-live="polite"></p></div>
  <div class="goals"><h3>${T('Make it happen')}</h3><ul id="${cid('goals')}">${L.goals.map((g, i) => `<li id="${cid('goal', i)}">${tx(g.t)}<b hidden> ${T('Done.')}</b></li>`).join('')}</ul></div></div>`;
  totals.got += L.goals.length;
  const el = x => document.getElementById(cid(x));
  let before = null, bkey = '', stamp = 0, touched = false, machine = null, raf = 0, last = 0, seen = false;
  const toR = (c, v) => c.log ? 1000 * Math.log(v / c.min) / Math.log(c.max / c.min) : v, fromR = (c, r) => c.log ? c.min * (c.max / c.min) ** (r / 1000) : +r;
  const snap = c => c.step ? +(Math.round(c.v / c.step) * c.step).toFixed(8) : c.v;
  function pics() { (L.pics || []).forEach((p, i) => { const h = el('pic' + i); if (p.iso) { machine ||= p.iso(h); machine(p.state(s)); } else if (p.paint) paintOn(h, p, s); else chart(h, p.chart(s)); if (p.cap) el('cap' + i).innerHTML = tx(p.cap(s)); }); }
  function render(light) {
    pics(); const v = L.calc(s);
    for (const c of L.controls) {
      const w = el(c.k + '-w'); w.hidden = c.show ? !c.show(s) : false;
      if (c.opts) w.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(s[c.k]) === b.dataset.v));
      else { const r = el(c.k), nn = el(c.k + '-n'); if (document.activeElement !== r) r.value = toR(c, s[c.k]); if (document.activeElement !== nn) nn.value = +s[c.k].toFixed(c.d ?? 3); r.setAttribute('aria-valuetext', String(+s[c.k].toFixed(c.d ?? 3))); }
    }
    el('out').innerHTML = v.map(([lab, val, d = 3, unit = ''], i) => { const b = before?.v[i]; const same = !b || b[0] !== lab || f(b[1], d) === f(val, d); unit = unit.trim() ? (unit[0] === ' ' ? ' ' : '') + T(unit.trim()) : ''; return `<div class="${same ? '' : 'hot'}"><dt>${tx(lab)}</dt><dd>${f(val, d)}${unit}</dd><small>${same ? (before ? T('no change') : '') : T('was') + ' ' + f(b[1], d) + unit}</small></div>`; }).join('');
    if (light) return;
    el('say').innerHTML = tx(L.say(s, v)); el('work').innerHTML = L.work(s, v).map(x => `<li>${tx(x)}</li>`).join('');
    L.goals.forEach((g, i) => { const id2 = id + i; if (touched && g.ok(s, v)) mark('got', id2); const li = el('goal' + i); li.classList.toggle('got', !!progress.got[id2]); $('b', li).hidden = !progress.got[id2]; });
    if (L.play) el('play').textContent = T(s.playing ? 'Pause' : L.play.t);
  }
  function set(k, v, quiet) {
    const now = performance.now(); if (k !== bkey || now - stamp > 900) { before = { v: L.calc(s), k, x: s[k] }; bkey = k; } stamp = now; touched = true;
    s[k] = v; L.after?.(s, k); live[id] = { ...s, playing: false };
    const c = L.controls.find(c => c.k === k), name = x => c?.opts ? c.opts.find(o => String(o[0]) === String(x))?.[1] : f(x, c?.d ?? (Number.isInteger(+(+x).toFixed(3)) ? 0 : 2));
    if (c) el('cause').innerHTML = `<span>${T('You changed')} ${tx(c.short || c.name)}</span> ${tx(String(name(before.x)))} → <b>${tx(String(name(v)))}</b>`;
    if (!quiet) render();
  }
  for (const c of L.controls) {
    if (c.opts) { el(c.k + '-w').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(c.k, typeof L.init[c.k] === 'number' ? +b.dataset.v : b.dataset.v); }); continue; }
    el(c.k).addEventListener('input', e => { c.v = fromR(c, e.target.value); set(c.k, Math.min(c.max, Math.max(c.min, c.log ? +c.v.toPrecision(3) : snap(c)))); });
    el(c.k + '-n').addEventListener('input', e => { const v = parseFloat(e.target.value); if (!Number.isFinite(v)) return; const w = Math.min(c.max, Math.max(c.min, c.int ? Math.round(v) : v)); set(c.k, w); });
    el(c.k + '-n').addEventListener('blur', () => render());
  }
  (L.pics || []).forEach((p, i) => { if (!p.drag) return; const h = el('pic' + i), go = e => { const r = h.getBoundingClientRect(), c = L.controls.find(c => c.k === p.drag); c.v = h._x(e.clientX - r.left); set(c.k, Math.min(c.max, Math.max(c.min, snap(c)))); }; h.addEventListener('pointerdown', e => { h.setPointerCapture(e.pointerId); go(e); }); h.addEventListener('pointermove', e => { if (h.hasPointerCapture(e.pointerId)) go(e); }); });
  if (L.predict) { const b = el('pre'); b.onclick = e => { const x = e.target.closest('button'); if (!x) return; b.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); const ok = +x.dataset.i === L.predict.a; $('.fb', b).className = 'fb ' + (ok ? 'good' : 'miss'); $('.fb', b).innerHTML = T(ok ? 'Correct.' : 'Not quite.') + ' ' + tx(L.predict.why); }; }
  el('reset').onclick = () => { Object.assign(s, start); before = null; bkey = ''; delete live[id]; el('cause').textContent = T('Back to the starting numbers.'); render(); };
  (L.acts || []).forEach((a, i) => el('act' + i).onclick = () => a.go(s, (k, v) => set(k, v)));
  const tick = t => { const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60; last = t; L.play.step(s, dt); render(true); if (s.playing && seen) raf = requestAnimationFrame(tick); else { raf = 0; render(); } };
  const run = () => { if (!raf && s.playing && seen) { last = 0; raf = requestAnimationFrame(tick); } };
  if (L.play) { el('play').onclick = () => { s.playing = !s.playing; if (s.playing) { L.play.begin?.(s); touched = true; } render(); run(); }; const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }); io.observe(host); onRebuild(() => io.disconnect()); }
  const ro = new ResizeObserver(() => render(true)); ro.observe(host); onRebuild(() => { ro.disconnect(); seen = false; cancelAnimationFrame(raf); });
  labs[id] = { set: o => { before = { v: L.calc(s) }; bkey = ''; Object.assign(s, o, { playing: false }); touched = true; live[id] = { ...s }; el('cause').textContent = T('Loaded the numbers from the problem.'); render(); host.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } };
  render();
}

/* Practice problems with fresh numbers each time. */
export function problems(id, list) {
  const host = $('#prob-' + id); host.className = 'probs'; host.innerHTML = `<h3>${T('Problems')}</h3><div class="pgrid"></div>`; totals.solved += list.length;
  list.forEach((p, i) => {
    const key = id + i, box = document.createElement('div'); box.className = 'prob'; $('.pgrid', host).append(box);
    let q = live['p-' + key] || p.first; const fresh = () => { for (let j = 0; j < 20; j++) { const x = p.gen(); if (JSON.stringify(x) !== JSON.stringify(q)) return x; } return q; };
    const draw = () => {
      const a = p.ans(q);
      box.innerHTML = `<p class="src">${T(p.src || '')}</p><p class="q">${tx(p.q(q))}</p><form><label for="a-${key}">${tx(p.lab || 'Your answer')}</label><input id="a-${key}" type="text" autocomplete="off" inputmode="text" spellcheck="false"><button class="go">${T('Check')}</button></form><p class="fb" role="status"></p><div class="row"><button type="button" data-a="hint">${T('Hint')}</button><button type="button" data-a="sol">${T('Show the steps')}</button>${p.gen ? `<button type="button" data-a="new">${T('New numbers')}</button>` : ''}${p.set ? `<button type="button" data-a="see">${T('Try it in the lab')}</button>` : ''}</div><div class="help"></div>`;
      const fb = $('.fb', box), help = $('.help', box);
      $('form', box).onsubmit = e => { e.preventDefault(); const v = parse($('input', box).value), tol = p.tol ?? Math.max(.005, Math.abs(a) * .01), ok = (p.alts ? p.alts(q) : [a]).some(z => Math.abs(v - z) <= tol + 1e-12);
        fb.className = 'fb ' + (Number.isNaN(v) ? '' : ok ? 'good' : 'miss');
        fb.innerHTML = Number.isNaN(v) ? T('Type a number. You can also write 8/pi^2, sqrt(3) or 2pi.') : ok ? T('Correct.') + ' ' + tx(p.why || '') : T(Math.abs(v + a) <= tol ? 'The size is right. Check the sign.' : v > a ? 'Too big. Try the hint.' : 'Too small. Try the hint.');
        if (ok) { mark('solved', key); box.classList.add('done'); } };
      box.classList.toggle('done', !!progress.solved[key]);
      box.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const w = b.dataset.a; if (w === 'hint') help.innerHTML = `<p>${tx(p.hint)}</p>`; if (w === 'sol') help.innerHTML = `<ol>${p.sol(q).map(x => `<li>${tx(x)}</li>`).join('')}</ol>`; if (w === 'new') { q = live['p-' + key] = fresh(); draw(); $('input', box).focus({ preventScroll: true }); } if (w === 'see') labs[p.lab2 || id]?.set(p.set(q)); };
    };
    draw();
  });
}
export const pickOf = a => a[Math.floor(Math.random() * a.length)];

/* A tone made from harmonics: amps[i] is the strength of harmonic i+1. */
let ac; export function tone(amps, f0 = 196, sec = 1.6) {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .03, g = ac.createGain(), im = new Float32Array(amps.length + 1), re = new Float32Array(amps.length + 1); let any = 0; amps.forEach((v, i) => { im[i + 1] = v; any += Math.abs(v); }); if (!any) return; const o = ac.createOscillator(); o.setPeriodicWave(ac.createPeriodicWave(re, im)); o.frequency.value = f0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + sec); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sec + .05); } catch { }
}
