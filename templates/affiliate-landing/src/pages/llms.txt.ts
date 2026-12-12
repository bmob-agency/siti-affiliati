import type { APIRoute } from "astro";
import { absoluteUrl, destination as d, destinationEn as en, siteName, siteNameFor } from "../config/destination";

export const GET: APIRoute = () => {
  const sections = [
    `- #esperienze: ${d.experiencesTitle}`,
    ...(d.operators.items.length > 0 ? [`- #operatori: ${d.operators.title}`] : []),
    ...(d.departures ? [`- #${d.departures.id ?? "partenza"}: ${d.departures.title}`] : []),
    `- #itinerari: ${d.sights.titleTemplate.replaceAll("{destinazione}", d.name)}`,
    ...(d.destinationContext ? [`- #${d.destinationContext.id ?? "territorio"}: ${d.destinationContext.title}`] : []),
    ...(d.planningSections ?? []).map((section) => `- #${section.id}: ${section.title}`),
    ...(d.tourComparison ? [`- #${d.tourComparison.id ?? "confronta-tour"}: ${d.tourComparison.title}`] : []),
    `- #faq: ${d.faq.title} (${d.faq.items.length} domande e risposte visibili nell’HTML iniziale)`,
  ].join("\n");

  return new Response(
    `# ${siteName}

> ${d.seo.organizationIdentity}

## Pagine / Pages

- [${siteName} (Italiano)](${absoluteUrl("/")}): ${d.seo.description}
- [${siteNameFor(en)} (English)](${absoluteUrl("/en/")}): ${en.seo.description}

## Sezioni

${sections}

## Trasparenza

${d.affiliate.disclosure}

## Stato

${d.seo.indexing ? "Indicizzazione abilitata nella configurazione." : "Anteprima non indicizzabile: verificare dominio e contenuti prima della pubblicazione."}
Questo indice informativo opzionale non sostituisce robots.txt, sitemap.xml o i contenuti HTML e non garantisce citazioni nei motori AI.
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
