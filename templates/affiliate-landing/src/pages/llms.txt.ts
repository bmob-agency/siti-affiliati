import type { APIRoute } from "astro";
import { absoluteUrl, destination as d, destinationEn as en, siteName, siteNameFor } from "../config/destination";

export const GET: APIRoute = () => {
  const sectionsIt = [
    `- #esperienze: ${d.experiencesTitle}`,
    ...(d.tourChooser ? [`- #quale-barca: ${d.tourChooser.title}`] : []),
    ...(d.operators.items.length > 0 ? [`- #operatori: ${d.operators.title}`] : []),
    `- #itinerari: ${d.sights.titleTemplate.replaceAll("{destinazione}", d.name)}`,
    ...(d.tourComparison ? [`- #${d.tourComparison.id ?? "confronto"}: ${d.tourComparison.title}`] : []),
    `- #faq: ${d.faq.title} (${d.faq.items.length} domande e risposte visibili nell’HTML iniziale)`,
  ].join("\n");

  const sectionsEn = [
    `- #tours: ${en.experiencesTitle}`,
    ...(en.tourChooser ? [`- #quale-barca: ${en.tourChooser.title}`] : []),
    ...(en.operators.items.length > 0 ? [`- #operatori: ${en.operators.title}`] : []),
    `- #itinerari: ${en.sights.titleTemplate.replaceAll("{destinazione}", en.name)}`,
    ...(en.tourComparison ? [`- #${en.tourComparison.id ?? "comparison"}: ${en.tourComparison.title}`] : []),
    `- #faq: ${en.faq.title} (${en.faq.items.length} visible Q&A items in initial HTML)`,
  ].join("\n");

  return new Response(
    `# ${siteName}

> ${d.seo.organizationIdentity}

## Pagine / Pages

- [${siteName} (Italiano)](${absoluteUrl("/")}): ${d.seo.description}
- [${siteNameFor(en)} (English)](${absoluteUrl("/en/")}): ${en.seo.description}
- [Versione estesa / Full reference](${absoluteUrl("llms-full.txt")})
- [Mappa del sito / XML sitemap](${absoluteUrl("sitemap.xml")})

## Sezioni (IT)

${sectionsIt}

## Sections (EN)

${sectionsEn}

## Stato

${d.seo.indexing ? "Indicizzazione abilitata nella configurazione." : "Anteprima non indicizzabile: verificare dominio e contenuti prima della pubblicazione."}
Questo indice informativo opzionale non sostituisce robots.txt, sitemap.xml o i contenuti HTML e non garantisce citazioni nei motori AI.
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
