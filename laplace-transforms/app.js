import { M } from "./core.js";
import { FIGS } from "./machines.js";
import { T, useLang, firstLang, LANG_KEY } from "./i18n.js";
{
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const num = (v, d = 3) => { let x = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v; return x.toFixed(d).replace("-", "−"); };
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const curve = (fn, a, b, n = 500) => range(a, b, n).map((t) => [t, fn(t)]);
  const K = { copper: 1.16, iron: 0.23, steel: 0.04 };

  // What each lesson reports, and what it plots.
  const LESSONS = {
    area: {
      say(s) {
        const dt = 8 / 48; let sum = 0;
        for (let i = 0; i < 48; i++) { const t = (i + 0.5) * dt; sum += s.p * Math.exp(-s.p * t) * M.g(s, t) * dt; }
        const phi = M.phi(s), miss = Math.abs(phi - sum);
        return { phi: num(phi), sum: num(sum), p: num(s.p, 2), pa: num(s.p + s.a, 2), lag: num(Math.exp(-s.p * s.h)), plain: num(M.phi0(s.kind, s.p)), damped: num((s.p / (s.p + s.a)) * M.phi0(s.kind, s.p + s.a)), gap: T(miss > 0.004 ? "The rest of the area lies beyond t = 8" : "The pins already hold nearly all of it") };
      },
      plot: (s) => ({ x: [0, 8], lines: [{ c: "soft", w: 1.4, pts: curve((t) => M.g(s, t), 0, 8, 900) }, { c: "answer", fill: true, pts: curve((t) => s.p * Math.exp(-s.p * t) * M.g(s, t), 0, 8, 900) }] }),
    },
    osc: {
      say(s, t) {
        const r = M.osc(s, t), d = Math.abs(s.a - s.w);
        return { y: num(r.y, 2), sup: num(r.support, 2), dr: num(r.driven, 2), fr: num(r.free, 2), t: num(t, 1), state: !s.A ? T("No drive") : d < 1e-6 ? T("At resonance") : d < 0.6 ? T("Beats every {0} s", num((2 * Math.PI) / d, 1)) : "",
          near: d < 1e-6 ? T("That is the case now, and the swing grows by {0} every second.", num(s.A / (2 * s.a), 2)) : "" };
      },
      plot: (s) => ({ x: [0, 20], lines: [{ c: "cause", w: 1.4, pts: curve((t) => M.osc(s, t).support, 0, 20) }, { c: "answer", pts: curve((t) => M.osc(s, t).y, 0, 20) }] }),
    },
    lc: {
      say(s, t, f) { const r = M.lc(s, t); return { I: num(r.I, 2), Q: num(r.Q, 2), dr: num(r.driven, 2), fr: num(r.free, 2), t: num(t, 1), w: num(r.w, 2), per: num((2 * Math.PI) / r.w, 1), full: f.full }; },
      plot: (s) => ({ x: [0, 16], lines: [{ c: "start", w: 1.4, pts: curve((t) => M.lc(s, t).free, 0, 16) }, { c: "cause", w: 1.4, pts: curve((t) => M.lc(s, t).driven, 0, 16) }, { c: "answer", pts: curve((t) => M.lc(s, t).I, 0, 16) }] }),
    },
    tr: {
      say(s, t) { const m = M.tr(s), on = t > 0; return { I2: num(on ? m.I2(t) : 0), I1: num(on ? m.I1(t) : 0), pk: num(Math.abs(m.I2(m.peak)), 2), tp: num(m.peak, 2), a: num(m.a, 2), b: num(m.b, 2), c: num(m.c, 2), al: num(m.al, 2) }; },
      plot: (s) => { const m = M.tr(s), g = (f) => range(0, 1, 500).map((q) => 3 * q * q).map((t) => [t, f(t)]); return { x: [0, 3], lines: [{ c: "cause", w: 1.6, pts: g(m.I1) }, { c: "answer", pts: g(m.I2) }] }; },
    },
    relay: {
      say(s, t) {
        const m = M.relay(s);
        return { I: num(m.I(t), 2), t95: num(m.t95), first: num(m.first, 2), end: num(m.end, 2), t1: m.pulls ? num(m.t1, 4) + " s" : "∞", state: m.pulls ? (t >= m.t1 ? T("Contact closed") : T("Contact open")) : T("The relay never pulls in"),
          msg: m.pulls ? "" : T("The circuit can supply only {0} A, which is not enough to pull the relay in.", num(m.first, 2)) };
      },
      plot(s) { const m = M.relay(s), f = (g) => range(0, 1, 700).map((q) => 0.2 * q * q).map((t) => [t, g(t)]); return { x: [0, 0.2], lines: [{ c: "soft", w: 1.4, dash: "6 5", pts: [[0, 0.95 * m.end], [0.2, 0.95 * m.end]] }, { c: "cause", w: 1.6, pts: f((t) => m.first * (1 - Math.exp((-t * (s.R + s.r)) / s.L))) }, { c: "answer", pts: f(m.I) }] }; },
    },
    beam: {
      say(s, t, f) { const m = M.beam(s); return { max: num(m.max, 1), at: num(m.at, 2), RA: num(m.RA, 1), RB: num(m.RB, 1), full: f.full, slope: num(1000 * m.y1, 2).replace(/^−(?=0\.00$)/, ""), mx: num(m.topAt, 2), mm: num(m.top, 1), times: Math.max(1, Math.round((f.scale * s.l * 1000) / (60 + 24 * s.l))) }; },
      plot(s) { const m = M.beam(s), g = (f) => curve((x) => -f(x), 0, s.l, 240); return { x: [0, s.l], xname: "x (m)", at: m.max ? m.at : null, lines: [{ c: "start", w: 1.6, pts: g(m.spread) }, { c: "cause", w: 1.6, pts: g(m.point) }, { c: "answer", pts: g(m.y) }] }; },
    },
    bar: {
      say(s, t) {
        const u = s.x / (2 * Math.sqrt(s.k * Math.max(t, 1e-9))), half = (s.x / (2 * 0.4769363)) ** 2 / s.k;
        return { th: num(M.heat(s, s.x, t), 1), u: t < 0.5 ? "∞" : num(u, 2), er: num(t < 0.5 ? 0 : M.erfc(u)), half: s.T0 === s.T1 ? T("Both ends match, so nothing flows") : T("Reaches halfway after {0} s", num(half, half < 100 ? 1 : 0)) };
      },
      plot: (s, t) => ({ x: [0, 30], xname: "x (cm)", fixed: [Math.min(s.T0, s.T1) - 4, Math.max(s.T0, s.T1, s.T0 + 10) + 4], at: s.x, lines: [...[10, 60, 300].map((q) => ({ c: "soft", w: 1, name: q + " s", pts: curve((x) => M.heat(s, x, q), 0, 30, 150) })), { c: "answer", pts: curve((x) => M.heat(s, x, t), 0, 30, 300) }] }),
      live: true,
    },
    ham: {
      say(s, t, f) { const r = M.blows(s, t); return { v: num(r.v, 2), n: r.n, step: num(s.A / s.m, 2), N: s.N, ser: num(M.series(s, t, s.N), 2), full: f.full }; },
      plot(s) {
        const u = s.A / s.m, st = [];
        for (let n = 0; n * s.h < 8 - 1e-9; n++) st.push([n * s.h, n ? n * u : 0], [n * s.h, (n + 1) * u], [Math.min(8, (n + 1) * s.h), (n + 1) * u]);
        return { x: [0, 8], lines: [{ c: "soft", w: 1.4, dash: "6 5", pts: [[0, 0], [8, (8 * u) / s.h]] }, { c: "answer", pts: st }, { c: "cause", w: 1.6, pts: curve((t) => M.series(s, t, s.N), 0, 7.97, 1400) }] };
      },
    },
  };

  const nice = (span, n) => { const r = span / n, e = 10 ** Math.floor(Math.log10(r)); return [1, 2, 5, 10].map((q) => q * e).find((q) => q >= r); };
  function drawPlot(svg, spec, now) {
    const W = svg.clientWidth || 600, H = 230, L = 46, R = 10, T = 12, B = 34, [x0, x1] = spec.x;
    const ys = spec.lines.flatMap((l) => l.pts.map((p) => p[1]));
    let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys);
    if (spec.fixed) [lo, hi] = spec.fixed; else { const pad = (hi - lo || 1) * 0.07; hi += pad; if (lo < 0) lo -= pad; if (hi - lo < 1e-6) hi = 1; }
    const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => T + ((hi - y) / (hi - lo)) * (H - T - B);
    const sy = nice(hi - lo, 4), sx = nice(x1 - x0, W < 480 ? 4 : 8), out = [], dec = (q) => Math.max(0, -Math.floor(Math.log10(q) + 1e-9) + (/^2\.5|^25/.test(String(q * 1000)) && q < 1 ? 1 : 0));
    for (let y = Math.ceil(lo / sy) * sy; y <= hi; y += sy) out.push(`<line x1="${L}" x2="${W - R}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--rule)" stroke-width="${Math.abs(y) < sy / 1e3 ? 1.5 : 0.6}"/><text x="${L - 8}" y="${Y(y) + 4.5}" text-anchor="end">${num(y, sy === 2.5 ? 1 : dec(sy))}</text>`);
    for (let x = x0; x <= x1 + 1e-9; x += sx) if (X(x) < W - 62) out.push(`<text x="${X(x)}" y="${H - 12}" text-anchor="middle">${num(x, sx === 2.5 ? 1 : dec(sx))}</text>`);
    out.push(`<text x="${W - R}" y="${H - 12}" text-anchor="end">${spec.xname || "t"}</text>`);
    for (const l of spec.lines) {
      const d = l.pts.map(([x, y], i) => (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1)).join("");
      if (l.fill) out.push(`<path d="${d}L${X(x1)} ${Y(0)}L${X(x0)} ${Y(0)}Z" fill="var(--${l.c})" opacity=".18"/>`);
      out.push(`<path d="${d}" fill="none" stroke="var(--${l.c})" stroke-width="${l.w || 2.4}" stroke-linejoin="round" ${l.dash ? `stroke-dasharray="${l.dash}"` : ""}/>`);
    }
    for (const l of spec.lines) if (l.name) { // label each reference curve where it is halfway along its fall
      const mid = (l.pts[0][1] + l.pts.at(-1)[1]) / 2 - (l.pts[0][1] - l.pts.at(-1)[1]) * 0.18, down = l.pts[0][1] > l.pts.at(-1)[1], q = l.pts.find((p) => (down ? p[1] <= mid : p[1] >= mid)) || l.pts[40];
      if (Math.abs(l.pts[0][1] - l.pts.at(-1)[1]) > 4) out.push(`<text class="mark" x="${X(q[0]) + 6}" y="${Y(q[1]) + (down ? -4 : 14)}">${l.name}</text>`);
    }
    svg._x = (px) => x0 + ((px - L) / (W - L - R)) * (x1 - x0);
    const main = spec.lines.filter((l) => l.c === "answer")[0].pts;
    out.push(`<g class="cur"></g>`); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = out.join("");
    svg._cur = (x) => {
      const g = $(".cur", svg); if (x == null || x < x0) return (g.innerHTML = "");
      let i = main.findIndex((p) => p[0] > x); if (i < 0) i = main.length - 1; i = Math.max(1, i);
      const [a, b] = [main[i - 1], main[i]], y = b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (Math.min(x, b[0]) - a[0])) / (b[0] - a[0]);
      g.innerHTML = `<line x1="${X(x)}" x2="${X(x)}" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width=".8"/><circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--answer)" stroke="var(--bg)" stroke-width="2"/>`;
    };
    svg._at = spec.at; svg._cur(spec.at ?? now);
  }

  const units = $$(".unit").map((el) => {
    const id = el.id, lesson = LESSONS[id], s = {}, L = {}, plot = $(".plot", el), clock = $(".clock", el);
    const u = { el, id, s, t: 0, on: !calm && !!clock, seen: false, hold: 0 };
    const time = clock ? { T: +clock.max, from: +clock.min, secs: +clock.dataset.secs, unit: clock.dataset.unit } : null;
    const inputs = $$(".set input", el), svg = $(".iso-svg", el);
    const take = () => inputs.forEach((i) => {
      if (i.type === "radio") { if (i.checked) s[i.name.split("-")[1]] = i.value; return; }
      s[i.dataset.k] = +i.value; const dp = (i.step.split(".")[1] || "").length;
      i.style.setProperty("--f", ((i.value - i.min) / (i.max - i.min)) * 100 + "%");
      i.previousElementSibling.textContent = num(+i.value, dp) + (i.dataset.unit ? " " + i.dataset.unit : "");
      i.setAttribute("aria-valuetext", i.previousElementSibling.textContent);
    });
    take();
    const fig = FIGS[id](s);
    svg.innerHTML += fig.layers.map((l) => `<g data-l="${l}"></g>`).join("");
    fig.layers.forEach((l) => { const g = $(`[data-l="${l}"]`, svg); let was; L[l] = (h) => { if (h !== was) g.innerHTML = was = h; }; });
    const slots = () => $$("[data-v]", el);
    let live = slots(); u.relabel = () => { live = slots(); $$(".why", el).forEach((w) => (w.textContent = "")); $$(".opt", el).forEach((b) => delete b.dataset.is); u.show(); u.all(); };
    u.frame = () => { // everything that depends on time
      fig.draw(L, u.t);
      const v = lesson.say(s, u.t, fig);
      live.forEach((q) => { const x = String(v[q.dataset.v] ?? ""); if (q.textContent !== x) q.textContent = x; });
      if (clock) { clock.value = u.t; clock.style.setProperty("--f", ((u.t - time.from) / (time.T - time.from)) * 100 + "%"); const w = num(Math.max(0, u.t), time.T > 100 ? 0 : time.T > 5 ? 1 : time.T > 1 ? 2 : 3) + " " + time.unit; clock.nextElementSibling.textContent = w; clock.setAttribute("aria-valuetext", w); }
      if (lesson.live) drawPlot(plot, lesson.plot(s, u.t), u.t); else plot._cur?.(clock ? u.t : plot._at ?? null);
    };
    u.all = () => { take(); el.dataset.as = s.as || ""; $$("[data-kind]", el).forEach((k) => (k.hidden = k.dataset.kind !== s.kind)); fig.draw(L, u.t); drawPlot(plot, lesson.plot(s, u.t), clock ? u.t : null); u.frame(); };
    const first = inputs.map((i) => (i.type === "radio" ? i.checked : i.value));
    $(".reset", el).addEventListener("click", () => { inputs.forEach((i, n) => { if (i.type === "radio") i.checked = first[n]; else i.value = first[n]; }); u.all(); });
    const button = $(".play", el), show = () => { if (button) button.textContent = T(u.on ? "Pause" : "Play"); };
    u.set = (vals) => { for (const [k, v] of Object.entries(vals)) { const r = $(`#${id}-${k}`, el); if (r) r.value = v; else $$(`[name="${id}-${k}"]`, el).forEach((i) => (i.checked = i.value === v)); } if (clock) { u.t = time.from; if (!calm) u.on = true; else u.t = time.T * 0.4; show(); } u.all(); };
    inputs.forEach((i) => i.addEventListener("input", () => {
      if (i.name === "bar-mat") $("#bar-k").value = K[i.value];
      if (i.id === "bar-k") $$('[name="bar-mat"]').forEach((r) => (r.checked = Math.abs(K[r.value] - i.value) < 0.006));
      if (id === "osc" && (i.dataset.k === "w" || i.dataset.k === "a")) { const w = $("#osc-w"), a = $("#osc-a"); if (Math.abs(w.value - a.value) < 0.035) i.value = i === w ? a.value : w.value; } // a click into exact resonance
      u.all();
    }));
    if (clock) {
      const hold = (t) => { u.on = false; show(); u.t = Math.min(time.T, Math.max(time.from, t)); u.frame(); };
      clock.addEventListener("input", () => hold(+clock.value));
      button.addEventListener("click", () => { u.on = !u.on; if (u.on && u.t >= time.T) u.t = time.from; show(); });
      $(".again", el).addEventListener("click", () => { u.t = time.from; u.on = true; show(); u.frame(); });
      const drag = (e) => { if (!lesson.live && (e.buttons || e.type === "pointerdown")) hold(plot._x(e.clientX - plot.getBoundingClientRect().left)); };
      plot.addEventListener("pointerdown", drag); plot.addEventListener("pointermove", drag);
      u.t = calm ? time.T * 0.4 : time.from; show();
    }
    u.step = (dt) => { if (!u.on || !u.seen) return; if (u.t >= time.T) { u.hold += dt; if (u.hold > 1.6) { u.hold = 0; u.t = time.from; } else return; } else u.t = Math.min(time.T, u.t + (dt * (time.T - time.from)) / time.secs); u.frame(); };
    const g = $(".guess", el), more = $(".why", g); u.show = show;
    $$(".opt", g).forEach((b, i) => b.addEventListener("click", () => { const ok = i === +g.dataset.right; b.dataset.is = ok ? "yes" : "no"; more.textContent = T(ok ? g.dataset.why : "Not that one. Watch the machine, then try another answer."); u.set(JSON.parse(g.dataset.set)); }));
    u.all();
    return u;
  });

  const sizes = new ResizeObserver((list) => { for (const e of list) { const u = units.find((q) => q.el.contains(e.target)); if (e.target._w !== e.contentRect.width) { e.target._w = e.contentRect.width; u.all(); } } });
  const seen = new IntersectionObserver((list) => { for (const e of list) units.find((q) => q.el.contains(e.target)).seen = e.isIntersecting; }, { threshold: 0.15 });
  units.forEach((u) => { sizes.observe($(".plot", u.el)); seen.observe($(".machine", u.el)); });
  let last = 0;
  const tick = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; units.forEach((u) => u.step(dt)); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);

  const links = $$("nav a"), here = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) links.forEach((a) => { if (a.hash === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }, { rootMargin: "-30% 0px -60%" });
  $$("main > section[id]").forEach((x) => here.observe(x));

  const menu = $("#lang");
  const speak = async (l) => {
    try { await useLang(l); } catch { return; } // a language file that fails to load leaves the page as it was
    menu.value = l; units.forEach((u) => u.relabel());
    $$(".q").forEach((q) => { $(".why", q).textContent = ""; $$(".opt", q).forEach((b) => delete b.dataset.is); });
  };
  menu.addEventListener("change", () => { try { localStorage.setItem(LANG_KEY, menu.value); } catch {} speak(menu.value); });
  speak(firstLang());

  $$(".q").forEach((q) => {
    const more = $(".why", q);
    $$(".opt", q).forEach((b, i) => b.addEventListener("click", () => { const ok = i === +q.dataset.right; b.dataset.is = ok ? "yes" : "no"; more.textContent = ok ? T("Right.") + " " + T(q.dataset.yes) : T(q.dataset.no); }));
    $("form", q)?.addEventListener("submit", (e) => {
      e.preventDefault(); const f = $("input", q), v = parseFloat(f.value.replace(",", ".").replace("−", "-"));
      more.textContent = Number.isNaN(v) ? T("Type a number, such as 0.25.") : Math.abs(v - q.dataset.ans) <= +q.dataset.tol ? T("Right.") + " " + T(q.dataset.yes) : T(q.dataset.no);
    });
  });
}
