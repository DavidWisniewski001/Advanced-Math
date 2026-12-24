// Shared pieces: complex arithmetic, formulas, controls and the draggable 2D plane.
import { tx } from "./i18n.js";
export const TAU = Math.PI * 2;
export const C = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  k: (a, s) => [a[0] * s, a[1] * s],
  abs: (a) => Math.hypot(a[0], a[1]),
  arg: (a) => Math.atan2(a[1], a[0]),
  exp: (a) => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])],
  cis: (t, r = 1) => [r * Math.cos(t), r * Math.sin(t)],
  sin: (a) => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])],
};
const tidy = (v, d) => { const s = Math.abs(v).toFixed(d); return [Number(s) === 0 ? "" : v < 0 ? "−" : "", s]; };
export const num = (v, d = 2) => tidy(v, d).join("");
export const cx = (z, d = 2) => { const [s, t] = tidy(z[1], d); return `${num(z[0], d)} ${s ? "−" : "+"} ${t}i`; };
export const deg = (t) => num((t * 180) / Math.PI, 0) + "°";
export const small = (v) => (v === 0 ? "0" : v >= 0.001 ? v.toFixed(4) : `${(v / 10 ** Math.floor(Math.log10(v))).toFixed(1)} × 10${String(Math.floor(Math.log10(v))).replace(/./g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c] ?? "⁻")}`);

const plain = document.createElement("textarea");
export function tex(html, wide) {
  return html.replace(/\$([^$]+)\$([.,:;?)]*)/g, (_, src, end) => {
    plain.innerHTML = src;
    const wrap = (m) => (end && src.length < 30 ? `<span style="white-space:nowrap">${m}${end}</span>` : m + end);
    return wrap(window.katex ? window.katex.renderToString((wide ? "\\displaystyle " : "") + plain.value, { throwOnError: false, displayMode: false }) : src);
  });
}

// Values that survive a reload of the page after an edit.
const hot = window.claude?.hot;
export const S = { ...(hot?.data ?? {}) };
hot?.snapshot?.(() => S);

// Each touch, click or key press starts a new "gesture", so "was" values hold still while a drag goes on.
let gesture = 0;
for (const n of ["pointerdown", "keydown"]) addEventListener(n, () => gesture++, true);

export const DONE = { key: "complex-analysis-goals", all: 0, set: {} };
try { DONE.set = JSON.parse(localStorage.getItem(DONE.key)) || {}; } catch {}
export const SOLVED = { key: "complex-analysis-problems", all: 0, set: {} };
try { SOLVED.set = JSON.parse(localStorage.getItem(SOLVED.key)) || {}; } catch {}
SOLVED.save = () => { try { localStorage.setItem(SOLVED.key, JSON.stringify(SOLVED.set)); } catch {} dispatchEvent(new Event("goals")); };
DONE.save = () => { try { localStorage.setItem(DONE.key, JSON.stringify(DONE.set)); } catch {} dispatchEvent(new Event("goals")); };
const esc = (t) => String(t).replace(/"/g, "&quot;");

// A workbench: picture on one side, numbers on the other. show() prints cause, effect and working.
export function lab(host) {
  host.classList.add("lab");
  host.innerHTML = `<div class="pic"></div><div class="num"><div class="ins"></div><button type="button" class="reset" disabled>${tx(tx("Reset these numbers"))}</button><p class="say" aria-live="polite"></p><ol class="steps"></ol><div class="goals"></div></div>`;
  const [pic, side] = host.children, [ins, reset, say, list, tasks] = side.children;
  // Results stay in view while a number changes: under the picture on a wide screen, above the inputs on a narrow one.
  const res = document.createElement("div"); res.className = "res"; res.innerHTML = `<p class="cause"></p><dl></dl>`;
  const [why, dl] = res.children, wide = matchMedia("(min-width: 901px)"), place = () => (wide.matches ? pic.append(res) : side.prepend(res));
  wide.addEventListener("change", place); place();
  const L = { pic, ins, num: side, reset, id: host.id, inits: [], picks: [] }, now = new Map(), syncs = [];
  let base = new Map(), cause = null, mine = -1, goals = [], quiet = false, last = [[]];
  // Change numbers without it counting as something the learner did.
  L.still = (change) => { quiet = true; change(); cause = null; L.show(...last); quiet = false; };
  reset.addEventListener("click", () => {
    L.still(() => { L.picks.forEach((f) => f()); [...L.inits].forEach((f) => f()); });
    ins.querySelector("input,button")?.focus({ preventScroll: true }); reset.disabled = true;
  });
  // Say so when a typed value could not be used as it is.
  const limit = (typed, used) => {
    why.querySelector(".lim")?.remove();
    if (Math.abs(typed - used) > 0.002) why.insertAdjacentHTML("beforeend", tx` <span class="lim">You typed ${typed}. The nearest value allowed here is ${+used.toFixed(3)}.</span>`);
  };
  L.touch = (label, from, to) => {
    if (mine !== gesture || cause?.label !== label) { base = new Map(now); cause = { label, from }; mine = gesture; }
    cause.to = to;
  };
  L.pick = (id, options, onChange, label) => {
    const row = document.createElement("div");
    row.className = "row"; row.setAttribute("role", "group"); row.setAttribute("aria-label", label);
    row.innerHTML = options.map((o, i) => `<button type="button" id="${id}-${i}">${tex(o)}</button>`).join("");
    pic.append(row);
    const set = (i) => { S[id] = i; [...row.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); };
    [...row.children].forEach((b, i) => b.addEventListener("click", () => { if (i === S[id]) return; L.touch(label, tex(options[S[id]]), tex(options[i])); set(i); onChange(i); }));
    set(S[id] ?? 0);
    L.picks.push(() => { if (S[id]) { set(0); onChange(0); } });
    return () => S[id];
  };
  // A slider with a box for typing the exact value. to/from convert when the slider is logarithmic.
  L.slide = (id, label, [min, max, step, value], onChange, { to = (v) => v, from = (v) => v, d = 2, unit = "", name = label, say: words } = {}) => {
    const el = document.createElement("div");
    el.className = "ct";
    el.innerHTML = `<label for="${id}">${tex(label)}</label><span><input type="number" id="${id}-n" step="any" aria-label="${esc(name.replace(/\$/g, ""))}: ${tx(tx("exact value"))}">${unit}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
    ins.append(el);
    const range = el.querySelector("[type=range]"), box = el.querySelector("[type=number]"), text = (v) => (words ? words(to(v)) : num(to(v), d) + unit);
    let v = S[id] ?? value;
    const sync = () => { S[id] = v; range.value = v; if (document.activeElement !== box || +box.value !== +to(v).toFixed(d)) box.value = +to(v).toFixed(d); };
    const go = (next) => { if (!Number.isFinite(next)) return sync(); next = Math.min(max, Math.max(min, next)); if (next === v) return sync(); L.touch(tex(name), text(v), text(next)); v = next; sync(); onChange(to(v)); };
    range.addEventListener("input", () => go(+range.value));
    box.addEventListener("change", () => { const typed = +box.value; if (box.value === "") return sync(); go(from(typed)); box.value = +to(v).toFixed(d); limit(typed, +to(v).toFixed(d)); });
    L.inits.push(() => go(value));
    sync();
    const get = () => to(v);
    get.set = (x) => go(from(x));
    return get;
  };
  // Typed boxes for a point or any named values: parts = [[before, get, set, after, step]].
  L.fields = (label, cls, parts) => {
    const row = document.createElement("div");
    row.className = "fld"; row.setAttribute("role", "group"); row.setAttribute("aria-label", label);
    row.innerHTML = `<b class="${cls}">${label}</b>` + parts.map(([pre, , , post, step], i) => `<span>${pre}<input type="number" step="${step ?? 0.1}" id="${L.id}-${label.replace(/\W/g, "")}-${syncs.length}-${i}" aria-label="${label} ${esc(pre || (i ? tx("imaginary part") : tx("real part")))}">${post}</span>`).join("");
    ins.append(row);
    const boxes = [...row.querySelectorAll("input")];
    boxes.forEach((b, i) => b.addEventListener("change", () => { if (b.value !== "" && Number.isFinite(+b.value)) { const typed = +b.value; parts[i][2](typed); limit(typed, parts[i][1]()); } sync(); }));
    const sync = () => boxes.forEach((b, i) => { const t = String(+parts[i][1]().toFixed(3)); if (b.value !== t) b.value = t; });
    syncs.push(sync); sync();
  };
  L.point = (label, cls, get, set) => L.fields(label, cls, [["", () => get()[0], (v) => set([v, get()[1]]), " + "], ["", () => get()[1], (v) => set([get()[0], v]), " i"]]);
  L.clear = () => { ins.innerHTML = ""; syncs.length = 0; L.inits.length = 0; };
  L.panes = (n) => { const el = document.createElement("div"); el.className = n > 1 ? "wide" : ""; el.innerHTML = "<div></div>".repeat(n); pic.append(el); return [...el.children]; };
  L.show = (rows, text = "", steps = []) => {
    last = [rows, text, steps]; reset.disabled = !cause;
    syncs.forEach((f) => f());
    why.innerHTML = cause && cause.from !== cause.to ? tx`<span>You changed</span> <b>${cause.label}</b> <span>from</span> ${cause.from} <span>to</span> <b>${cause.to}</b><span>. As a result:</span>` : tx`No changes yet.`;
    now.clear();
    dl.innerHTML = rows.map(([k, v]) => { now.set(k, v); const old = cause && base.has(k) && base.get(k) !== v; return `<div class="${old ? "hot" : ""}"><dt>${k}</dt><dd>${v}</dd><small>${old ? tx`was ${base.get(k)}` : cause ? tx("no change") : ""}</small></div>`; }).join("");
    if (say.textContent !== text) say.textContent = text;
    list.innerHTML = steps.map((t) => `<li>${t}</li>`).join("");
    if (cause && !quiet) goals.forEach((g) => { if (!DONE.set[g.id] && g.ok()) { DONE.set[g.id] = 1; DONE.save(); } });
  };
  L.goals = (items) => {
    goals = items.map(([t, ok], i) => ({ t, ok, id: L.id + i }));
    DONE.all += goals.length;
    const draw = () => (tasks.innerHTML = `<h3>${tx(tx("Tasks"))}</h3><ul>${goals.map((g) => `<li class="${DONE.set[g.id] ? "got" : ""}">${tex(g.t)}${DONE.set[g.id] ? ` <b>${tx(tx("Done"))}</b>` : ""}</li>`).join("")}</ul>`);
    addEventListener("goals", draw); draw();
  };
  return L;
}
export const near = (a, b, t = 0.05) => (Array.isArray(a) ? Math.hypot(a[0] - b[0], a[1] - b[1]) : Math.abs(a - b)) <= t;

// A square-scaled plane: x = [from, to], y = [from, to]. draw(p) returns SVG markup.
export function plane(L, host, { title, x, y, step = 1, axes = true, typed = true, handles = {}, draw, onDrag, label, under = false }) {
  host.classList.add("plane");
  host.innerHTML = `${title ? `<h3>${tex(title)}</h3>` : ""}<svg role="group" aria-label="${label}"><g></g><g></g></svg>`;
  const svg = host.querySelector("svg"), [back, top] = svg.children;
  const p = { x, y, W: 0, H: 0, handles };
  p.X = (v) => ((v - x[0]) / (x[1] - x[0])) * p.W;
  p.Y = (v) => ((y[1] - v) / (y[1] - y[0])) * p.H;
  p.at = (z) => [p.X(z[0]), p.Y(z[1])];
  p.unit = () => p.W / (x[1] - x[0]);
  p.line = (pts, cls, close = "") => `<path class="${cls}" d="${pts.map((z, i) => { const [a, b] = p.at(z); return (i ? "L" : "M") + a.toFixed(1) + " " + b.toFixed(1); }).join("")}${close}"/>`;
  p.circle = (z, r, cls) => { const [a, b] = p.at(z); return `<circle class="${cls}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(r * p.unit()).toFixed(1)}"/>`; };
  p.dot = (z, r, cls) => { const [a, b] = p.at(z); return `<circle class="${cls}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}"/>`; };
  p.cross = (z, cls = "k") => { const [a, b] = p.at(z); return `<path class="${cls}" d="M${a - 6} ${b - 6}l12 12m0-12l-12 12"/>`; };
  p.text = (z, s, dx = 8, dy = -8, cls = "", anchor = "start") => { const [a, b] = p.at(z); return `<text class="${cls}" x="${(a + dx).toFixed(1)}" y="${(b + dy).toFixed(1)}" text-anchor="${anchor}">${s}</text>`; };
  p.arrow = (a, b, cls, head = 9) => {
    const [ax, ay] = p.at(a), [bx, by] = p.at(b), L = Math.hypot(bx - ax, by - ay);
    if (L < 1) return "";
    const u = (bx - ax) / L, v = (by - ay) / L, h = Math.min(head, L * 0.6);
    return `<path class="${cls}" d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}M${(bx - h * u + h * 0.5 * v).toFixed(1)} ${(by - h * v - h * 0.5 * u).toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}L${(bx - h * u - h * 0.5 * v).toFixed(1)} ${(by - h * v + h * 0.5 * u).toFixed(1)}"/>`;
  };
  const grid = () => {
    let d = "";
    for (let v = Math.ceil(x[0] / step) * step; v < x[1]; v += step) d += `M${p.X(v).toFixed(1)} 0V${p.H}`;
    for (let v = Math.ceil(y[0] / step) * step; v < y[1]; v += step) d += `M0 ${p.Y(v).toFixed(1)}H${p.W}`;
    return `<path class="gr" d="${d}"/>` + (axes ? `<path class="ax" d="M0 ${p.Y(0)}H${p.W}M${p.X(0)} 0V${p.H}"/><text x="${p.W - 6}" y="${p.Y(0) - 6}" text-anchor="end">Re</text><text x="${p.X(0) + 6}" y="16">Im</text>` : "");
  };
  for (const [name, h] of Object.entries(handles)) {
    const first = h.p;
    if (S[host.id + name]) h.p = S[host.id + name];
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "h"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
    g.innerHTML = `<circle class="t" r="22"/><circle class="v ${h.cls ?? "fr"}" r="8"/><text x="12" y="-9">${h.label ?? ""}</text>`;
    top.append(g); h.g = g;
    const move = (z) => {
      const old = (h.say ?? cx)(h.p);
      h.p = [Math.min(x[1], Math.max(x[0], z[0])), Math.min(y[1], Math.max(y[0], z[1]))];
      if (h.fix) h.p = h.fix(h.p);
      L.touch(h.word ?? h.label, old, (h.say ?? cx)(h.p));
      S[host.id + name] = h.p;
      p.draw(); onDrag?.(name, h.p);
    };
    h.move = move;
    L.inits.push(() => move(first));
    if (typed && h.typed !== false) L.point(h.word ?? h.label, h.cls ?? "fr", () => h.p, move);
    let grab = null;
    g.addEventListener("pointerdown", (e) => { g.setPointerCapture(e.pointerId); const b = svg.getBoundingClientRect(), [a, c] = p.at(h.p); grab = [e.clientX - b.left - a, e.clientY - b.top - c]; e.preventDefault(); g.focus({ preventScroll: true }); });
    g.addEventListener("pointermove", (e) => {
      if (!grab) return;
      const b = svg.getBoundingClientRect(), u = p.unit();
      move([x[0] + (e.clientX - b.left - grab[0]) / u, y[1] - (e.clientY - b.top - grab[1]) / u]);
    });
    for (const n of ["pointerup", "pointercancel"]) g.addEventListener(n, () => (grab = null));
    g.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const s = e.shiftKey ? 0.25 : 0.05;
      move([h.p[0] + d[0] * s, h.p[1] + d[1] * s]);
    });
  }
  p.draw = () => {
    if (!p.W) return;
    back.innerHTML = (under ? draw(p) + grid() : grid() + draw(p));
    for (const [name, h] of Object.entries(handles)) {
      const [a, b] = p.at(h.p);
      h.g.setAttribute("transform", `translate(${a.toFixed(1)} ${b.toFixed(1)})`);
      const t = h.g.lastChild, flip = a > p.W - 60;
      t.setAttribute("x", flip ? -12 : 12); t.setAttribute("text-anchor", flip ? "end" : "start"); t.setAttribute("y", b < 26 ? 24 : -9);
      h.g.setAttribute("aria-label", tx`${h.name ?? h.label ?? name}, at ${(h.say ?? cx)(h.p)}. Arrow keys move it.`);
    }
  };
  const seen = new ResizeObserver(() => {
    const W = Math.round(svg.clientWidth || svg.getBoundingClientRect().width);
    if (!W || W === p.W) return;
    p.W = W; p.H = Math.round((W * (y[1] - y[0])) / (x[1] - x[0]));
    svg.style.height = p.H + "px"; svg.setAttribute("viewBox", `0 0 ${W} ${p.H}`);
    p.draw();
  });
  seen.observe(svg);
  return p;
}

// Hue wheel for arg f, even in lightness. 0 is red, matching the strip under the pin bed.
export const HUES = 72;
export const hue = (t) => ((((t / TAU) * 360 + 25) % 360) + 360) % 360;
export const hueOf = (t, l = 0.68, c = 0.16) => `oklch(${l} ${c} ${hue(t).toFixed(0)})`;
