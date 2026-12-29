export type MeetingPlacePrecision = "address" | "area" | "variable";

export interface MeetingPlaceTour {
  title: string;
  activityUrl: string;
  /** Indirizzo o struttura riportata nella scheda, quando differisce tra i tour dello stesso luogo. */
  spot?: string;
  /** Link a una pagina del sito (es. scheda di un luogo): stessa scheda, senza attributi affiliati. */
  internal?: boolean;
}

/** Un luogo fisico d'imbarco con i tour che si ritrovano lì. */
export interface MeetingPlace {
  id: string;
  name: string;
  address: string | null;
  latitude?: number;
  longitude?: number;
  precision: MeetingPlacePrecision;
  tours: readonly MeetingPlaceTour[];
  /** Località di partenza usata per raggruppare l'elenco. */
  group?: string;
  /** Distanze già formattate da luoghi di riferimento (aeroporto, porti, stazione). */
  distances?: readonly { label: string; text: string }[];
}

export interface MeetingPointSummaryTable {
  caption: string;
  columns: readonly string[];
  rows: readonly { cells: readonly string[]; href?: string }[];
  note?: string;
}

export interface TourMeetingPointMapProps {
  title: string;
  intro: string;
  ariaLabel: string;
  loadingLabel: string;
  errorLabel: string;
  addressesLabel?: string;
  addressLabel: string;
  areaNote: string;
  variableLabel: string;
  toursLabel: string;
  reportMapIssueLabel: string;
  distancesLabel?: string;
  distanceNote?: string;
  summary?: MeetingPointSummaryTable;
  /** Mostra l'elenco aperto invece che compresso (utile nelle pagine di località). */
  addressesOpen?: boolean;
  /** Mostra l'elenco dei punti d'imbarco sotto la mappa (predefinito true). */
  showList?: boolean;
  /** Livello del titolo della sezione mappa. */
  headingLevel?: 2 | 3;
  places: readonly MeetingPlace[];
}
