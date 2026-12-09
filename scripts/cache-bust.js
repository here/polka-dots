// Stamp docs/index.html with a content hash of docs/app.js so browsers fetch new builds.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const hash = createHash("sha256").update(readFileSync("docs/app.js")).digest("hex").slice(0, 10);
const html = readFileSync("docs/index.html", "utf8");
const next = html.replace(/src="app\.js(\?v=[^"]*)?"/, `src="app.js?v=${hash}"`);
if (next === html && !html.includes(`app.js?v=${hash}`)) throw new Error("app.js script tag not found");
writeFileSync("docs/index.html", next);
console.log("app.js?v=" + hash);
