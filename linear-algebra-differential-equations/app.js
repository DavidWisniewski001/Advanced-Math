/* Page logic: builds each lab from LABS and STR, then keeps drawing, numbers, equations and plots in step. */
let T = localize(STR.en), U = T.ui;
const calmQ = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = "http://www.w3.org/2000/svg";
const near0 = (a, b) => Math.abs(a - b) < 5e-4 * Math.max(1, Math.abs(a), Math.abs(b));
const niceStep = (r, n) => { const e = 10 ** Math.floor(Math.log10(r / n)), k = r / n / e; return (k > 5 ? 10 : k > 2 ? 5 : k > 1 ? 2 : 1) * e; };

const plotsOf = (lab) => [lab.p1 || (lab.curves && { title: "time", key: "t", range: [0, lab.tMax], curves: lab.curves, time: true }), lab.p2].filter(Boolean);

function labHtml(lab, n) {
  const x = T.labs[lab.id], plots = plotsOf(lab), ctl = Object.entries(lab.ctl).map(([k, r]) => {
    const [sym, name, unit] = x.ctl[k], id = `${lab.id}-${k}`;
    if (typeof r[0] === "string") return `<fieldset class="switch" data-k="${k}"><legend>${name}</legend>${r.map((v) => `<label><input type="radio" name="${id}" id="${id}-${v}" value="${v}"><span>${x.which[v]}</span></label>`).join("")}</fieldset>`;
    return `<div class="ctl${k === "t" ? " time" : ""}"><label for="${id}"><b>${sym}</b> ${name}${unit ? ` (${unit})` : ""}</label><input type="number" id="${id}-o" data-n="${k}" min="${r[0]}" max="${r[1]}" step="any" inputmode="decimal" aria-label="${name}"><input type="range" id="${id}" data-k="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}">${k === "t" ? `<button class="play" type="button">${U.play}</button>` : ""}</div>`;
  }).join("");
  const opts = (list, name) => list.map(([t], i) => `<button type="button" data-${name}="${i}" aria-pressed="false">${rich(t)}</button>`).join("");
  const stepsBox = `<div class="steps"><h3>${U.steps}</h3><ol data-steps></ol></div>`;
  return `<section class="lab" id="${lab.id}" aria-labelledby="${lab.id}-h"><header><p class="ref">${x.ref}</p><h2 id="${lab.id}-h">${x.title}</h2></header>
  <div class="intro"><div class="prob">${x.problem.map(para).join("")}</div>
  <div class="ask"><h3>${U.predict}</h3><p>${rich(x.q)}</p><div class="opts">${opts(x.opts, "p")}</div><div class="fb" aria-live="polite" data-fb="p"></div></div></div>
  <div class="bench"><div class="fig iso-plate" data-fig><svg class="iso-svg" role="img" aria-labelledby="${lab.id}-h"></svg></div>
   <div class="side"><h3>${U.controls}</h3>${x.presets ? `<div class="presets" role="group" aria-label="${U.presets}">${x.presets.map((p, i) => `<button type="button" data-preset="${i}">${p}</button>`).join("")}</div>` : ""}<div class="ctls">${ctl}</div><button type="button" class="reset">${U.reset}</button></div>
   <p class="cause" aria-live="polite">${U.start}</p><p class="model">${rich(x.model)}</p></div>
  <div class="data n${plots.length + !!lab.eigR}"><div class="tbl"><table><thead><tr><th scope="col">${U.quantity}</th><th scope="col">${U.now}</th><th scope="col">${U.book}</th></tr></thead><tbody>${lab.out.map((k) => `<tr data-o="${k}"><th scope="row" class="${(lab.cls && lab.cls[k]) || ""}">${rich(x.out[k])}</th><td></td><td></td></tr>`).join("")}</tbody></table></div>
   ${plots.map((p, i) => `<figure class="plot"><figcaption>${p.time ? U.timePlot : U.plots[p.title]}</figcaption><svg data-plot="${i}" class="${p.key ? "seek" : ""}" aria-hidden="true"></svg><p class="note">${[p.key === "t" ? U.figHelp : p.key ? U.legend.tapx : "", lab.exact ? T.labs.series.legend : lab.id === "euler" ? U.legend.exact : lab.id === "sumOf" ? U.legend.target : p.own ? "" : `${U.dashed}.`].filter(Boolean).join(" ")}</p></figure>`).join("")}
   ${lab.eigR ? `<figure class="plot eig"><figcaption>${lab.eigTitle ? TR(lab.eigTitle) : lab.id === "conv" ? U.pole : lab.id === "tent" ? U.poles : lab.id === "map" || lab.id === "crank" || lab.id === "bath" || lab.id === "lift" ? U.expo : U.eigPlot}</figcaption><svg data-eig aria-hidden="true"></svg></figure>` : ""}${plots.length + !!lab.eigR ? "" : stepsBox}</div>
  <div class="learn"><div class="theory"><h3>${U.theory}</h3>${x.theory.map((s) => para(s)).join("")}</div>
   ${plots.length + !!lab.eigR ? stepsBox : ""}</div>
  <div class="ask check"><h3>${U.check}</h3><p>${rich(x.check.q)}</p><div class="opts">${opts(x.check.opts, "c")}</div><div class="fb" aria-live="polite" data-fb="c"></div></div>
  <form class="ask prac" novalidate><h3>${U.prac}</h3><p data-pq></p><div class="prow"><label>${U.answer} <input type="text" inputmode="decimal" autocomplete="off" data-pa></label><button type="submit">${U.checkIt}</button><button type="button" data-pn>${U.newNums}</button><button type="button" data-ps>${U.showMe}</button></div><div class="fb" aria-live="polite" data-fb="n"></div></form>
  ${x.next ? `<p class="next">${rich(x.next)}</p>` : ""}</section>`;
}

/* Problems at the end of a chapter. Every one can be drawn again with new numbers. */
const solvedSets = {};
function setHtml(c) {
  return `<section class="lab set" id="set${c + 1}" aria-labelledby="set${c + 1}-h"><header><h2 id="set${c + 1}-h">${U.set}</h2><p>${U.setD}</p><p class="tally" aria-live="polite"></p></header><ol>${T.sets[c].map((q, i) => `<li><form class="prac" data-i="${i}" novalidate><p class="ref">${q.ref}</p><div data-sq></div><div class="prow"><label>${U.answer} <input type="text" inputmode="decimal" autocomplete="off" data-sa></label><button type="submit">${U.checkIt}</button><button type="button" data-sn>${U.newOne}</button></div><div class="fb" aria-live="polite" data-sf></div><details><summary>${U.hint}</summary><div data-sh></div></details><details><summary>${U.sol}</summary><div data-sw></div></details></form></li>`).join("")}</ol></section>`;
}
function mountSet(c) {
  const el = $("#set" + (c + 1)), tasks = [], done = solvedSets[c] || (solvedSets[c] = new Set());
  const tally = () => { $(".tally", el).textContent = `${U.solved}: ${done.size} / ${T.sets[c].length}`; $$("li", el).forEach((li, i) => li.classList.toggle("done", done.has(i))); };
  const draw = (form) => {
    const i = +form.dataset.i, q = T.sets[c][i]; let n; do n = SETS[c][i](); while (!Number.isFinite(n.v) || Math.abs(n.v) < .015 || Math.abs(n.v) > 1e5); tasks[i] = n; const put = (s) => para(fillIn(s, n));
    $("[data-sq]", form).innerHTML = put(q.q); $("[data-sh]", form).innerHTML = put(q.hint); $("[data-sw]", form).innerHTML = q.s.map(put).join(""); $("[data-sa]", form).value = ""; $("[data-sf]", form).innerHTML = ""; $$("details", form).forEach((d) => { d.open = false; });
  };
  const forms = $$("form", el); forms.forEach(draw); tally();
  el.addEventListener("submit", (e) => { e.preventDefault(); const form = e.target, i = +form.dataset.i, v = readNum($("[data-sa]", form).value), good = closeTo(v, tasks[i].v); if (good) { done.add(i); tally(); } $("[data-sf]", form).innerHTML = `<p>${Number.isFinite(v) ? (good ? `<b>${U.pOk}</b> ${U.isAns}: ${f(tasks[i].v)}` : U.pNo2) : U.pEmpty}</p>`; });
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-sn]"); if (b) draw(b.closest("form")); });
  return { tasks, end() {}, s: undefined };
}
const readNum = (t) => { const raw = t.trim().replace("−", "-").replace(",", "."), q = raw.match(/^(-?[\d.]+)\s*\/\s*(-?[\d.]+)$/); return raw === "" ? NaN : q ? q[1] / q[2] : Number(raw); };
const closeTo = (v, x) => Math.abs(v - x) <= Math.max(.0055, Math.abs(x) * .005);

function mount(lab, keep = {}) {
  const el = $("#" + lab.id), x = T.labs[lab.id], fig = FIG[lab.id], svg = $(".fig svg", el);
  let s = { ...lab.book, ...keep }, ref = { ...lab.book }, last = null, playing = 0, visible = false, dirty = true;
  const tMax = () => (lab.tMaxOf ? lab.tMaxOf(s) : lab.tMax);
  const all = (st) => { const m = lab.model(st); return { m, o: { ...m, ...(lab.view ? lab.view(m, x) : {}) } }; };
  const show = (k, v) => { if (v === null || Number.isNaN(v)) return U.none; if (typeof v !== "number") return v === undefined ? "" : String(v); return f(v, (lab.digits && lab.digits[k]) || 2) + (lab.unit && lab.unit[k] ? " " + lab.unit[k] : ""); };

  svg.setAttribute("viewBox", `0 0 ${fig.w} ${fig.h}`);
  const layers = fig.layers.map((l) => { const g = document.createElementNS(SVGNS, "g"); svg.append(g); if (typeof l === "string") g.innerHTML = l; return [g, l]; });
  const labels = (m) => { for (const t of $$(".fl", svg)) { const k = t.dataset.l, fn = (x.tags && x.tags[k]) || (lab.tags && lab.tags[k]); t.textContent = fn ? fn(m, s) : k.replace(/^n(-?\d+)$/, "$1").replace("-", "−"); } };

  const plots = plotsOf(lab);
  function drawPlot(i, m, book, bs) {
    const p = plots[i], sv = $(`[data-plot="${i}"]`, el), W = Math.max(260, sv.clientWidth), H = 210, l = 38, r = 30, t = 10, b = 26;
    const [x0, x1] = p.time ? [0, tMax()] : typeof p.range === "function" ? p.range(m) : p.range, ts = linspace(x0, x1, p.n || 160), ex2 = lab.exact && p.time;
    const lines = (p.curves || []).map(([c, fn, name]) => ({ c, name, now: ts.map((q) => fn(m, q, s)), old: ex2 ? ts.map((q) => m.at(q)[c === "cA" ? 0 : 1]) : p.own ? [] : ts.map((q) => fn(book, q, bs)) }));
    for (const q of lines) if (q.old.every((v, k) => Math.abs(v - q.now[k]) < 1e-9)) q.old = [];
    let lo, hi; if (p.y) [lo, hi] = typeof p.y === "function" ? p.y(s) : p.y; else { const v = lines.flatMap((q) => [...q.now, ...q.old]).filter(Number.isFinite); lo = Math.min(0, ...v); hi = Math.max(...v, lo + (Math.max(...v) - lo > 1e-6 ? 0 : 1)); if (lab.exact) { lo = Math.max(lo, -9); hi = Math.min(hi, 16); } }
    const st = niceStep(hi - lo, 4); if (!p.y) { lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st; }
    const X = (q) => l + (W - l - r) * (q - x0) / (x1 - x0), Y = (q) => t + (H - t - b) * (hi - q) / (hi - lo), inside = (q) => Number.isFinite(q) && q >= lo - 1e-9 && q <= hi + 1e-9;
    const pathXY = (xs, ys) => { let d = "", pen = false; ys.forEach((q, k) => { const at = (u, v) => X(u).toFixed(1) + " " + Y(v).toFixed(1), a = ys[k - 1]; if (inside(q)) { if (!pen && k && Number.isFinite(a)) { const e = a > hi ? hi : lo; d += "M" + at(xs[k - 1] + (xs[k] - xs[k - 1]) * (e - a) / (q - a), e); pen = true; } d += (pen ? "L" : "M") + at(xs[k], q); pen = true; } else { if (pen && Number.isFinite(q)) { const e = q > hi ? hi : lo; d += "L" + at(xs[k - 1] + (xs[k] - xs[k - 1]) * (e - a) / (q - a), e); } pen = false; } }); return d; };
    let g = ""; for (let q = Math.ceil(lo / st - 1e-9) * st; q <= hi + 1e-9; q += st) g += `<path class="${Math.abs(q) < 1e-9 ? "ax" : "gr"}" d="M${l} ${Y(q)}H${W - r}"/><text x="${l - 6}" y="${Y(q) + 4}" text-anchor="end">${f(q, st < .1 ? 2 : 1)}</text>`;
    const xs = niceStep(x1 - x0, 5); for (let q = Math.ceil(x0 / xs - 1e-9) * xs; q <= x1 + 1e-9; q += xs) g += `<text x="${X(q)}" y="${H - 8}" text-anchor="middle">${Math.abs(q) < 1e-9 ? "0" : f(q)}</text>`;
    if (x0 < 0) g += `<path class="ax" d="M${X(0)} ${t}V${H - b}"/>`;
    if (p.path) { const line = (P) => pathXY(P.map((q) => q[0]), P.map((q) => q[1])); g += `<path class="old cB" d="${line(p.path(book, bs))}"/><path class="now cB" d="${line(p.path(m, s))}"/>`; }
    g += lines.map((q) => `<path class="old ${q.c}" d="${pathXY(ts, q.old)}"/>`).join("") + lines.map((q) => `<path class="now ${q.c}" d="${pathXY(ts, q.now)}"/>`).join("");
    const ends = lines.filter((q) => q.name).map((q) => { let k = q.now.length - 1; while (k > 0 && !inside(q.now[k])) k--; return { ...q, x: X(ts[k]), y: Math.max(t + 6, Math.min(H - b - 4, Y(q.now[k]))) }; }).sort((u, v) => u.y - v.y);
    for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 15 && Math.abs(ends[k].x - ends[k - 1].x) < 24) { const mid = Math.min(H - b - 12, (ends[k].y + ends[k - 1].y) / 2); ends[k - 1].y = mid - 8; ends[k].y = mid + 8; }
    if (p.key) { const at = s[p.key]; g += `<path class="cur" d="M${X(at)} ${t}V${H - b}"/>` + (p.curves || []).map(([c, fn]) => { const q = fn(m, at, s); return inside(q) ? `<circle class="pt ${c}" cx="${X(at)}" cy="${Y(q)}" r="4.5"/>` : ""; }).join(""); }
    if (p.pt) { const [u, v] = p.pt(m, s); if (inside(v) && u >= x0 && u <= x1) g += `<circle class="pt cK" cx="${X(u)}" cy="${Y(v)}" r="5"/>`; }
    g += ends.map((q) => `<text class="nm ${q.c}" x="${Math.min(q.x + 5, W - 8 * q.name.length)}" y="${q.y + 4}">${q.name}</text>`).join("");
    sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.innerHTML = g; sv._x = (px) => Math.max(x0, Math.min(x1, x0 + (px - l) / (W - l - r) * (x1 - x0)));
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
    const bs = { ...lab.book, ...(lab.keep ? { [lab.keep]: s[lab.keep] } : {}), ...(lab.ctl.t ? { t: s.t } : {}) }, now = all(s), book = all(bs);
    for (const [g, l] of layers) if (typeof l === "function") g.innerHTML = l(s, now.m);
    labels(now.m);
    for (const inp of $$("input[type=range]", el)) { const k = inp.dataset.k; if (k === "t") inp.max = tMax(); inp.value = s[k]; const box = $("#" + inp.id + "-o"); if (box !== document.activeElement) box.value = +s[k].toFixed(3); inp.style.setProperty("--p", `${100 * (s[k] - inp.min) / (inp.max - inp.min)}%`); }
    for (const inp of $$("input[type=radio]", el)) inp.checked = s[inp.closest("fieldset").dataset.k] === inp.value;
    for (const tr of $$("[data-o]", el)) { const k = tr.dataset.o; tr.cells[1].textContent = show(k, now.o[k]); tr.cells[2].textContent = show(k, book.o[k]); tr.classList.toggle("diff", tr.cells[1].textContent !== tr.cells[2].textContent); }
    $("[data-steps]", el).innerHTML = lab.steps(s, now.m, x.st).map(([h, lines]) => `<li><h4>${esc(h)}</h4>${lines.map(para).join("")}</li>`).join("");
    plots.forEach((p, i) => drawPlot(i, now.m, book.m, bs)); if (lab.eigR) eigPlot(now.m, book.m);
    return now;
  }
  function cause(from) {
    const A = all(from), B = all(s), moved = Object.keys(lab.ctl).filter((k) => from[k] !== s[k]);
    if (!moved.length) return;
    const nm = (k) => { const h = x.out[k]; const p = h.split(", $"); return p.length > 1 ? "$" + p[1] : h.charAt(0).toLowerCase() + h.slice(1); };
    const ch = [], same = [];
    for (const k of lab.out) { const a = A.o[k], b = B.o[k]; if (typeof a === "number" && typeof b === "number") { if (near0(a, b) || (a === b)) same.push(nm(k)); else ch.push(`${nm(k)} ${b > a ? U.up : U.down} ${U.to} ${show(k, b)}`); } else if (a !== b) ch.push(`${nm(k)}: ${show(k, b)}`); else if (typeof a === "string") same.push(nm(k)); }
    const head = moved.map((k) => { const c = x.ctl[k]; return typeof s[k] === "string" ? x.which[s[k]] : `${k === "t" ? "t" : c[0] || c[1]} ${s[k] > from[k] ? U.up : U.down} ${U.to} ${f(s[k])}`; });
    const list = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + " " + U.and + " " + a[a.length - 1] : a[0]);
    const note = B.o.note ? ` ${esc(B.o.note)}` : "";
    $(".cause", el).innerHTML = `<b>${esc(list(head))}</b>, ${U.so} ${ch.length ? rich(list(ch)) : U.nothing}.${same.length && ch.length ? ` <span>${U.same}: ${rich(list(same))}.</span>` : ""}${note}`;
  }
  let idle = 0;
  function set(patch, whole) { if (!idle) ref = { ...s }; clearTimeout(idle); idle = setTimeout(() => { idle = 0; }, 900); if (whole) ref = { ...s }; s = { ...s, ...patch }; if (lab.ctl.t) s.t = Math.min(s.t, tMax()); queue(); cause(ref); }
  let q = 0; const queue = () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (visible) { render(); dirty = false; } else dirty = true; }); };
  function stop() { cancelAnimationFrame(playing); playing = 0; if (lab.ctl.t) $(".play", el).textContent = U.play; }
  function play(from = null, versus = null) {
    if (from !== null || s.t >= tMax() - 1e-9) s.t = from || lab.t0 || 0;
    const start = { ...s }; let t0 = null, base = s.t; const span = 6500; $(".play", el).textContent = U.pause;
    const tick = (now) => { if (t0 === null) t0 = now; let t = base + (now - t0) / span * tMax(); if (calmQ.matches) t = Math.floor(t / tMax() * 8) / 8 * tMax(); s.t = Math.min(tMax(), Math.max(base, t)); render();
      if (s.t >= tMax()) { stop(); cause(versus ? { ...versus, t: s.t } : start); return; } playing = requestAnimationFrame(tick); };
    playing = requestAnimationFrame(tick);
  }
  /* Practice: numbers from the sliders' ranges, one result to work out by hand. Only the numbers that matter are listed. */
  let task = null;
  function newTask() {
    const [outs, fixed] = PRAC[lab.id], pick = (a) => a[Math.floor(Math.random() * a.length)];
    for (let tries = 0; tries < 200; tries++) {
      const st = { ...lab.book }, key = pick(outs);
      for (const [k, r] of Object.entries(lab.ctl)) { if (typeof r[0] === "string") { st[k] = pick(fixed[k] || r); continue; } if (fixed[k]) { st[k] = pick(fixed[k]); continue; } const d = Math.max(r[2], niceStep(r[1] - r[0], 10)), n = Math.floor((r[1] - r[0]) / d + 1e-9); st[k] = +(Math.ceil(r[0] / d - 1e-9) * d + d * Math.floor(Math.random() * n)).toFixed(4); if (st[k] < r[0]) st[k] = r[0]; }
      if (lab.tMaxOf && st.t >= lab.tMaxOf(st)) continue;
      const v = all(st).o[key]; if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 1e5 || (Math.abs(v) < .02 && tries < 60)) continue;
      task = { st, key, v }; break;
    }
    const given = Object.entries(lab.ctl).filter(([k, r]) => typeof r[0] === "string" || [r[0], r[0] + r[2] * Math.round((r[1] - r[0]) / 2 / r[2]), r[1], r[0] + r[2]].some((q) => { const w = all({ ...task.st, [k]: q }).o[task.key]; return typeof w === "number" && Math.abs(w - task.v) > 1e-6; })).map(([k]) => (typeof task.st[k] === "string" ? x.which[task.st[k]] : `${x.ctl[k][0] || x.ctl[k][1]} = ${f(task.st[k])}${x.ctl[k][2] ? " " + x.ctl[k][2] : ""}`));
    const h = x.out[task.key], u = lab.unit && lab.unit[task.key];
    $("[data-pq]", el).innerHTML = `${U.take} <b>${esc(given.join(", "))}</b>. ${U.find}: ${rich(h)}${u ? ` (${u})` : ""}.`; $("[data-pa]", el).value = ""; $('[data-fb="n"]', el).innerHTML = "";
  }
  el.addEventListener("submit", (e) => { e.preventDefault(); const v = readNum($("[data-pa]", el).value), good = closeTo(v, task.v); $('[data-fb="n"]', el).innerHTML = `<p>${Number.isFinite(v) ? (good ? `<b>${U.pOk}</b> ${rich(x.out[task.key])}: ${show(task.key, task.v)}` : U.pNo) : U.pEmpty}</p>`; });
  el.addEventListener("focusout", (e) => { const k = e.target.dataset.n; if (k) e.target.value = +s[k].toFixed(3); });
  el.addEventListener("input", (e) => { const n = e.target.dataset.n; if (n) { const v = Number(e.target.value), r = lab.ctl[n]; if (e.target.value === "" || !Number.isFinite(v)) return; stop(); const w = Math.max(r[0], Math.min(r[1], v)); set({ [n]: r[2] >= 1 ? Math.round(w) : w }); return; } const k = e.target.dataset.k; if (k) { stop(); set({ [k]: Number(e.target.value) }); } else if (e.target.type === "radio") { stop(); set({ [e.target.closest("fieldset").dataset.k]: e.target.value }, true); } });
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pn !== undefined) { newTask(); return; }
    if (b.dataset.ps !== undefined) { stop(); set({ ...task.st }, true); $(".bench", el).scrollIntoView({ block: "start", behavior: calmQ.matches ? "auto" : "smooth" }); return; }
    if (b.classList.contains("play")) { if (playing) stop(); else play(); return; }
    if (b.classList.contains("reset")) { stop(); set(lab.book, true); return; }
    if (b.dataset.preset !== undefined) { stop(); set({ ...lab.book, ...lab.presets[b.dataset.preset] }, true); return; }
    if (b.dataset.run !== undefined) { stop(); set({ ...lab.book, ...lab.demo }, true); if (lab.ctl.t && lab.demo.t === undefined) { render(); play(0, lab.book); } else cause(lab.book); $(".bench", el).scrollIntoView({ block: "start", behavior: calmQ.matches ? "auto" : "smooth" }); return; }
    for (const kind of ["p", "c"]) if (b.dataset[kind] !== undefined) {
      const i = +b.dataset[kind], good = i === (kind === "p" ? lab.ok : lab.ck), why = (kind === "p" ? x.opts : x.check.opts)[i][1];
      $$(`[data-${kind}]`, el).forEach((o) => { o.setAttribute("aria-pressed", o === b); o.classList.toggle("yes", o === b && good); o.classList.toggle("no", o === b && !good); });
      $(`[data-fb="${kind}"]`, el).innerHTML = `<p><b>${good ? U.right : U.wrong}</b> ${rich(why)}</p>${kind === "p" ? `<button type="button" data-run>${U.run}</button>` : ""}`;
    }
  });
  for (const [i, p] of plots.entries()) if (p.key) {
    const tp = $(`[data-plot="${i}"]`, el), [lo, hi, st] = lab.ctl[p.key]; let drag = false;
    const seek = (e) => { stop(); const v = tp._x((e.clientX - tp.getBoundingClientRect().left) * tp.viewBox.baseVal.width / tp.clientWidth); set({ [p.key]: +Math.max(lo, Math.min(p.key === "t" ? tMax() : hi, Math.round((v - lo) / st) * st + lo)).toFixed(4) }); };
    tp.addEventListener("pointerdown", (e) => { drag = true; tp.setPointerCapture(e.pointerId); seek(e); }); tp.addEventListener("pointermove", (e) => drag && seek(e)); for (const n of ["pointerup", "pointercancel"]) tp.addEventListener(n, () => { drag = false; });
  }
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible && dirty) { render(); dirty = false; } if (!visible && playing) stop(); }, { rootMargin: "300px 0px" }); io.observe(el);
  let w = 0; const ro = new ResizeObserver(() => { const n = el.clientWidth; if (n !== w) { w = n; svg.style.setProperty("--fs", `${(fig.w / Math.max(200, svg.clientWidth) * 13).toFixed(2)}px`); queue(); } }); ro.observe(el);
  render(); dirty = false; newTask();
  return { lab, end() { stop(); io.disconnect(); ro.disconnect(); }, get s() { return s; }, get task() { return task; }, set: (p) => { set(p, true); render(); }, render };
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
const byId = Object.fromEntries(LABS.map((l) => [l.id, l])), chapterOf = (id) => CHAPTERS.findIndex((c) => c.includes(id)), kept = {};
let chapter = 0, chapterSet = null;
const place = () => { const h = location.hash.slice(1), k = /^(?:ch|set)([1-8])$/.exec(h), c = k ? k[1] - 1 : chapterOf(h); return [c < 0 ? chapter : c, h]; };
/* One chapter is on the page at a time. #ch3 opens a chapter, #tanks opens the chapter that holds that machine. */
function openChapter(c) {
  for (const [k, v] of Object.entries(window.lesson)) { v.end(); kept[k] = v.s; }
  chapter = c; const ids = CHAPTERS[c], info = T.chapters[c];
  document.title = `${U.ch} ${c + 1}: ${info.t}`;
  $("#labs").innerHTML = `<header class="chap" id="ch${c + 1}"><h2>${U.ch} ${c + 1}: ${info.t}</h2><p>${rich(info.d)}</p></header>` + ids.map((id) => labHtml(byId[id])).join("") + setHtml(c);
  $("#toc").innerHTML = `<div class="chs"><span>${U.ch}</span>${CHAPTERS.map((_, i) => `<a href="#ch${i + 1}" aria-label="${U.ch} ${i + 1}: ${T.chapters[i].t}"${i === c ? ' aria-current="true"' : ""}>${i + 1}</a>`).join("")}</div><div class="ms"><a href="#set${c + 1}">${U.setNav}</a>${ids.map((id) => `<a href="#${id}">${T.labs[id].nav}</a>`).join("")}</div>`;
  $("#recap").innerHTML = ids.map((id) => `<li><a href="#${id}">${T.labs[id].nav}</a><p>${rich(T.labs[id].gist)}</p></li>`).join("");
  const go = (i, w) => (T.chapters[i] ? `<a class="go" href="#ch${i + 1}"><span>${w}</span>${i + 1}. ${T.chapters[i].t}</a>` : "<span></span>");
  $("#after").innerHTML = go(c - 1, U.prevCh) + go(c + 1, U.nextCh);
  window.lesson = Object.fromEntries(ids.map((id) => [id, mount(byId[id], kept[id])])); chapterSet = mountSet(c);
}
function start(next) {
  lang = LANG[next] ? next : "en"; T = localize(STR.en); U = T.ui;
  root.lang = menu.value = lang; if (flowPicture.end) flowPicture.end();
  for (const e of $$("[data-h]")) e.textContent = T.hero[e.dataset.h];
  $("#flow").setAttribute("aria-label", T.hero.pic); $("nav").setAttribute("aria-label", T.hero.nav);
  $("#index").innerHTML = `<h2>${U.index}</h2><p>${U.indexNote}</p><ol>${T.chapters.map((q, i) => `<li><h3><a href="#ch${i + 1}">${i + 1}. ${q.t}</a></h3><div>${CHAPTERS[i].map((id) => `<a href="#${id}">${T.labs[id].nav}</a>`).join("")}<a href="#set${i + 1}">${U.set}</a></div></li>`).join("")}</ol>`;
  flowPicture(); const [c, h] = place(); openChapter(c); if (h) { const e = document.getElementById(h); if (e) e.scrollIntoView(); }
}
addEventListener("hashchange", () => { const [c, h] = place(); if (c !== chapter) openChapter(c); const e = document.getElementById(h); if (e) e.scrollIntoView(); });
menu.innerHTML = Object.entries(LANGS).filter(([k]) => k === "en" || LANG[k]).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
menu.addEventListener("change", () => { try { localStorage.setItem(KEY, menu.value); } catch {} const y = scrollY; start(menu.value); scrollTo(0, y); });
start(firstLang());
