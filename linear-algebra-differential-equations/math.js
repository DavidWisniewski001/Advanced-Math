/* A small maths renderer: text such as  \mat{1,0;0,1} \v{y}' = e^{-2t}  to MathML. */
const f = (x, d = 2) => { if (x === Infinity) return "∞"; let s = Number(x).toFixed(d); if (s.includes(".")) s = s.replace(/\.?0+$/, ""); if (s === "-0") s = "0"; return s.replace("-", "−"); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function mml(src) {
  let i = 0;
  const raw = () => { i++; let depth = 1, s = ""; while (i < src.length) { const ch = src[i++]; if (ch === "{") depth++; if (ch === "}" && !--depth) break; s += ch; } return s; };
  const row = (s) => { const keep = [src, i]; src = s; i = 0; const o = run(); [src, i] = keep; return `<mrow>${o}</mrow>`; };
  const group = () => (src[i] === "{" ? row(raw()) : atom());
  const mat = (s, cls = "") => `<mrow class="${cls}"><mo stretchy="true">[</mo><mtable>${s.split(";").map((r) => `<mtr>${r.split(",").map((c) => `<mtd>${row(c)}</mtd>`).join("")}</mtr>`).join("")}</mtable><mo stretchy="true">]</mo></mrow>`;
  function atom() {
    const ch = src[i];
    if (ch === "\\") {
      const name = /^\\([a-z]+|,)/i.exec(src.slice(i)); i += name[0].length;
      switch (name[1]) {
        case "mat": return mat(raw());
        case "v": return `<mi mathvariant="normal" class="vec">${esc(raw())}</mi>`;
        case "frac": { const a = row(raw()), b = row(raw()); return `<mfrac>${a}${b}</mfrac>`; }
        case "sqrt": return `<msqrt>${row(raw())}</msqrt>`;
        case "a": return `<mrow class="cA">${row(raw())}</mrow>`;
        case "b": return `<mrow class="cB">${row(raw())}</mrow>`;
        case ",": return `<mspace width=".2em"/>`;
        default: return `<mspace width=".14em"/><mi mathvariant="normal">${name[1]}</mi><mspace width=".14em"/>`;
      }
    }
    const num = /^[0-9]+(\.[0-9]+)?/.exec(src.slice(i));
    if (num) { i += num[0].length; return `<mn>${num[0]}</mn>`; }
    i++;
    if (/[a-zA-Zα-ωΑ-Ω]/.test(ch)) return `<mi>${ch}</mi>`;
    if (ch === "½" || ch === "∞") return `<mn>${ch}</mn>`;
    if (ch === "'") return `<mo>′</mo>`;
    if ("-−±".includes(ch)) { const b = src.slice(0, i - 1).trimEnd().slice(-1); if (!b || "=(+-,[±×".includes(b)) return `<mo lspace="0" rspace="0">${ch === "-" ? "−" : ch}</mo>`; }
    if (ch === "," && src.slice(i, i + 2) === "  ") return `<mo>,</mo><mspace width="1.1em"/>`;
    return `<mo${"()".includes(ch) ? ' stretchy="false"' : ""}>${esc(ch === "-" ? "−" : ch)}</mo>`;
  }
  function run() {
    let o = "";
    while (i < src.length) {
      if (src[i] === " ") { i++; continue; }
      let base = atom(), sub = null, sup = null, primes = "";
      while (i < src.length && "_^'".includes(src[i])) { const op = src[i++]; if (op === "_") sub = group(); else if (op === "^") sup = group(); else primes += "′"; }
      if (primes) base = `<mrow>${base}<mtext class="pr">${primes.replace("′′", "″")}</mtext></mrow>`;
      o += sub && sup ? `<msubsup>${base}${sub}${sup}</msubsup>` : sub ? `<msub>${base}${sub}</msub>` : sup ? `<msup>${base}${sup}</msup>` : base;
    }
    return o;
  }
  return run();
}
/* drop a factor of 1 where nobody would write it */
const tidy = (s) => s.replace(/(\\(?:cos|sin) ?\(?)1t/g, "$1t").replace(/± 1i/g, "± i");
const math = (s, block) => `<math${block ? ' display="block"' : ""}>${mml(tidy(s))}</math>`;
/* Plain text with $maths$ inside. A string that is only $maths$ becomes a displayed line. */
const rich = (s) => s.split("$").map((p, k) => (k % 2 ? math(p) : esc(p))).join("");
const para = (s) => (/^\$[^$]+\$$/.test(s) ? `<div class="eq">${math(s.slice(1, -1), true)}</div>` : `<p>${rich(s)}</p>`);
/* helpers for signed sums:  plus(3)=" + 3", plus(-3)=" − 3" */
const plus = (x, d = 2) => (Number(x.toFixed(d)) < 0 ? ` - ${f(-x, d)}` : ` + ${f(x, d)}`);
/* a term that vanishes when its factor is 0 */
const term = (x, v) => (Math.abs(x) < 5e-3 ? "" : Math.abs(Math.abs(x) - 1) < 5e-3 ? (x < 0 ? " - " : " + ") + v : plus(x) + v);
const mstr = (M, d = 2) => `\\mat{${M.map((r) => r.map((n) => f(n, d)).join(",")).join(";")}}`;
const vstr = (v, d = 2) => `\\mat{${v.map((n) => f(n, d)).join(";")}}`;
