#!/usr/bin/env node
/**
 * Consegna il sito Astro con l’interfaccia «tipo app».
 * Astro resta la fonte di testi, titoli e dati per Google: qui si tiene la testata
 * di ogni pagina e si sostituisce il contenuto con quello dell’app.
 * Uso, dalla cartella dell’app del sito: landing-app-build <cartella dist di Astro>
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, readFile, stat } from "node:fs/promises";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { exportPages, slug } from "./export-pages.mjs";

const app = process.cwd();
const [dist, lang] = [path.resolve(process.argv[2]), process.argv[3]];
const require = createRequire(path.join(app, "package.json"));
const { parse } = createRequire(import.meta.url)("node-html-parser");
const { default: config } = await import(pathToFileURL(path.join(app, "config.ts")));
const vite = path.join(path.dirname(require.resolve("vite/package.json")), "bin/vite.js");
const run = (args) => execFileSync("node", [vite, "build", ...args], { cwd: app, stdio: "inherit", env: { ...process.env, BASE_PATH: "/", NODE_ENV: "production" } });
const fileOf = (route) => path.join(dist, route, "index.html");
const json = async (file) => JSON.parse(await readFile(path.join(app, file), "utf8"));
const isHome = (route) => route === "/" || route === "/en/";

/* Dati per Google: nodi comuni e allineamento a ciò che la pagina mostra davvero. */
const ORGANIZATION = { "@type": "Organization", "@id": `${config.origin}/#organization`, name: config.siteName, url: `${config.origin}/`, logo: { "@type": "ImageObject", url: `${config.origin}${config.logoPath}` } };
const WEBSITE = { "@type": "WebSite", "@id": `${config.origin}/#website`, name: config.siteName, url: `${config.origin}/`, inLanguage: ["it-IT", "en-US"], publisher: { "@id": ORGANIZATION["@id"] } };
const plain = (text) => text.replace(/\s+/g, " ").trim();
const cardsIn = (view) => [...new Set(view.querySelectorAll('[data-testid^="card-tour-"], [data-testid^="tile-tour-"]').map((el) => el.getAttribute("data-testid").split("-").pop()))];
const gridIds = (data) => (data?.grids ?? []).flatMap((grid) => grid.cards.map((card) => String(card.id)));
const tourId = (item) => item.item?.url?.match(/-t(\d+)\//)?.[1];
const isTourList = (node) => node["@type"] === "ItemList" && node.itemListElement.some((item) => item.item?.["@type"] === "TouristTrip");
const answersIn = (view) => new Map(view.querySelectorAll("details").map((d) => {
  const question = plain(d.querySelector("summary")?.textContent ?? "");
  return [question, plain(d.textContent).slice(question.length).trim()];
}));

function alignGraph(graph, view, more) {
  const cards = [...new Set([...cardsIn(view), ...more])];
  const answers = answersIn(view);
  for (const node of graph) {
    if (isTourList(node)) {
      const items = new Map(node.itemListElement.map((item) => [tourId(item), item]));
      node.itemListElement = cards.filter((id) => items.has(id)).map((id, i) => ({ ...items.get(id), position: i + 1 }));
      node.numberOfItems = node.itemListElement.length;
      delete node.itemListOrder;
    }
    if (node["@type"] === "FAQPage") {
      // Restano solo le domande che la pagina mostra, con la risposta visibile.
      node.mainEntity = node.mainEntity.filter((q) => answers.has(plain(q.name)));
      for (const q of node.mainEntity) q.acceptedAnswer.text = answers.get(plain(q.name));
    }
  }
  const rest = graph.filter((node) => node["@id"] !== ORGANIZATION["@id"] && node["@id"] !== WEBSITE["@id"] && !(node["@type"] === "FAQPage" && !node.mainEntity.length));
  const text = JSON.stringify(rest);
  const website = text.includes(WEBSITE["@id"]);
  return [...(website || text.includes(ORGANIZATION["@id"]) ? [ORGANIZATION] : []), ...(website ? [WEBSITE] : []), ...rest];
}

/* Seconda esecuzione, una per lingua: l’app decide la lingua quando si carica. */
if (lang) {
  const location = { pathname: lang === "en" ? "/en/" : "/", hash: "", origin: config.origin };
  const nothing = () => {};
  globalThis.window = { location, addEventListener: nothing, removeEventListener: nothing, history: { state: null } };
  globalThis.document = { addEventListener: nothing };
  globalThis.localStorage = { getItem: () => null, setItem: nothing };
  const { render } = await import(pathToFileURL(path.join(app, "dist/site-server/entry-server.js")));
  const index = await json("data/pages.json");
  const shell = parse(await readFile(path.join(app, "dist/site/index.html"), "utf8"));
  const assets = shell.querySelectorAll('script[type="module"], link[rel="stylesheet"], link[rel="modulepreload"]').map(String).join("");

  for (const [route, page] of Object.entries(index)) {
    if (page.lang !== lang) continue;
    location.pathname = route;
    const data = isHome(route) ? undefined : await json(`public/pages/${slug(route)}.json`);
    const root = render(route, data);
    const doc = parse(await readFile(fileOf(route), "utf8"), { comment: false });
    const head = doc.querySelector("head");
    head.querySelectorAll('style, link[rel="stylesheet"], link[rel="preload"][as="font"], script:not([type="application/ld+json"])').forEach((el) => el.remove());
    head.querySelector('meta[name="theme-color"]')?.setAttribute("content", config.themeColor);
    head.querySelector('meta[name="viewport"]')?.setAttribute("content", "width=device-width, initial-scale=1, viewport-fit=cover");

    const view = parse(root);
    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      const graph = JSON.parse(script.textContent);
      graph["@graph"] = alignGraph(graph["@graph"], view, gridIds(data));
      script.set_content(JSON.stringify(graph).replace(/</g, "\\u003c"));
    }
    const body = doc.querySelector("body");
    const structured = body.querySelectorAll('script[type="application/ld+json"]').map(String).join("");
    // Richiesta di consenso alle statistiche, se il sito Astro la prevede.
    const consent = body.querySelector("[data-analytics-consent]");
    const consentScript = consent && body.querySelectorAll("script").find((el) => el.textContent.includes("consent"));
    const reopen = consent ? "<script>document.addEventListener('click',function(e){if(e.target.closest('[data-analytics-open]'))document.querySelector('[data-analytics-consent]').hidden=false})</script>" : "";
    const inline = data ? `<script type="application/json" id="page-data" data-route="${route}">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : "";
    const clean = (el) => (el ? el.toString().replace(/ data-astro-[\w-]+(="[^"]*")?| class="astro-[\w-]+"| astro-[\w-]+(?=[ "])/g, "") : "");
    writeFileSync(fileOf(route), `<!doctype html><html lang="${lang}"><head>${head.innerHTML}${assets}</head><body><div id="root">${root}</div>${inline}${structured}${clean(consent)}${consentScript ?? ""}${reopen}</body></html>`);
  }
  process.exit(0);
}

/* 1. Testi delle pagine copiati dalla build Astro, poi l’app. */
const index = exportPages({ dist, app });
run(["--outDir", "dist/site"]);
run(["--ssr", "entry-server.tsx", "--outDir", "dist/site-server"]);

/* 2. Titoli e indirizzi per Google, da confrontare alla fine. */
const seo = async (route) => {
  const doc = parse(await readFile(fileOf(route), "utf8"));
  return { doc, head: [doc.querySelector("title")?.textContent, ...doc.querySelectorAll('meta[name="description"], meta[name="robots"]').map((m) => m.getAttribute("content")), ...doc.querySelectorAll('link[rel="canonical"], link[rel="alternate"]').map((l) => l.getAttribute("href"))] };
};
const before = new Map();
for (const route of Object.keys(index)) before.set(route, (await seo(route)).head);

/* 3. File dell’app accanto a quelli del sito, poi una pagina pronta per ogni indirizzo. */
for (const folder of ["assets", "pages", "images"]) {
  await cp(path.join(app, "dist/site", folder), path.join(dist, folder), { recursive: true, force: folder !== "images" }).catch((error) => { if (error.code !== "ENOENT") throw error; });
}
for (const code of ["it", "en"]) execFileSync("node", [import.meta.filename, dist, code], { cwd: app, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } });

/* 4. Controlli sulle pagine consegnate. */
const exists = (file) => stat(file).then(() => true, () => false);
const tours = (await json("data/site.json")).tours.length;
for (const route of Object.keys(index)) {
  const { doc, head } = await seo(route);
  const view = doc.querySelector("#root");
  const en = route.startsWith("/en/");
  assert.deepEqual(head, before.get(route), `${route}: titolo, descrizione o indirizzi per Google sono cambiati.`);
  assert.equal(doc.querySelectorAll("h1").length, 1, `${route}: serve un solo titolo principale.`);
  assert(view.querySelectorAll("a[href]").length > 5, `${route}: pagina senza contenuto.`);
  if (isHome(route)) assert.equal(plain(view.querySelector("h1").textContent), config.homeSeo.h1[en ? 1 : 0], `${route}: H1 della home.`);
  if (route === config.routes.catalog[en ? 1 : 0]) assert.equal(view.querySelectorAll('[data-testid^="card-tour-"]').length, tours, `${route}: il catalogo deve mostrare tutte le card.`);
  const graph = doc.querySelectorAll('script[type="application/ld+json"]').flatMap((s) => JSON.parse(s.textContent)["@graph"]);
  assert(!/"AggregateRating"|"@type":"Review"/.test(JSON.stringify(graph)), `${route}: recensioni nei dati strutturati.`);
  const crumbs = graph.find((node) => node["@type"] === "BreadcrumbList");
  if (crumbs && !isHome(route)) assert(view.querySelector('nav[aria-label="Breadcrumb"]'), `${route}: manca il percorso visibile.`);
  for (const link of doc.querySelectorAll('a[href^="/"]')) {
    const target = link.getAttribute("href").split(/[?#]/)[0];
    assert(!target || index[target] || (await exists(path.join(dist, target))), `${route}: link interno rotto ${target}`);
  }
}
console.log(`Interfaccia app: ${Object.keys(index).length} pagine pronte e controllate.`);
