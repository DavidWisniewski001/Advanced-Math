/* Page logic: builds each lab from LABS and STR, then keeps drawing, numbers, equations and plots in step. */
let T = localize(STR.en), U = T.ui;
const calmQ = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = "http://www.w3.org/2000/svg";
const near0 = (a, b) => Math.abs(a - b) < 5e-4 * Math.max(1, Math.abs(a), Math.abs(b));
const niceStep = (r, n) => { const e = 10 ** Math.floor(Math.log10(r / n)), k = r / n / e; return (k > 5 ? 10 : k > 2 ? 5 : k > 1 ? 2 : 1) * e; };

function labHtml(lab, n) {
  const x = T.labs[lab.id], ctl = Object.entries(lab.ctl).map(([k, r]) => {
    const [sym, name, unit] = x.ctl[k], id = `${lab.id}-${k}`;
    if (typeof r[0] === "string") return `<fieldset class="switch" data-k="${k}"><legend>${name}</legend>${r.map((v) => `<label><input type="radio" name="${id}" id="${id}-${v}" value="${v}"><span>${x.which[v]}</span></label>`).join("")}</fieldset>`;
    return `<div class="ctl${k === "t" ? " time" : ""}"><label for="${id}"><b>${sym}</b> ${name}</label><output for="${id}" id="${id}-o"></output><input type="range" id="${id}" data-k="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}" data-u="${unit}">${k === "t" ? `<button class="play" type="button">${U.play}</button>` : ""}</div>`;
  }).join("");
  const opts = (list, name) => list.map(([t], i) => `<button type="button" data-${name}="${i}" aria-pressed="false">${rich(t)}</button>`).join("");
  return `<section class="lab" id="${lab.id}" aria-labelledby="${lab.id}-h"><header><p class="ref">${x.ref}</p><h2 id="${lab.id}-h">${x.title}</h2></header>
  <div class="intro"><div class="prob">${x.problem.map(para).join("")}</div>
  <div class="ask"><h3>${U.predict}</h3><p>${rich(x.q)}</p><div class="opts">${opts(x.opts, "p")}</div><div class="fb" aria-live="polite" data-fb="p"></div></div></div>
  <div class="bench"><div class="fig iso-plate" data-fig><svg class="iso-svg" role="img" aria-labelledby="${lab.id}-h"></svg></div>
   <div class="side"><h3>${U.controls}</h3>${x.presets ? `<div class="presets" role="group" aria-label="${U.presets}">${x.presets.map((p, i) => `<button type="button" data-preset="${i}">${p}</button>`).join("")}</div>` : ""}<div class="ctls">${ctl}</div><button type="button" class="reset">${U.reset}</button></div>
   <p class="cause" aria-live="polite">${U.start}</p><p class="model">${rich(x.model)}</p></div>
  <div class="data"><div class="tbl"><table><thead><tr><th scope="col">${U.quantity}</th><th scope="col">${U.now}</th><th scope="col">${U.book}</th></tr></thead><tbody>${lab.out.map((k) => `<tr data-o="${k}"><th scope="row" class="${lab.cls[k] || ""}">${rich(x.out[k])}</th><td></td><td></td></tr>`).join("")}</tbody></table></div>
   <figure class="plot"><figcaption>${U.timePlot}</figcaption><svg data-time tabindex="-1" aria-hidden="true"></svg><p class="note">${U.figHelp} ${lab.exact ? T.labs.series.legend : `${U.dashed}.`}</p></figure>
   <figure class="plot eig"><figcaption>${lab.eigTitle ? TR(lab.eigTitle) : U.eigPlot}</figcaption><svg data-eig aria-hidden="true"></svg></figure></div>
  <div class="learn"><div class="theory"><h3>${U.theory}</h3>${x.theory.map((s) => para(s)).join("")}</div>
   <div class="steps"><h3>${U.steps}</h3><ol data-steps></ol></div></div>
  <div class="ask check"><h3>${U.check}</h3><p>${rich(x.check.q)}</p><div class="opts">${opts(x.check.opts, "c")}</div><div class="fb" aria-live="polite" data-fb="c"></div></div>
  ${x.next ? `<p class="next">${rich(x.next)}</p>` : ""}</section>`;
}

function mount(lab, keep = {}) {
  const el = $("#" + lab.id), x = T.labs[lab.id], fig = FIG[lab.id], svg = $(".fig svg", el);
  let s = { ...lab.book, ...keep }, ref = { ...lab.book }, last = null, playing = 0, visible = false, dirty = true;
  const tMax = () => (lab.tMaxOf ? lab.tMaxOf(s) : lab.tMax);
  const all = (st) => { const m = lab.model(st); return { m, o: { ...m, ...(lab.view ? lab.view(m, x) : {}) } }; };
  const show = (k, v) => { if (typeof v !== "number") return v === undefined ? "" : String(v); return f(v, (lab.digits && lab.digits[k]) || 2) + (lab.unit && lab.unit[k] ? " " + lab.unit[k] : ""); };

  svg.setAttribute("viewBox", `0 0 ${fig.w} ${fig.h}`);
  const layers = fig.layers.map((l) => { const g = document.createElementNS(SVGNS, "g"); svg.append(g); if (typeof l === "string") g.innerHTML = l; return [g, l]; });
  const labels = (m) => { for (const t of $$(".fl", svg)) { const fn = x.tags[t.dataset.l]; t.textContent = fn ? fn(m, s) : t.dataset.l.replace(/^n(-?\d)$/, "$1").replace("-", "−"); } };

  function timePlot(m, book) {
    const sv = $("[data-time]", el), W = Math.max(260, sv.clientWidth), H = 210, l = 34, r = 30, t = 10, b = 26, tm = tMax(), ts = linspace(0, tm, 160);
    const lines = lab.curves.map(([c, fn, name]) => ({ c, name, now: ts.map((q) => fn(m, q, s)), old: lab.exact ? ts.map((q) => m.at(q)[c === "cA" ? 0 : 1]) : ts.map((q) => fn(book, q, lab.book)) }));
    const v = lines.flatMap((q) => [...q.now, ...q.old]).filter(Number.isFinite); let lo = Math.min(0, ...v), hi = Math.max(...v, lo + 1); if (lab.exact) { lo = Math.max(lo, -9); hi = Math.min(hi, 16); }
    const st = niceStep(hi - lo, 4); lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st;
    const X = (q) => l + (W - l - r) * q / tm, Y = (q) => t + (H - t - b) * (hi - q) / (hi - lo);
    const path = (a) => { let d = "", pen = false; a.forEach((q, i) => { if (!Number.isFinite(q) || q < lo - 1e-9 || q > hi + 1e-9) { pen = false; return; } d += (pen ? "L" : "M") + X(ts[i]).toFixed(1) + " " + Y(q).toFixed(1); pen = true; }); return d; };
    let g = ""; for (let q = lo; q <= hi + 1e-9; q += st) g += `<path class="${Math.abs(q) < 1e-9 ? "ax" : "gr"}" d="M${l} ${Y(q)}H${W - r}"/><text x="${l - 6}" y="${Y(q) + 4}" text-anchor="end">${f(q)}</text>`;
    const xs = niceStep(tm, 5); for (let q = 0; q <= tm + 1e-9; q += xs) g += `<text x="${X(q)}" y="${H - 8}" text-anchor="middle">${q ? f(q) : "0"}</text>`;
    g += lines.map((q) => `<path class="old ${q.c}" d="${path(q.old)}"/>`).join("") + lines.map((q) => `<path class="now ${q.c}" d="${path(q.now)}"/>`).join("");
    const ends = lines.map((q) => { let i = q.now.length - 1; while (i > 0 && !(q.now[i] <= hi && q.now[i] >= lo)) i--; return { ...q, x: X(ts[i]), y: Y(q.now[i]) }; });
    if (ends[1] && Math.abs(ends[0].y - ends[1].y) < 15 && Math.abs(ends[0].x - ends[1].x) < 20) { const up = ends[0].y <= ends[1].y ? 0 : 1, mid = Math.min(H - b - 10, (ends[0].y + ends[1].y) / 2); ends[up].y = mid - 8; ends[1 - up].y = mid + 8; }
    g += `<path class="cur" d="M${X(s.t)} ${t}V${H - b}"/>` + lab.curves.map(([c, fn]) => { const q = fn(m, s.t, s); return Number.isFinite(q) && q <= hi && q >= lo ? `<circle class="pt ${c}" cx="${X(s.t)}" cy="${Y(q)}" r="4.5"/>` : ""; }).join("") + ends.map((q) => `<text class="nm ${q.c}" x="${q.x + 6}" y="${q.y + 4}">${q.name}</text>`).join("");
    sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.innerHTML = g; sv._x = (px) => Math.max(0, Math.min(tm, (px - l) / (W - l - r) * tm));
  }
  function eigPlot(m, book) {
    const sv = $("[data-eig]", el), W = Math.max(260, sv.clientWidth), H = 210, [a, b] = lab.eigR, sc = (W - 24) / (b - a);
    const I = lab.eigI || Math.max(4.4, ...m.eig.map((q) => Math.abs(q[1]))), sy = Math.min(sc, (H / 2 - 16) / I), X = (q) => 12 + (q - a) * sc, Y = (q) => H / 2 - q * sy;
    let g = `<rect class="lhp" x="0" y="0" width="${X(0)}" height="${H}"/><path class="ax" d="M0 ${Y(0)}H${W}M${X(0)} 0V${H}"/>`;
    const st = niceStep(b - a, 6); for (let q = Math.ceil(a / st) * st; q <= b; q += st) if (Math.abs(q) > 1e-9) g += `<path class="ax" d="M${X(q)} ${Y(0) - 3}v6"/><text x="${X(q)}" y="${H - 7}" text-anchor="middle">${f(q)}</text>`;
    const sti = niceStep(2 * I, 5); for (let q = -Math.floor(I / sti) * sti; q <= I; q += sti) if (Math.abs(q) > 1e-9) g += `<path class="ax" d="M${X(0) - 3} ${Y(q)}h6"/><text x="${X(0) + 13}" y="${Y(q) + 4}">${f(q)}i</text>`;
    g += `<text x="8" y="16">${U.decays}</text>${W - X(0) > 60 ? `<text x="${W - 8}" y="16" text-anchor="end">${U.grows}</text>` : ""}`;
    g += book.eig.map((q) => `<circle class="eo" cx="${X(q[0])}" cy="${Y(q[1])}" r="7"/>`).join("") + m.eig.map((q) => `<circle class="en" cx="${X(q[0])}" cy="${Y(q[1])}" r="4"/>`).join("");
    sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.innerHTML = g;
  }
  function render() {
    const now = all(s), book = all({ ...lab.book, ...(lab.keep ? { [lab.keep]: s[lab.keep] } : {}), t: s.t });
    for (const [g, l] of layers) if (typeof l === "function") g.innerHTML = l(s, now.m);
    labels(now.m);
    for (const inp of $$("input[type=range]", el)) { const k = inp.dataset.k; if (k === "t") inp.max = tMax(); inp.value = s[k]; const u = inp.dataset.u; $("#" + inp.id + "-o").textContent = f(s[k]) + (u ? " " + u : ""); inp.style.setProperty("--p", `${100 * (s[k] - inp.min) / (inp.max - inp.min)}%`); }
    for (const inp of $$("input[type=radio]", el)) inp.checked = s.which === inp.value;
    for (const tr of $$("[data-o]", el)) { const k = tr.dataset.o; tr.cells[1].textContent = show(k, now.o[k]); tr.cells[2].textContent = show(k, book.o[k]); tr.classList.toggle("diff", tr.cells[1].textContent !== tr.cells[2].textContent); }
    $("[data-steps]", el).innerHTML = lab.steps(s, now.m, x.st).map(([h, lines]) => `<li><h4>${esc(h)}</h4>${lines.map(para).join("")}</li>`).join("");
    timePlot(now.m, book.m); eigPlot(now.m, book.m);
    return now;
  }
  const word = (h) => h.replace(/^(.*)$/, "$1");
  function cause(from) {
    const A = all(from), B = all(s), moved = Object.keys(lab.ctl).filter((k) => from[k] !== s[k]);
    if (!moved.length) return;
    const nm = (k) => { const h = x.out[k]; const p = h.split(", $"); return p.length > 1 ? "$" + p[1] : h.charAt(0).toLowerCase() + h.slice(1); };
    const ch = [], same = [];
    for (const k of lab.out) { const a = A.o[k], b = B.o[k]; if (typeof a === "number" && typeof b === "number") { if (near0(a, b) || (a === b)) same.push(nm(k)); else ch.push(`${nm(k)} ${b > a ? U.up : U.down} ${U.to} ${show(k, b)}`); } else if (a !== b) ch.push(`${nm(k)}: ${show(k, b)}`); else if (typeof a === "string") same.push(nm(k)); }
    const head = moved.map((k) => { const c = x.ctl[k]; return typeof s[k] === "string" ? x.which[s[k]] : `${k === "t" ? "t" : c[0]} ${s[k] > from[k] ? U.up : U.down} ${U.to} ${f(s[k])}`; });
    const list = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + " " + U.and + " " + a[a.length - 1] : a[0]);
    const note = B.o.note ? ` ${esc(B.o.note)}` : "";
    $(".cause", el).innerHTML = `<b>${esc(list(head))}</b>, ${U.so} ${ch.length ? rich(list(ch)) : U.nothing}.${same.length && ch.length ? ` <span>${U.same}: ${rich(list(same))}.</span>` : ""}${note}`;
  }
  let idle = 0;
  function set(patch, whole) { if (!idle) ref = { ...s }; clearTimeout(idle); idle = setTimeout(() => { idle = 0; }, 900); if (whole) ref = { ...s }; s = { ...s, ...patch }; s.t = Math.min(s.t, tMax()); queue(); cause(ref); }
  let q = 0; const queue = () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (visible) { render(); dirty = false; } else dirty = true; }); };
  function stop() { cancelAnimationFrame(playing); playing = 0; $(".play", el).textContent = U.play; }
  function play(from = null, versus = null) {
    if (from !== null || s.t >= tMax() - 1e-9) s.t = from || 0;
    const start = { ...s }; let t0 = null, base = s.t; const span = 6500; $(".play", el).textContent = U.pause;
    const tick = (now) => { if (t0 === null) t0 = now; let t = base + (now - t0) / span * tMax(); if (calmQ.matches) t = Math.floor(t / tMax() * 8) / 8 * tMax(); s.t = Math.min(tMax(), Math.max(base, t)); render();
      if (s.t >= tMax()) { stop(); cause(versus ? { ...versus, t: s.t } : start); return; } playing = requestAnimationFrame(tick); };
    playing = requestAnimationFrame(tick);
  }
  el.addEventListener("input", (e) => { const k = e.target.dataset.k; if (k) { stop(); set({ [k]: Number(e.target.value) }); } else if (e.target.type === "radio") { stop(); set({ which: e.target.value }, true); } });
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("play")) { if (playing) stop(); else play(); return; }
    if (b.classList.contains("reset")) { stop(); set(lab.book, true); return; }
    if (b.dataset.preset !== undefined) { stop(); set({ ...lab.book, ...lab.presets[b.dataset.preset] }, true); return; }
    if (b.dataset.run !== undefined) { stop(); set({ ...lab.book, ...lab.demo }, true); if (lab.demo.t === undefined) { render(); play(0, lab.book); } $(".bench", el).scrollIntoView({ block: "start", behavior: calmQ.matches ? "auto" : "smooth" }); return; }
    for (const kind of ["p", "c"]) if (b.dataset[kind] !== undefined) {
      const i = +b.dataset[kind], good = i === (kind === "p" ? lab.ok : lab.ck), why = (kind === "p" ? x.opts : x.check.opts)[i][1];
      $$(`[data-${kind}]`, el).forEach((o) => { o.setAttribute("aria-pressed", o === b); o.classList.toggle("yes", o === b && good); o.classList.toggle("no", o === b && !good); });
      $(`[data-fb="${kind}"]`, el).innerHTML = `<p><b>${good ? U.right : U.wrong}</b> ${rich(why)}</p>${kind === "p" ? `<button type="button" data-run>${U.run}</button>` : ""}`;
    }
  });
  const tp = $("[data-time]", el); let drag = false;
  const seek = (e) => { stop(); set({ t: Math.round(tp._x((e.clientX - tp.getBoundingClientRect().left) * tp.viewBox.baseVal.width / tp.clientWidth) * 100) / 100 }); };
  tp.addEventListener("pointerdown", (e) => { drag = true; tp.setPointerCapture(e.pointerId); seek(e); }); tp.addEventListener("pointermove", (e) => drag && seek(e)); for (const n of ["pointerup", "pointercancel"]) tp.addEventListener(n, () => { drag = false; });
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible && dirty) { render(); dirty = false; } if (!visible && playing) stop(); }, { rootMargin: "300px 0px" }); io.observe(el);
  let w = 0; const ro = new ResizeObserver(() => { const n = el.clientWidth; if (n !== w) { w = n; svg.style.setProperty("--fs", `${(fig.w / Math.max(200, svg.clientWidth) * 13).toFixed(2)}px`); queue(); } }); ro.observe(el);
  render(); dirty = false;
  return { lab, end() { stop(); io.disconnect(); ro.disconnect(); }, get s() { return s; }, set: (p) => { set(p, true); render(); }, render };
}

/* Opening picture: every path bends, except on the two eigenvector lines. */
function flowPicture() {
  const sv = $("#flow"), A = [[-2, 1], [1, -2]], u = 40; let z = [-3, 4.2];
  const xy = (q) => `${(q[0] * u).toFixed(1)} ${(-q[1] * u).toFixed(1)}`, trail = (q, n = 90) => "M" + linspace(0, 4.5, n).map((t) => xy(mv(expm2(A, t), q))).join("L");
  let g = ""; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, r = Math.max(Math.abs(Math.cos(a)) / 7.6, Math.abs(Math.sin(a)) / 5.6); g += `<path d="${trail([Math.cos(a) / r, Math.sin(a) / r])}"/>`; }
  sv.innerHTML = `<g class="ff">${g}</g><path class="ray r1" d="M${xy([-5.4, -5.4])}L${xy([5.4, 5.4])}"/><path class="ray r2" d="M${xy([-5.4, 5.4])}L${xy([5.4, -5.4])}"/><text class="cA" x="${4.5 * u}" y="${-5.1 * u}" text-anchor="end">${T.hero.x1}</text><text class="cB" x="${4.5 * u}" y="${5.35 * u}" text-anchor="end">${T.hero.x2}</text><path class="tr"/><path class="pr"/><circle class="mv" r="6"/><circle class="h" r="11" tabindex="0" role="slider" aria-label="${T.hero.handle}"/>`;
  const h = $(".h", sv); let t = 0, prev = 0, on = false;
  const put = () => { z = z.map((q, i) => Math.max(i ? -5.3 : -7.3, Math.min(i ? 5.3 : 7.3, q))); h.setAttribute("transform", `translate(${xy(z)})`); h.setAttribute("aria-valuetext", `(${f(z[0], 1)}, ${f(z[1], 1)})`); $(".tr", sv).setAttribute("d", trail(z)); const m = (z[0] + z[1]) / 2, d = (z[0] - z[1]) / 2; $(".pr", sv).setAttribute("d", `M0 0L${xy([m, m])}L${xy(z)}L${xy([d, -d])}Z`); $("#flow-r").innerHTML = rich(`$\\v{y}(0) = ${vstr(z, 1)} = \\a{${f(m, 2)}\\mat{1;1}}${d < 0 ? " - " : " + "}\\b{${f(Math.abs(d), 2)}\\mat{1;-1}}$`); dot(); };
  const dot = () => $(".mv", sv).setAttribute("transform", `translate(${xy(mv(expm2(A, t), z))})`);
  const go = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sv.getScreenCTM().inverse()); z = [p.x / u, -p.y / u]; t = 0; put(); };
  let drag = false; h.addEventListener("pointerdown", (e) => { drag = true; h.setPointerCapture(e.pointerId); }); h.addEventListener("pointermove", (e) => drag && go(e)); for (const n of ["pointerup", "pointercancel"]) h.addEventListener(n, () => { drag = false; });
  sv.addEventListener("click", (e) => { if (e.target !== h) go(e); });
  h.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .2], ArrowDown: [0, -.2] }[e.key]; if (k) { e.preventDefault(); z = [z[0] + k[0], z[1] + k[1]]; t = 0; put(); } });
  const tick = (n) => { if (!on) return; if (!drag) t += Math.min(.05, (n - prev) / 1000) * .7; prev = n; if (t > 4.2) t = 0; dot(); requestAnimationFrame(tick); };
  flowPicture.end = () => { on = false; io2.disconnect(); };
  const io2 = new IntersectionObserver((en) => { const v = en[0].isIntersecting; if (v && !on && !calmQ.matches) { on = true; prev = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; }); io2.observe(sv); put();
}

const root = document.documentElement, darkQ = matchMedia("(prefers-color-scheme: dark)");
const theme = () => { document.body.dataset.theme = root.dataset.theme || (darkQ.matches ? "dark" : "light"); }; theme(); darkQ.addEventListener("change", theme); const mo = new MutationObserver(theme); mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

/* Language: ?lang= in the address wins, then the saved choice, then the browser's language. */
const LANGS = { en: "English", es: "Español", pt: "Português", tl: "Tagalog" }, KEY = "advanced-math-lang", menu = $("#lang");
function firstLang() {
  let l = null; try { l = new URLSearchParams(location.search).get("lang"); if (!LANGS[l]) l = localStorage.getItem(KEY); } catch {}
  if (LANGS[l]) return l;
  const b = (navigator.language || "en").toLowerCase(); return b.startsWith("es") ? "es" : b.startsWith("pt") ? "pt" : /^(fil|tl)/.test(b) ? "tl" : "en";
}
window.lesson = {};
function start(next) {
  lang = LANG[next] ? next : "en"; T = localize(STR.en); U = T.ui;
  root.lang = menu.value = lang; document.title = T.hero.title;
  const kept = Object.fromEntries(Object.entries(window.lesson).map(([k, v]) => { v.end(); return [k, v.s]; })); if (flowPicture.end) flowPicture.end();
  for (const e of $$("[data-h]")) e.textContent = T.hero[e.dataset.h];
  $("#flow").setAttribute("aria-label", T.hero.pic); $("nav").setAttribute("aria-label", T.hero.nav);
  $("#labs").innerHTML = LABS.map(labHtml).join("");
  $("#toc").innerHTML = LABS.map((l) => `<a href="#${l.id}">${T.labs[l.id].nav}</a>`).join("");
  $("#recap").innerHTML = T.recap.map(([k, t]) => `<li><a href="#${k}">${T.labs[k].nav}</a><p>${rich(t)}</p></li>`).join(""); $("#after").textContent = T.after;
  flowPicture();
  window.lesson = Object.fromEntries(LABS.map((l) => [l.id, mount(l, kept[l.id])]));
}
menu.innerHTML = Object.entries(LANGS).filter(([k]) => k === "en" || LANG[k]).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
menu.addEventListener("change", () => { try { localStorage.setItem(KEY, menu.value); } catch {} start(menu.value); });
start(firstLang());
