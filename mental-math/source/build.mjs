// Writes ../index.html from the files in this folder. Run: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import EN from "./lang/en.mjs";
import { pageBody, LANGS } from "./page.mjs";
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const strip = (s) => s.replace(/^export default /m, "return ").replace(/^export /gm, "").replace(/^import .*\n/gm, "");
const words = LANGS.map(([k]) => `${k}: (() => {\n${strip(read(`lang/${k}.mjs`))}})()`).join(",\n");
const code = [read("iso-kit.js"), "{", strip(read("model.mjs")), `const WORDS = {\n${words}\n};`, strip(read("say.mjs")), strip(read("page.mjs")), read("figs.js"), read("app.js"), "}"].join("\n");
if (/<\/?script/i.test(code)) throw new Error("a script tag inside the code would end it early");
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${EN.title}</title><meta name="claude:search" content="${attr(EN.search)}"><meta name="description" content="${attr(EN.intro)}"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&display=swap">
<style>
${read("iso-kit.css")}
${read("style.css")}</style></head><body>
<div id="page">${pageBody(EN)}</div>
<script type="module">
${code}
</script>
${read("restore.html")}
</body></html>
`;
writeFileSync(new URL("../index.html", import.meta.url), html);
console.log(`built index.html, ${(html.length / 1024).toFixed(0)} KB`);
