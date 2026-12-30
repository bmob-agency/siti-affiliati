/** Tutto ciò che cambia da un sito all’altro. Le coppie sono [italiano, inglese]. */
export type Pair = readonly [it: string, en: string];

export interface SiteConfig {
  /** Indirizzo pubblico senza barra finale, es. https://escursioni-alghero.com */
  origin: string;
  siteName: string;
  logoPath: string;
  brand: { name: string; accent: Pair };
  /** Colore di sfondo della barra del browser. */
  themeColor: string;
  /** Prefisso delle chiavi salvate nel browser. */
  storagePrefix: string;
  homeTitle: Pair;
  homeTitleAccent: Pair;
  catalogTitle: Pair;
  catalogCrumb: Pair;
  savedTitle: Pair;
  footerLink: Pair;
  /** Pagina «come arrivare senza auto» verso un porto: riquadro in home e collegamento nella scheda dei tour che partono da lì. */
  transit?: { departure: string; path: Pair; title: Pair; note: Pair };
  /** Indirizzi delle pagine fisse, con barra finale. */
  routes: { catalog: Pair; prices: Pair; attractions?: Pair; operators: Pair; guides: Pair };
  /** Filtro → pagina dedicata, se il sito ce l’ha (es. tramonto, vela, partenza-stintino). */
  filterPages: Record<string, Pair>;
  /** Voci «Tipi di gita» del menu; compaiono solo quelle con almeno un tour. */
  menuTypes: { filter: string; label: Pair }[];
  /** Pagine per tipo elencate in fondo al catalogo. */
  categories: { label: Pair; path: Pair }[];
  /** Cerchi «Luoghi e idee» sotto la ricerca; foto in public/images. */
  stories: { filter: string; photo: string }[];
  /** Riquadri «Che gita cerchi?»; photo è l’indice del tour che dà la foto. */
  kinds: { key: string; title: Pair; photo: number }[];
  homePlaces: string[];
  /** Disegno indicativo della costa: percorso SVG 400×200 e punti di partenza in percentuale. */
  coast: { path: string; spots: Record<string, [number, number]>; shortNames: Record<string, string> };
  /** Nome del porto quando un tour ne ha più di uno. */
  departureNames?: Record<string, string>;
  /** Parole dei dati da tradurre (tipi di barca, porti). */
  words: Record<string, string>;
  englishPlaces: Record<string, { name: string; type: string; line: string; path: string }>;
  shortPlaceNames: Record<string, Pair>;
  /** Stesso ordine delle guide in site.json. */
  englishGuides: { title: string; path: string; summary?: Pair }[];
  /** Lato dell’etichetta sulla mappa per ogni luogo. */
  mapSides: Record<string, string>;
  /** Schede approfondite per id tour. */
  tourSheets: Record<number, { advice?: Pair; description?: Pair; included: Pair[]; meeting: Pair; know: Pair[] }>;
  /** Testo sotto la home: paragrafi separati da riga vuota, titoli con ## e ###, link [testo](/percorso/). */
  homeText: Pair;
  /** Foto del consigliere in public/images, facoltativa. */
  helperPhoto?: string;
  /** Titolo e H1 attesi in home, per i controlli di build. */
  homeSeo: { title: Pair; h1: Pair };
}
