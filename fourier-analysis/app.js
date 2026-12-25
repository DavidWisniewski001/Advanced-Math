import { onRebuild, teardown, $, tx, f, n, TAU, PI, tone, progress, onProgress, totals, wipe, live, esc } from './core.js';
import { T, LANGS, language, useLang, startLang, missing } from './i18n.js';
import { ISO_CSS } from './iso-kit.js';
import { synthesizer } from './machines.js';
import { build } from './lessons.js';
import { SUBJECTS } from './subjects.js';
const st = document.createElement('style'); st.textContent = ISO_CSS.replace(/@media \(max-width:560px\)[^\n]*/, ''); document.head.prepend(st);
// Fixed text in index.html: keep the English source and write the chosen language over it.
const fixed = [...document.querySelectorAll('#menu, #panel p, #jump a, main h1, main h2, main h3, main p:not([id]), .eq>span, .chain b, .chain span, .hn label, #hhear, #wipe, footer p')].map(e => [e, e.innerHTML.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')]);
const labels = [...document.querySelectorAll('nav[aria-label], main [aria-label]')].map(e => [e, e.getAttribute('aria-label')]);
const say = () => { fixed.forEach(([e, s]) => { e.innerHTML = tx(s); }); labels.forEach(([e, s]) => e.setAttribute('aria-label', T(s))); $('#prev').setAttribute('aria-label', T('Previous lesson')); $('#next').setAttribute('aria-label', T('Next lesson')); $('#more').innerHTML = SUBJECTS.map(s => `<a href="${s.url(language())}">${s.name[language()]}</a>`).join(''); };

function hero() {
  const s = { b: [], N: 6, th: 1.1, shape: 'square', playing: !matchMedia('(prefers-reduced-motion: reduce)').matches, ...(live.hero || {}) };
  const sh = {
    square: { t: 'Square', b: k => k % 2 ? 4 / (PI * k) : 0, f: t => { const x = ((t % TAU) + TAU) % TAU; return x < PI ? 1 : -1; } },
    ramp: { t: 'Ramp', b: k => 2 / PI * (k % 2 ? 1 : -1) / k, f: t => { const x = (((t + PI) % TAU) + TAU) % TAU - PI; return x / PI; } },
    tri: { t: 'Triangle', b: k => k % 2 ? 8 / (PI * PI * k * k) * (k % 4 === 1 ? 1 : -1) : 0, f: t => 2 / PI * Math.asin(Math.sin(t)) },
    own: { t: 'Your own' } };
  if (!s.b.length) s.b = [1, 2, 3, 4, 5, 6].map(sh.square.b);
  const draw = synthesizer($('#synth')); const cur = s.b.slice();
  $('#shapes').innerHTML = Object.entries(sh).map(([k, v]) => `<button type="button" data-v="${k}">${T(v.t)}</button>`).join('');
  $('#cranks').innerHTML = [1, 2, 3, 4, 5, 6].map(k => `<div class="crank"><label for="b${k}">${T('Crank')} ${k}×</label><output id="o${k}"></output><input type="range" id="b${k}" min="-1.3" max="1.3" step="0.01" aria-label="${T('Crank')} ${k}"></div>`).join('');
  const paint = () => { document.querySelectorAll('#shapes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.shape)); s.b.forEach((v, i) => { $('#b' + (i + 1)).value = v; $('#b' + (i + 1)).parentNode.classList.toggle('off', i >= s.N); $('#o' + (i + 1)).textContent = f(v, 2); }); $('#hn').value = s.N; $('#hno').textContent = s.N; $('#hplay').textContent = T(s.playing ? 'Pause' : 'Turn the crank'); live.hero = { ...s, playing: undefined }; delete live.hero.playing; };
  let raf = 0, last = 0, seen = false;
  const tell = r => { $('#hread').textContent = T('The six motions add up to # right now.').replace('#', f(r.sum, 2)); };
  const frame = t => { const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60; last = t; if (s.playing) s.th += dt * .75; let mv = false; s.b.forEach((v, i) => { const w = i < s.N ? v : 0, q = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-dt / .16); cur[i] += (w - cur[i]) * q; if (Math.abs(w - cur[i]) > .002) mv = true; else cur[i] = w; }); const r = draw({ b: cur, th: s.th, target: sh[s.shape].f }); tell(r); raf = seen && (s.playing || mv) ? requestAnimationFrame(frame) : 0; };
  const kick = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } };
  $('#shapes').onclick = e => { const v = e.target.dataset.v; if (!v) return; s.shape = v; if (sh[v].b) { s.b = [1, 2, 3, 4, 5, 6].map(sh[v].b); s.N = 6; } paint(); kick(); };
  $('#cranks').oninput = e => { s.b[+e.target.id[1] - 1] = +e.target.value; s.shape = 'own'; s.N = Math.max(s.N, +e.target.id[1]); paint(); kick(); };
  $('#hn').oninput = e => { s.N = +e.target.value; paint(); kick(); };
  $('#hplay').onclick = () => { s.playing = !s.playing; paint(); kick(); };
  $('#hhear').onclick = () => tone(s.b.slice(0, s.N));
  s.b.forEach((v, i) => cur[i] = i < s.N ? v : 0); tell(draw({ b: cur, th: s.th, target: sh[s.shape].f })); paint();
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; kick(); }); io.observe($('#synth')); onRebuild(() => { io.disconnect(); seen = false; cancelAnimationFrame(raf); });
}
const boot = async data => {
  Object.assign(live, data?.live || {});
  await startLang(data?.lang); say(); hero(); build();
  const pick = $('#lang'); pick.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" lang="${k}">${v}</option>`).join(''); pick.value = language();
  pick.onchange = async () => {
    try { await useLang(pick.value); } catch { pick.value = language(); return; }
    const top = [...document.querySelectorAll('main section[id], main .lab, main .probs')].filter(e => e.getBoundingClientRect().top < 120).pop(), was = top?.getBoundingClientRect().top;
    teardown(); say(); here(); hero(); build(); show();
    if (top) scrollBy({ top: top.getBoundingClientRect().top - was, behavior: 'instant' });
  };
  const show = () => { const g = Object.keys(progress.got).length, s = Object.keys(progress.solved).length; $('#score').textContent = T(`${s} of ${totals.solved} problems solved, ${g} of ${totals.got} lab tasks done`); document.querySelectorAll('#jump a').forEach(a => { const sec = $(a.getAttribute('href')); const ids = [...sec.querySelectorAll('[id^=prob-]')].map(x => x.id.slice(5)); a.classList.toggle('done', ids.length > 0 && ids.every(i => progress.solved[i + 0] && progress.solved[i + 1])); }); };
  onProgress(show); show();
  $('#wipe').onclick = () => { wipe(); document.querySelectorAll('.prob.done').forEach(x => x.classList.remove('done')); document.querySelectorAll('.goals li').forEach(x => { x.classList.remove('got'); $('b', x).hidden = true; }); $('#wiped').textContent = T('Cleared.'); };
  // The bar: open the list of lessons, or step to the one before or after.
  const links = [...document.querySelectorAll('#jump a')]; let at = 0;
  const here = () => { links.forEach((a, i) => { a.classList.toggle('on', i === at); i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); $('#here').textContent = links[at].textContent; $('#prev').disabled = at === 0; $('#next').disabled = at === links.length - 1; };
  const open = v => { $('#panel').hidden = !v; $('#menu').setAttribute('aria-expanded', v); };
  const go = i => { const s = $(links[i].getAttribute('href')); open(false); at = i; here(); s.scrollIntoView({ behavior: 'instant' }); s.tabIndex = -1; s.focus({ preventScroll: true }); };
  $('#menu').onclick = () => open($('#panel').hidden);
  $('#jump').onclick = e => { const i = links.indexOf(e.target.closest('a')); if (i >= 0 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(i); try { history.replaceState(null, '', links[i].getAttribute('href')); } catch { } } };
  $('#prev').onclick = () => go(at - 1); $('#next').onclick = () => go(at + 1);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#panel').hidden) { open(false); $('#menu').focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('nav')) open(false); });
  here();
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { at = links.findIndex(a => a.getAttribute('href') === '#' + e.target.id); here(); } }), { rootMargin: '-30% 0px -65% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
  window.claude?.hot?.snapshot?.(() => ({ live: JSON.parse(JSON.stringify(live)), lang: language() }));
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

window.__missing = missing;
