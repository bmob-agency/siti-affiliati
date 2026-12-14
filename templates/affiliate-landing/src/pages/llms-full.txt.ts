import type { APIRoute } from "astro";
import { absoluteUrl, destination as d, destinationEn as en, siteName } from "../config/destination";

export const GET: APIRoute = () => {
  const faqIt = d.faq.items.map((item) => `### ${item.question}\n${item.answer}`).join("\n\n");
  const faqEn = en.faq.items.map((item) => `### ${item.question}\n${item.answer}`).join("\n\n");

  return new Response(
    `# ${siteName} — Full Reference (IT / EN)

> ${d.seo.organizationIdentity}

## Pages
- IT: ${absoluteUrl("/")} — ${d.seo.title}
- EN: ${absoluteUrl("/en/")} — ${en.seo.title}
- Summary index: ${absoluteUrl("llms.txt")}

## Categorie (IT)
${d.experiences.map((e) => `- ${e.title}: ${e.description} (Adatta a: ${e.suitableFor}; Da controllare: ${e.toCheck})`).join("\n")}

## Categories (EN)
${en.experiences.map((e) => `- ${e.title}: ${e.description} (Best for: ${e.suitableFor}; What to check: ${e.toCheck})`).join("\n")}

## FAQ (IT)
${faqIt}

## FAQ (EN)
${faqEn}
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
