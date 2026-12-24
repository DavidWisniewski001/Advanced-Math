// Languages. Each lang/*.js file maps an English sentence to its translation.
// {0}, {1}, ... stand for the formulas and numbers in the sentence, in English order.
const I18N = { en: {}, es: {}, pt: {}, tl: {} };
const Lang = {
  names: { en: 'English', es: 'Español', pt: 'Português', tl: 'Tagalog' }, now: 'en', missing: new Set(),
  parts: /\$\$[^]+?\$\$|\$[^$]+?\$|[−-]?\d+(?:[.,]\d+)*(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g,
};
const tr = (s) => {
  if (Lang.now === 'en' && !Lang.collect || typeof s !== 'string') return s;
  const p = [], key = s.replace(Lang.parts, (m) => `{${p.push(m) - 1}}`);
  if (!/\p{L}/u.test(key)) return s;
  const t = I18N[Lang.now][key]; if (t === undefined) { Lang.missing.add(key); return s; }
  return t.replace(/\{(\d+)\}/g, (_, i) => p[i]);
};
// words and function names inside formulas
const mathWords = { es: { in: 'entra', out: 'sale', twice: 'doble' }, pt: { in: 'entra', out: 'sai', twice: 'dupla' }, tl: { in: 'pasok', out: 'labas', twice: 'doble' } };
const trMath = (s) => { const w = mathWords[Lang.now]; if (!w) return s; s = s.replace(/\\text\{( ?)(in|out|twice)\}/g, (_, a, k) => `\\text{${a}${w[k]}}`); return Lang.now === 'tl' ? s : s.replace(/\\sin(?![a-z])/g, '\\operatorname{sen}'); };
