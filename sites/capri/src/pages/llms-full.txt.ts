import { tours, durationText, priceText, trackedUrl } from "../data/capri";
import { abs } from "../data/routes";
export const prerender = true;

export function GET() {
  const lines = tours.map((t) => `- ${t.titleIt} | EN: ${t.titleEn} | ${durationText(t.duration, "it")} | ${t.departure} | ${priceText(t.price, "it")} | ${trackedUrl(t.sourceUrl, "it")}`);
  const body = `# Capri in barca: catalogo completo

Pagine: ${abs("/")} (IT), ${abs("/en/")} (EN). Pre-lancio: il sito non è indicizzato.

## Tour (${tours.length})
${lines.join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
