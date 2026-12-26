// One long page, like the other lessons: a bar of links, the opening machine, then every chapter in order.
// #resonance opens a chapter. ?lang=es picks a language; the choice is shared with the other lessons through 'advanced-math-lang'.
// Older links such as #es-resonance still work.
{
  const view = $('#views'), nav = $('#nav'), pick = $('#lang'); let saved = {}, queue = [], timer = 0, spy;
  let done = {}; try { done = JSON.parse(localStorage.getItem('de-lesson') || '{}'); } catch {}
  const short = { 'slope-fields': 'Slopes', 'mixing-tank': 'Models', 'solving-by-hand': 'By hand', 'numerical-methods': 'Numerical', 'free-vibration': 'Springs', 'variable-coefficients': 'Variable', resonance: 'Resonance', 'higher-order': 'Higher order', laplace: 'Laplace', systems: 'Systems', 'matrix-methods': 'Matrices', nonlinear: 'Chaos', series: 'Series', 'heat-and-waves': 'Heat', 'eigenvalue-problems': 'Eigenvalues', 'existence-and-stability': 'Existence', practice: 'Practice' };
  const levels = [...new Set(Chapters.map((c) => c.level))];
  const read = () => { const m = location.hash.slice(1).match(/^(?:(en|es|pt|tl)(?:-|$))?(.*)$/); return { lang: m[1], id: m[2] }; };
  const guess = () => { let l; try { l = new URLSearchParams(location.search).get('lang') || localStorage.getItem('advanced-math-lang'); } catch {} l ||= (navigator.language || 'en').slice(0, 3).replace('fil', 'tl').slice(0, 2); return Lang.names[l] ? l : 'en'; };
  const keep = (l) => { try { localStorage.setItem('advanced-math-lang', l); } catch {} };
  const values = () => ({ ...saved, ...Object.fromEntries(Object.entries(Store).map(([k, s]) => [k, s.v])) });
  // choices first, because picking an equation resets its sliders
  const restore = (ids) => { for (const pass of ['string', 'number']) for (const k of ids) if (typeof saved[k] === pass) try { Store[k].set(saved[k]); } catch {} };
  const fresh = (make) => { const before = new Set(Object.keys(Store)), b = make(); restore(Object.keys(Store).filter((k) => !before.has(k))); return b; };
  const marks = () => { for (const a of $$('a', nav)) a.classList.toggle('done', !!done[a.hash.slice(1)]); for (const e of $$('.toc .ok')) e.textContent = done[e.dataset.id] ? tr('solved') : ''; };
  pick.append(...Object.entries(Lang.names).map(([v, t]) => { const o = document.createElement('option'); o.value = o.lang = v; o.textContent = t; return o; }));

  function hero() {
    const slot = h('div', { class: 'machine' }), rig = makeRig(slot), eq = mathbox(), say = h('p', { class: 'say' });
    const p = () => ({ m: m_.v, b: b_.v, k: k_.v, F: 0, w: 1 }), go = () => rig.release(1.5, 0), loop = new Loop((dt) => rig.step(dt, p()), slot);
    const upd = () => { const { m, b, k } = p(), q = b * b - 4 * m * k; eq.set(`${co(m)}y''${term(b, "y'")}${term(k, 'y')}=0`); say.textContent = tr(b === 0 ? 'No damping: the swing never dies.' : q < -1e-6 ? 'Light damping: it swings while it fades.' : q > 1e-6 ? 'Heavy damping: it creeps back without swinging.' : 'Critical damping: the fastest return without a swing.'); if (rig.p) loop.tick(0); };
    const m_ = slider('st-m', 'Mass $m$', .5, 4, .5, 2, upd), b_ = slider('st-b', 'Damping $b$', 0, 16, .1, .6, upd), k_ = slider('st-k', 'Stiffness $k$', 2, 20, .5, 8, upd); upd();
    return { el: h('section', { class: 'hero iso', id: 'start' }, h('div', { class: 'in' },
      h('div', { class: 'intro' }, h('h1', {}, 'Differential equations'), h('p', {}, "A differential equation says how fast something changes. Its solution is the whole motion. This one is Newton's law for a weight on a spring, and the pen draws the solution as it happens."), h('p', {}, 'Change a number and the motion follows. Every chapter below works the same way.')),
      slot, h('div', { class: 'ctl' }, eq.el, m_.el, b_.el, k_.el, h('div', { class: 'btns' }, loop.b, btn('Release again', go)), say))), start() { go(); loop.tick(0); } };
  }
  const toc = () => h('section', { class: 'lesson' }, h('div', { class: 'in' }, h('header', {}, h('h2', {}, 'Every chapter, by level'), h('p', {}, 'The chapters build on each other, but you can start anywhere.')),
    h('div', { class: 'toc' }, levels.map((l) => h('div', {}, h('h3', {}, l), h('ul', {}, Chapters.filter((c) => c.level === l).map((c) => h('li', {}, h('a', { href: '#' + c.id }, c.name), h('span', { class: 'ok', 'data-id': c.id })))))))));
  const sec = (e) => h('section', { class: 'sec' }, e);
  function shell(c) {
    const box = h('div', { class: 'in' }, h('header', {}, h('h2', {}, c.title), h('p', { class: 'ref' }, tr(c.level) + (c.level === 'Practice' ? '' : ' · ' + tr(c.name))), h('p', { html: rich(c.lead) })));
    view.append(h('section', { class: 'lesson iso', id: c.id }, box)); queue.push(() => fill(c, box));
  }
  function fill(c, box) {
    const b = fresh(() => c.build());
    box.append(b.wide || h('div', { class: 'lab first' }, h('div', { class: 'main' }, b.stage[0]), h('div', { class: 'ctl' }, b.ctl), b.stage[1] ? h('div', { class: 'more stage' }, b.stage.slice(1)) : null));
    box.append(...b.below.reduce((o, e) => { const p = o.at(-1); if (e.classList.contains('lab') || e.tagName === 'P') p.append(e); else o.push(sec(e)); return o; }, []));
    if (c.check) box.append(h('div', { class: 'probs' }, h('h3', {}, 'Check yourself'), problem(() => Problems[of(c.check)].make(), () => { done[c.id] = 1; try { localStorage.setItem('de-lesson', JSON.stringify(done)); } catch {} marks(); }).el));
    b.onshow?.();
  }
  // the first chapters are built at once and the rest in short turns, so the page answers quickly
  const all = () => { clearTimeout(timer); while (queue.length) queue.shift()(); };
  const drip = () => { queue.shift()?.(); if (queue.length) timer = setTimeout(drip, 30); };
  const settle = (f) => requestAnimationFrame(() => requestAnimationFrame(f));
  const jump = (id) => { const e = document.getElementById(id); if (!e) return; all(); e.scrollIntoView(); settle(() => { e.scrollIntoView(); setTimeout(() => e.scrollIntoView(), 120); }); };

  function render(lang) {
    saved = values(); clearTimeout(timer); queue = []; for (const k in Store) delete Store[k]; Theme.list.clear(); spy?.disconnect(); view.replaceChildren();
    Lang.now = lang; document.documentElement.lang = lang; document.title = tr('Differential equations'); pick.value = lang; nav.parentNode.setAttribute('aria-label', tr('Chapters'));
    nav.innerHTML = `<a href="#start">${tr('Start')}</a>` + Chapters.map((c) => `<a href="#${c.id}">${tr(short[c.id])}</a>`).join('');
    $('#foot').textContent = tr('Explanations, problems and figures are original to this lesson. Your progress is kept in this browser only. Isometric figures use the Anatomy kit (MIT license, see iso-kit-license.txt).');
    const top = fresh(hero); view.append(top.el, toc()); top.start(); Chapters.forEach(shell); marks(); queue.shift()(); timer = setTimeout(drip, 60);
    spy = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) for (const a of nav.children) { const on = a.hash === '#' + e.target.id; a.classList.toggle('on', on); if (on) { a.setAttribute('aria-current', 'true'); nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2 }); } else a.removeAttribute('aria-current'); } }, { rootMargin: '-30% 0px -65% 0px' });
    for (const s of $$('section[id]', view)) spy.observe(s);
  }
  // stay at the same place on the page when the language changes
  pick.addEventListener('change', () => {
    const at = $$('section[id]', view).filter((s) => s.getBoundingClientRect().top < innerHeight * .4).at(-1), off = at?.getBoundingClientRect().top; keep(pick.value);
    const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.set('lang', pick.value); try { history.replaceState(null, '', u); } catch {} }
    render(pick.value); if (!at || at.id === 'start') return; all(); const back = () => scrollBy(0, document.getElementById(at.id).getBoundingClientRect().top - off); back(); settle(back);
  });
  const follow = () => { const r = read(); if (r.lang && r.lang !== Lang.now) { keep(r.lang); render(r.lang); } if (r.id) jump(r.id); };
  addEventListener('hashchange', follow);
  // keep slider positions when the page is replaced by a new version
  const hot = window.claude?.hot, start = (d) => { if (d?.v) saved = d.v; const r = read(); if (r.lang) keep(r.lang); render(r.lang || guess()); if (r.id && r.id !== 'start') jump(r.id); };
  hot?.snapshot?.(() => ({ v: values() }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
