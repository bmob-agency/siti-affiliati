import config, { pick, route } from '@/lib/config';
import { useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from 'react';
import { places } from '@/lib/tours';
import { base, homeHref as homePath, isEnglish, page } from '@/lib/lang';

/**
 * Le viste vivono nell'hash (#mappa, #escursioni=tramonto; in inglese #tours=tramonto), così il tasto indietro
 * del telefono funziona e non servono regole sul server.
 */
export type View =
  | { name: 'esplora' }
  | { name: 'gite'; filter: string }
  | { name: 'filtri'; keys: string[]; query?: string }
  | { name: 'cerca'; query: string }
  | { name: 'mappa' }
  | { name: 'salvati' }
  | { name: 'guide' };

/** Selezioni che nel sito hanno una pagina propria: si apre quella, non il filtro. */
const ownPage: Record<string, string> = {
  tutte: route(config.routes.catalog),
  ...Object.fromEntries(Object.entries(config.filterPages).map(([key, pair]) => [key, page(pair[0], pair[1])])),
  // I luoghi hanno ognuno la sua scheda.
  ...Object.fromEntries(places.filter((p) => p.path).map((p) => [`luogo-${p.key}`, p.path])),
};
const filterHash = `#${isEnglish ? 'tours' : 'escursioni'}=`;
const catalogPage = route(config.routes.catalog);
export const toFilter = (key: string) => ownPage[key] ?? `${catalogPage}${filterHash}${key}`;
export const toFilterSelection = (keys: string[], query = '') =>
  keys.length || query
    ? `#filtri=${keys.join(',')}${query ? `&q=${encodeURIComponent(query)}` : ''}`
    : `${filterHash}tutte`;
export const toSearch = (query: string) => `#cerca=${encodeURIComponent(query)}`;

const listeners = new Set<() => void>();

// I vecchi indirizzi del filtro portano alla pagina.
function redirect() {
  if (window.location.pathname !== homePath) return;
  const hash = window.location.hash;
  if (hash === '#esperienze' || hash === '#tours') {
    window.history.replaceState(null, '', catalogPage);
    return;
  }
  if (/^#(filtri|cerca)=/.test(hash)) {
    window.history.replaceState(null, '', `${catalogPage}${hash}`);
    return;
  }
  const match = hash.match(/^#(escursioni|tours|gite)=(.*)$/);
  if (!match) return;
  const target = ownPage[match[2]];
  if (target) window.history.replaceState(null, '', target);
  else if (match[2]) window.history.replaceState(null, '', `${catalogPage}${hash}`);
}
redirect();
const emit = () => listeners.forEach((fn) => fn());
window.addEventListener('hashchange', () => {
  redirect();
  emit();
});
window.addEventListener('popstate', emit);

// I link interni cambiano pagina senza ricaricare; il cambio lingua invece ricarica.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const link = (event.target as Element).closest?.('a');
  if (!link || link.target || link.hasAttribute('data-full') || !link.getAttribute('href')) return;
  const url = new URL(link.href);
  if (url.origin !== window.location.origin || !url.pathname.startsWith(base)) return;
  if (url.pathname.startsWith(`${base}en/`) !== isEnglish) return;
  // Ancora nella stessa pagina (indice, domande): si scorre e basta.
  if (url.pathname === window.location.pathname && url.hash && !url.hash.includes('=') && `${url.pathname}` !== homePath) {
    event.preventDefault();
    document.getElementById(url.hash.slice(1))?.scrollIntoView();
    return;
  }
  // I vecchi collegamenti al catalogo ora portano alla pagina dedicata.
  if (url.pathname === homePath) {
    if (url.hash === '#esperienze' || url.hash === '#tours') {
      url.pathname = catalogPage;
      url.hash = '';
    } else if (url.hash === '#partenza') url.hash = '#mappa';
  }
  event.preventDefault();
  if (url.href !== window.location.href) {
    window.history.pushState(null, '', url.href);
  } else window.scrollTo(0, 0);
  emit();
});

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useLocation = () => useSyncExternalStore(subscribe, () => window.location.pathname, () => window.location.pathname);

function parse(hash: string): View {
  const [name, value = ''] = hash.slice(1).split('=');
  if (name === 'mappa' || name === 'salvati' || name === 'guide') return { name };
  if (name === 'filtri') {
    const [keys, ...queryParts] = value.split('&');
    const query = new URLSearchParams(queryParts.join('&')).get('q') ?? '';
    return {
      name,
      keys: keys.split(',').filter(Boolean),
      ...(query ? { query } : {}),
    };
  }
  // «gite=» è il vecchio nome: resta valido per i link già salvati.
  if ((name === 'escursioni' || name === 'tours' || name === 'gite') && value) return { name: 'gite', filter: value };
  if (name === 'cerca' && value) {
    try {
      return { name, query: decodeURIComponent(value) };
    } catch {
      return { name: 'esplora' };
    }
  }
  return { name: 'esplora' };
}

export function useView() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => window.location.hash);
  const path = useLocation();

  // Voce nuova: si parte dall'alto. Tornando indietro: si ritrova il punto.
  useLayoutEffect(() => {
    const y = (window.history.state as { y?: number } | null)?.y;
    window.scrollTo(0, y ?? 0);
  }, [hash, path]);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        window.history.replaceState({ y: window.scrollY }, '');
      }, 150);
    };
    const cancel = () => window.clearTimeout(timer);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', cancel);
    listeners.add(cancel);
    return () => {
      cancel();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', cancel);
      listeners.delete(cancel);
    };
  }, []);

  return useMemo(() => parse(hash), [hash]);
}
