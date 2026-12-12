import type { APIRoute } from "astro";
import { destination, absoluteUrl } from "../config/destination.ts";

export const prerender = true;

export const aiSearchBots = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "Applebot",
] as const;

export const aiTrainingBots = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "CCBot",
  "anthropic-ai",
  "Bytespider",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Amazonbot",
] as const;

export function buildLiveRobots(sitemapUrl: string): string {
  const allowSearch = aiSearchBots.map((bot) => `User-agent: ${bot}\nAllow: /`).join("\n\n");
  const disallowTraining = aiTrainingBots.map((bot) => `User-agent: ${bot}\nDisallow: /`).join("\n\n");

  return [
    "# Motori di ricerca tradizionali",
    "User-agent: *",
    "Allow: /",
    "",
    "# Crawler AI per ricerca e citazioni",
    allowSearch,
    "",
    "# Crawler AI per addestramento modelli",
    disallowTraining,
    "",
    `Sitemap: ${sitemapUrl}`,
    "",
  ].join("\n");
}

export function buildRobotsTxt(indexing: boolean, sitemapUrl: string): string {
  return indexing
    ? buildLiveRobots(sitemapUrl)
    : `# Anteprima non pubblicata: indicizzazione disattivata\nUser-agent: *\nDisallow: /\n\nSitemap: ${sitemapUrl}\n`;
}

export const GET: APIRoute = () => {
  const sitemapUrl = absoluteUrl("sitemap.xml");
  const body = buildRobotsTxt(destination.seo.indexing, sitemapUrl);
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
