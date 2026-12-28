import * as M from "./model.mjs";
let bad = 0, count = 0;
const eq = (name, got, want) => { count++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log("FAIL", name, got, want); } };
const holds = (m) => m.steps.map((s) => s.hold);
// worked examples, with the running totals printed in the book
eq("p16", holds(M.addModel({ a: 623, b: 159 })), [723, 773, 782]);
eq("p17", holds(M.addModel({ a: 858, b: 634 })), [1458, 1488, 1492]);
eq("p17b", holds(M.addModel({ a: 759, b: 496 })), [1159, 1249, 1255]);
eq("p25", holds(M.subModel({ a: 725, b: 468, mode: "split" })), [325, 265, 257]);
eq("p27", holds(M.subModel({ a: 725, b: 468, mode: "round" })), [225, 257]);
eq("p27b", holds(M.subModel({ a: 821, b: 259, mode: "round" })), [521, 562]);
eq("p28", holds(M.subModel({ a: 1246, b: 579, mode: "round" })), [646, 667]);
eq("p31", holds(M.mulModel({ n: 42, m: 7 })), [280, 294]);
eq("p33", holds(M.mulModel({ n: 58, m: 4 })), [200, 232]);
eq("p34", holds(M.mulModel({ n: 78, m: 9, mode: "round" })), [720, 702]);
eq("p34s", holds(M.mulModel({ n: 78, m: 9 })), [630, 702]);
eq("p34b", holds(M.mulModel({ n: 69, m: 6, mode: "round" })), [420, 414]);
eq("p36", holds(M.mulModel({ n: 326, m: 7 })), [2100, 2240, 2282]);
eq("p38", holds(M.mulModel({ n: 563, m: 6 })), [3000, 3360, 3378]);
eq("p46a", holds(M.squareModel({ n: 77, d: 3 })), [5920, 5929]);
eq("p46b", holds(M.squareModel({ n: 77, d: 7 })), [5880, 5929]);
eq("p48", holds(M.squareModel({ n: 96, d: 4 })), [9200, 9216]);
// every input in range agrees with plain arithmetic
for (let a = 100; a < 1000; a += 7) for (let b = 100; b < 1000; b += 3) {
  if (M.addModel({ a, b }).steps.at(-1).hold !== a + b) bad++;
  if (b <= a) for (const mode of ["round", "split"]) { const s = M.subModel({ a, b, mode }); if (s.steps.at(-1).hold !== a - b || s.steps.some((x) => x.hold < -100)) bad++; }
}
for (let n = 10; n < 1000; n++) for (let m = 1; m < 10; m++) for (const mode of n < 100 ? ["split", "round"] : ["split"]) if (M.mulModel({ n, m, mode }).steps.at(-1).hold !== n * m) bad++;
for (let n = 11; n < 100; n++) for (let d = 1; d < 10; d++) if (M.squareModel({ n, d }).steps.at(-1).hold !== n * n) bad++;
// every language has the same keys, the same right answers and the same numbers as the English
const plain = (s) => (String(s).replace(/(\d)[.,](\d{3})/g, "$1$2").match(/\d+/g) || []).sort().join();
const walk = (a, b, at) => {
  if (typeof a === "object") { if (JSON.stringify(Object.keys(a)) !== JSON.stringify(Object.keys(b))) { bad++; console.log("KEYS", at, Object.keys(a).filter((k) => !(k in b)), Object.keys(b).filter((k) => !(k in a))); } for (const k in a) if (b?.[k] !== undefined) walk(a[k], b[k], `${at}.${k}`); }
  else if (typeof a === "number") { if (a !== b) { bad++; console.log("ANSWER", at); } }
  else if (plain(a) !== plain(b)) { bad++; console.log("NUMBERS", at, plain(a), "|", plain(b)); }
};
const EN = { ...(await import("./lang/en.mjs")).default }; delete EN.search;
for (const l of ["es", "pt", "tl"]) walk(EN, (await import(`./lang/${l}.mjs`)).default, l);
console.log(bad ? `${bad} FAILED` : `all pass (${count} book examples, full input ranges)`);
process.exit(bad ? 1 : 0);
