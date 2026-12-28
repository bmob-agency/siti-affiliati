/**
 * Unico file da personalizzare per una nuova destinazione (versione IT e EN).
 * Nessuna offerta, tariffa, recensione o URL affiliato. Foto illustrative dell'Asinara autorizzate.
 */
import { photos } from "./photos.ts";

export type LocaleCode = "it" | "en";

export interface LocaleConfig {
  code: LocaleCode;
  hreflang: string;
  ogLocale: string;
  affiliateLocale: string;
  label: string;
  shortLabel: string;
  path: "/" | "/en/";
  default?: boolean;
}

export const locales: readonly LocaleConfig[] = [
  { code: "it", hreflang: "it-IT", ogLocale: "it_IT", affiliateLocale: "it-IT", label: "Italiano", shortLabel: "IT", path: "/", default: true },
  { code: "en", hreflang: "en", ogLocale: "en_US", affiliateLocale: "en-US", label: "English", shortLabel: "EN", path: "/en/" },
];

export interface ImageRef {
  /** Segnaposto dichiarato oppure fotografia autentica con fonte/licenza verificata. */
  kind: "placeholder" | "photo";
  /** Percorso relativo a public/, es. "images/experience-placeholder.svg". */
  path: string;
  alt: string;
  /** Fonte e licenza dichiarate (riportarle anche in public/images/SOURCES.md). */
  source: string;
  attribution?: SightImage;
}

export interface Experience {
  id: string;
  /** Facoltativa: se assente si usa cardImage (segnaposto neutro). */
  image?: ImageRef;
  title: string;
  description: string;
  suitableFor: string;
  toCheck: string;
}

export interface StaticTourTag {
  /** Chiave stabile usata dal filtro, senza spazi. */
  key: string;
  /** Etichetta mostrata nella barra dei filtri per questa lingua. */
  label: string;
}

export interface StaticTour {
  id: string;
  /** Nome dell’operatore nel gruppo operators.items, per ordinare i fornitori. */
  operatorName?: string;
  photo: string;
  photoAlt: string;
  title: string;
  price: string;
  rating: number | null;
  reviewCount: number;
  /** URL HTTPS completo con i parametri di tracking già verificati. */
  trackedUrl: string;
  departureTags: StaticTourTag[];
  /** Chiave della tipologia configurata in tourTypes, per i filtri combinati. */
  categoryKey?: string;
}

export interface TourTypeCategoryConfig {
  key: string;
  title: string;
  filterLabel: string;
  description: string;
  photo: string;
  photoAlt: string;
  buttonLabel: string;
  /** URL HTTPS tracciato e verificato per la tipologia. */
  href: string;
}

export interface TourTypesConfig {
  title: string;
  filterHeading: string;
  allFilterLabel: string;
  singularTourLabel: string;
  pluralTourLabel: string;
  categories: readonly TourTypeCategoryConfig[];
}

export interface TourChooserConfig {
  title: string;
  intro?: string;
  departures: readonly {
    key: string;
    label: string;
    link: { href: string; label: string };
  }[];
  priorities: readonly {
    key: string;
    label: string;
    note: string;
    /** Fino a tre ID di tour verificati, ordinati dal più pertinente. */
    tourIds: readonly string[];
  }[];
}

export interface SightImage {
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  author: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

export interface CoastalStopConfig {
  name: string;
  role: "boarding" | "coastal" | "no-harbor";
  note: string;
  filter?: string;
}

export interface CoastalMapConfig {
  title: string;
  subtitle: string;
  ariaLabel: string;
  legendLabel?: string;
  compassStart?: string;
  compassEnd?: string;
  legend: {
    boarding: string;
    coastal: string;
    noHarbor: string;
  };
  stops: readonly CoastalStopConfig[];
}

export interface TourFilterConfig {
  label: string;
  initialVisible?: number;
  showMore?: string;
  showLess?: string;
  options: readonly { key: string; label: string; count?: number }[];
}

export interface DestinationContextConfig {
  /** Card in formato storia: passare `image` (e facoltativi `big`, `label`) in ogni item */
  moreLabel?: string;
  id?: string;
  title: string;
  intro?: string;
  /** @deprecated Compatibility for existing sites; omit from new templates. */
  facts?: readonly { label: string; value: string; icon?: "pin" | "unesco" | "compass" | "waves" | "shield" }[];
  map?: {
    ariaLabel: string;
    caption?: string;
    coordinates?: string;
    seaLabel?: string;
    seaLabelPos?: { x: number; y: number };
    landPath: string;
    highlightPath?: string;
    pins: readonly {
      x: number;
      y: number;
      label: string;
      sublabel?: string;
      role: "primary" | "reference";
      align?: "start" | "middle" | "end";
      dy?: number;
    }[];
  };
  /** @deprecated Compatibility for existing sites; omit from new templates. */
  photo?: {
    src: string;
    srcSet?: string;
    alt: string;
    width: number;
    height: number;
  };
  items: readonly { title: string; text: string; icon?: "pin" | "unesco" | "compass" | "waves" | "shield"; image?: { src: string; srcSet?: string; alt?: string }; big?: string; link?: { href: string; label: string } }[];
}

export interface DepartureLocationsConfig {
  id?: string;
  title: string;
  intro: string;
  locations: readonly (string | { label: string; filter?: string; hint?: string })[];
  note: string;
}

export interface PlanningSectionConfig {
  id: string;
  title: string;
  intro: string;
  blocks: readonly {
    id?: string;
    title: string;
    paragraphs: readonly string[];
    items?: readonly string[];
    eyebrow?: string;
    image?: {
      src: string;
      alt: string;
      width: number;
      height: number;
      author: string;
      sourceName: string;
      sourceUrl: string;
      license: string;
      licenseUrl: string;
    };
    link?: { label: string; href: string; tourId?: string; partnerRef?: string };
  }[];
  layout?: "cards" | "checklist";
  checklist?: readonly {
    icon: "mask" | "beach" | "sun" | "water" | "shoe" | "ticket";
    title: string;
    text: string;
  }[];
}

export interface TourComparisonConfig {
  id?: string;
  title: string;
  intro?: string;
  tableLabel: string;
  scrollHint: string;
  labels: {
    tour: string;
    departure: string;
    boat: string;
    duration: string;
    areas: string;
    notListed: string;
  };
  items: readonly {
    id: string;
    title: string;
    href?: string;
    departure: string;
    boat: string;
    duration: string;
    areas: readonly string[];
  }[];
}

export interface OgImageConfig {
  /** Percorso relativo a public/ (es. "images/destination-og.webp") o URL HTTPS assoluto. Consigliato 1200x630 WebP/JPEG/PNG. */
  src: string;
  alt: string;
  width?: number;
  height?: number;
  type?: string;
}

export interface Destination {
  /** Keyword principale: unica fonte di nome sito e logo testuale. */
  focusKeyword: string;
  /** Nome geografico della destinazione, separato dal marchio. */
  name: string;
  /** Logo: "text" genera il logo dalla focusKeyword; "svg" usa il file indicato. */
  logo: { type: "text" | "svg"; svgPath: string };
  language: LocaleCode;
  basePath: string;
  navigation: {
    experiences: string;
    faq: string;
    operators: string;
    sights: string;
    partner: string;
    departures?: string;
    territory?: string;
    preparation?: string;
    comparison?: string;
  };
  seo: { title: string; description: string; siteUrl: string; indexing: boolean; themeColor: string; locale: string; updatedAt: string; organizationIdentity: string; ogImage?: OgImageConfig | null };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    image: ImageRef;
    /** Etichetta CTA hero: includere sempre attività e nome della destinazione (es. "Scopri i tour a <Destinazione>"). */
    ctaLabel: string;
    ctaUrl: string;
  };
  experiencesTitle: string;
  /** Immagine neutra predefinita per le card. */
  cardImage: ImageRef;
  experiences: Experience[];
  /** Facoltativo: tour statici con dati e link già verificati; vuoto mantiene le categorie. */
  staticTours?: StaticTour[];
  operators: {
    title: string;
    intro: string;
    /** reviewCount può essere impostato direttamente; altrimenti deriva dal tour associato più recensito. */
    items: { name: string; url: string; reviewCount?: number }[];
  };
  sights: {
    titleTemplate: string;
    intro: string;
    items: { title: string; text: string; image: SightImage; source: { name: string; url: string }; link?: { href: string; label: string }; }[];
  };
  faq: { title: string; items: { question: string; answer: string }[] };
  /** Facoltativo: schema visivo della rotta costiera / porti di imbarco. */
  coastalMap?: CoastalMapConfig | null;
  /** Facoltativo: contesto geografico e culturale; il template predefinito non include fascia di dati né foto panoramica. */
  destinationContext?: DestinationContextConfig | null;
  /** Facoltativo: località aggregate da cui partono le attività. */
  departures?: DepartureLocationsConfig | null;
  /** Facoltativo: guida pratica specifica della destinazione e checklist di preparazione. */
  planningSections?: readonly PlanningSectionConfig[] | null;
  /** Facoltativo: tabella sintetica con dati verificati delle singole attività. */
  tourComparison?: TourComparisonConfig | null;
  /** Facoltativo: barra filtri e "Mostra altri" sopra la griglia dei tour. */
  tourFilters?: TourFilterConfig | null;
  /** Facoltativo: card delle tipologie sopra le esperienze statiche e relativo filtro combinato. */
  tourTypes?: TourTypesConfig | null;
  /** Facoltativo: suggerimenti per partenza e priorità, basati su tour statici verificati. */
  tourChooser?: TourChooserConfig | null;
  /** Facoltativo: configurare solo con testi, foto e collegamento approvati per il nuovo sito; nei testi del banner finale non inserire riferimenti a GetYourGuide o GYG. */
  finalCta: {
    title: string;
    text: string;
    button: string;
    href: string;
    image: { src: string; srcSet?: string; alt: string; width: number; height: number };
  } | null;
  affiliate: {
    /** Etichetta della CTA fissa in basso: includere sempre attività e nome della destinazione (es. "Vedi le escursioni a <Destinazione>"). */
    header: { label: string; href: string; partnerRef?: string } | null;
    topBar: { label: string; href: string } | null;
    title: string;
    description: string;
    label: string;
    inactiveNote: string;
    disclosure: string;
  };
  footer: {
    note: string;
    guideHeading: string;
    infoHeading: string;
    creditsLabel: string;
    creditsTitle: string;
    creditsCloseLabel: string;
    creditsIntro: string;
    creditsPhotoByLabel: string;
    creditsLicenseLabel: string;
    backToTopLabel: string;
    llmsLabel: string;
  };
  templateNotice: string;
  /** Etichette dell'interfaccia: i componenti non contengono testi propri. */
  ui: {
    skipLink: string;
    homeLinkSuffix: string;
    languageNavLabel: string;
    jumpLabel: string;
    jumpTitle: string;
    heroImageLabel: string;
    experiencesKicker: string;
    experiencesIntro: string;
    placeholderChip: string;
    suitableForLabel: string;
    toCheckLabel: string;
    tourFilterLabel: string;
    allDeparturesLabel: string;
    showMoreToursLabel: string;
    showLessToursLabel: string;
    faqKicker: string;
    partnerKicker: string;
    disclosureTitle: string;
    breadcrumbHome: string;
    sightsLabels: {
      carouselRoleDescription: string;
      prevLabel: string;
      nextLabel: string;
      trackLabel: string;
      itemOfWord: string;
      moreLabel?: string;
    };
  };
}

export const destination: Destination = {
  focusKeyword: "escursioni [Destinazione]",
  name: "Asinara",
  logo: { type: "text", svgPath: "images/logo.svg" },
  language: "it",
  basePath: "/",
  navigation: {
    experiences: "Esperienze",
    faq: "Domande frequenti",
    operators: "Operatori",
    sights: "Cosa vedere",
    partner: "Partner",
    departures: "Località di partenza",
    territory: "Il territorio",
    preparation: "Informazioni pratiche",
    comparison: "Confronta i tour",
  },
  seo: {
    title: "Escursioni a [Destinazione]: confronto esperienze",
    description: "[Descrizione originale della destinazione e dei criteri utili per scegliere un’esperienza. Sostituire prima della pubblicazione.]",
    siteUrl: "https://71ef6ce4-4226-4f39-a255-64b6e00777a2-00-1vo1hr9nuw0gc.spock.replit.dev/",
    indexing: false,
    themeColor: "#ffffff",
    locale: "it_IT",
    updatedAt: "2026-12-08",
    organizationIdentity: "Guida informativa indipendente per scegliere un’esperienza a [Destinazione]. Non organizza né vende direttamente le attività.",
    ogImage: {
      src: "images/destination-og.webp",
      alt: "Anteprima Open Graph segnaposto per la pagina della destinazione",
      width: 1200,
      height: 630,
      type: "image/webp",
    },
  },
  hero: {
    eyebrow: "Guida alle esperienze · [Destinazione]",
    title: "Scegli la tua esperienza a [Destinazione]",
    description: "[Presentazione originale: a chi si rivolge la guida, cosa confronta e quali informazioni aiuta a verificare.]",
    image: {
      kind: "placeholder",
      path: "images/destination-placeholder.svg",
      alt: "Segnaposto grafico per la futura immagine della destinazione",
      source: "Segnaposto SVG originale del template; non è una fotografia. Liberamente riutilizzabile e modificabile nel progetto.",
    },
    ctaLabel: "Scopri le escursioni a [Destinazione]",
    ctaUrl: "",
  },
  experiencesTitle: "Categorie da esplorare",
  /** Facoltativo: attiva il contesto geografico con testo e card storia; mappa opzionale, senza fascia di dati né foto panoramica nel template. */
  destinationContext: null,
  departures: null,
  planningSections: null,
  tourComparison: null,
  coastalMap: null,
  tourFilters: null,
  tourTypes: null,
  finalCta: null,
  cardImage: {
    kind: "photo",
    path: photos[0].src,
    alt: photos[0].alt,
    source: "Foto illustrativa della destinazione, non dell’imbarcazione del tour.",
    attribution: photos[0],
  },
  experiences: [
    { id: "categoria-1", title: "[Categoria 1]", description: "[Descrizione generale della categoria, non di un tour fittizio.]", suitableFor: "[Profilo del viaggiatore]", toCheck: "[Inclusioni e condizioni da controllare]" },
    { id: "categoria-2", title: "[Categoria 2]", description: "[Descrizione generale della categoria, non di un tour fittizio.]", suitableFor: "[Profilo del viaggiatore]", toCheck: "[Accessibilità e logistica da controllare]" },
    { id: "categoria-3", title: "[Categoria 3]", description: "[Descrizione generale della categoria, non di un tour fittizio.]", suitableFor: "[Profilo del viaggiatore]", toCheck: "[Restrizioni e condizioni da controllare]" },
  ],
  staticTours: [],
  tourChooser: null,
  operators: {
    title: "[Operatori delle esperienze]",
    intro: "[Descrivere in modo neutro gli operatori inclusi nella selezione.]",
    items: [],
  },
  sights: {
    titleTemplate: "Cosa vedere: {destinazione}",
    intro: "Paesaggi e fauna dell’Asinara. Le immagini illustrano la destinazione: soste, sbarchi e avvistamenti dipendono dall’escursione scelta e non sono garantiti.",
    items: [
      { title: "Cala Sabina", text: "Una veduta della spiaggia e del mare dell’Asinara. Controlla il programma del tour per sapere quali cale sono previste.", image: photos[0], source: { name: "I sentieri nel sito del Parco", url: "https://www.parcoasinara.org/visitare-il-parco/i-sentieri-del-parco/" } },
      { title: "Cala d’Oliva", text: "Il borgo e la sua baia sull’isola. Una visita a terra dipende dal programma della singola escursione.", image: photos[1], source: { name: "I luoghi nel sito del Parco", url: "https://www.parcoasinara.org/visitare-il-parco/i-sentieri-del-parco/" } },
      { title: "Gli asinelli bianchi", text: "Una delle immagini simbolo dell’isola. Un incontro con la fauna non è garantito: osserva gli animali a distanza.", image: photos[2], source: { name: "La fauna nel sito del Parco", url: "https://www.parcoasinara.org/biodiversita-terrestre/" } },
    ],
  },
  faq: {
    title: "Prima di scegliere",
    items: [
      { question: "[Come scegliere l’esperienza adatta?]", answer: "[Risposta originale basata su esigenze, durata, logistica e condizioni verificate.]" },
      { question: "[Cosa comprende l’esperienza?]", answer: "[Elencare cosa verificare sulla pagina ufficiale dell’operatore, senza promettere inclusioni non confermate.]" },
      { question: "[Quali condizioni devo controllare?]", answer: "[Indicare le verifiche su accessibilità, cancellazione, restrizioni locali ed eventuali variazioni.]" },
    ],
  },
  affiliate: {
    header: null,
    topBar: null,
    title: "Consulta le opzioni del partner",
    description: "[Spiegare in modo trasparente dove porterà la CTA quando verrà autorizzata l’integrazione.]",
    label: "Link partner non attivo",
    inactiveNote: "Funzione disattivata: nessun collegamento esterno e nessuna prenotazione.",
    disclosure: "Questo template è predisposto per futuri collegamenti affiliati. Al momento non sono attivi e non vengono generate commissioni. Prima di attivarli, indicare chiaramente il partner e l’eventuale compenso per il sito; non promettere l’assenza di costi aggiuntivi senza verificarla.",
  },
  ui: {
    skipLink: "Salta al contenuto",
    homeLinkSuffix: "inizio pagina",
    languageNavLabel: "Lingua",
    jumpLabel: "Sezioni della pagina",
    jumpTitle: "Vai a",
    heroImageLabel: "Immagine della destinazione",
    experiencesKicker: "Categorie",
    experiencesIntro: "[Introduzione originale alle categorie: cosa distingue le esperienze e cosa verificare.]",
    placeholderChip: "Segnaposto",
    suitableForLabel: "Adatta a",
    toCheckLabel: "Da controllare",
    tourFilterLabel: "Filtra per località di partenza",
    allDeparturesLabel: "Tutte le partenze",
    showMoreToursLabel: "Mostra tutte le escursioni",
    showLessToursLabel: "Mostra meno",
    faqKicker: "Domande frequenti",
    partnerKicker: "Partner",
    disclosureTitle: "Trasparenza sui collegamenti affiliati",
    breadcrumbHome: "Home",
    sightsLabels: {
      carouselRoleDescription: "carosello",
      prevLabel: "Luogo precedente",
      nextLabel: "Luogo successivo",
      trackLabel: "Luoghi da vedere, scorri per esplorare",
      itemOfWord: "di",
      moreLabel: "Scopri di più",
    },
  },
  footer: {
    note: "Guida chiara per scegliere un’esperienza. Programma e condizioni possono variare in base all’uscita scelta.",
    guideHeading: "In questa guida",
    infoHeading: "Approfondimenti",
    creditsLabel: "Crediti",
    creditsTitle: "Crediti fotografici",
    creditsCloseLabel: "Chiudi crediti fotografici",
    creditsIntro: "Le fotografie illustrative utilizzate nella guida provengono da fonti con licenza libera e sono attribuite di seguito.",
    creditsPhotoByLabel: "Foto di",
    creditsLicenseLabel: "Licenza",
    backToTopLabel: "Torna in alto",
    llmsLabel: "Indice per LLM / AI",
  },
  templateNotice: "Base da personalizzare: categorie segnaposto, nessuna offerta o prenotazione attiva.",
};

export const destinationEn: Destination = {
  ...destination,
  focusKeyword: "[Destination] tours",
  language: "en",
  navigation: {
    experiences: "Experiences",
    faq: "FAQ",
    operators: "Operators",
    sights: "What to see",
    partner: "Partner",
    departures: "Departure locations",
    territory: "The destination",
    preparation: "Practical information",
    comparison: "Compare tours",
  },
  seo: {
    ...destination.seo,
    title: "[Destination] tours: compare experiences",
    description: "[Original English description of the destination and the criteria that help choose an experience. Replace before publishing.]",
    locale: "en_US",
    organizationIdentity: "Independent informational guide to choosing an experience in [Destination]. It does not organize or sell activities directly.",
    ogImage: {
      src: "images/destination-og.webp",
      alt: "Placeholder Open Graph preview image for the destination page",
      width: 1200,
      height: 630,
      type: "image/webp",
    },
  },
  hero: {
    eyebrow: "Experiences guide · [Destination]",
    title: "Choose your experience in [Destination]",
    description: "[Original English introduction: who this guide is for, what it compares, and which details it helps verify.]",
    image: {
      ...destination.hero.image,
      alt: "Graphic placeholder for the future destination image",
      source: "Original SVG placeholder from the template; not a photograph. Freely reusable and editable in the project.",
    },
    ctaLabel: "Explore boat trips in [Destination]",
    ctaUrl: "",
  },
  experiencesTitle: "Categories to explore",
  finalCta: null,
  cardImage: {
    ...destination.cardImage,
    alt: "The beach and clear water of Cala Sabina on Asinara Island",
    source: "Illustrative photo of the destination, not of a specific tour boat.",
    attribution: { ...photos[0], alt: "The beach and clear water of Cala Sabina on Asinara Island" },
  },
  experiences: [
    { id: "categoria-1", title: "[Category 1]", description: "[General category description, not a fictional tour.]", suitableFor: "[Traveler profile]", toCheck: "[Inclusions and terms to verify]" },
    { id: "categoria-2", title: "[Category 2]", description: "[General category description, not a fictional tour.]", suitableFor: "[Traveler profile]", toCheck: "[Accessibility and logistics to verify]" },
    { id: "categoria-3", title: "[Category 3]", description: "[General category description, not a fictional tour.]", suitableFor: "[Traveler profile]", toCheck: "[Restrictions and terms to verify]" },
  ],
  staticTours: [],
  tourChooser: null,
  operators: {
    title: "[Experience operators]",
    intro: "[Describe the included operators neutrally.]",
    items: [],
  },
  sights: {
    titleTemplate: "What to see: {destinazione}",
    intro: "Landscapes and wildlife of Asinara. Images illustrate the destination: stops, landings, and wildlife sightings depend on the chosen excursion and are not guaranteed.",
    items: [
      { title: "Cala Sabina", text: "A view of the beach and water of Asinara. Check the tour itinerary to see which coves are included.", image: { ...photos[0], alt: "The beach and clear water of Cala Sabina on Asinara Island" }, source: { name: "Park trails on the Park website", url: "https://www.parcoasinara.org/visitare-il-parco/i-sentieri-del-parco/" } },
      { title: "Cala d’Oliva", text: "The village and its bay on the island. A shore visit depends on the program of the specific excursion.", image: { ...photos[1], alt: "The village and bay of Cala d’Oliva along the coast of Asinara" }, source: { name: "Places on the Park website", url: "https://www.parcoasinara.org/visitare-il-parco/i-sentieri-del-parco/" } },
      { title: "The white donkeys", text: "One of the island’s best-known symbols. Wildlife encounters are not guaranteed: observe animals from a distance.", image: { ...photos[2], alt: "A white donkey on Asinara Island" }, source: { name: "Wildlife on the Park website", url: "https://www.parcoasinara.org/biodiversita-terrestre/" } },
    ],
  },
  faq: {
    title: "Before you choose",
    items: [
      { question: "[How do I choose the right experience?]", answer: "[Original answer based on needs, duration, logistics, and verified conditions.]" },
      { question: "[What is included in the experience?]", answer: "[List what to check on the operator’s official page without promising unconfirmed inclusions.]" },
      { question: "[Which conditions should I check?]", answer: "[Indicate checks on accessibility, cancellation, local restrictions, and possible changes.]" },
    ],
  },
  affiliate: {
    header: null,
    topBar: null,
    title: "Browse partner options",
    description: "[Explain transparently where the CTA will lead once the integration is approved.]",
    label: "Partner link inactive",
    inactiveNote: "Feature disabled: no external link and no booking.",
    disclosure: "This template is prepared for future affiliate links. None are active right now and no commissions are earned. Before enabling them, clearly state the partner and any compensation for the site; do not promise no extra cost without verifying it.",
  },
  ui: {
    skipLink: "Skip to content",
    homeLinkSuffix: "top of page",
    languageNavLabel: "Language",
    jumpLabel: "Page sections",
    jumpTitle: "In this guide",
    heroImageLabel: "Destination image",
    experiencesKicker: "Categories",
    experiencesIntro: "[Original English introduction to the categories: what sets experiences apart and what to verify.]",
    placeholderChip: "Placeholder",
    suitableForLabel: "Best for",
    toCheckLabel: "What to check",
    tourFilterLabel: "Filter by departure location",
    allDeparturesLabel: "All departures",
    showMoreToursLabel: "Show all trips",
    showLessToursLabel: "Show fewer",
    faqKicker: "Frequently asked questions",
    partnerKicker: "Partner",
    disclosureTitle: "Affiliate link disclosure",
    breadcrumbHome: "Home",
    sightsLabels: {
      carouselRoleDescription: "carousel",
      prevLabel: "Previous place",
      nextLabel: "Next place",
      trackLabel: "Places to see, scroll to explore",
      itemOfWord: "of",
      moreLabel: "Find out more",
    },
  },
  footer: {
    note: "A clear guide to choosing an experience. Programs and conditions may vary depending on the selected outing.",
    guideHeading: "In this guide",
    infoHeading: "More info",
    creditsLabel: "Credits",
    creditsTitle: "Photo credits",
    creditsCloseLabel: "Close photo credits",
    creditsIntro: "The illustrative photographs used in this guide come from openly licensed sources and are attributed below.",
    creditsPhotoByLabel: "Photo by",
    creditsLicenseLabel: "License",
    backToTopLabel: "Back to top",
    llmsLabel: "Informational index for LLMs and AI",
  },
  templateNotice: "Template to customize: placeholder categories, no active offers or bookings.",
};

for (const entry of [destination, destinationEn]) {
  if (!entry.focusKeyword.trim()) {
    throw new Error(`focusKeyword è obbligatoria (${entry.language}): da essa derivano nome sito e logo.`);
  }
  if (entry.experiences.length < 3 || entry.experiences.length > 6) {
    throw new Error(`La landing deve contenere da 3 a 6 esperienze (${entry.language}).`);
  }
  if (new Set(entry.experiences.map((item) => item.id)).size !== entry.experiences.length) {
    throw new Error(`Gli identificativi delle esperienze devono essere univoci (${entry.language}).`);
  }
  const reservedSectionIds = new Set(["tipologie", "esperienze", "quale-barca", "operatori", "itinerari", "faq", "partner"]);
  const configuredSectionIds = [
    ...(entry.departures ? [entry.departures.id ?? "partenza"] : []),
    ...(entry.destinationContext ? [entry.destinationContext.id ?? "territorio"] : []),
    ...(entry.planningSections ?? []).map((section) => section.id),
    ...(entry.tourComparison ? [entry.tourComparison.id ?? "confronta-tour"] : []),
  ];
  const seenSectionIds = new Set<string>();
  for (const id of configuredSectionIds) {
    if (!id.trim() || reservedSectionIds.has(id) || seenSectionIds.has(id)) {
      throw new Error(`ID di sezione non valido o duplicato: ${id} (${entry.language}).`);
    }
    seenSectionIds.add(id);
  }
  const operatorNames = new Set(entry.operators.items.map((operator) => operator.name));
  for (const operator of entry.operators.items) {
    if (operator.reviewCount !== undefined && (!Number.isInteger(operator.reviewCount) || operator.reviewCount < 0)) {
      throw new Error(`Il numero di recensioni del fornitore ${operator.name} deve essere un intero non negativo (${entry.language}).`);
    }
  }
  if (entry.departures && !entry.departures.locations.length) {
    throw new Error(`La sezione delle partenze richiede almeno una località (${entry.language}).`);
  }
  for (const section of entry.planningSections ?? []) {
    if (!section.id.trim() || !section.title.trim()) {
      throw new Error(`Le sezioni pratiche richiedono un ID e un titolo (${entry.language}).`);
    }
    if (!section.blocks.length && !section.checklist?.length) {
      throw new Error(`La sezione pratica ${section.id} richiede almeno un blocco o una voce checklist (${entry.language}).`);
    }
    for (const block of section.blocks) {
      if (block.link && new URL(block.link.href).protocol !== "https:") {
        throw new Error(`Il link del blocco ${block.title} deve usare HTTPS (${entry.language}).`);
      }
    }
  }
  if (entry.tourComparison) {
    if (!entry.tourComparison.items.length) {
      throw new Error(`La tabella comparativa richiede almeno un tour (${entry.language}).`);
    }
    if (new Set(entry.tourComparison.items.map((item) => item.id)).size !== entry.tourComparison.items.length) {
      throw new Error(`Gli ID dei tour nella tabella comparativa devono essere univoci (${entry.language}).`);
    }
    for (const item of entry.tourComparison.items) {
      if (![item.title, item.departure, item.boat, item.duration].every((value) => value.trim())) {
        throw new Error(`La tabella comparativa ha dati mancanti per ${item.id} (${entry.language}).`);
      }
      if (item.href && new URL(item.href).protocol !== "https:") {
        throw new Error(`Il link del tour ${item.id} nella tabella comparativa deve usare HTTPS (${entry.language}).`);
      }
    }
  }
  const tours = entry.staticTours ?? [];
  if (entry.tourTypes) {
    const categories = entry.tourTypes.categories;
    if (!tours.length) {
      throw new Error(`Le tipologie richiedono tour statici verificati (${entry.language}).`);
    }
    if (categories.length < 3 || categories.length > 6) {
      throw new Error(`La sezione tipologie deve contenere da 3 a 6 categorie (${entry.language}).`);
    }
    if (![entry.tourTypes.title, entry.tourTypes.filterHeading, entry.tourTypes.allFilterLabel, entry.tourTypes.singularTourLabel, entry.tourTypes.pluralTourLabel].every((value) => value.trim())) {
      throw new Error(`La sezione tipologie richiede titoli ed etichette complete (${entry.language}).`);
    }
    const categoryKeys = new Set<string>();
    for (const category of categories) {
      if (!category.key.trim() || /\s/.test(category.key) || categoryKeys.has(category.key)) {
        throw new Error(`Chiave di tipologia non valida o duplicata: ${category.key} (${entry.language}).`);
      }
      categoryKeys.add(category.key);
      if (![category.title, category.filterLabel, category.description, category.photo, category.photoAlt, category.buttonLabel].every((value) => value.trim())) {
        throw new Error(`Dati mancanti per la tipologia ${category.key} (${entry.language}).`);
      }
      if (new URL(category.href).protocol !== "https:") {
        throw new Error(`Il link della tipologia ${category.key} deve usare HTTPS (${entry.language}).`);
      }
      if (!tours.some((tour) => tour.categoryKey === category.key)) {
        throw new Error(`La tipologia ${category.key} non ha tour verificati associati (${entry.language}).`);
      }
    }
    for (const tour of tours) {
      if (!tour.categoryKey || !categoryKeys.has(tour.categoryKey)) {
        throw new Error(`Il tour ${tour.id} deve appartenere a una tipologia configurata (${entry.language}).`);
      }
    }
  } else if (tours.some((tour) => tour.categoryKey)) {
    throw new Error(`Configura tourTypes prima di assegnare una categoria ai tour (${entry.language}).`);
  }
  if (new Set(tours.map((tour) => tour.id)).size !== tours.length) {
    throw new Error(`Gli identificativi dei tour devono essere univoci (${entry.language}).`);
  }
  for (const tour of tours) {
    if (tour.operatorName !== undefined && !operatorNames.has(tour.operatorName)) {
      throw new Error(`Il fornitore del tour ${tour.id} deve corrispondere a un elemento di operators.items (${entry.language}).`);
    }
    if (!tour.photo.trim() || !tour.photoAlt.trim() || !tour.title.trim() || !tour.price.trim()) {
      throw new Error(`Foto, testo alternativo, titolo e prezzo sono obbligatori per il tour ${tour.id} (${entry.language}).`);
    }
    if (new URL(tour.trackedUrl).protocol !== "https:") {
      throw new Error(`Il link tracciato del tour ${tour.id} deve usare HTTPS (${entry.language}).`);
    }
    if (tour.rating !== null && (!Number.isFinite(tour.rating) || tour.rating < 0 || tour.rating > 5)) {
      throw new Error(`La valutazione del tour ${tour.id} deve essere null o compresa tra 0 e 5 (${entry.language}).`);
    }
    if (!Number.isInteger(tour.reviewCount) || tour.reviewCount < 0) {
      throw new Error(`Il numero di recensioni del tour ${tour.id} deve essere un intero non negativo (${entry.language}).`);
    }
    if (!tour.departureTags.length || tour.departureTags.some((tag) => !tag.key.trim() || !tag.label.trim() || /\s/.test(tag.key))) {
      throw new Error(`Ogni tour deve avere tag di partenza con chiave e nome validi (${entry.language}).`);
    }
  }
  if (entry.tourChooser) {
    const chooser = entry.tourChooser;
    if (!tours.length) {
      throw new Error(`TourChooser richiede tour statici verificati (${entry.language}).`);
    }
    if (!chooser.title.trim() || !chooser.departures.length || !chooser.priorities.length) {
      throw new Error(`TourChooser richiede titolo, partenze e priorità (${entry.language}).`);
    }
    const departureKeys = new Set<string>();
    for (const departure of chooser.departures) {
      if (!departure.key.trim() || departure.key.includes(" ") || departureKeys.has(departure.key) || !departure.label.trim() || !departure.link.href.trim() || !departure.link.label.trim()) {
        throw new Error(`Partenza non valida o duplicata in TourChooser (${entry.language}).`);
      }
      departureKeys.add(departure.key);
      if (!tours.some((tour) => tour.departureTags.some((tag) => tag.key === departure.key))) {
        throw new Error(`La partenza ${departure.key} non ha tour verificati in TourChooser (${entry.language}).`);
      }
    }
    const priorityKeys = new Set<string>();
    const tourById = new Map(tours.map((tour) => [tour.id, tour]));
    for (const priority of chooser.priorities) {
      if (!priority.key.trim() || priority.key.includes(" ") || priorityKeys.has(priority.key) || !priority.label.trim() || !priority.note.trim() || priority.tourIds.length < 1 || priority.tourIds.length > 3) {
        throw new Error(`Priorità non valida o duplicata in TourChooser (${entry.language}).`);
      }
      priorityKeys.add(priority.key);
      if (new Set(priority.tourIds).size !== priority.tourIds.length || priority.tourIds.some((id) => !tourById.has(id))) {
        throw new Error(`Tour non validi o duplicati nella priorità ${priority.key} (${entry.language}).`);
      }
    }
    const hasSelectableTour = chooser.departures.some((departure) =>
      chooser.priorities.some((priority) =>
        priority.tourIds.some((id) => tourById.get(id)?.departureTags.some((tag) => tag.key === departure.key)),
      ),
    );
    if (!hasSelectableTour) {
      throw new Error(`TourChooser non ha combinazioni partenza/priorità disponibili (${entry.language}).`);
    }
  }
}
if (!destination.basePath.startsWith("/") || !destination.basePath.endsWith("/")) {
  throw new Error("basePath deve iniziare e terminare con /.");
}
const configuredSiteUrl = process.env.SITE_URL?.trim() || destination.seo.siteUrl;
const siteUrl = new URL(configuredSiteUrl);
if (!["http:", "https:"].includes(siteUrl.protocol) || siteUrl.pathname !== "/" || siteUrl.search || siteUrl.hash) {
  throw new Error("SITE_URL deve essere un’origine HTTP(S) senza percorso, query o frammento. Usare basePath per il percorso.");
}
if (destination.seo.indexing && (siteUrl.protocol !== "https:" || siteUrl.hostname.endsWith(".invalid"))) {
  throw new Error("Non abilitare l’indicizzazione senza un dominio HTTPS reale e approvato.");
}

export const getLocaleConfig = (lang: LocaleCode): LocaleConfig => {
  const found = locales.find((item) => item.code === lang);
  if (!found) throw new Error(`Lingua non configurata: ${lang}`);
  return found;
};

export const getDestination = (lang: LocaleCode = "it"): Destination => (lang === "en" ? destinationEn : destination);

export const localUrl = (path = "") => `${destination.basePath}${path.replace(/^\/+/, "")}`;
export const absoluteUrl = (path = "") => new URL(localUrl(path), siteUrl).href;
export const canonicalSiteUrl = siteUrl;

/** Imposta il parametro locale (it-IT / en-US) su un URL affiliato HTTPS quando configurato. */
export const withAffiliateLocale = (rawUrl: string, lang: LocaleCode): string => {
  const url = new URL(rawUrl);
  url.searchParams.set("locale", getLocaleConfig(lang).affiliateLocale);
  return url.toString();
};

/** Nome del sito derivato dalla focusKeyword (nessun marchio separato da mantenere). */
export const siteNameFor = (d: Destination) => d.focusKeyword.trim();
export const logoInitialsFor = (d: Destination) =>
  siteNameFor(d).replace(/[[\]]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");

export const siteName = siteNameFor(destination);
/** Iniziali del logo testuale (prime due parole della focusKeyword). */
export const logoInitials = logoInitialsFor(destination);
export const cardImageFor = (experience: Experience, d: Destination = destination): ImageRef => experience.image ?? d.cardImage;
