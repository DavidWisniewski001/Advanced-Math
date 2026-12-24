// Navigation and language. One chapter shows at a time; its address is #language-chapter, such as #es-resonance.
// ?lang=es also picks a language, and the choice is shared with the other lessons through 'advanced-math-lang'.
{
  const view = $('#views'), nav = $('#nav'), jump = $('#jump'), picks = $$('.lang'); let built = {}, saved = {};
  let done = {}; try { done = JSON.parse(localStorage.getItem('de-lesson') || '{}'); } catch {}
  const levels = [...new Set(Chapters.map((c) => c.level))];
  const link = (id) => `#${Lang.now}-${id}`;
  const read = () => { const m = location.hash.slice(1).match(/^(?:(en|es|pt|tl)(?:-|$))?(.*)$/); return { lang: m[1], i: Math.max(0, Chapters.findIndex((c) => c.id === m[2])) }; };
  const guess = () => { let l; try { l = new URLSearchParams(location.search).get('lang') || localStorage.getItem('advanced-math-lang'); } catch {} l ||= (navigator.language || 'en').slice(0, 3).replace('fil', 'tl').slice(0, 2); return Lang.names[l] ? l : 'en'; };
  for (const p of picks) { p.append(...Object.entries(Lang.names).map(([v, t]) => { const o = document.createElement('option'); o.value = o.lang = v; o.textContent = t; return o; })); p.addEventListener('change', () => { location.hash = `${p.value}-${Chapters[read().i].id}`; }); }
  jump.addEventListener('change', () => { location.hash = link(jump.value); });
  const marks = () => { for (const a of $$('[data-id]', nav)) $('.ok', a).textContent = done[a.dataset.id] ? tr('solved') : ''; };
  function frame() {
    document.documentElement.lang = Lang.now; for (const p of picks) { p.value = Lang.now; p.setAttribute('aria-label', tr('Language')); }
    $('#langl').textContent = tr('Language'); $('#home').textContent = tr('Differential equations lab'); $('#home').href = link(Chapters[0].id); jump.setAttribute('aria-label', tr('Chapter')); nav.setAttribute('aria-label', tr('Chapters'));
    nav.innerHTML = levels.map((l) => `<h2>${tr(l)}</h2><ul>${Chapters.filter((c) => c.level === l).map((c) => `<li><a href="${link(c.id)}" data-id="${c.id}"><span>${tr(c.name)}</span><span class="ok"></span></a></li>`).join('')}</ul>`).join('');
    jump.innerHTML = levels.map((l) => `<optgroup label="${tr(l)}">${Chapters.filter((c) => c.level === l).map((c) => `<option value="${c.id}">${tr(c.name)}</option>`).join('')}</optgroup>`).join(''); marks();
  }
  const values = () => ({ ...saved, ...Object.fromEntries(Object.entries(Store).map(([k, s]) => [k, s.v])) });
  // choices first, because picking an equation resets its sliders
  const restore = (ids) => { for (const pass of ['string', 'number']) for (const k of ids) if (typeof saved[k] === pass) try { Store[k].set(saved[k]); } catch {} };
  const sec = (e) => h('section', { class: 'sec' }, e);
  function make(c, i) {
    const before = new Set(Object.keys(Store)), b = c.build(), el = h('article', { class: 'view', hidden: true }), nxt = Chapters[i + 1], prv = Chapters[i - 1];
    restore(Object.keys(Store).filter((k) => !before.has(k)));
    const lab = b.wide || h('div', { class: 'lab' }, h('div', { class: 'main' }, b.stage[0]), h('div', { class: 'ctl' }, b.ctl), b.stage[1] ? h('div', { class: 'more stage' }, b.stage.slice(1)) : null);
    el.append(h('div', { class: 'field iso top' }, h('div', { class: 'wrap' }, h('header', { class: 'head' }, h('h1', { tabindex: '-1' }, c.title), h('p', { html: rich(c.lead) })), lab)));
    const low = h('div', { class: 'wrap' }, b.below.reduce((o, e) => { const p = o.at(-1); if (e.classList.contains('lab') || e.tagName === 'P') p.append(e); else o.push(sec(e)); return o; }, []));
    if (c.check) low.append(sec(h('div', { class: 'prose' }, h('h2', {}, 'Check yourself'), problem(() => Problems[of(c.check)].make(), () => { done[c.id] = 1; try { localStorage.setItem('de-lesson', JSON.stringify(done)); } catch {} marks(); }).el)));
    const go = (c, k, cls) => c ? h('a', { class: 'btn ' + cls, href: link(c.id) }, h('span', {}, tr(k) + ' ' + tr(c.name))) : h('span');
    low.append(h('nav', { class: 'nextup', 'aria-label': 'Chapters' }, go(prv, 'Back:', ''), go(nxt, 'Next:', 'main')));
    el.append(low); view.append(el); return { el, b };
  }
  let first = true;
  function show() {
    const r = read(), lang = r.lang || (first ? guess() : Lang.now), c = Chapters[r.i], y = scrollY; let same = false;
    if (first || lang !== Lang.now) {
      same = !first; saved = values(); for (const k in built) built[k].el.remove(); for (const k in Store) delete Store[k]; built = {}; Rig.el = null; Theme.list.clear();
      Lang.now = lang; if (r.lang) try { localStorage.setItem('advanced-math-lang', lang); } catch {} frame();
    }
    built[c.id] ??= make(c, r.i);
    for (const k in built) built[k].el.hidden = k !== c.id;
    for (const a of $$('[data-id]', nav)) a.dataset.id === c.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    jump.value = c.id; built[c.id].b.onshow?.();
    if (same) scrollTo(0, y); else if (!first) { scrollTo(0, 0); $('h1', built[c.id].el).focus({ preventScroll: true }); } first = false;
  }
  addEventListener('hashchange', show);
  // keep slider positions when the page is replaced by a new version
  const hot = window.claude?.hot, start = (d) => { if (d?.v) saved = d.v; show(); };
  hot?.snapshot?.(() => ({ v: values() }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
