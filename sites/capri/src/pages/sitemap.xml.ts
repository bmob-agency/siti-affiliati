import { routes, abs } from "../data/routes";
export const prerender = true;

export function GET() {
  const urls = routes.map((r) => `  <url>
    <loc>${abs(r.it)}</loc>
    <xhtml:link rel="alternate" hreflang="it-IT" href="${abs(r.it)}"/>
    <xhtml:link rel="alternate" hreflang="en-US" href="${abs(r.en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(r.it)}"/>
  </url>
  <url>
    <loc>${abs(r.en)}</loc>
    <xhtml:link rel="alternate" hreflang="it-IT" href="${abs(r.it)}"/>
    <xhtml:link rel="alternate" hreflang="en-US" href="${abs(r.en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(r.it)}"/>
  </url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
