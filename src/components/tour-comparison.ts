export interface TourComparisonItem {
  id: string;
  title: string;
  href?: string;
  departure: string;
  boat: string;
  duration: string;
  areas: readonly string[];
}
