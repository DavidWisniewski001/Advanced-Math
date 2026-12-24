const loadCatalog = async (l) => (await import(`./lang-${l}.js`)).default;
// Languages. English is the source text; lang-es.js, lang-pt.js and lang-tl.js map it to each translation.
// Formulas between $ signs and live values such as {{t}} are lifted out of the page and put back wherever the translation names them.
const LANGS = ["en", "es", "pt", "tl"], LANG_KEY = "advanced-math-lang", catalog = {}, untranslated = new Set();
let lang = "en";
const T = (key, ...args) => {
  let s = key;
  if (lang !== "en" && key) { s = catalog[lang]?.[key]; if (s === undefined) { untranslated.add(key); s = key; } }
  return args.length ? s.replace(/\{(\d)\}/g, (_, i) => args[i]) : s;
};
const TOKEN = /\$\$[^$]+\$\$|\$[^$]+\$|\{\{\*?\w+\}\}/g;
function translatePage(root = document) {
  root.querySelectorAll("[data-t]").forEach((el) => {
    const key = el.dataset.t;
    if (!el._parts) { // remember the drawn formulas, in the order the English text names them
      const drawn = [...el.querySelectorAll("math, .v")].filter((n) => !n.parentElement.closest("math")), tokens = key.match(TOKEN) || [];
      el._parts = {}; tokens.forEach((t, i) => { el._parts[t] ||= drawn[i]?.outerHTML || t; });
    }
    el.innerHTML = T(key).replace(TOKEN, (t) => el._parts[t] ?? t);
  });
  root.querySelectorAll("[data-t-label]").forEach((el) => el.setAttribute("aria-label", T(el.dataset.tLabel)));
}
async function useLang(next) {
  if (next !== "en" && !catalog[next]) catalog[next] = await loadCatalog(next);
  lang = next; document.documentElement.lang = next; document.title = T("Laplace transform problems");
  translatePage();
}
// ?lang=es in the address wins, then the saved choice, then the browser's language.
function firstLang() {
  let l = null;
  try { l = new URLSearchParams(location.search).get("lang"); if (!LANGS.includes(l)) l = localStorage.getItem(LANG_KEY); } catch {}
  if (LANGS.includes(l)) return l;
  const b = (navigator.language || "en").toLowerCase();
  return b.startsWith("es") ? "es" : b.startsWith("pt") ? "pt" : /^(fil|tl)/.test(b) ? "tl" : "en";
}

export { T, useLang, firstLang, LANG_KEY, untranslated };
