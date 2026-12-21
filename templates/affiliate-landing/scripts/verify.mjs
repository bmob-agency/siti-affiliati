import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { once } from "node:events";
import { dirname, resolve } from "node:path";
import {
  absoluteUrl,
  canonicalSiteUrl,
  destination,
  getDestination,
  locales,
  siteName,
  withAffiliateLocale,
} from "../src/config/destination.ts";
import { photos } from "../src/config/photos.ts";
import { contentPaths, retiredRoutes, redirectTarget } from "../routes.mjs";
import { buildRobotsTxt, aiSearchBots, aiTrainingBots } from "../src/pages/robots.txt.ts";
import { createStaticServer } from "./serve.mjs";

const root = resolve(import.meta.dirname, "../dist/public");
const publicDir = resolve(import.meta.dirname, "../public");
const require = createRequire(resolve(import.meta.dirname, "../package.json"));
const sharedUiFile = (path) => require.resolve(`@workspace/landing-ui/${path}`);

const readWebpDimensions = (filePath) => {
  const buf = readFileSync(filePath);
  assert.ok(buf.length >= 30, `File WebP troppo corto: ${filePath}`);
  assert.equal(buf.toString("ascii", 0, 4), "RIFF", `Intestazione RIFF mancante in ${filePath}`);
  assert.equal(buf.toString("ascii", 8, 12), "WEBP", `Firma WEBP mancante in ${filePath}`);
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8 ") {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }
  throw new Error(`Chunk WebP non riconosciuto (${chunk}) in ${filePath}`);
};

const robots = readFileSync(resolve(root, "robots.txt"), "utf8");
const sitemap = readFileSync(resolve(root, "sitemap.xml"), "utf8");
const llms = readFileSync(resolve(root, "llms.txt"), "utf8");
const llmsFull = readFileSync(resolve(root, "llms-full.txt"), "utf8");
const config = readFileSync(resolve(import.meta.dirname, "../src/config/destination.ts"), "utf8");
const baseSource = readFileSync(resolve(import.meta.dirname, "../src/layouts/Base.astro"), "utf8");
const cookieConsentSource = readFileSync(resolve(import.meta.dirname, "../src/components/CookieConsent.astro"), "utf8");
const landingSource = readFileSync(resolve(import.meta.dirname, "../src/components/LandingPage.astro"), "utf8");
const homeTourGridSource = readFileSync(resolve(import.meta.dirname, "../src/components/HomeTourGrid.astro"), "utf8");
const portableCss = readFileSync(sharedUiFile("styles/portable.css"), "utf8");
const fontsCss = readFileSync(sharedUiFile("styles/fonts.css"), "utf8");
const outfitFont = resolve(dirname(sharedUiFile("styles/fonts.css")), "../assets/fonts/outfit-latin.woff2");

assert.deepEqual(contentPaths, ["/", "/en/"], "routes.mjs deve dichiarare le rotte bilingui / e /en/");
assert.deepEqual(retiredRoutes, {}, "Il template non deve ereditare redirect dismessi del pilota");
assert.equal(redirectTarget("/en"), "/en/", "routes.mjs deve normalizzare /en in /en/");
assert.equal(redirectTarget("/en?utm_source=test"), "/en/?utm_source=test", "routes.mjs deve conservare la query string");
assert.equal(redirectTarget("/en/"), null, "routes.mjs non deve creare loop su /en/");
assert.equal(redirectTarget("/"), null, "routes.mjs non deve creare loop su /");

assert.equal(
  new URL(withAffiliateLocale("https://example.invalid/tour/?partner_id=demo", "it")).searchParams.get("locale"),
  "it-IT",
  "Il tracciamento affiliato italiano deve impostare locale=it-IT",
);
assert.equal(
  new URL(withAffiliateLocale("https://example.invalid/tour/?partner_id=demo", "en")).searchParams.get("locale"),
  "en-US",
  "Il tracciamento affiliato inglese deve impostare locale=en-US",
);

assert.match(config, /\bfocusKeyword\b/, "La configurazione deve avere una focus keyword unica per nome e logo");
assert.equal(siteName, destination.focusKeyword.trim(), "Nome sito non coerente con la focus keyword");

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((file) =>
  file.isDirectory() ? walk(resolve(dir, file.name)) : [resolve(dir, file.name)],
);
const htmlFiles = walk(root).filter((file) => file.endsWith(".html"));
assert.equal(htmlFiles.length, locales.length, `Servono esattamente ${locales.length} pagine HTML (IT e EN)`);

// Shared shell & canonical components
assert.match(baseSource, /from\s+"@workspace\/landing-ui\/SiteHeader\.astro"/, "Base.astro deve importare SiteHeader da @workspace/landing-ui");
assert.match(baseSource, /from\s+"@workspace\/landing-ui\/SiteFooter\.astro"/, "Base.astro deve importare SiteFooter da @workspace/landing-ui");
assert.match(baseSource, /"@workspace\/landing-ui\/styles\/site-shell\.css"/, "Base.astro deve importare site-shell.css da @workspace/landing-ui");
assert.match(baseSource, /<main id="main"><slot \/><\/main>\s*<SiteFooter/, "Base.astro deve posizionare SiteFooter subito dopo main");
assert.match(baseSource, /from "\.\.\/components\/CookieConsent\.astro"/, "Base.astro deve montare il banner cookie del template");
assert.match(baseSource, /PUBLIC_GA_MEASUREMENT_ID/, "Base.astro deve leggere l'ID GA4 dalla variabile pubblica opzionale");
assert.match(baseSource, /PUBLIC_PRIVACY_POLICY_URL/, "Base.astro deve leggere l'URL privacy opzionale");
assert.match(baseSource, /"consent", "default"[\s\S]*analytics_storage: "denied"[\s\S]*ad_storage: "denied"[\s\S]*ad_user_data: "denied"[\s\S]*ad_personalization: "denied"/, "Consent Mode v2 deve negare analytics e pubblicità prima degli script di tracking");
assert.match(cookieConsentSource, /data-cookie-accept[\s\S]*data-cookie-reject[\s\S]*data-cookie-customize/, "Il banner deve offrire accettazione, rifiuto e personalizzazione");
assert.match(cookieConsentSource, /script\.src = `https:\/\/www\.googletagmanager\.com\/gtag\/js/, "GA4 deve essere caricato solo dal flusso di consenso");
assert.match(cookieConsentSource, /analytics_storage: analytics \? "granted" : "denied"/, "La scelta aggiorna analytics_storage");
assert.match(cookieConsentSource, /ad_storage: "denied"[\s\S]*ad_user_data: "denied"[\s\S]*ad_personalization: "denied"/, "I segnali pubblicitari restano negati anche dopo il consenso Analytics");
assert.match(cookieConsentSource, /url\.protocol === "https:"/, "Il link all'informativa deve essere limitato a HTTPS");
assert.doesNotMatch(baseSource, /<script[^>]+src=["']https:\/\/www\.googletagmanager\.com\/gtag\/js/i, "Base.astro non deve caricare GA4 prima del consenso");
assert.doesNotMatch(landingSource, /GuideNavigation/, "Nessun GuideNavigation sotto l'hero");
assert.doesNotMatch(landingSource, /PortableHero|slot="media"/, "La landing catalog-first non deve renderizzare una hero separata");
assert.match(landingSource, /d\.finalCta && \(\s*<FinalActivityCta/, "FinalActivityCta deve restare condizionale in fondo");
assert.match(homeTourGridSource, /@workspace\/landing-ui\/StaticExperienceGrid\.astro/, "HomeTourGrid deve riusare StaticExperienceGrid");
assert.match(homeTourGridSource, /eagerCount=\{3\}\s+columns=\{4\}/, "HomeTourGrid deve mantenere quattro colonne compatte e precaricare le prime tre immagini");
assert.doesNotMatch(homeTourGridSource, /columns=\{3\}/, "HomeTourGrid non deve forzare tre colonne");

for (const sharedComponent of ["OperatorLinks", "DestinationSights", "FinalActivityCta", "PortableSection", "PortableQaList"]) {
  assert.match(
    landingSource,
    new RegExp(`from\\s+"@workspace/landing-ui/${sharedComponent}\\.astro"`),
    `LandingPage.astro deve importare ${sharedComponent} da @workspace/landing-ui`,
  );
}
for (const removedLocal of ["OperatorLinks", "DestinationSights", "DepartureLocations", "PlanningSections", "PlanningIcon", "GuideNavigation", "HeaderTourLink", "AvailabilityGrid"]) {
  assert.ok(
    !existsSync(resolve(import.meta.dirname, "../src/components", `${removedLocal}.astro`)),
    `La copia locale duplicata/obsoleta ${removedLocal}.astro non deve esistere`,
  );
}

const liveRobots = buildRobotsTxt(true, absoluteUrl("sitemap.xml"));
assert.match(liveRobots, /User-agent: \*\nAllow: \//);
for (const bot of aiSearchBots) assert.ok(liveRobots.includes(`User-agent: ${bot}\nAllow: /`));
for (const bot of aiTrainingBots) assert.ok(liveRobots.includes(`User-agent: ${bot}\nDisallow: /`));
const previewRobots = buildRobotsTxt(false, absoluteUrl("sitemap.xml"));
assert.match(previewRobots, /User-agent: \*\nDisallow: \//);

assert.match(portableCss, /--font-body:\s*"Outfit"/);
assert.match(fontsCss, /font-family:\s*"Outfit"/);
assert.ok(existsSync(outfitFont), "Il font Outfit deve essere fornito dal pacchetto condiviso");
assert.doesNotMatch(`${portableCss}\n${fontsCss}`, /Instrument Sans|fonts\.(?:googleapis|gstatic)\.com/);

for (const photo of photos) {
  assert.equal(new URL(photo.src).hostname, "upload.wikimedia.org");
  assert.equal(new URL(photo.sourceUrl).hostname, "commons.wikimedia.org");
  assert.match(photo.license, /^CC(?:0| BY(?:-SA)?)\b/);
  assert.ok(photo.alt.length > 20);
  assert.ok(photo.author && photo.licenseUrl);
}

let totalExperiences = 0;

for (const locale of locales) {
  const isEn = locale.code === "en";
  const entry = getDestination(locale.code);
  const relHtmlPath = locale.path === "/" ? "index.html" : `${locale.path.replace(/^\/+/, "")}index.html`;
  const htmlPath = resolve(root, relHtmlPath);
  assert.ok(existsSync(htmlPath), `Pagina HTML mancante per ${locale.code}: ${relHtmlPath}`);
  const html = readFileSync(htmlPath, "utf8");
  const expectedCanonical = absoluteUrl(locale.path);

  assert.match(html, new RegExp(`<html\\b[^>]*lang="${locale.code}"`));
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `Serve un solo H1 (${locale.code})`);
  assert.match(html, /data-site-header/, `SiteHeader mancante (${locale.code})`);
  assert.match(html, /class="site-nav-pill"/, `Menu desktop condiviso mancante (${locale.code})`);
  assert.match(html, /class="mobile-icon-bar(?: [^"]*)?"/, `Barra mobile condivisa mancante (${locale.code})`);
  assert.match(html, /class="cookie-consent"/, `Banner cookie mancante (${locale.code})`);
  assert.match(html, isEn ? /Allow Analytics/ : /Consenti Analytics/, `Consenso Analytics mancante (${locale.code})`);
  assert.match(html, isEn ? /Reject optional/ : /Rifiuta facoltativi/, `Rifiuto opzionali mancante (${locale.code})`);
  assert.match(html, isEn ? /Customize/ : /Personalizza/, `Personalizzazione consenso mancante (${locale.code})`);
  assert.match(html, /analytics_storage: "denied"/, `Consent Mode deve partire negato (${locale.code})`);
  assert.doesNotMatch(html, /<script[^>]+src=["']https:\/\/www\.googletagmanager\.com\/gtag\/js/i, `GA4 non deve essere caricato prima del consenso (${locale.code})`);
  assert.equal((html.match(/class="mobile-icon-item(?: [^"]*)?"/g) || []).length, 3, `La barra mobile senza partenze deve avere tre voci (${locale.code})`);
  assert.doesNotMatch(html, /href="#partenza"/, `Il menu non deve puntare a una sezione partenze assente (${locale.code})`);
  assert.doesNotMatch(html, /href="[^"]*index\.html/i, `Nessun link interno con index.html (${locale.code})`);
  assert.doesNotMatch(html, /data-guide-original|data-guide-fixed/, `Nessuna barra GuideNavigation (${locale.code})`);

  const expectedExpId = isEn ? "tours" : "esperienze";
  const expectedCmpId = isEn ? "comparison" : "confronto";
  const requiredSections = [expectedExpId, "itinerari", "faq", "partner"];
  if (entry.tourComparison) requiredSections.splice(2, 0, expectedCmpId);
  for (const section of requiredSections) {
    assert.ok(html.includes(`id="${section}"`), `Sezione mancante (${locale.code}): ${section}`);
  }
  if (isEn) {
    assert.ok(html.includes('href="/en/#tours"'), "Header inglese deve puntare a /en/#tours");
  }

  assert.match(html, /rel="alternate" type="text\/plain" title="LLMs\.txt" href="[^"]*llms\.txt"/);
  assert.match(html, /rel="alternate" type="text\/plain" title="LLMs Full" href="[^"]*llms-full\.txt"/);
  assert.match(html, /<meta[^>]*name="twitter:card"[^>]*content="summary_large_image"/);
  assert.match(html, /<meta[^>]*name="twitter:image:alt"[^>]*content="[^"]+"/);

  const ogConfig = entry.seo.ogImage;
  assert.ok(ogConfig && ogConfig.type === "image/webp" && ogConfig.width === 1200 && ogConfig.height === 630);
  if (!/^https?:\/\//i.test(ogConfig.src)) {
    const relOgPath = ogConfig.src.replace(/^\/+/, "");
    const distOgFile = resolve(root, relOgPath);
    assert.ok(existsSync(resolve(publicDir, relOgPath)));
    assert.ok(existsSync(distOgFile));
    const dims = readWebpDimensions(distOgFile);
    assert.equal(dims.width, ogConfig.width);
    assert.equal(dims.height, ogConfig.height);
  }

  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, expectedCanonical);
  assert.equal(new URL(canonical).origin, canonicalSiteUrl.origin);

  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1] ?? "";
  assert.ok(footer.includes('href="#main"'), `Footer deve includere Torna in alto verso #main (${locale.code})`);
  assert.ok(footer.includes('href="#crediti-foto"') && footer.includes("data-credits-open"), `Footer deve includere Crediti (${locale.code})`);
  assert.match(footer, /<dialog\b[^>]*id="crediti-foto"[^>]*>/);

  assert.doesNotMatch(html, /PA03FZI|partner_id|data-gyg-|aggregateRating|ratingValue|reviewCount|[★⭐]/i);

  const faqPanels = [...html.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gi)];
  assert.equal(faqPanels.length, entry.faq.items.length);
  for (const panel of faqPanels) {
    assert.match(panel[1], /(?:^|\s)open(?:\s|=|$)/i);
  }

  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((schema) => {
      const parsed = JSON.parse(schema[1]);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
  for (const requiredType of ["WebSite", "Organization", "WebPage", "BreadcrumbList", "FAQPage", "ItemList"]) {
    assert.ok(schemas.some((item) => item["@type"] === requiredType), `Schema ${requiredType} mancante (${locale.code})`);
  }
  const listSchema = schemas.find((item) => item["@type"] === "ItemList");
  assert.equal(listSchema["@id"], `${canonical}#${expectedExpId}`);
  assert.equal(listSchema.numberOfItems, entry.experiences.length);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, `ID duplicati (${locale.code})`);
  for (const anchor of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(anchor[1]), `Ancora mancante (${locale.code}): ${anchor[1]}`);
  }

  totalExperiences = (html.match(/<article\b/g) || []).length;
  assert.ok(totalExperiences >= 3 && totalExperiences <= 6);
  assert.equal(/User-agent: \*\nDisallow: \//.test(robots), html.includes("noindex"));
}

assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
for (const locale of locales) {
  assert.ok(sitemap.includes(`<loc>${absoluteUrl(locale.path)}</loc>`));
  assert.ok(llms.includes(absoluteUrl(locale.path)));
  assert.ok(llmsFull.includes(absoluteUrl(locale.path)));
}
assert.ok(llms.includes("llms-full.txt"));

// Verify static server + WebP MIME type
const server = createStaticServer(root, "/");
server.listen(0, "127.0.0.1");
await once(server, "listening");
const { port } = server.address();
try {
  for (const p of contentPaths) {
    const res = await fetch(`http://127.0.0.1:${port}${p}`, { redirect: "manual" });
    assert.equal(res.status, 200, `Atteso HTTP 200 su ${p}`);
  }
  const ogRes = await fetch(`http://127.0.0.1:${port}/images/destination-og.webp`, { method: "HEAD" });
  assert.equal(ogRes.status, 200);
  assert.equal(ogRes.headers.get("content-type"), "image/webp", "Content-Type WebP errato su /images/destination-og.webp");
  const notFound = await fetch(`http://127.0.0.1:${port}/percorso-inesistente/`, { redirect: "manual" });
  assert.equal(notFound.status, 404);
} finally {
  server.close();
}

console.info(`Template QA OK: ${locales.length} lingue (/ e /en/), consenso cookie/Consent Mode v2, SiteHeader/SiteFooter condivisi, barra mobile a quattro voci, ancore IT/EN, llms-full.txt, serve.mjs image/webp e ${totalExperiences} categorie verificati.`);
