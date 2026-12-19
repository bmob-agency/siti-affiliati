// Dopo la build: inserisce il preload del font outfit-latin (nome hashed) in ogni pagina HTML.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../dist/public");
const astroDir = join(root, "_astro");
const font = readdirSync(astroDir).find((f) => /^outfit-latin\..*\.woff2$/.test(f));
if (!font) throw new Error("Font outfit-latin non trovato in dist/public/_astro");
const tag = `<link rel="preload" href="/_astro/${font}" as="font" type="font/woff2" crossorigin>`;
let n = 0;
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html")) {
      const h = readFileSync(p, "utf8");
      if (h.includes(`rel="preload" href="/_astro/${font}"`)) continue;
      writeFileSync(p, h.replace("<head>", `<head>${tag}`));
      n++;
    }
  }
})(root);
console.log(`preload ${font} inserito in ${n} pagine`);
