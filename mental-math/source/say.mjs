// Sentences that depend on the numbers, built from the word templates in each language's `say` block.
export const fill = (text, x, n) => text.replace("{x}", x).replace("{n}", n ?? x);
export const speech = (T) => {
  const w = T.say, f = (n) => n.toLocaleString(T.locale), sum = (a, op, b, c) => `${f(a)} ${op} ${f(b)} = ${f(c)}`;
  return {
    number: f,
    add: (v, m) => m.steps.map((s) => [fill(w.add, f(s.by)), sum(s.from, "+", s.by, s.hold)]),
    sub: (v, m) => v.mode === "split"
      ? m.steps.map((s) => [fill(w.away, f(-s.by)), sum(s.from, "−", -s.by, s.hold)])
      : [[fill(w.away, f(m.up)), sum(v.a, "−", m.up, m.steps[0].hold)],
        m.gap ? [fill(w.give, f(m.gap)), `${sum(m.up, "−", v.b, m.gap)}, ${w.then} ${sum(m.steps[0].hold, "+", m.gap, m.answer)}`] : [w.noGive, fill(w.hundred, f(v.b))]],
    mul: (v, m) => m.steps.map((s, i) => {
      const part = Math.abs(m.parts[i]), by = Math.abs(s.by), what = `${f(part)} × ${v.m}`;
      if (!i) return [what, `${what} = ${f(s.hold)}`];
      if (v.mode === "round" && !part) return [w.noBack, fill(w.ten, f(v.n))];
      const minus = v.mode === "round";
      return [fill(minus ? w.back : w.add, what), `${what} = ${f(by)}, ${w.then} ${sum(s.from, minus ? "−" : "+", by, s.hold)}`];
    }),
    square: (v, m) => [[`${m.hi} × ${m.lo}`, `${sum(v.n, "+", v.d, m.hi)} ${w.and} ${sum(v.n, "−", v.d, m.lo)}. ${sum(m.hi, "×", m.lo, m.steps[0].hold)}`],
      [fill(w.add, `${v.d} × ${v.d}`), `${sum(v.d, "×", v.d, v.d * v.d)}, ${w.then} ${sum(m.steps[0].hold, "+", v.d * v.d, m.answer)}`]],
    eq: {
      add: (v, m) => `${v.a} + ${v.b} = ${[v.a, ...m.steps.map((s) => s.by)].map(f).join(" + ")} = ${f(m.answer)}`,
      sub: (v, m) => v.mode === "split" ? `${f(v.a)} − ${v.b} = ${[v.a, ...m.steps.map((s) => -s.by)].map(f).join(" − ")} = ${f(m.answer)}` : `${f(v.a)} − ${v.b} = (${f(v.a)} − ${f(m.up)}) + (${f(m.up)} − ${v.b}) = ${f(m.steps[0].hold)} + ${m.gap} = ${f(m.answer)}`,
      mul: (v, m) => { const j = v.mode === "round" ? " − " : " + ", ps = m.parts.map(Math.abs); return `(${ps.join(j)}) × ${v.m} = ${ps.map((x) => `${x} × ${v.m}`).join(j)} = ${m.steps.map((s) => f(Math.abs(s.by))).join(j)} = ${f(m.answer)}`; },
      square: (v, m) => `${v.n}² = ${m.hi} × ${m.lo} + ${v.d}² = ${f(m.steps[0].hold)} + ${v.d * v.d} = ${f(m.answer)}`,
    },
    title: { add: (v) => `${v.a} + ${v.b}`, sub: (v) => `${f(v.a)} − ${v.b}`, mul: (v) => `${v.n} × ${v.m}`, square: (v) => `${v.n}²` },
    // what the last change did: which totals moved and which stayed
    effect: (label, from, to, moved, stayed) => `${label}: ${f(from)} → ${f(to)}. `
      + (moved.length ? `${w.changed} ${moved.map((x) => `${x.name}: ${f(x.from)} → ${f(x.to)} (${x.to > x.from ? "+" : "−"}${f(Math.abs(x.to - x.from))})`).join("; ")}. ` : "")
      + (stayed.length ? `${w.same} ${stayed.map((x) => `${x.name}: ${f(x.to)}`).join("; ")}.` : ""),
    after: (i, n) => (i === n - 1 ? w.answer : fill(w.after, i + 1)),
    switched: (a) => fill(w.switched, f(a)),
  };
};
