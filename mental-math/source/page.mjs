// The six problems and the page markup. Runs in the build (English page) and in the browser (when the language changes).
export const CONFIG = {
  add: { ch: 1, kind: "add", fig: "add", speed: 0.62, vb: "0 0 600 440", book: { a: 623, b: 159 }, controls: { a: [100, 999], b: [100, 999] } },
  sub: { ch: 1, kind: "sub", fig: "sub", speed: 0.8, vb: "0 0 600 330", modes: true, book: { a: 725, b: 468, mode: "round" }, controls: { a: [100, 1000], b: [100, 999] } },
  mul: { ch: 2, kind: "mul", fig: "tray", speed: 0.7, vb: "0 0 600 400", tray: { bays: [10, 1], slots: [9, 9], slot: 11 }, book: { n: 42, m: 7, mode: "split" }, controls: { n: [11, 99], m: [2, 9] } },
  round: { ch: 2, kind: "mul", fig: "tray", speed: 0.7, vb: "0 0 600 400", modes: true, tray: { bays: [10, 1], slots: [10, 9], slot: 10.5 }, book: { n: 78, m: 9, mode: "round" }, controls: { n: [11, 99], m: [2, 9] } },
  mul3: { ch: 2, kind: "mul", fig: "tray", speed: 0.8, vb: "0 0 600 400", tray: { bays: [100, 10, 1], slots: [9, 9, 9], slot: 8.4 }, book: { n: 326, m: 7, mode: "split" }, controls: { n: [100, 999], m: [2, 9] } },
  square: { ch: 2, kind: "square", fig: "square", speed: 0.5, vb: "0 0 600 430", book: { n: 77, d: 3 }, controls: { n: [11, 99], d: [1, 9] } },
};
export const LANGS = [["en", "English"], ["es", "Español"], ["pt", "Português"], ["tl", "Tagalog"]];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export function pageBody(T) {
  const quiz = (id, set, h, q) => `<section class="quiz" data-set="${set}"><h3>${h}</h3><p>${esc(q)}</p><div class="opts">${T.problems[id][set].map((o, i) => `<button type="button" aria-pressed="false" data-i="${i}">${esc(o[0])}</button>`).join("")}</div><p class="reply" aria-live="polite"></p></section>`;
  let fig = 0;
  const problem = ([id, c]) => {
    const t = T.problems[id]; fig++;
    return `<article id="${id}"><h2>${esc(t.h)}</h2><p class="ref">${esc(t.ref)}</p><p>${esc(t.p)}</p>
  ${quiz(id, "options", T.ui.predict, t.ask)}
  <div class="lab"><div class="plate"><div><span data-title></span><span>${T.ui.figure} ${fig}. ${esc(t.title)}</span></div><div class="stage iso"><svg class="iso-svg" viewBox="${c.vb}" role="img" aria-label="${esc(t.title + ". " + t.parts)}"></svg></div><div><span data-readout aria-live="polite"></span></div></div>
  <div class="panel">${Object.entries(c.controls).map(([k, [lo, hi]]) => `<div class="ctl"><label for="${id}-${k}">${esc(t[k])}</label><input type="range" id="${id}-${k}" min="${lo}" max="${hi}" value="${c.book[k]}"><input type="number" inputmode="numeric" id="${id}-${k}-n" min="${lo}" max="${hi}" value="${c.book[k]}" aria-label="${esc(t[k])}"></div>`).join("")}
  ${c.modes ? `<div><p class="cap">${T.ui.method}</p><div class="seg"><button type="button" data-mode="round" aria-pressed="false">${T.ui.methodRound}</button><button type="button" data-mode="split" aria-pressed="false">${T.ui.methodSplit}</button></div></div>` : ""}
  <div><p class="cap">${T.ui.stage}</p><div class="seg stages"></div></div><div class="acts"><button type="button" class="play main">${T.ui.play}</button><button type="button" class="reset" hidden>${T.ui.reset}</button></div></div></div>
  <p class="effect" aria-live="polite">${T.ui.same}</p><p class="note"></p><p class="parts">${esc(t.parts)}</p>
  <div class="two"><section><h3>${T.ui.why}</h3><p class="sym">${esc(t.sym)}</p>${t.theory.map((p) => `<p>${esc(p)}</p>`).join("")}</section><section><h3>${T.ui.work}</h3><p class="eq"></p><ol class="steps"></ol></section></div>
  ${quiz(id, "copts", T.ui.check, t.check)}</article>`;
  };
  const recap = (n, to) => `<aside class="recap"><h2>${esc(T.recap[n].h)}</h2><p>${esc(T.recap[n].p)}</p><a href="#${to}">${esc(T.recap[n].link)}</a></aside>`;
  const all = Object.entries(CONFIG), of = (n) => all.filter(([, c]) => c.ch === n).map(problem).join("\n");
  const p = T.practice;
  return `<header><div class="wrap"><select id="lang" aria-label="${T.language}">${LANGS.map(([k, l]) => `<option value="${k}" lang="${k}"${k === T.lang ? " selected" : ""}>${l}</option>`).join("")}</select><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></div></header>
<nav aria-label="${T.navLabel}"><div class="wrap">${all.map(([id]) => `<a href="#${id}">${esc(T.problems[id].nav)}</a>`).join("")}<a href="#practice">${p.nav}</a></div></nav>
<main class="wrap"><p class="chapter" id="chapter-1">${T.chapters[1]}</p>
${of(1)}
${recap(1, "chapter-2")}
<p class="chapter" id="chapter-2">${T.chapters[2]}</p>
${of(2)}
${recap(2, "practice")}
<section id="practice"><h2>${p.h}</h2><p style="margin-top:10px">${esc(p.p)}</p>
<form id="drill-form"><div><label for="drill-kind">${p.kind}</label><select id="drill-kind">${Object.entries(p.kinds).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div><p id="drill-tally" aria-live="polite"></p><p id="drill-sum" aria-live="polite"></p><div><label for="drill-answer">${p.input}</label><input id="drill-answer" inputmode="numeric" autocomplete="off"></div><p id="drill-reply" aria-live="polite"></p><div class="acts"><button class="main">${p.go}</button><button type="button" id="drill-show">${p.show}</button><button type="button" id="drill-next">${p.next}</button></div></form><ol class="steps" id="drill-steps"></ol></section></main>
<footer><div class="wrap"><p>${esc(T.source)}</p></div></footer>`;
}
