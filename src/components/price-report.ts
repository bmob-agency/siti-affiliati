/** Calcoli e domande frequenti della pagina prezzi (usati da PriceReport e PriceSummary). */
import type { Props as CardProps } from "./StaticExperienceCard.astro";

export interface PriceTour {
  /** Prezzo «da»; null se manca o non è credibile: il tour non entra in nessun conteggio. */
  price: number | null;
  perGroup: boolean;
  /** Chiavi dei tipi (es. tipo di barca, «tramonto») e delle partenze del tour. */
  types: readonly string[];
  ports: readonly string[];
  /** "unknown" se la scheda non lo dice: non è la stessa cosa di "no". */
  lunch?: "yes" | "no" | "unknown";
  duration?: "half" | "full";
  card: CardProps;
}

export interface PriceOption {
  key: string;
  label: string;
  href?: string;
  /** Domanda dedicata al tipo, es. «un’escursione in gommone» / “RIB boat tour”. */
  ask?: string;
  /** Come contarli, es. «tour in gommone» / “RIB boat tours”. */
  countAs?: string;
}

export interface PricePlace {
  /** «La Maddalena» */
  name: string;
  /** «alla Maddalena» / “in La Maddalena” */
  at: string;
}

const median = (values: readonly number[]) => {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : ((v[mid - 1] ?? 0) + (v[mid] ?? 0)) / 2;
};

export const stat = (list: readonly PriceTour[]) => {
  const v = list.map((t) => t.price!);
  return { count: v.length, min: v.length ? Math.min(...v) : 0, median: v.length ? median(v) : 0 };
};

export const money = (lang: "it" | "en") => (n: number) => {
  const v = n.toLocaleString(lang === "en" ? "en-US" : "it-IT", { minimumFractionDigits: n % 1 ? 2 : 0 });
  return lang === "en" ? `€${v}` : `${v} €`;
};

export function priceStats(
  all: readonly PriceTour[],
  types: readonly PriceOption[],
  ports: readonly PriceOption[] = [],
  { bands = [75, 100, 125, 150, 200] as readonly number[], minPortTours = 10, budget = 100 } = {},
) {
  // Senza prezzo: fuori da tutti i conteggi della pagina.
  const tours = all.filter((t) => (t.price ?? 0) > 0);
  const person = tours.filter((t) => !t.perGroup);
  const lunchOf = (t: PriceTour) => t.lunch ?? "unknown";
  const bins = [0, ...bands].map((from, i) => {
    const to = bands[i] as number | undefined;
    const inside = (p: number) => p >= from && (to === undefined || p < to);
    return { from, to, inside, count: person.filter((t) => inside(t.price!)).length, label: to === undefined ? `${from}+` : from ? `${from}–${to - 1}` : `< ${to}` };
  });
  return {
    tours,
    person,
    all: stat(person),
    group: stat(tours.filter((t) => t.perGroup)),
    budget,
    underBudget: person.filter((t) => t.price! < budget).length,
    bins,
    types: types.map((o) => ({ ...o, ...stat(person.filter((t) => t.types.includes(o.key))) })).filter((r) => r.count > 0),
    ports: ports.map((o) => ({ ...o, ...stat(person.filter((t) => t.ports.includes(o.key))) })).filter((r) => r.count >= minPortTours),
    half: stat(person.filter((t) => t.duration === "half")),
    full: stat(person.filter((t) => t.duration === "full")),
    hasLunch: tours.some((t) => t.lunch === "yes" || t.lunch === "no"),
    lunch: (["yes", "no", "unknown"] as const).map((key) => ({ key, count: tours.filter((t) => lunchOf(t) === key).length })),
    withLunch: stat(person.filter((t) => lunchOf(t) === "yes")),
    without: stat(person.filter((t) => lunchOf(t) === "no")),
  };
}

/** Domande in linguaggio semplice; ogni risposta si capisce anche letta da sola. */
export function priceFaqs(
  stats: ReturnType<typeof priceStats>,
  { lang, place, year, comparePorts }: { lang: "it" | "en"; place: PricePlace; year: number; comparePorts?: readonly [string, string] },
) {
  const en = lang === "en";
  const eur = money(lang);
  const { all, group, half, full, budget, underBudget, person, tours } = stats;
  if (!all.count) return [];
  const cheapestTour = [...person].sort((a, b) => a.price! - b.price!)[0];
  // «Il meno caro» è un confronto: servono almeno due tipi, e il primo deve stare sotto il prezzo tipico di tutti i tour.
  const compared = stats.types.filter((t) => t.ask).sort((a, b) => a.median - b.median);
  const cheapestType = compared.length > 1 && compared[0].median <= all.median ? compared[0] : undefined;
  const list: { q: string; a: string }[] = [];
  const add = (q: string, a: string) => list.push({ q, a });

  add(
    en ? `How much does a boat tour ${place.at} cost?` : `Quanto costa un’escursione in barca ${place.at}?`,
    (en
      ? `In ${year}, boat tours ${place.at} listed on this site start at ${eur(all.min)} per person and typically cost around ${eur(all.median)}.`
      : `Nel ${year} le escursioni in barca ${place.at} presenti su questo sito partono da ${eur(all.min)} a persona e di solito costano circa ${eur(all.median)}.`)
      + (cheapestType
        ? en
          ? ` Of the types compared here, the cheapest is “${cheapestType.label}”, usually around ${eur(cheapestType.median)} per person.`
          : ` Tra i tipi confrontati qui, il meno caro è «${cheapestType.label}», in genere intorno a ${eur(cheapestType.median)} a persona.`
        : ""),
  );
  add(
    en ? `Which is the cheapest boat tour ${place.at}?` : `Qual è l’escursione in barca più economica ${place.at}?`,
    en
      ? `The cheapest boat tour ${place.at} on this site is “${cheapestTour.card.title}”, from ${eur(cheapestTour.price!)} per person.`
      : `L’escursione in barca più economica ${place.at} tra quelle su questo sito è «${cheapestTour.card.title}», da ${eur(cheapestTour.price!)} a persona.`,
  );
  if (underBudget) add(
    en ? `Can you take a boat tour ${place.at} for under ${eur(budget)}?` : `Si può fare un’escursione in barca ${place.at} con meno di ${eur(budget)}?`,
    en
      ? `Yes. ${underBudget} of the ${all.count} boat tours ${place.at} priced per person on this site start below ${eur(budget)}.`
      : `Sì. ${underBudget} delle ${all.count} escursioni ${place.at} con prezzo a persona presenti su questo sito partono da meno di ${eur(budget)}.`,
  );
  for (const type of stats.types) {
    if (!type.ask) continue;
    const countAs = type.countAs ?? type.label;
    add(
      en ? `How much is a ${type.ask} ${place.at}?` : `Quanto costa ${type.ask} ${place.at}?`,
      en
        ? `A ${type.ask} ${place.at} typically costs around ${eur(type.median)} per person, with starting prices from ${eur(type.min)}, based on the ${type.count} ${countAs} priced per person on this site.`
        : `${place.at.charAt(0).toUpperCase()}${place.at.slice(1)} ${type.ask} costa di solito circa ${eur(type.median)} a persona, con prezzi da ${eur(type.min)}. Il calcolo riguarda i ${type.count} ${countAs} con prezzo a persona presenti su questo sito.`,
    );
  }
  if (half.count && full.count) {
    const cheaper = half.median < full.median;
    add(
      en ? `Is a half-day boat tour ${place.at} cheaper than a full day?` : `La mezza giornata in barca ${place.at} costa meno della giornata intera?`,
      (en
        ? `${cheaper ? "Usually yes" : "Not usually"}: on this site a half-day boat tour ${place.at} typically costs ${eur(half.median)} per person and a full day ${eur(full.median)}.`
        : `${cheaper ? "Di solito sì" : "Di solito no"}: su questo sito la mezza giornata in barca ${place.at} costa circa ${eur(half.median)} a persona e la giornata intera ${eur(full.median)}.`)
        + (Math.min(half.count, full.count) < 10
          ? en
            ? ` There are only ${half.count} half-day tours against ${full.count} full-day ones, so take it as a rough guide.`
            : ` Le mezze giornate sono ${half.count} e le giornate intere ${full.count}, quindi prendilo come un’indicazione.`
          : ""),
    );
  }
  const [a, b] = (comparePorts ?? []).map((key) => stats.ports.find((p) => p.key === key));
  if (a && b) add(
    en ? `Is it cheaper to reach ${place.name} from ${a.label} or ${b.label}?` : `Per ${place.name} si spende meno partendo da ${a.label} o da ${b.label}?`,
    en
      ? `Boat tours to ${place.name} from ${a.label} start at ${eur(a.min)} per person and are typically around ${eur(a.median)}. From ${b.label} they start at ${eur(b.min)} and are typically around ${eur(b.median)}.`
      : `Le escursioni per ${place.name} da ${a.label} partono da ${eur(a.min)} a persona e di solito costano circa ${eur(a.median)}. Da ${b.label} partono da ${eur(b.min)} e costano circa ${eur(b.median)}.`,
  );
  if (group.count) add(
    en ? `How much does a whole boat ${place.at} cost for a group?` : `Quanto costa avere tutta la barca ${place.at}?`,
    en
      ? `Group rates for a whole boat ${place.at} start at ${eur(group.min)} on this site. The number of seats and what is included change from tour to tour.`
      : `Su questo sito le tariffe a gruppo per un’intera barca ${place.at} partono da ${eur(group.min)}. Posti e servizi inclusi cambiano da tour a tour.`,
  );
  if (stats.hasLunch) {
    const [yes, no, unknown] = stats.lunch.map((l) => l.count);
    add(
      en ? `Is lunch included in boat tours ${place.at}?` : `Il pranzo è incluso nelle escursioni in barca ${place.at}?`,
      en
        ? `Not always. Of the ${tours.length} boat tours ${place.at} analysed on this site, lunch is included on ${yes}, excluded on ${no} and not stated on ${unknown}.`
        : `Non sempre. Delle ${tours.length} escursioni ${place.at} analizzate su questo sito, il pranzo è incluso in ${yes}, escluso in ${no} e non indicato in ${unknown}.`,
    );
  }
  return list.map((f, i) => ({ id: `faq-prezzi-${i + 1}`, ...f }));
}
