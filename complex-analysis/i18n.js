// Languages. English is the source text in the code and in index.html.
// lang-es.js, lang-pt.js and lang-tl.js hold the translations, keyed by the English text.
// tx("text") or tx`text with ${values}`: {0}, {1} mark the values, so a translation can put them in another order.
const KEY = "advanced-math-lang", cat = {};
let lang = "en";
const look = (k) => cat[lang]?.[k] ?? k;
export function tx(s, ...v) {
  if (typeof s === "string") return look(s);
  return look(s.reduce((a, q, i) => `${a}{${i - 1}}${q}`)).replace(/\{(\d+)\}/g, (m, i) => (+i < v.length ? v[i] : m));
}
export const I18N = {
  NAMES: { en: "English", es: "Español", pt: "Português", tl: "Tagalog" },
  lang: () => lang,
  async use(l) {
    if (l !== "en" && !cat[l]) cat[l] = (await import(`./lang-${l}.js`)).default;
    lang = l;
    document.documentElement.lang = l;
    try { localStorage.setItem(KEY, l); } catch {}
  },
  // ?lang=es in the address wins, then the saved choice, then the browser's language.
  async start() {
    let l = null;
    try { l = new URLSearchParams(location.search).get("lang") || localStorage.getItem(KEY); } catch {}
    if (!I18N.NAMES[l]) { const n = (navigator.language || "en").toLowerCase(); l = n.startsWith("es") ? "es" : n.startsWith("pt") ? "pt" : /^(fil|tl)/.test(n) ? "tl" : "en"; }
    try { await I18N.use(l); } catch { lang = "en"; }
  },
};
