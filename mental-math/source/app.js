const MODEL = { add: addModel, sub: subModel, mul: mulModel, square: squareModel };
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const LANG_KEY = "advanced-math-lang";

// wires the page that is on screen, in one language
function start(T) {
const say = speech(T), fmt = say.number;
for (const [id, entry] of Object.entries(CONFIG)) {
  const c = { ...entry };
  const box = $(id), svg = box.querySelector(".stage svg"), text = T.problems[id];
  const fig = { add: () => spindleBoard(svg), sub: () => measuringBench(svg), tray: () => countingTray(svg, c.tray), square: () => cuttingTable(svg) }[c.fig]();
  const model = (v) => MODEL[c.kind]({ ...v });
  const book = model(c.book), v = { ...c.book };
  let at = 0, goal = 0, frame = 0, last = 0;
  const parts = { effect: box.querySelector(".effect"), steps: box.querySelector(".steps"), eq: box.querySelector(".eq"), read: box.querySelector("[data-readout]"), title: box.querySelector("[data-title]"), note: box.querySelector(".note"), play: box.querySelector(".play"), reset: box.querySelector(".reset"), stage: box.querySelector(".stages") };
  const names = () => say[c.kind](v, model(v));

  function readout() {
    const m = model(v), k = Math.round(at), done = Math.abs(at - k) < 1e-6;
    const hold = k === 0 ? m.start : m.steps[k - 1].hold;
    parts.read.textContent = done ? `${T.ui.hold} ${fmt(hold)}` : "";
  }
  function paint() { fig.draw(v, at); readout(); }
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    const gap = goal - at, speed = c.speed * (Math.abs(gap) > 1.01 && !playing ? 2.2 : 1);
    at = calm.matches || Math.abs(gap) <= dt * speed ? goal : at + Math.sign(gap) * dt * speed;
    paint();
    if (at !== goal) frame = requestAnimationFrame(tick);
    else { frame = 0; if (goal === c.steps) playing = false; mark(); if (playing) timer = setTimeout(() => go(goal + 1, true), calm.matches ? 900 : 650); }
  }
  let playing = false, timer = 0;
  function go(k, keep = false) { clearTimeout(timer); playing = keep; goal = k; mark(); last = 0; if (!frame) frame = requestAnimationFrame(tick); }
  function mark() {
    parts.stage.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === goal)));
    parts.steps.querySelectorAll("li").forEach((li, i) => li.toggleAttribute("data-on", i === goal - 1));
    parts.play.textContent = goal === c.steps && !playing ? T.ui.replay : T.ui.play;
  }
  // everything in words and numbers that follows from the current values
  function words() {
    const m = model(v), n = names();
    parts.title.textContent = say.title[c.kind](v);
    parts.eq.textContent = say.eq[c.kind](v, m);
    parts.stage.querySelectorAll("button").forEach((b, i) => { b.textContent = i ? n[i - 1][0] : T.ui.first; });
    parts.steps.innerHTML = m.steps.map((s, i) => {
      const was = book.steps[i]?.hold, sameWay = v.mode === c.book.mode;
      return `<li${i === goal - 1 ? " data-on" : ""}><span class="do">${n[i][0]}</span><span class="calc">${n[i][1]}</span><strong>${fmt(s.hold)}</strong><small>${sameWay && was !== s.hold ? `${T.ui.book}: ${fmt(was)}` : ""}</small></li>`;
    }).join("");
    const same = Object.keys(c.book).every((k) => v[k] === c.book[k]);
    parts.reset.hidden = same;
    parts.note.textContent = note(m);
    for (const k of Object.keys(c.controls)) { const [r, num] = [$(`${id}-${k}`), $(`${id}-${k}-n`)]; r.max = num.max = limit(k)[1]; r.value = v[k]; if (document.activeElement !== num) num.value = v[k]; r.setAttribute("aria-valuetext", fmt(v[k])); }
    box.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === v.mode)));
  }
  const limit = (k) => { const [lo, hi] = c.controls[k]; return id === "sub" && k === "b" ? [lo, Math.min(hi, v.a)] : [lo, hi]; };
  function note(m) {
    if (id === "sub") return (v.mode === "round" && m.steps[0].hold < 0 ? text.below + " " : "") + (v.b === v.a ? text.cap : "");
    if (id === "round") return v.mode === "round" && !m.gap ? text.none : "";
    if (id === "square") return m.lo % 10 && m.hi % 10 ? text.notRound : "";
    return "";
  }
  function change(next, label, key) {
    const old = { ...v }, before = model(old);
    Object.assign(v, next);
    if (id === "sub" && v.b > v.a) v.b = v.a;
    const m = model(v), d = m.answer - book.answer;
    if (key === "mode") parts.effect.textContent = say.switched(m.answer);
    else if (key && old[key] !== v[key]) {
      const moved = [], stayed = [];
      m.steps.forEach((s, i) => { const x = { name: say.after(i, m.steps.length), from: before.steps[i].hold, to: s.hold }; (x.from === x.to ? stayed : moved).push(x); });
      parts.effect.textContent = say.effect(label, old[key], v[key], moved, stayed);
    } else if (!key) parts.effect.textContent = T.ui.same;
    words(); if (!frame) paint();
  }
  for (const k of Object.keys(c.controls)) {
    const r = $(`${id}-${k}`), num = $(`${id}-${k}-n`), label = text[k];
    r.addEventListener("input", () => change({ [k]: +r.value }, label, k));
    num.addEventListener("input", () => { const x = Number(num.value), [lo, hi] = limit(k); if (num.value !== "" && Number.isInteger(x) && x >= lo && x <= hi) change(id === "square" && k === "n" ? { n: x } : { [k]: x }, label, k); });
    num.addEventListener("change", () => { const [lo, hi] = limit(k), x = Math.round(Number(num.value)); num.value = num.value === "" || Number.isNaN(x) ? v[k] : Math.min(hi, Math.max(lo, x)); change({ [k]: +num.value }, label, k); });
    num.addEventListener("blur", () => { num.value = v[k]; });
  }
  box.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.mode === v.mode) return; at = goal = Math.min(goal, 0); cancelAnimationFrame(frame); frame = 0; clearTimeout(timer); playing = false; stages(b.dataset.mode); change({ mode: b.dataset.mode }, "", "mode"); mark(); }));
  function stages(mode) {
    c.steps = model({ ...v, mode }).steps.length;
    parts.stage.innerHTML = Array.from({ length: c.steps + 1 }, (_, i) => `<button type="button" aria-pressed="${i === goal}"></button>`).join("");
  }
  parts.stage.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go([...parts.stage.children].indexOf(b)); });
  parts.play.addEventListener("click", () => { if (goal === c.steps) { at = 0; paint(); } go(Math.min(c.steps, Math.floor(at) + 1), true); });
  parts.reset.addEventListener("click", () => { if (v.mode !== c.book.mode) { v.mode = c.book.mode; at = goal = 0; stages(v.mode); mark(); } change({ ...c.book }); parts.play.focus(); });

  box.querySelectorAll(".quiz").forEach((q) => {
    const opts = text[q.dataset.set], out = q.querySelector(".reply");
    q.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const [, ok, why] = opts[+b.dataset.i];
      q.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-pressed", String(x === b)); x.removeAttribute("data-ok"); });
      b.dataset.ok = ok; out.innerHTML = `<b>${ok ? T.ui.right : T.ui.wrong}</b> `; out.append(why);
    });
  });
  stages(v.mode); words(); mark(); paint();
}

/* ---------- practice ---------- */
{
  const kind = $("drill-kind"), input = $("drill-answer"), sum = $("drill-sum"), reply = $("drill-reply"), steps = $("drill-steps"), tally = $("drill-tally");
  const pick = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  let now, began, right = 0, finished = 0, open = true, before = "";
  const make = () => {
    const k = kind.value;
    if (k === "add") return ["add", { a: pick(120, 989), b: pick(112, 989) }];
    if (k === "sub") { const a = pick(320, 999); return ["sub", { a, b: pick(112, a - 40), mode: "round" }]; }
    if (k === "mul") { const n = pick(12, 98); return ["mul", { n: n % 10 ? n : n + 1, m: pick(3, 9), mode: n % 10 > 7 ? "round" : "split" }]; }
    if (k === "mul3") return ["mul", { n: pick(1, 9) * 100 + pick(1, 9) * 10 + pick(1, 9), m: pick(3, 9) }];
    let n; do n = pick(12, 98); while (n % 10 === 0);
    return ["square", { n, d: nearestTen(n) }];
  };
  const fresh = (focus) => {
    let tries = 0; do now = make(); while (say.title[now[0]](now[1]) === before && tries++ < 20);
    before = say.title[now[0]](now[1]);
    sum.textContent = before; input.value = ""; reply.textContent = ""; steps.innerHTML = ""; began = performance.now(); open = true;
    if (focus) input.focus();
  };
  const close = (won) => { if (!open) return; open = false; finished++; right += won; tally.textContent = fill(T.practice.tally, right, finished); };
  $("drill-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.replace(/[\s,]|\.(?=\d{3}$)/g, ""), m = MODEL[now[0]](now[1]);
    if (!/^\d+$/.test(raw)) { reply.textContent = T.practice.need; return; }
    if (+raw === m.answer) { reply.textContent = open ? fill(T.practice.right, fmt(m.answer), Math.round((performance.now() - began) / 1000)) : `${T.ui.right} ${fmt(m.answer)}.`; close(1); }
    else reply.textContent = fill(T.practice.wrong, fmt(+raw));
  });
  $("drill-show").addEventListener("click", () => {
    const m = MODEL[now[0]](now[1]);
    steps.innerHTML = say[now[0]](now[1], m).map(([a, b], i) => `<li><span class="do">${a}</span><span class="calc">${b}</span><strong>${fmt(m.steps[i].hold)}</strong></li>`).join("");
    close(0);
  });
  $("drill-next").addEventListener("click", () => fresh(true));
  kind.addEventListener("change", () => fresh(false));
  fresh(false);
}
}

/* ---------- language ---------- */
const known = (l) => (WORDS[l] ? l : null);
function chosen() {
  let l = null;
  try { l = known(new URLSearchParams(location.search).get("lang")) || known(localStorage.getItem(LANG_KEY)); } catch {}
  const n = (navigator.language || "en").toLowerCase();
  return l || (n.startsWith("es") ? "es" : n.startsWith("pt") ? "pt" : /^(fil|tl)/.test(n) ? "tl" : "en");
}
function show(lang, redraw) {
  const T = WORDS[lang], page = $("page");
  // numbers and methods carry over when the language changes
  const kept = redraw ? [...page.querySelectorAll(".ctl input[type=number]")].map((e) => [e.id, e.value]) : [];
  const modes = redraw ? [...page.querySelectorAll("[data-mode][aria-pressed=true]")].map((b) => [b.closest("article").id, b.dataset.mode]) : [];
  document.documentElement.lang = lang; document.title = T.title;
  if (redraw || lang !== "en") page.innerHTML = pageBody(T);
  start(T);
  modes.forEach(([id, mode]) => page.querySelector(`#${id} [data-mode=${mode}]`).click());
  kept.forEach(([id, value]) => { const e = $(id); if (e.value !== value) { e.value = value; e.dispatchEvent(new Event("input", { bubbles: true })); } });
  $("lang").addEventListener("change", (e) => { const next = e.target.value; try { localStorage.setItem(LANG_KEY, next); } catch {} show(next, true); $("lang").focus(); });
}
show(chosen(), false);
