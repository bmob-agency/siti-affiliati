import site from '@site/config';
import type { Pair, SiteConfig } from '../../config';
import { page, t } from './lang';

const config: SiteConfig = site;
export default config;
/** Testo nella lingua corrente. */
export const pick = (pair: Pair) => t(pair[0], pair[1]);
/** Indirizzo di una pagina del sito nella lingua corrente. */
export const route = (pair: Pair) => page(pair[0], pair[1]);
