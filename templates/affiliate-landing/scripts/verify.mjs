import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  absoluteUrl,
  canonicalSiteUrl,
  destination,
  getDestination,
  locales,
  siteName,
  siteNameFor,
  withAffiliateLocale,
} from "../src/config/destination.ts";
import { photos } from "../src/config/photos.ts";
import { contentPaths, retiredRoutes, redirectTarget } from "../routes.mjs";
import { aiSearchBots, aiTrainingBots, buildRobotsTxt } from "../src/pages/robots.txt.ts";

const root = resolve(import.meta.dirname, "../dist/public");
const publicDir = resolve(import.meta.dirname, "../public");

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
const config = readFileSync(resolve(import.meta.dirname, "../src/config/destination.ts"), "utf8");
const baseSource = readFileSync(resolve(import.meta.dirname, "../src/layouts/Base.astro"), "utf8");
const landingSource = readFileSync(resolve(import.meta.dirname, "../src/components/LandingPage.astro"), "utf8");
const sharedUiRoot = resolve(import.meta.dirname, "../../../lib/landing-ui/src");
const portableCss = readFileSync(resolve(sharedUiRoot, "styles/portable.css"), "utf8");
const fontsCss = readFileSync(resolve(sharedUiRoot, "styles/fonts.css"), "utf8");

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

assert.match(landingSource, /d\.finalCta && <FinalActivityCta/);
assert.match(landingSource, /hasStaticTours\s*\?\s*\(/, "I tour statici devono essere un percorso distinto dalle categorie di ripiego");
assert.match(landingSource, /<StaticExperienceGrid/, "Le card dei tour statici devono usare la griglia ordinata per recensioni");
assert.match(landingSource, /<TourTypeCards/, "Le tipologie devono usare il componente condiviso");
assert.match(landingSource, /<PortableSection[^>]*titleSize="large"/, "Il titolo delle esperienze deve essere grande e a tutta larghezza");
assert.match(landingSource, /d\.tourTypes && tourTypeCards\.length > 0/, "La sezione tipologie deve essere facoltativa e basata sui tour");
assert.match(landingSource, /categoryFilterOptions/, "Il template deve fornire i filtri per tipologia");
assert.match(landingSource, /maxTourReviewsByOperator/, "I fornitori devono usare il massimo delle recensioni dei tour associati");
assert.match(landingSource, /<TourFilterControls/, "I filtri partenza e tipologia devono usare il componente condiviso");
assert.match(landingSource, /categoryLabel: category\?\.filterLabel/, "La categoria deve comparire sull’etichetta della scheda tour");
assert.match(landingSource, /<FinalActivityCta[\s\S]*?\/>\}\s*<\/Base>/, "Il banner deve essere l’ultimo elemento nel layout prima del footer");
assert.match(landingSource, /d\.departures && <DepartureLocations/, "Le località di partenza devono essere configurabili e facoltative");
assert.match(landingSource, /d\.planningSections && d\.planningSections\.length > 0 && <PlanningSections/, "La guida pratica deve essere configurabile e facoltativa");
assert.match(landingSource, /d\.tourComparison && <TourComparisonTable/, "La tabella comparativa deve essere configurabile e facoltativa");
assert.ok(
  landingSource.indexOf("<DestinationSights") < landingSource.indexOf("d.destinationContext && <DestinationContext") &&
    landingSource.indexOf("d.destinationContext && <DestinationContext") < landingSource.indexOf("d.planningSections &&") &&
    landingSource.indexOf("d.planningSections &&") < landingSource.indexOf("d.tourComparison &&") &&
    landingSource.indexOf("d.tourComparison &&") < landingSource.indexOf('<section id="faq"'),
  "Luoghi, territorio, preparazione, confronto e FAQ devono restare nell’ordine della pagina",
);
assert.match(baseSource, /d\.tourComparison \? \[\{[\s\S]*confronta-tour/, "Il footer deve includere la tabella solo quando configurata");
assert.match(baseSource, /<main id="contenuto"><slot \/><\/main>\s*<footer/, "Base.astro deve posizionare il footer subito dopo il main");
assert.match(baseSource, /affiliateTopBar &&/, "La barra affiliata deve comparire solo quando configurata");
assert.match(baseSource, /rel="sponsored noopener noreferrer"/, "Il link superiore deve dichiarare affiliazione e sicurezza");
assert.match(baseSource, /d\.seo\.ogImage/, "Base.astro deve supportare ogImage dedicato nella configurazione SEO");
assert.match(baseSource, /property="og:image:type"/, "Base.astro deve supportare og:image:type per ogImage dedicato");
assert.match(baseSource, /<dialog id="crediti-foto"/, "Base.astro deve includere il modale nativo dei crediti fotografici");
assert.match(portableCss, /\.ps-large-title\s*\{\s*grid-template-columns:\s*1fr;/, "La variante grande deve usare una riga intera");
assert.match(portableCss, /\.ps-large-title h2\s*\{[^}]*width:\s*100%[^}]*max-width:\s*none[^}]*font-size:\s*clamp\(1\.8rem,\s*3\.4vw,\s*2\.5rem\)/, "Il titolo grande deve occupare tutta la larghezza disponibile");

const liveRobots = buildRobotsTxt(true, absoluteUrl("sitemap.xml"));
assert.match(liveRobots, /User-agent: \*\nAllow: \//, "Con indicizzazione attiva User-agent: * deve consentire /");
for (const bot of aiSearchBots) {
  assert.ok(liveRobots.includes(`User-agent: ${bot}\nAllow: /`), `Bot di ricerca AI ${bot} deve essere consentito con indicizzazione attiva`);
}
for (const bot of aiTrainingBots) {
  assert.ok(liveRobots.includes(`User-agent: ${bot}\nDisallow: /`), `Bot di addestramento AI ${bot} deve essere bloccato con indicizzazione attiva`);
}
const previewRobots = buildRobotsTxt(false, absoluteUrl("sitemap.xml"));
assert.match(previewRobots, /User-agent: \*\nDisallow: \//, "Con indicizzazione disattiva tutti i crawler devono essere bloccati");
assert.doesNotMatch(landingSource, /hasSights/, "Cosa vedere non deve sparire se la configurazione è incompleta");
assert.ok(
  landingSource.indexOf('id="esperienze"') < landingSource.indexOf("<OperatorLinks") &&
    landingSource.indexOf("<OperatorLinks") < landingSource.indexOf("<DestinationSights"),
  "La sezione fornitori configurabile deve seguire le esperienze",
);

const sharedUiDir = resolve(import.meta.dirname, "../../../lib/landing-ui/src/components");
const finalCtaSource = readFileSync(resolve(sharedUiDir, "FinalActivityCta.astro"), "utf8");
assert.match(finalCtaSource, /target="_blank" rel="sponsored noopener noreferrer"/);
assert.match(finalCtaSource, /decoding="async"/);
assert.match(finalCtaSource, /new URL\(href\)\.protocol !== "https:"/);
assert.match(finalCtaSource, /getyourguide\|gyg/i, "FinalActivityCta deve bloccare riferimenti testuali a GetYourGuide/GYG");
assert.match(finalCtaSource, /linear-gradient/);
assert.match(finalCtaSource, /object-fit: cover/);
assert.match(finalCtaSource, /background: #0071eb/);
assert.match(finalCtaSource, /max-width: 599px/);

const availabilityLayout = readFileSync(resolve(sharedUiDir, "AvailabilityGrid.astro"), "utf8");
assert.match(availabilityLayout, /<slot \/>/);
assert.match(availabilityLayout, /grid-auto-columns: 80vw/);
assert.match(availabilityLayout, /overflow-x: auto/);
assert.match(availabilityLayout, /scroll-snap-type: x mandatory/);
assert.match(availabilityLayout, /scroll-snap-align: start/);
assert.match(availabilityLayout, /scrollbar-width: none/);
assert.match(availabilityLayout, /min-width: 600px[\s\S]*repeat\(3, minmax\(0, 1fr\)\)/);
assert.doesNotMatch(availabilityLayout, /<script|data-gyg-|<h[1-6]\b/, "Il contenitore non deve aggiungere widget, script o titoli");

const sightsComponent = readFileSync(resolve(sharedUiDir, "DestinationSights.astro"), "utf8");
assert.match(sightsComponent, /if \(!sights.items.length\) throw new Error/, "La compilazione deve bloccare una sezione Cosa vedere vuota");

const contextComponent = readFileSync(resolve(sharedUiDir, "DestinationContext.astro"), "utf8");
assert.match(contextComponent, /data-destination-context/, "DestinationContext deve esporre data-destination-context");
assert.match(contextComponent, /dest-context-facts/, "DestinationContext deve supportare i dati chiave SEO/LLM (<dl>)");
assert.match(contextComponent, /data-context-map/, "DestinationContext deve supportare la mappa geografica in stile neutro");
assert.match(contextComponent, /dest-icon--card/, "DestinationContext deve supportare le icone nelle schede");
assert.match(contextComponent, /loading="lazy"[\s\S]*decoding="async"/, "La foto in DestinationContext deve usare lazy loading e decoding async");
assert.doesNotMatch(contextComponent, /<figcaption\b/i, "DestinationContext non deve contenere figcaption");

const coastalMapComponent = readFileSync(resolve(sharedUiDir, "CoastalRouteMap.astro"), "utf8");
assert.doesNotMatch(coastalMapComponent, /<figcaption\b/i, "CoastalRouteMap non deve contenere figcaption");

const operatorComponent = readFileSync(resolve(sharedUiDir, "OperatorLinks.astro"), "utf8");
assert.doesNotMatch(`${config}\n${operatorComponent}`, /countLabel|tourCount|totalTours|<small\b/,
  "La sezione operatori non deve richiedere o mostrare conteggi");

assert.match(portableCss, /--font-body:\s*"Outfit"/);
assert.match(fontsCss, /font-family:\s*"Outfit"/);
assert.ok(existsSync(resolve(sharedUiRoot, "assets/fonts/outfit-latin.woff2")), "Outfit deve restare locale in @workspace/landing-ui");
assert.doesNotMatch(`${portableCss}\n${fontsCss}`, /Instrument Sans|fonts\.(?:googleapis|gstatic)\.com/);

for (const photo of photos) {
  assert.equal(new URL(photo.src).hostname, "upload.wikimedia.org");
  assert.equal(new URL(photo.sourceUrl).hostname, "commons.wikimedia.org");
  assert.match(photo.license, /^CC(?:0| BY(?:-SA)?)\b/);
  assert.ok(photo.alt.length > 20);
  assert.ok(photo.author && photo.licenseUrl, "Autore e licenza devono rimanere nella configurazione");
}

const defaultLocale = locales.find((item) => item.default) ?? locales[0];
const defaultCanonical = absoluteUrl(defaultLocale.path);
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

let totalExperiences = 0;

for (const locale of locales) {
  const entry = getDestination(locale.code);
  const staticTours = entry.staticTours ?? [];
  const relHtmlPath = locale.path === "/" ? "index.html" : `${locale.path.replace(/^\/+/, "")}index.html`;
  const htmlPath = resolve(root, relHtmlPath);
  assert.ok(existsSync(htmlPath), `Pagina HTML mancante per ${locale.code}: ${relHtmlPath}`);
  const html = readFileSync(htmlPath, "utf8");
  assert.doesNotMatch(html, /id="tipologie"/, `La sezione tipologie resta assente senza configurazione (${locale.code})`);
  const activeSiteName = siteNameFor(entry);
  const escapedName = escapeHtml(activeSiteName);
  const expectedCanonical = absoluteUrl(locale.path);

  assert.match(html, new RegExp(`<html\\b[^>]*lang="${locale.code}"`), `Attributo html lang errato per ${locale.code}`);
  assert.ok(
    html.includes(`aria-label="${escapedName}, ${entry.ui.homeLinkSuffix}"`),
    `Logo non coerente con la focus keyword (${locale.code})`,
  );
  assert.doesNotMatch(
    html,
    /Rotta\s*(?:<[^>]+>\s*)*Chiara|illus-(?:arcipelago|catamarano|gommone|protetta)\.jpg/i,
    `Non ereditare marchio o immagini AI del pilota (${locale.code})`,
  );
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `Serve un solo H1 (${locale.code})`);

  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i)?.[1] ?? "";
  const langSwitch = header.match(/<nav\b[^>]*class="lang-switch"[^>]*>([\s\S]*?)<\/nav>/i)?.[0] ?? "";
  assert.ok(langSwitch, `Selettore lingua mancante nell'header (${locale.code})`);
  for (const target of locales) {
    const expectedHref = `${entry.basePath}${target.path.replace(/^\/+/, "")}`;
    const linkPattern = new RegExp(`<a\\b[^>]*href="${expectedHref}"[^>]*lang="${target.code}"[^>]*hreflang="${target.hreflang}"[^>]*>${target.shortLabel}<\\/a>`);
    const match = langSwitch.match(linkPattern);
    assert.ok(match, `Link selettore lingua ${target.shortLabel} mancante in ${locale.code}`);
    if (target.code === locale.code) {
      assert.match(match[0], /aria-current="page"/, `La lingua corrente (${locale.code}) deve avere aria-current="page"`);
    } else {
      assert.doesNotMatch(match[0], /aria-current=/, `La lingua alternativa (${target.code}) non deve avere aria-current`);
    }
  }

  const guideMenus = ["data-guide-original", "data-guide-fixed"].map((marker) =>
    html.match(new RegExp(`<nav\\b[^>]*${marker}[\\s\\S]*?<\\/nav>`))?.[0] ?? "",
  );
  const guideAnchors = guideMenus.map((menu) => [...menu.matchAll(/<a\b[^>]*href="#([^"]+)"/g)].map(([, id]) => id));
  assert.doesNotMatch(guideMenus[0], /is-primary|aria-current|aria-selected/, `Le pills iniziali devono essere neutre (${locale.code})`);
  assert.ok(guideAnchors[0].length > 0, `L’indice deve contenere collegamenti alle sezioni (${locale.code})`);
  assert.deepEqual(guideAnchors[0], guideAnchors[1], `Indice e barra fissa devono avere lo stesso ordine (${locale.code})`);
  for (const anchors of guideAnchors) {
    const positions = anchors.map((id) => html.indexOf(`id="${id}"`));
    assert.ok(
      positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])),
      `L’ordine del menu deve seguire le sezioni renderizzate (${locale.code})`,
    );
  }
  for (const section of ["esperienze", "faq", "partner", "affiliate-disclosure"]) {
    assert.ok(html.includes(`id="${section}"`), `Sezione mancante (${locale.code}): ${section}`);
  }
  assert.ok(!html.includes('id="confronto"'), `La sezione Confronto non deve essere presente (${locale.code})`);

  assert.deepEqual(entry.operators.items, [], `Il template non deve contenere operatori o link affiliati fittizi (${locale.code})`);
  assert.equal(entry.sights.items.length, 3, `Tre fotografie illustrative della destinazione (${locale.code})`);
  assert.equal(entry.affiliate.topBar, null, `La barra affiliata resta disattivata finché non viene configurata (${locale.code})`);
  assert.equal(entry.finalCta, null, `Il banner finale non deve ereditare dati commerciali del pilota (${locale.code})`);
  assert.doesNotMatch(html, /id="final-activity-cta"/, `Nessun banner commerciale senza configurazione approvata (${locale.code})`);
  assert.doesNotMatch(html, /data-affiliate-top-bar|class="affiliate-bar"/, `La barra resta nascosta senza un link approvato (${locale.code})`);
  assert.doesNotMatch(html, /data-operator-links/, `Le sezioni configurabili vuote restano nascoste (${locale.code})`);
  assert.match(html, /data-destination-sights/, `La sezione foto deve essere visibile (${locale.code})`);
  for (const item of entry.sights.items) {
    assert.ok(item.source.name && new URL(item.source.url).protocol === "https:", `Ogni luogo richiede una fonte (${locale.code})`);
    assert.ok(!html.includes(`href="${item.source.url}"`), `Non mostrare link di approfondimento non commerciali (${locale.code})`);
  }

  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /name="description" content="[^"]+"/);
  assert.match(html, /property="og:title" content="[^"]+"/);
  assert.match(html, /property="og:description" content="[^"]+"/);
  assert.match(html, /property="og:url" content="[^"]+"/);
  assert.ok(html.includes(`property="og:locale" content="${locale.ogLocale}"`), `og:locale mancante (${locale.code})`);
  for (const alt of locales.filter((item) => item.code !== locale.code)) {
    assert.ok(html.includes(`property="og:locale:alternate" content="${alt.ogLocale}"`), `og:locale:alternate mancante (${locale.code})`);
  }
  const ogConfig = entry.seo.ogImage;
  assert.ok(ogConfig, `seo.ogImage deve essere configurato (${locale.code})`);
  assert.equal(ogConfig.type, "image/webp", `seo.ogImage.type deve essere image/webp (${locale.code})`);
  assert.equal(ogConfig.width, 1200, `seo.ogImage.width deve essere 1200 (${locale.code})`);
  assert.equal(ogConfig.height, 630, `seo.ogImage.height deve essere 630 (${locale.code})`);
  assert.ok(ogConfig.alt && ogConfig.alt.trim().length > 0, `seo.ogImage.alt mancante (${locale.code})`);
  if (!/^https?:\/\//i.test(ogConfig.src)) {
    const relOgPath = ogConfig.src.replace(/^\/+/, "");
    const sourceOgFile = resolve(publicDir, relOgPath);
    const distOgFile = resolve(root, relOgPath);
    assert.ok(existsSync(sourceOgFile), `File Open Graph mancante in public/: ${relOgPath} (${locale.code})`);
    assert.ok(existsSync(distOgFile), `File Open Graph mancante in dist/public/: ${relOgPath} (${locale.code})`);
    const dims = readWebpDimensions(distOgFile);
    assert.equal(dims.width, ogConfig.width, `Larghezza WebP effettiva diversa da seo.ogImage.width (${locale.code})`);
    assert.equal(dims.height, ogConfig.height, `Altezza WebP effettiva diversa da seo.ogImage.height (${locale.code})`);
  }
  const expectedOgImageUrl = /^https?:\/\//i.test(ogConfig.src) ? ogConfig.src : absoluteUrl(ogConfig.src);
  const ogImageUrl = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  const ogImageType = html.match(/property="og:image:type" content="([^"]+)"/)?.[1];
  const ogImageWidth = html.match(/property="og:image:width" content="([^"]+)"/)?.[1];
  const ogImageHeight = html.match(/property="og:image:height" content="([^"]+)"/)?.[1];
  const ogImageAlt = html.match(/property="og:image:alt" content="([^"]+)"/)?.[1];
  assert.equal(ogImageUrl, expectedOgImageUrl, `og:image deve corrispondere a seo.ogImage.src assoluto (${locale.code})`);
  assert.ok(ogImageUrl && /^https?:\/\//.test(ogImageUrl), `og:image deve essere un URL HTTP(S) assoluto (${locale.code})`);
  assert.equal(ogImageType, ogConfig.type, `og:image:type mancante o errato (${locale.code})`);
  assert.equal(ogImageWidth, String(ogConfig.width), `og:image:width mancante o errato (${locale.code})`);
  assert.equal(ogImageHeight, String(ogConfig.height), `og:image:height mancante o errato (${locale.code})`);
  assert.equal(ogImageAlt, escapeHtml(ogConfig.alt), `og:image:alt mancante o incoerente (${locale.code})`);
  assert.match(html, /<meta[^>]*name="twitter:card"[^>]*content="summary_large_image"/, `twitter:card summary_large_image mancante (${locale.code})`);
  assert.match(html, /rel="describedby" type="text\/plain" href="[^"]*llms\.txt"/);

  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, expectedCanonical, `Canonical errato per ${locale.code}`);
  assert.equal(new URL(canonical).origin, canonicalSiteUrl.origin, `Canonical deve usare SITE_URL o fallback (${locale.code})`);

  for (const target of locales) {
    const targetUrl = absoluteUrl(target.path);
    assert.ok(
      html.includes(`<link rel="alternate" hreflang="${target.hreflang}" href="${targetUrl}">`),
      `Tag hreflang="${target.hreflang}" mancante in ${locale.code}`,
    );
  }
  assert.ok(
    html.includes(`<link rel="alternate" hreflang="x-default" href="${defaultCanonical}">`),
    `Tag hreflang="x-default" mancante in ${locale.code}`,
  );

  assert.doesNotMatch(html, /data-in-breve/);

  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1] ?? "";
  for (const anchor of guideAnchors[0]) {
    assert.ok(footer.includes(`href="#${anchor}"`), `Il footer deve includere l’ancora #${anchor} (${locale.code})`);
  }
  assert.ok(footer.includes('href="#contenuto"'), `Il footer deve includere Torna in alto (${locale.code})`);
  assert.ok(footer.includes('href="#crediti-foto"') && footer.includes("data-credits-open"), `Il footer deve includere il link Crediti (${locale.code})`);
  assert.match(footer, /<dialog\b[^>]*id="crediti-foto"[^>]*>/, `Il footer deve includere il modale nativo Crediti fotografici (${locale.code})`);
  for (const item of entry.sights.items) {
    assert.ok(footer.includes(item.image.author), `Il modale crediti deve riportare l'autore ${item.image.author} (${locale.code})`);
    assert.ok(footer.includes(item.image.sourceUrl), `Il modale crediti deve riportare la fonte ${item.image.sourceUrl} (${locale.code})`);
    assert.ok(footer.includes(item.image.licenseUrl), `Il modale crediti deve riportare la licenza ${item.image.licenseUrl} (${locale.code})`);
  }
  assert.ok(!footer.includes("llms.txt"), `Il footer non deve mostrare il link all’indice LLM (${locale.code})`);

  if (!staticTours.length) {
    assert.match(html, /<button[^>]*disabled/);
  }
  assert.doesNotMatch(html, /<iframe|<form\b|<script[^>]*\bsrc="(?:https?:)?\/\//i, `Non servono integrazioni o script esterni (${locale.code})`);
  assert.doesNotMatch(
    html,
    /PA03FZI|data-gyg-|data-affiliate|data-featured-product|Dato dimostrativo|<dt>Durata|<dt>Budget/i,
    `Il template non deve ereditare widget, tracking, prodotti o metriche del pilota (${locale.code})`,
  );
  if (!staticTours.length) {
    assert.doesNotMatch(html, /partner_id|cmp=template-test/i, `Nessun tracking deve apparire senza tour configurati (${locale.code})`);
  }
  assert.ok(!html.includes("Template dimostrativo"), `Non mostrare etichette demo (${locale.code})`);
  assert.doesNotMatch(html, /La Maddalena|PA03FZI|Cannigione|Palau|Tavolara|aggregateRating|ratingValue|reviewCount|[★⭐]/i);

  const faqPanels = [...html.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gi)];
  assert.equal(faqPanels.length, entry.faq.items.length, `Tutte le FAQ devono essere nell'HTML iniziale (${locale.code})`);
  for (const [index, panel] of faqPanels.entries()) {
    assert.match(panel[1], /(?:^|\s)open(?:\s|=|$)/i, `FAQ ${index + 1} aperta già nell'HTML (${locale.code})`);
    assert.doesNotMatch(panel[1], /\bname\s*=/i, `Le FAQ non devono richiudersi a vicenda (${locale.code})`);
    assert.doesNotMatch(panel[0], /\s(?:hidden|inert)(?:\s|=|>)/i);
  }
  for (const { question, answer } of entry.faq.items) {
    assert.ok(html.includes(question) && html.includes(answer), `Domanda e risposta visibili senza JavaScript (${locale.code})`);
  }

  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((schema) => {
      const parsed = JSON.parse(schema[1]);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
  for (const requiredType of ["WebSite", "Organization", "WebPage", "BreadcrumbList", "FAQPage", "ItemList"]) {
    assert.ok(schemas.some((item) => item["@type"] === requiredType), `Schema ${requiredType} mancante (${locale.code})`);
  }
  const webPageSchema = schemas.find((node) => node["@type"] === "WebPage");
  assert.equal(webPageSchema.url, canonical, `Schema WebPage non coerente con canonical (${locale.code})`);
  assert.equal(webPageSchema.inLanguage, locale.hreflang, `Schema WebPage inLanguage non coerente (${locale.code})`);
  const breadcrumbSchema = schemas.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumbSchema["@id"], `${canonical}#breadcrumb`, `ID BreadcrumbList non coerente con canonical (${locale.code})`);
  assert.ok(Array.isArray(breadcrumbSchema.itemListElement) && breadcrumbSchema.itemListElement.length >= 2);
  for (const [index, crumb] of breadcrumbSchema.itemListElement.entries()) {
    assert.equal(crumb["@type"], "ListItem");
    assert.equal(crumb.position, index + 1);
    assert.ok(typeof crumb.name === "string" && crumb.name.trim().length > 0);
    assert.equal(crumb.item, canonical);
  }
  const orgSchema = schemas.find((item) => item["@type"] === "Organization");
  assert.equal(orgSchema.description, entry.seo.organizationIdentity);
  const faqSchema = schemas.find((item) => item["@type"] === "FAQPage");
  assert.equal(faqSchema.mainEntity.length, entry.faq.items.length, `FAQPage deve corrispondere alle FAQ visibili (${locale.code})`);
  const listSchema = schemas.find((item) => item["@type"] === "ItemList");
  assert.equal(listSchema.numberOfItems, staticTours.length || entry.experiences.length);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, `ID duplicati (${locale.code})`);
  for (const anchor of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(anchor[1]), `Ancora mancante (${locale.code}): ${anchor[1]}`);

  const experiences = staticTours.length
    ? (html.match(/class="static-experience-card"/g) || []).length
    : (html.match(/<article\b/g) || []).length;
  totalExperiences = experiences;
  assert.doesNotMatch(html, /<figcaption\b|class="[^"]*\b(?:ds-credit|pc-credit|photo-credit)\b|Foto\s*:/i, `Nessun credito fotografico visibile (${locale.code})`);
  assert.ok(
    staticTours.length ? experiences === staticTours.length : experiences >= 3 && experiences <= 6,
    `Il numero di card deve corrispondere alla configurazione (${locale.code})`,
  );
  assert.ok((html.match(/<img\b/g) || []).length >= experiences, `Ogni card deve avere un'area immagine accessibile (${locale.code})`);
  if (staticTours.length) {
    assert.match(html, /<tour-filter-controls\b/, `I tour devono avere i filtri combinabili (${locale.code})`);
    for (const tour of staticTours) {
      const trackedUrl = new URL(tour.trackedUrl);
      trackedUrl.searchParams.set("locale", locale.affiliateLocale);
      assert.ok(html.includes(tour.title), `Titolo tour non visibile (${locale.code}): ${tour.id}`);
      assert.ok(html.includes(tour.price), `Prezzo tour non visibile (${locale.code}): ${tour.id}`);
      assert.ok(html.includes(`href="${escapeHtml(trackedUrl.toString())}"`), `URL tracciato o locale mancante (${locale.code}): ${tour.id}`);
      assert.ok(html.includes(`data-tour-card="${tour.id}"`), `Card tour non renderizzata (${locale.code}): ${tour.id}`);
      for (const tag of tour.departureTags) {
        assert.ok(html.includes(`departure-${tag.key}`), `Tag di partenza mancante (${locale.code}): ${tag.key}`);
        assert.ok(html.includes(`data-filter-key="${tag.key}"`), `Filtro di partenza mancante (${locale.code}): ${tag.key}`);
      }
    }
    assert.doesNotMatch(html, /data-content-type="category"/, `Con tour statici non mostrare le categorie di ripiego (${locale.code})`);
  } else {
    assert.doesNotMatch(html, /<tour-filter-bar\b/, `La barra filtri resta nascosta senza tour statici (${locale.code})`);
    for (const card of html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)) {
      assert.match(card[0], /<img\b[^>]*\balt="/, `Immagine o testo alternativo mancante in una card (${locale.code})`);
      assert.match(card[0], /data-content-type="category"/, `Con la lista vuota devono restare le categorie (${locale.code})`);
      assert.match(card[0], /<button[^>]*disabled/, `Ogni categoria deve conservare la propria CTA disattivata (${locale.code})`);
      assert.doesNotMatch(card[0], /class="photo-credit"/, `I crediti sotto le foto sono rinviati in questa anteprima (${locale.code})`);
    }
  }
  for (const image of html.matchAll(/<img[^>]*src="([^"]+)"/g)) {
    if (image[1].startsWith("https://")) {
      assert.equal(new URL(image[1]).hostname, "upload.wikimedia.org");
      continue;
    }
    assert.ok(image[1].startsWith(entry.basePath));
    assert.ok(existsSync(resolve(root, image[1].slice(entry.basePath.length))), `Immagine locale mancante (${locale.code})`);
  }

  const noindex = html.includes("noindex");
  assert.equal(/User-agent: \*\nDisallow: \//.test(robots), noindex, `robots e noindex non coerenti (${locale.code})`);
}

assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), "sitemap.xml deve dichiarare il namespace xmlns:xhtml");
const urlBlocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
assert.equal(urlBlocks.length, locales.length, `sitemap.xml deve contenere ${locales.length} blocchi <url>`);
for (const locale of locales) {
  const loc = absoluteUrl(locale.path);
  const block = urlBlocks.find((item) => item.includes(`<loc>${loc}</loc>`));
  assert.ok(block, `sitemap.xml deve contenere <loc>${loc}</loc>`);
  assert.ok(block.includes(`<lastmod>${destination.seo.updatedAt}</lastmod>`), `sitemap.xml deve includere lastmod per ${locale.code}`);
  for (const target of locales) {
    assert.ok(
      block.includes(`<xhtml:link rel="alternate" hreflang="${target.hreflang}" href="${absoluteUrl(target.path)}" />`),
      `sitemap.xml deve includere xhtml:link hreflang="${target.hreflang}" dentro ${locale.code}`,
    );
  }
  assert.ok(
    block.includes(`<xhtml:link rel="alternate" hreflang="x-default" href="${defaultCanonical}" />`),
    `sitemap.xml deve includere xhtml:link hreflang="x-default" dentro ${locale.code}`,
  );
}

for (const locale of locales) {
  const entry = getDestination(locale.code);
  assert.ok(llms.includes(absoluteUrl(locale.path)), `llms.txt deve elencare ${locale.path}`);
  assert.ok(llms.includes(siteNameFor(entry)), `llms.txt deve includere il nome sito (${locale.code})`);
}
assert.ok(llms.includes(destination.seo.organizationIdentity), "llms.txt deve riflettere identità editoriale");

const hasConfiguredTours = locales.some((locale) => (getDestination(locale.code).staticTours?.length ?? 0) > 0);
console.info(`QA OK: ${locales.length} lingue (/ e /en/) con hreflang reciproci, selettore IT/EN, sitemap xhtml:link, routes.mjs, ${totalExperiences} ${hasConfiguredTours ? "tour statici verificati" : "categorie senza tour demo"}.`);
