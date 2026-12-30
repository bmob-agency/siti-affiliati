import config, { pick, route } from '@/lib/config';
import type { Pair } from '../../config';
import english from '@/data/english.json';
import source from '@/data/site.json';
import { href, isEnglish, t as tr } from './lang';

export interface Tour {
  id: number;
  title: string;
  url: string;
  photo: string;
  photoAlt: string;
  amount: number;
  priceBasis: string;
  duration: string;
  hours: number;
  rating: number | null;
  reviewCount: number;
  boatType: string;
  boatTypeKey: string;
  lunch: string;
  departure: string;
  departureKey: string;
  /** Più porti per lo stesso tour, se servono. */
  departureKeys?: string[];
  provider: string;
  themes: string[];
}

export type Place = (typeof source.places)[number];

/* In inglese si sostituiscono solo le parole: numeri, link e foto restano gli stessi. */
const words = config.words;
const englishTours = english.tours as Record<string, { title: string; duration: string; url?: string }>;

const site = {
  ...source,
  tours: (source.tours as Tour[]).map((x) =>
    isEnglish
      ? {
          ...x,
          title: englishTours[x.id].title,
          url: englishTours[x.id].url || x.url,
          duration: englishTours[x.id].duration,
          boatType: words[x.boatType] ?? x.boatType,
          departure: words[x.departure] ?? x.departure,
        }
      : x,
  ),
  places: source.places.map((p) => {
    const en = config.englishPlaces[p.key];
    const path = isEnglish && en ? en.path : p.path;
    return { ...p, ...(isEnglish && en ? { name: en.name, type: en.type, line: en.line } : {}), path: path ? href(path) : '' };
  }),
  operators: (isEnglish ? english.operators : source.operators).map((o) => ({
    ...o,
    logo: english.operators.find((x) => x.name === o.name)?.logo,
    path: href(o.path),
  })),
  guides: source.guides.map((g, i) => {
    const englishGuide = config.englishGuides[i];
    const sourceSummary = (g as typeof g & { summary?: string }).summary;
    const summary = isEnglish ? englishGuide.summary?.[1] : sourceSummary ?? englishGuide.summary?.[0];
    return {
      ...g,
      ...(summary ? { summary } : {}),
      title: isEnglish ? englishGuide.title : g.title,
      path: href(isEnglish ? englishGuide.path : g.path),
    };
  }),
};

/** Dai più recensiti: è l'ordine usato ovunque, e lo dichiariamo nei risultati. */
export const tours: Tour[] = [...(site.tours as Tour[])].sort(
  (a, b) => b.reviewCount - a.reviewCount || a.amount - b.amount,
);
export const { places, operators, guides } = site;

export const checkedOn = new Date(
  `${site.snapshotDate}T12:00:00`,
).toLocaleDateString(tr('it-IT', 'en-GB'), {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const faqs = (isEnglish ? english.faqs : source.faqs).map((f) => ({
  question: f.question,
  answer: f.answer,
}));

export const image = (file: string) =>
  /^https?:/.test(file) ? file : `${import.meta.env.BASE_URL}images/${file}`;

export const euro = (n: number) => {
  const value = n.toLocaleString(tr('it-IT', 'en-IE'), {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
    useGrouping: 'always',
  } as Intl.NumberFormatOptions);
  return isEnglish ? `€${value}` : `${value} €`;
};

/** Troncato, non arrotondato: un 4,96 non diventa mai 5,0. */
export const stars = (n: number) =>
  (Math.floor(n * 10 + 1e-9) / 10).toLocaleString(tr('it-IT', 'en-IE'), {
    minimumFractionDigits: 1,
  });

export const isGroup = (t: Tour) => t.priceBasis === 'group';
export const basisText = (t: Tour) =>
  isGroup(t) ? tr('per tutto il gruppo', 'for the whole group') : tr('a persona', 'per person');
export const countTours = (n: number) =>
  `${n} ${n === 1 ? tr('escursione', 'boat tour') : tr('escursioni', 'boat tours')}`;

/** I tour che durano "1 giorno" arrivano con hours = 1. */
export const realHours = (t: Tour) =>
  /giorn|day/i.test(t.duration) ? Math.max(t.hours, 8) : t.hours;

export type Period = 'tramonto' | 'mezza' | 'intera';
export const periodOf = (t: Tour): Period => {
  if (t.themes.includes('sunset')) return 'tramonto';
  return realHours(t) >= 6 ? 'intera' : 'mezza';
};
export const isPrivate = (t: Tour) =>
  t.themes.includes('private') || isGroup(t);

export const placeNames: Record<string, string> = Object.fromEntries(
  Object.entries(config.shortPlaceNames).map(([key, name]) => [key, pick(name)]),
);
export const shortPlace = (p: Place) => placeNames[p.key] ?? p.name;

export interface Filter {
  key: string;
  label: string;
  title: string;
  test: (t: Tour) => boolean;
}

const baseFilters: Filter[] = [
  { key: 'tutte', label: tr('Tutti', 'All'), title: tr('Tutte le escursioni', 'All boat tours'), test: () => true },
  { key: 'pranzo', label: tr('Con pranzo', 'With lunch'), title: tr('Con pranzo a bordo', 'Lunch on board'), test: (t) => t.lunch === 'yes' },
  { key: 'privato', label: tr('Privato', 'Private'), title: tr('Barche private', 'Private boats'), test: isPrivate },
  { key: 'vela', label: tr('Vela', 'Sailing'), title: tr('In barca a vela', 'By sailing boat'), test: (t) => t.themes.includes('sailing') },
  { key: 'catamarano', label: tr('Catamarano', 'Catamaran'), title: tr('In catamarano', 'By catamaran'), test: (t) => t.boatTypeKey === 'catamarano' },
  { key: 'gommone', label: tr('Gommone', 'RIB'), title: tr('In gommone', 'By RIB'), test: (t) => t.boatTypeKey === 'gommone' },
  { key: 'mezza-giornata', label: tr('Mezza giornata', 'Half day'), title: tr('Mezza giornata', 'Half day'), test: (t) => periodOf(t) === 'mezza' },
  { key: 'giornata-intera', label: tr('Giornata intera', 'Full day'), title: tr('Giornata intera', 'Full day'), test: (t) => periodOf(t) === 'intera' },
  { key: 'tramonto', label: tr('Tramonto', 'Sunset'), title: tr('Al tramonto', 'At sunset'), test: (t) => periodOf(t) === 'tramonto' },
  { key: 'yacht', label: 'Yacht', title: 'Yacht', test: (t) => t.themes.includes('yacht') },
  { key: 'motore', label: tr('A motore', 'Motorboat'), title: tr('Barca a motore', 'Motorboat'), test: (t) => t.themes.includes('motore') },
  { key: 'aperitivo', label: tr('Aperitivo', 'Aperitif'), title: tr('Con aperitivo', 'With aperitif'), test: (t) => t.themes.includes('aperitif') },
  { key: 'calette', label: tr('Cale', 'Coves'), title: tr('Tra le calette', 'Hidden coves'), test: (t) => t.themes.includes('coves') },
];

const placeFilters: Filter[] = places.map((p) => ({
  key: `luogo-${p.key}`,
  label: shortPlace(p),
  title: tr(`Gite che nominano ${p.name}`, `Tours that name ${p.name}`),
  test: (t) => p.tourIds.includes(t.id),
}));

const keysOf = (t: Tour) => t.departureKeys ?? [t.departureKey];
export const departures = [...new Set(tours.flatMap(keysOf))]
  .map((key) => {
    const list = tours.filter((t) => keysOf(t).includes(key));
    const perPerson = list.filter((t) => !isGroup(t));
    const cheapest = (perPerson.length ? perPerson : list).reduce((a, b) =>
      b.amount < a.amount ? b : a,
    );
    return {
      key,
      name: config.departureNames?.[key] ?? (list.find((t) => t.departureKey === key) ?? list[0]).departure,
      count: list.length,
      price: `${tr('da', 'from')} ${euro(cheapest.amount)} ${basisText(cheapest)}`,
    };
  })
  .sort((a, b) => b.count - a.count);

const departureFilters: Filter[] = departures.map((d) => ({
  key: `partenza-${d.key}`,
  label: d.name,
  title: tr(`Partenza da ${d.name}`, `Departures from ${d.name}`),
  test: (t) => keysOf(t).includes(d.key),
}));

const extraFilters: Filter[] = [
  { key: 'yacht', label: 'Yacht', title: 'Yacht', test: (t) => t.themes.includes('yacht') },
  { key: 'motore', label: tr('A motore', 'Motorboat'), title: tr('Barca a motore', 'Motorboat'), test: (t) => t.themes.includes('motore') },
  { key: 'aperitivo', label: tr('Aperitivo', 'Aperitif'), title: tr('Con aperitivo', 'With aperitif'), test: (t) => t.themes.includes('aperitif') },
  { key: 'calette', label: tr('Cale', 'Coves'), title: tr('Tra le calette', 'Hidden coves'), test: (t) => t.themes.includes('coves') },
  { key: 'pesca', label: tr('Barca da pesca', 'Fishing boat'), title: tr('Barca da pesca', 'Fishing boat'), test: (t) => t.boatTypeKey === 'barca-da-pesca' },
];

const allFilters = [...baseFilters, ...placeFilters, ...departureFilters];
const dialogGroups = [
  {
    key: 'duration',
    title: tr('Durata', 'Duration'),
    options: ['mezza-giornata', 'giornata-intera', 'tramonto'],
  },
  {
    key: 'boat',
    title: tr('Imbarcazione', 'Boat'),
    options: ['vela', 'catamarano', 'gommone', 'motore', 'yacht', 'pesca'],
  },
  {
    key: 'style',
    title: tr('Formula', 'Experience'),
    options: ['pranzo', 'aperitivo', 'privato', 'calette'],
  },
  {
    key: 'attractions',
    title: tr('Attrazioni', 'Attractions'),
    options: placeFilters.map((filter) => filter.key),
  },
  {
    key: 'departure',
    title: tr('Partenza', 'Departure'),
    options: departureFilters.map((filter) => filter.key),
  },
].map((group) => ({
  ...group,
  options: group.options
    .map((key) => extraFilters.find((filter) => filter.key === key) ?? allFilters.find((filter) => filter.key === key))
    .filter((filter): filter is Filter => !!filter && tours.some(filter.test)),
}));

export const filterGroups = dialogGroups;

/** Selezioni dello stesso gruppo sono alternative; gruppi diversi si combinano. */
export const toursForFilters = (keys: string[], sourceTours: Tour[] = tours) => {
  const selected = new Set(keys);
  const groups = dialogGroups
    .map((group) => group.options.filter((filter) => selected.has(filter.key)))
    .filter((group) => group.length > 0);
  return sourceTours.filter((tour) => groups.every((group) => group.some((filter) => filter.test(tour))));
};

export const findFilter = (key: string) =>
  allFilters.find((f) => f.key === key) ?? extraFilters.find((f) => f.key === key);
export const toursFor = (key: string) => {
  const f = findFilter(key);
  return f ? tours.filter(f.test) : [];
};

export const stories = config.stories.flatMap((story) => {
  const filter = findFilter(story.filter);
  return filter && tours.some(filter.test) ? [{ filter, photo: story.photo }] : [];
});

/* Prezzi in breve */
const personPrices = tours
  .filter((t) => !isGroup(t))
  .map((t) => t.amount)
  .sort((a, b) => a - b);
const groupPrices = tours.filter(isGroup).map((t) => t.amount);
const mid = personPrices.length / 2;
export const priceFacts = {
  lowest: personPrices[0],
  typical:
    personPrices.length % 2
      ? personPrices[Math.floor(mid)]
      : (personPrices[mid - 1] + personPrices[mid]) / 2,
  group: groupPrices.length ? Math.min(...groupPrices) : null,
};

/* Ricerca libera */
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const themeWords: Record<string, string> = {
  sunset: 'tramonto sera',
  aperitif: 'aperitivo',
  sailing: 'veleggiata',
  coves: 'calette cale',
  private: 'privato privata',
  motore: 'motore',
  yacht: 'yacht',
  catamaran: 'catamarano',
};
const periodWords: Record<Period, string> = {
  tramonto: '',
  mezza: 'mezza giornata',
  intera: 'giornata intera tutto il giorno',
};
const skip = new Set(['con', 'per', 'una', 'uno', 'del', 'della', 'dei', 'alla', 'dal', 'gita', 'gite', 'tour', 'escursione', 'escursioni']);

const index = new Map(
  tours.map((t) => [
    t.id,
    plain(
      [
        t.title,
        t.boatType,
        t.provider,
        t.departure,
        t.duration,
        t.lunch === 'yes' ? tr('pranzo', 'lunch') : '',
        isEnglish ? periodOf(t) : periodWords[periodOf(t)],
        ...t.themes.map((k) => (isEnglish ? k : themeWords[k] ?? '')),
        ...places.filter((p) => p.tourIds.includes(t.id)).map((p) => p.name),
      ].join(' '),
    ),
  ]),
);

export const searchTours = (query: string) => {
  const words = plain(query)
    .split(/\s+/)
    .filter((w) => w.length > 2 && !skip.has(w));
  return tours.filter((t) => words.every((w) => index.get(t.id)!.includes(w)));
};

/* Condivisione */
export async function shareTour(t: Tour) {
  const text = `${t.title} · ${tr('da', 'from')} ${euro(t.amount)} ${basisText(t)}`;
  await share(t.title, text, t.url);
}

export async function share(title: string, text: string, url?: string) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, ...(url ? { url } : {}) });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  const message = encodeURIComponent(url ? `${text}\n${url}` : text);
  window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
}
