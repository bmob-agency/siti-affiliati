import { absoluteUrl, destination, locales } from "../config/destination";

export const prerender = true;
const escapeXml = (value: string) => value.replace(/[<>&"']/g, (char) => ({
  "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
}[char]!));

export function GET() {
  const defaultLocale = locales.find((item) => item.default) ?? locales[0];
  const urls = locales.map((current) => {
    const alternates = locales.map(
      (item) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(item.hreflang)}" href="${escapeXml(absoluteUrl(item.path))}" />`,
    );
    if (alternates.length > 1) {
      alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(absoluteUrl(defaultLocale.path))}" />`);
    }
    return `  <url>\n    <loc>${escapeXml(absoluteUrl(current.path))}</loc>\n    <lastmod>${escapeXml(destination.seo.updatedAt)}</lastmod>\n${alternates.join("\n")}\n  </url>`;
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
