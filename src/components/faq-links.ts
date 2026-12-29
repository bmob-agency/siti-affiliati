/* Risposte con link interni scritti come [testo](/percorso). Usate dalla pagina, dai dati strutturati e dai file LLM. */
const LINK = /\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)/g;

/** Testo senza link, per JSON-LD `FAQPage`. */
export const faqPlainText = (answer: string) => answer.replace(LINK, "$1");

/** Markdown con URL assoluti, per `llms-full.txt`. */
export const faqMarkdown = (answer: string, origin: string) =>
  answer.replace(LINK, (_, text: string, path: string) => `[${text}](${new URL(path, origin)})`);

/** Pezzi di testo e link, per la pagina. */
export const faqParts = (answer: string) =>
  answer.split(/(\[[^\]]+\]\(\/(?!\/)[^)\s]*\))/).filter(Boolean).map((part) => {
    const match = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
    return match ? { text: match[1], href: match[2] } : { text: part, href: undefined };
  });
