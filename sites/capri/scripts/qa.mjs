// QA del build: pre-lancio, tracciamento, lingue, sitemap, pagine. Esce con errore al primo gruppo fallito.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const root = resolve(import.meta.dirname, "../dist/public");
const data = JSON.parse(readFileSync(resolve(import.meta.dirname, "../data/tours.json"), "utf8"));
const pages = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html")) pages.push(p);
  }
})(root);
const rel = (p) => p.slice(root.length).replace(/\\/g, "/");
const isEn = (p) => rel(p).startsWith("/en/");
const html = new Map(pages.map((p) => [p, readFileSync(p, "utf8")]));
const results = [];
const check = (name, fn) => { try { fn(); results.push([name, "OK"]); } catch (e) { results.push([name, `FAIL: ${e.message.split("\n")[0]}`]); } };

check("pagine generate > 0", () => assert.ok(pages.length > 0));
check("pre-lancio: noindex, nofollow su ogni pagina", () => {
  for (const [p, h] of html) assert.match(h, /<meta name="robots" content="noindex, nofollow"/, rel(p));
});
check("robots.txt: Disallow: /", () => assert.equal(readFileSync(join(root, "robots.txt"), "utf8"), "User-agent: *\nDisallow: /\n"));
check("sitemap: URL puliti, nessun index.html, bilingue", () => {
  const s = readFileSync(join(root, "sitemap.xml"), "utf8");
  assert.ok(!/index\.html/.test(s), "index.html in sitemap");
  assert.ok(/hreflang="en-US"/.test(s) && /hreflang="it-IT"/.test(s));
});
check("llms.txt e llms-full.txt presenti e collegati nel head", () => {
  assert.ok(existsSync(join(root, "llms.txt")) && existsSync(join(root, "llms-full.txt")));
  for (const [p, h] of html) assert.match(h, /href="\/llms\.txt"/, rel(p));
});
check("tracking GetYourGuide: partner_id, cmp, locale per lingua", () => {
  for (const [p, h] of html) {
    const links = [...h.matchAll(/href="(https:\/\/www\.getyourguide\.com[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
    for (const l of links) {
      const u = new URL(l);
      assert.equal(u.searchParams.get("partner_id"), "PA03FZI", rel(p));
      assert.equal(u.searchParams.get("cmp"), "capritestclaude", rel(p));
      assert.equal(u.searchParams.get("locale"), isEn(p) ? "en-US" : "it-IT", rel(p));
    }
  }
});
check("EN: nessun titolo italiano nelle pagine /en/", () => {
  // Titoli identici IT/EN (nomi propri già in inglese) sono eccezioni dichiarate, non errori.
  const itTitles = new Set(data.rows.filter((r) => r.titleIt !== r.titleEn).map((r) => r.titleIt));
  for (const [p, h] of html) if (isEn(p)) {
    const text = h.replace(/<[^>]+>/g, "\n");
    for (const t of itTitles) assert.ok(!text.includes(t), `${rel(p)} contiene titolo IT: ${t.slice(0, 40)}`);
  }
});
check("card: meta solo durata · partenza (nessun tipo di barca, nessun prelievo)", () => {
  for (const [p, h] of html) {
    const metas = [...h.matchAll(/class="static-experience-card-meta[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
    for (const m of metas) assert.ok(!/barca|pickup|prelievo|navetta|shuttle|hotel/i.test(m) && /·/.test(m), `${rel(p)} meta: ${m}`);
  }
});
check("GetYourGuide non compare nel banner finale", () => {
  for (const [p, h] of html) {
    const m = h.match(/<aside[^>]*final-activity-cta[\s\S]*?<\/aside>/);
    if (m) assert.ok(!/getyourguide|\bGYG\b/i.test(m[0].replace(/<[^>]+>/g, " ")), rel(p));
  }
});
check("nessun AggregateRating/Review in JSON-LD", () => {
  for (const [p, h] of html) assert.ok(!/AggregateRating|"Review"/.test(h), rel(p));
});
check("lingua html: it-IT su /, en-US su /en/", () => {
  for (const [p, h] of html) assert.match(h, isEn(p) ? /<html lang="en-US"/ : /<html lang="it-IT"/, rel(p));
});
check("title <= 60 caratteri", () => {
  for (const [p, h] of html) {
    const t = h.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
    assert.ok(t.length <= 60 || rel(p) === "/index.html" || rel(p) === "/en/index.html", `${rel(p)} ${t.length}: ${t}`);
  }
});
check("pagine partenza: almeno 2 tour; tematiche: almeno 3", () => {
  for (const [p, h] of html) {
    const n = (h.match(/class="static-experience-card static-/g) ?? []).length;
    if (/escursioni-capri-da|boat-tours-from/.test(rel(p))) assert.ok(n >= 2, `${rel(p)} ${n}`);
    if (/tour-capri|capri-tours/.test(rel(p))) assert.ok(n >= 3, `${rel(p)} ${n}`);
  }
});

check("home: ordine sezioni canoniche (presenti)", () => {
  const h = html.get(pages.find((p) => rel(p) === "/index.html"));
  const order = ["esperienze", "operatori", "tipologie", "partenza", "preparare", "faq", "elenco-tour", "final-activity-cta"];
  let last = -1;
  for (const id of order) {
    const i = h.indexOf(`id="${id}"`);
    assert.ok(i > -1, `manca #${id}`);
    assert.ok(i > last, `#${id} fuori ordine`);
    last = i;
  }
});
check("JSON-LD valido su ogni pagina, senza AggregateRating", () => {
  for (const [p, h] of html) {
    const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(blocks.length > 0, rel(p));
  }
});

check("font outfit-latin precaricato su ogni pagina e presente in dist", () => {
  const f = readdirSync(join(root, "_astro")).find((x) => /^outfit-latin\..*\.woff2$/.test(x));
  assert.ok(f, "font non in dist");
  for (const [p, h] of html) assert.ok(h.includes(`rel="preload" href="/_astro/${f}"`), rel(p));
});
check("og:image presente e JPEG", () => {
  for (const [p, h] of html) assert.match(h, /og:image" content="[^"]+\.jpg"/, rel(p));
});

let failed = 0;
for (const [n, r] of results) { if (r !== "OK") failed++; console.log(`${r === "OK" ? "✓" : "✗"} ${n}${r === "OK" ? "" : " — " + r}`); }
console.log(`\n${results.length - failed}/${results.length} controlli OK, ${pages.length} pagine HTML`);
process.exit(failed ? 1 : 0);
