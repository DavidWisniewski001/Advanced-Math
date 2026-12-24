// Turns lesson.mjs into the HTML of the page. Formulas are drawn as MathML, so the page needs no maths library.
import katex from "katex";
import { units, list, quiz, circuits } from "./lesson.mjs";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const keys = new Set();
const SP = '<mspace width="0.17em"/>';
const tex = (t, block) => { const m = katex.renderToString(t.replace(/\{\{(\w+)\}\}/g, "\\text{@$1@}"), { output: "mathml", displayMode: block, strict: false }).replace(/^<span class="katex">|<\/span>$/g, "").replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<\/?semantics>/g, "").replace(/<mtext>@(\w+)@<\/mtext>/g, '<mn class="v" data-v="$1"></mn>').replace(/ xmlns="[^"]*"/, "").replace(/(<\/m\w+>)?(<mi>(?:sin|cos|sinh|erfc|ln)<\/mi>|<mi mathvariant="normal">erfc<\/mi>)<mo>\u2061<\/mo>/g, (_, a = "", f) => a + (a ? SP : "") + f + SP).replaceAll(SP + "</mrow><mn>2</mn></msup>", "</mrow><mn>2</mn></msup>" + SP); return block ? `<div class="eq">${m}</div>` : m; };
const m = (h) => h.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => tex(t, true)).replace(/\$([^$]+?)\$/g, (_, t) => tex(t, false)).replace(/\{\{\*(\w+)\}\}/g, '<b class="v" data-v="$1"></b>').replace(/\{\{(\w+)\}\}/g, '<span class="v" data-v="$1"></span>');
const wordy = (s) => /[A-Za-z]{2}/.test(s.replace(/\$[^$]+\$|<[^>]+>|\{\{\*?\w+\}\}|\b(sin|cos)\b/g, ""));
const note = (s) => { if (wordy(s)) keys.add(s); return s; };
const t = (tag, s, attrs = "") => `<${tag}${attrs}${wordy(s) ? ` data-t="${esc(note(s))}"` : ""}>${m(s)}</${tag.split(" ")[0]}>`;
const rich = (h) => { let out = "", at = 0; for (const x of h.matchAll(/<(p|h3)>([\s\S]*?)<\/\1>/g)) { out += m(h.slice(at, x.index)) + t(x[1], x[2]); at = x.index + x[0].length; } return out + m(h.slice(at)); };
const label = (s) => ` aria-label="${esc(s)}" data-t-label="${esc(note(s))}"`, say = (k, s) => ` data-${k}="${esc(note(s))}"`;
const H = { area: 372, osc: 440, lc: 350, tr: 380, bar: 360, ham: 380, relay: 380, beam: 370 };
const reads = (h) => [...h.matchAll(/<span>([\s\S]*?)<\/span>(?=<span>|$)/g)].map((x) => t("span", x[1])).join("");
const unit = (u) => `<section class="unit band" id="${u.id}"${u.twin ? ' data-as="circuit"' : ""}><div class="in">
<div class="ask"><div>${t("h2", u.title)}${t("p", u.sec, ' class="sec"')}</div><div>${rich(u.ask)}</div></div>
<div class="work"><div><div class="machine iso"><svg class="iso-svg" viewBox="0 0 600 ${H[u.id]}" role="img"${label(u.label)}></svg><div class="read">${reads(u.read)}</div></div>
${u.time ? `<div class="go"><button class="btn play" type="button">Play</button>${t("button", "Restart", ' class="btn again" type="button"')}<input class="clock" id="${u.id}-time" type="range" min="${u.time.from || 0}" max="${u.time.T}" step="any" value="${u.time.from || 0}" data-secs="${u.time.secs}" data-unit="${u.time.unit}"${label("Time")}><output for="${u.id}-time"></output></div>` : ""}
<svg class="plot" role="img"${label("Graph of the lines listed below")}></svg><p class="key">${u.key.map(([c, x]) => t("span", x, ` class="${c.includes("dash") ? "dash" : ""}" style="--c:var(--${c.split(" ")[0]})"`)).join("")}</p></div>
<div>${u.pick ? `<fieldset class="set">${t("legend", u.pick.legend)}<div class="pick">${u.pick.opts.map(([v, x]) => `<label><input type="radio" name="${u.id}-${u.pick.id}" id="${u.id}-${u.pick.id}-${v}" value="${v}"${v === u.pick.val ? " checked" : ""}>${t("span", x)}</label>`).join("")}</div></fieldset>` : ""}
<fieldset class="set">${t("legend", "Change the problem")}${u.controls.map((c) => `<label class="row">${t("span", c.label)}<output></output><input type="range" id="${u.id}-${c.id}" data-k="${c.id}" data-unit="${c.unit}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}"></label>`).join("")}${t("button", "Reset the values", ' class="btn reset" type="button"')}</fieldset>
<div class="guess" data-right="${u.guess.right}"${say("why", u.guess.why)} data-set="${esc(JSON.stringify(u.guess.set))}">${t("h3", "Predict, then watch")}${t("p", u.guess.q)}<div class="opts">${u.guess.opts.map((o) => t("button", o, ' class="opt" type="button"')).join("")}</div><p class="why" aria-live="polite"></p></div></div></div>
<div class="how">${t("h3", "The working, with your numbers")}<ol>${u.steps.map(([h, b]) => `<li>${t("b", h)}${rich(b)}</li>`).join("")}</ol></div>${u.after ? rich(u.after) : ""}
</div></section>`;
const q = (x) => `<div class="q" ${x.num ? `data-ans="${x.num.ans}" data-tol="${x.num.tol}"` : `data-right="${x.right}"`}${say("yes", x.yes)}${say("no", x.no)}>${t("h3", x.sec)}${t("p", x.q)}${x.num ? `<form class="num"><input id="${x.num.id}" inputmode="decimal" autocomplete="off"${label(x.num.label)}>${x.num.unit ? `<span>${x.num.unit}</span>` : ""}${t("button", "Check", ' class="btn"')}</form>` : `<div class="opts">${x.opts.map((o) => t("button", o, ' class="opt" type="button"')).join("")}</div>`}<p class="why" aria-live="polite"></p></div>`;
const cell = (c) => (c[0] === "!" ? t("td", c.slice(1)) : `<td>${tex("\\displaystyle " + c, false)}</td>`);
const body = `<header class="top band"><div class="in">${t("h1", "McLachlan’s Laplace transforms, problem by problem")}${t("p", "Seven worked problems from <i>Laplace Transforms and Their Applications to Differential Equations</i> and one iron beam, each built as a machine. Move a slider and the machine, the graph and the numbers in the working all follow the book’s solution.")}</div></header>
<nav${label("Problems")}><div class="in"><select id="lang" aria-label="Language / Idioma / Wika"><option value="en">English</option><option value="es">Español</option><option value="pt">Português</option><option value="tl">Tagalog</option></select>${units.map((u) => t("a", u.nav, ` href="#${u.id}"`)).join("")}${t("a", "Transform list", ' href="#list"')}${t("a", "Circuit questions", ' href="#circuits"')}${t("a", "Practice", ' href="#practice"')}</div></nav>
<main>
${units.map(unit).join("\n")}
<section class="list band" id="list"><div class="in">${t("h2", "The transforms used here")}${t("p", "Taken from the short list on pages 208 to 211 and the rules in chapter II. The last column is the form in most modern tables, which leaves out McLachlan’s extra $p$.")}<div class="scroll"><table><thead><tr>${t("th", "Function of <i>t</i>")}${t("th", "McLachlan’s <i>φ</i>(<i>p</i>)")}${t("th", "Modern <i>F</i>(<i>s</i>)")}</tr></thead><tbody>${list.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table></div></div></section>
<section class="circ band" id="circuits"><div class="in">${t("h2", "Circuit analysis questions")}${t("p", "Six more circuits from the book. Start with the transform impedance, which is $pL$ for an inductor, $1/pC$ for a capacitor and $R$ for a resistor.")}<div class="qs">${circuits.map(q).join("")}</div></div></section>
<section class="try band" id="practice"><div class="in">${t("h2", "Practice from the book")}${t("p", "Work these on paper first. The numerical answers accept small rounding differences.")}<div class="qs">${quiz.map(q).join("")}</div></div></section>
</main>
<footer class="band"><div class="in">${t("p", "Problems and notation follow N. W. McLachlan, Dover edition (2014 reprint of the 1962 revision). Slider ranges, the material values, the prediction questions and the iron beam were added for this lesson. The machines are drawn with the Anatomy kit, MIT License, © 2026 Ryan.")}</div></footer>`;

const head = (style) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laplace transform problems</title>
<meta name="claude:search" content="An interactive lesson on Laplace transforms, following worked problems from N. W. McLachlan's textbook. Eight isometric machines (pin combs, a shaken spring, an L-C circuit analogue, a relay, a transformer, a heated bar, a hammer and mass, an iron beam) move with sliders for each variable, beside graphs, step-by-step working with live numbers, prediction questions, circuit analysis questions and practice problems. In English, Spanish, Portuguese and Tagalog.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cabin:ital,wght@0,400..700;1,400..700&family=STIX+Two+Text:ital,wght@0,400..700;1,400..700&display=swap">
${style}</head><body>
`;
export { body, head, note };
