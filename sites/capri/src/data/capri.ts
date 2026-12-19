import raw from "../../data/tours.json";

export type Lang = "it" | "en";

export const SITE = {
  name: "Capri in barca",
  domain: "capritestclaude.com",
  origin: "https://capritestclaude.com",
  cmp: "capritestclaude",
  partnerId: "PA03FZI",
};

export interface Tour {
  id: string;
  titleIt: string;
  titleEn: string;
  price: number;
  currency: string;
  rating: number;
  reviewCount: number;
  duration: string;
  departure: string;
  departureKey: string;
  photo: string;
  sourceUrl: string;
  operator: string;
  operatorId: number;
}

const rows = raw.rows as Tour[];
const themeIds = raw.themes as Record<string, string[]>;

/** Tour in barca: solo quelli elencati in tours.json (filtro applicato in gen_data). */
export const tours: Tour[] = [...rows].sort((a, b) => b.reviewCount - a.reviewCount || a.id.localeCompare(b.id));

export const HOME_CITY_KEYS = ["capri", "anacapri"];
// Aree generiche, non località: non diventano pagine di partenza.
export const GENERIC_DEPARTURE_KEYS = ["italia", "campania", "costiera-amalfitana"];

const DEPARTURE_EN: Record<string, string> = {
  napoli: "Naples",
  roma: "Rome",
  pompei: "Pompeii",
};

export interface Departure {
  key: string;
  itLabel: string;
  enLabel: string;
  count: number;
  minPrice: number;
  slugIt: string;
  slugEn: string;
}

const departureCounts = new Map<string, { label: string; count: number; min: number }>();
for (const t of tours) {
  if (HOME_CITY_KEYS.includes(t.departureKey) || GENERIC_DEPARTURE_KEYS.includes(t.departureKey)) continue;
  const cur = departureCounts.get(t.departureKey) ?? { label: t.departure, count: 0, min: Infinity };
  cur.count += 1;
  cur.min = Math.min(cur.min, t.price);
  departureCounts.set(t.departureKey, cur);
}

/** Partenze diverse dalla città principale con almeno 2 tour reali. */
export const departures: Departure[] = [...departureCounts.entries()]
  .filter(([, v]) => v.count >= 2)
  .sort((a, b) => b[1].count - a[1].count)
  .map(([key, v]) => ({
    key,
    itLabel: v.label,
    enLabel: DEPARTURE_EN[key] ?? v.label,
    count: v.count,
    minPrice: v.min,
    slugIt: key,
    slugEn: key,
  }));

export interface Theme {
  key: string;
  slugIt: string;
  slugEn: string;
  itLabel: string;
  enLabel: string;
  ids: string[];
}

/** Intenti forti con almeno 3 tour reali. Nessuna pagina per durata o attributi generici. */
export const themes: Theme[] = [
  { key: "grotta", slugIt: "grotta-azzurra", slugEn: "blue-grotto", itLabel: "Grotta Azzurra", enLabel: "Blue Grotto" },
  { key: "tramonto", slugIt: "tramonto", slugEn: "sunset", itLabel: "Tramonto", enLabel: "Sunset" },
  { key: "vela", slugIt: "vela", slugEn: "sailing", itLabel: "Vela", enLabel: "Sailing" },
  { key: "pranzo", slugIt: "pranzo-a-bordo", slugEn: "lunch-on-board", itLabel: "Pranzo a bordo", enLabel: "Lunch on board" },
  { key: "gommone", slugIt: "gommone", slugEn: "rib-boat", itLabel: "Gommone", enLabel: "RIB boat" },
].map((t) => ({ ...t, ids: themeIds[t.key] ?? [] }))
  .filter((t) => t.ids.length >= 3) as Theme[];

export function themeTours(theme: Theme): Tour[] {
  const set = new Set(theme.ids);
  return tours.filter((t) => set.has(t.id));
}

export function departureTours(key: string): Tour[] {
  return tours.filter((t) => t.departureKey === key);
}

export function durationKey(raw: string): "short" | "half-day" | "full-day" {
  if (/giorn/i.test(raw)) return "full-day";
  const m = raw.replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  const h = m ? parseFloat(m[1]) : 0;
  if (h <= 4) return "short";
  if (h <= 8) return "half-day";
  return "full-day";
}

const DURATION_LABEL: Record<"it" | "en", Record<"short" | "half-day" | "full-day", string>> = {
  it: { short: "Fino a 4 ore", "half-day": "4-8 ore", "full-day": "Giornata intera" },
  en: { short: "Up to 4 hours", "half-day": "4-8 hours", "full-day": "Full day" },
};
export const durationOptions = (lang: Lang) => (["short", "half-day", "full-day"] as const).map((k) => ({ key: k, label: DURATION_LABEL[lang][k] }));

export function durationText(raw: string, lang: Lang): string {
  let s = raw.replace(/^(Durata|Valido)\s+/i, "");
  if (lang === "en") {
    s = s.replace(/\bgiorni\b/g, "days").replace(/\bgiorno\b/g, "day").replace(/\bore\b/g, "h").replace(/\bora\b/g, "h");
  }
  return s;
}

export function priceText(price: number, lang: Lang): string {
  return lang === "en" ? `from €${price}` : `da ${price} €`;
}

export function titleFor(t: Tour, lang: Lang): string {
  return lang === "en" ? t.titleEn : t.titleIt;
}

export function trackedUrl(url: string, lang: Lang): string {
  const u = new URL(url);
  u.searchParams.set("partner_id", SITE.partnerId);
  u.searchParams.set("cmp", SITE.cmp);
  u.searchParams.set("locale", lang === "en" ? "en-US" : "it-IT");
  return u.toString();
}

export function filterTagsFor(t: Tour): string[] {
  const tags = [`departure-${t.departureKey}`, `duration-${durationKey(t.duration)}`];
  for (const th of themes) if (th.ids.includes(t.id)) tags.push(`category-${th.key}`);
  return tags;
}

export function cardsFor(list: Tour[], lang: Lang) {
  return list.map((t) => ({
    id: `tour-${t.id}`,
    title: titleFor(t, lang),
    meta: `${durationText(t.duration, lang)} · ${lang === "en" ? (departures.find((d) => d.key === t.departureKey)?.enLabel ?? t.departure) : t.departure}`,
    photo: t.photo,
    photoAlt: titleFor(t, lang),
    href: trackedUrl(t.sourceUrl, lang),
    price: priceText(t.price, lang),
    rating: t.rating,
    reviewCount: t.reviewCount,
    filterTags: filterTagsFor(t),
  }));
}

export const minPrice = Math.min(...tours.map((t) => t.price));
export const maxPrice = Math.max(...tours.map((t) => t.price));

export interface OperatorEntry { name: string; url: string; reviewCount: number }

/** Fornitori della lista, ordinati per recensioni dei loro tour nel catalogo. Link: scheda del loro tour più recensito, tracciata. */
export function operatorsFor(list: Tour[], lang: Lang, limit = 8): OperatorEntry[] {
  const m = new Map<number, { name: string; reviews: number; best: Tour }>();
  for (const t of list) {
    const cur = m.get(t.operatorId) ?? { name: t.operator, reviews: 0, best: t };
    cur.reviews += t.reviewCount;
    if (t.reviewCount > cur.best.reviewCount) cur.best = t;
    m.set(t.operatorId, cur);
  }
  return [...m.values()]
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, limit)
    .map((o) => ({ name: o.name, url: trackedUrl(o.best.sourceUrl, lang), reviewCount: o.reviews }));
}
