function plainText(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function normalized(value) {
  return plainText(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

function tagContents(html, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}\\s*>`, "gi");
  return [...html.matchAll(pattern)].map((match) => plainText(match[1]));
}

/**
 * Fail a site build when the catalog repeats any primary home phrase in its
 * document title, H1, or any H2. Pass both "a" and "ad" forms when needed.
 */
export function assertCatalogHeadingsSeparated({
  html,
  homePhrases,
  locale,
  path = "catalog page",
}) {
  if (typeof html !== "string" || !html.trim()) {
    throw new TypeError(`HTML mancante per il controllo SEO del catalogo (${path}).`);
  }
  if (!Array.isArray(homePhrases) || !homePhrases.length || homePhrases.some((phrase) => !phrase?.trim())) {
    throw new TypeError("Passa almeno una frase principale della home per il controllo SEO.");
  }

  const phrases = homePhrases.map((phrase) => ({ original: phrase, text: normalized(phrase) }));
  const headings = [
    ...tagContents(html, "title").map((text) => ({ tag: "title", text })),
    ...tagContents(html, "h1").map((text) => ({ tag: "h1", text })),
    ...tagContents(html, "h2").map((text) => ({ tag: "h2", text })),
  ];
  const violations = [];

  for (const heading of headings) {
    const headingText = normalized(heading.text);
    for (const phrase of phrases) {
      if (headingText.includes(phrase.text)) {
        violations.push({ tag: heading.tag, heading: heading.text.trim(), phrase: phrase.original });
      }
    }
  }

  if (violations.length) {
    const details = violations
      .map(({ tag, heading, phrase }) => `<${tag}> "${heading}" repeats "${phrase}"`)
      .join("; ");
    throw new Error(`Sovrapposizione SEO home/catalogo (${locale ?? "lingua non specificata"}, ${path}): ${details}`);
  }

  return { locale, path, checkedHeadings: headings.length };
}
