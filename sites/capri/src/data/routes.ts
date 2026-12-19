import { SITE, departures, themes } from "./capri";
import { path } from "./copy";

export interface Route { it: string; en: string }

export const routes: Route[] = [
  { it: path.home.it, en: path.home.en },
  ...departures.map((d) => ({ it: path.departure.it(d.slugIt), en: path.departure.en(d.slugEn) })),
  ...themes.map((t) => ({ it: path.theme.it(t.slugIt), en: path.theme.en(t.slugEn) })),
];

export const abs = (p: string) => new URL(p, SITE.origin).toString();
