/** La lingua dipende dall'indirizzo: cambiandola la pagina si ricarica. */
export const base = import.meta.env.BASE_URL;
export const isEnglish = window.location.pathname.startsWith(`${base}en/`);
export const lang = isEnglish ? 'en' : 'it';
export const t = (it: string, en: string) => (isEnglish ? en : it);
export const homeHref = isEnglish ? `${base}en/` : base;
export const href = (path: string) => `${base}${path.replace(/^\//, '')}`;
/** Indirizzo di una pagina del sito nella lingua corrente. */
export const page = (it: string, en: string) => href(t(it, en));
