// Builds the single-file game: node tools/build.mjs   (needs `esbuild`: npm i --no-save esbuild)
// Writes index.html and game.html (identical), sw.js, manifest.json and icons/ at the repo root from src/.
import { build } from "esbuild";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const b64 = async (p) => (await readFile(p)).toString("base64");
const mime = { png: "image/png", webp: "image/webp", jpg: "image/jpeg" };

let css = await readFile(join(src, "css/game.css"), "utf8");
for (const m of new Set(css.match(/url\("\.\.\/fonts\/[^"]+"\)/g) || [])) {
  const f = m.slice(m.indexOf("fonts/"), -2);
  css = css.replaceAll(m, `url("data:font/woff2;base64,${await b64(join(src, f))}")`);
}

const sprites = {};
for (const dir of ["art/sprites", "art/layers", "art"]) {
  for (const f of (await readdir(join(src, dir))).sort()) {
    const ext = f.split(".").pop();
    if (mime[ext]) sprites[f] = `data:${mime[ext]};base64,${await b64(join(src, dir, f))}`;
  }
}

const out = await build({
  entryPoints: [join(src, "js/app.js")], bundle: true, format: "iife", write: false, target: "es2020", legalComments: "none",
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

let html = await readFile(join(src, "index.html"), "utf8");
html = html.replace('<link rel="stylesheet" href="css/game.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="js/app.js"></script>', () =>
  `<script>window.SPRITE_DATA = ${JSON.stringify(sprites)};</script>\n  <script>\n${js}\n  </script>`);
if (html.includes('src="js/app.js"') || html.includes("css/game.css")) throw new Error("template markers not replaced");
await writeFile(join(root, "index.html"), html);
// PWA files live in src/ and are copied next to index.html. The cache name carries a hash of the game.
const buildId = createHash("sha1").update(html).digest("hex").slice(0, 10);
await writeFile(join(root, "sw.js"), (await readFile(join(src, "sw.js"), "utf8")).replace("__BUILD__", buildId));
await cp(join(src, "manifest.json"), join(root, "manifest.json"));
await mkdir(join(root, "icons"), { recursive: true });
await cp(join(src, "icons"), join(root, "icons"), { recursive: true });
await writeFile(join(root, "game.html"), html);
console.log(`index.html ${(html.length / 1048576).toFixed(2)} MB`);
