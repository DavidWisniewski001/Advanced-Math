// Rebuilds ../index.html after a change to lesson.mjs. Run once: npm install katex@0.16.11   Then: node build.mjs
import { writeFileSync } from "node:fs";
import { body, head } from "./page.mjs";
writeFileSync(new URL("../index.html", import.meta.url), head('<link rel="stylesheet" href="style.css">\n') + body + '\n<script type="module" src="app.js"></script></body></html>\n');
