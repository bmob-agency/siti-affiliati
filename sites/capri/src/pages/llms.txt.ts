import { routes, abs } from "../data/routes";
import { tours, minPrice, maxPrice } from "../data/capri";
export const prerender = true;

export function GET() {
  const body = `# Capri in barca

> Confronto di ${tours.length} escursioni in barca a Capri, da ${minPrice} € a ${maxPrice} € a persona, con partenze da Sorrento, Napoli, Positano, Amalfi e altri punti della Costiera.

Lingue: italiano (/), inglese (/en/).

## Pagine principali
- [Tour in barca a Capri](${abs("/")}): catalogo completo
- [Boat tours to Capri](${abs("/en/")}): full catalogue in English

## Partenze
${routes.slice(1).filter((r) => r.it.startsWith("/escursioni")).map((r) => `- [${r.it}](${abs(r.it)})`).join("\n")}

## Temi
${routes.filter((r) => r.it.startsWith("/tour-capri")).map((r) => `- [${r.it}](${abs(r.it)})`).join("\n")}

Versione completa: /llms-full.txt
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
