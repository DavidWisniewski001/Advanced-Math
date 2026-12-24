// Languages. English is the source text in the code and in index.html.
// lang-es.js, lang-pt.js and lang-tl.js hold the translations, keyed by the English text.
// A sentence with changing numbers is keyed by its pattern: every number and every $formula$ becomes {0}, {1}, ...
// so a translation can put them in another order.
const KEY = 'advanced-math-lang', cat = {};
let lang = 'en';
export const LANGS = { en: 'English', es: 'Español', pt: 'Português', tl: 'Tagalog' };
export const missing = new Map();
const PART = /\$[^$]+\$|\d+(?:[.,]\d+)*(?!\})/g;
export const pattern = s => { let i = 0; return s.replace(PART, () => `{${i++}}`); };
const words = s => s.replace(/\\text\{([^}]*)\}/g, (m, w) => { const k = w.trim(); return k ? '\\text{' + w.replace(k, () => look(k) ?? k) + '}' : m; });
const look = k => { const v = cat[lang]?.[k]; if (v === undefined && lang !== 'en' && /[A-Za-z]{2}/.test(k.replace(/\$[^$]+\$/g, '').replace(/<[^>]+>/g, ''))) missing.set(k, pattern(k)); return v; };
export function T(s) {
  if (lang === 'en' || !s) return s;
  const c = cat[lang] || {}; if (c[s] !== undefined) return words(c[s]);
  const p = pattern(s); if (p !== s && c[p] !== undefined) { const v = s.match(PART); return words(c[p].replace(/\{(\d+)\}/g, (_, i) => v[+i])); }
  look(s); return words(s);
}
export const language = () => lang;
export async function useLang(l) {
  if (l !== 'en' && !cat[l]) cat[l] = (await import(`./lang-${l}.js`)).default;
  lang = l; document.documentElement.lang = l; try { localStorage.setItem(KEY, l); } catch { }
}
// ?lang=es in the address wins, then the saved choice, then the browser's language.
export async function startLang(want) {
  let l = null; try { l = new URLSearchParams(location.search).get('lang'); } catch { }
  if (!LANGS[l]) l = want; try { l ||= localStorage.getItem(KEY); } catch { }
  if (!LANGS[l]) { const b = (navigator.language || 'en').toLowerCase(); l = b.startsWith('es') ? 'es' : b.startsWith('pt') ? 'pt' : /^(fil|tl)/.test(b) ? 'tl' : 'en'; }
  try { await useLang(l); } catch { lang = 'en'; }
}
