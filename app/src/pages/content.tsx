import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@/content.css';
import { PlaceGrid } from '@/components/bits';
import { FilterDialog } from '@/components/filter-dialog';
import { TourCard } from '@/components/tour-card';
import { base, homeHref, t as tr } from '@/lib/lang';
import {
  countTours,
  filterGroups,
  isGroup,
  places as allPlaces,
  searchTours,
  tours,
  toursForFilters,
  type Tour,
} from '@/lib/tours';

interface GridData {
  cards: { id: number; tags: string[] }[];
  filterable: boolean;
}
interface PageData {
  title: string;
  html: string;
  catalogIntroHtml?: string;
  grids: GridData[];
  drill: { keys: string[]; card: { id: number } }[];
}

const byId = (id: number) => tours.find((tour) => tour.id === id);
const slug = (route: string) => route.replace(/^\/|\/$/g, '').replaceAll('/', '__') || 'home';
const cache = new Map<string, PageData>();
const withBase = (data: PageData): PageData => ({
  ...data,
  html: data.html.replaceAll('%BASE%', base),
  catalogIntroHtml: data.catalogIntroHtml?.replaceAll('%BASE%', base),
});

/** Testi già dentro la pagina (sito pubblicato): la prima schermata non aspetta nessun file. */
export function primePage(route: string, data: PageData) {
  cache.set(route, withBase(data));
}

/** Solo per le pagine consegnate già pronte: le schede tour scritte al posto dei segnaposto. */
export function withTourCards(data: PageData, render: (node: ReactNode) => string): PageData {
  return {
    ...data,
    html: data.html.replace(/<div data-tours="(\d+)"><\/div>/g, (_, i: string) =>
      `<div data-tours="${i}">${render(<Grid grid={data.grids[Number(i)]} />)}</div>`,
    ),
  };
}

function usePage(route: string, enabled = true) {
  const [state, setState] = useState<{ data?: PageData; failed?: boolean }>({ data: cache.get(route) });
  useEffect(() => {
    if (!enabled || cache.has(route)) return;
    fetch(`${base}pages/${slug(route)}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: PageData) => {
        const localized = withBase(data);
        cache.set(route, localized);
        setState({ data: localized });
      })
      .catch(() => setState({ failed: true }));
  }, [route, enabled]);
  return state;
}

export function usePageData(route: string | null) {
  return usePage(route ?? '', Boolean(route)).data;
}

/* Le liste filtrabili condividono ricerca, filtri e ordinamento con il catalogo. */
function Grid({ grid }: { grid: GridData }) {
  const [active, setActive] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('reviews');
  const [all, setAll] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const gridTours = grid.cards.map((card) => byId(card.id)).filter((tour): tour is Tour => !!tour);
  const searchMatches = query.trim() ? new Set(searchTours(query).map((tour) => tour.id)) : null;
  const searchedTours = searchMatches
    ? gridTours.filter((tour) => searchMatches.has(tour.id))
    : gridTours;
  let list = toursForFilters(active, searchedTours);
  if (grid.filterable && sort === 'price') {
    list = [...list].sort((a, b) => Number(isGroup(a)) - Number(isGroup(b)) || a.amount - b.amount);
  }
  if (grid.filterable && sort === 'reviews') {
    list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
  }
  const shown = grid.filterable && !all ? list.slice(0, 8) : list;
  const many = grid.filterable && grid.cards.length > 1;
  const departureOptions = filterGroups.find((group) => group.key === 'departure')?.options
    .filter((option) => searchedTours.some(option.test)) ?? [];

  return (
    <div>
      {many && (
        <>
          <div className="md:flex md:items-center md:gap-3">
          <form
            role="search"
            className="relative mb-2 md:mb-0 md:w-[23rem] md:shrink-0"
            data-testid="content-list-search"
            onSubmit={(event) => event.preventDefault()}
          >
            <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label={tr('Cerca in queste escursioni', 'Search these boat tours')}
              placeholder={tr('Cerca per barca, esperienza o luogo', 'Search by boat, experience or place')}
              data-testid="content-list-search-input"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setAll(false);
              }}
              className="h-11 w-full rounded-full bg-card pl-12 pr-12 text-base shadow-soft placeholder:text-muted-foreground"
            />
            {query && (
              <button
                type="button"
                aria-label={tr('Cancella la ricerca', 'Clear search')}
                data-testid="content-list-clear-search"
                onClick={() => {
                  setQuery('');
                  setAll(false);
                }}
                className="absolute right-1.5 top-0 grid size-11 place-items-center rounded-full"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </form>

          <div className="flex min-w-0 flex-1 items-center gap-2" data-testid="content-list-filter-row">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              aria-label={tr('Filtri', 'Filters')}
              data-testid="content-list-open-filters"
              onClick={() => setFiltersOpen(true)}
              className={`press relative grid size-9 shrink-0 place-items-center rounded-full border ${active.length ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card'}`}
            >
              <SlidersHorizontal aria-hidden className="size-4" />
              {active.length > 0 && (
                <span
                  data-testid="content-list-filter-count"
                  className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent-foreground text-[10px] text-background"
                >
                  {active.length}
                </span>
              )}
            </button>
            <nav
              aria-label={tr('Filtra per partenza', 'Filter by departure')}
              data-testid="content-list-departures"
              className="swipe min-w-0 flex-1 gap-2 py-1"
            >
              {departureOptions.map((option) => {
                const on = active.includes(option.key);
                const unavailable = !on && toursForFilters([...active, option.key], searchedTours).length === 0;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={on}
                    disabled={unavailable}
                    aria-disabled={unavailable}
                    data-testid={`content-list-departure-${option.key}`}
                    onClick={() => {
                      setActive(on ? active.filter((key) => key !== option.key) : [...active, option.key]);
                      setAll(false);
                    }}
                    className={`press min-h-9 shrink-0 rounded-full border px-3 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'border-foreground bg-secondary text-secondary-foreground' : 'border-border bg-card'}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </nav>
          </div>
          </div>
          <FilterDialog
            open={filtersOpen}
            selectedKeys={active}
            baseTours={searchedTours}
            onClose={() => setFiltersOpen(false)}
            onApply={(keys) => {
              setActive(keys);
              setAll(false);
              setFiltersOpen(false);
            }}
          />
          <div
            className="mb-3 mt-2 flex items-center justify-between gap-3"
            data-testid="content-list-results-toolbar"
          >
            <p role="status" className="text-sm font-semibold" data-testid="content-list-result-count">
              {countTours(list.length)}
            </p>
            {list.length > 1 && (
              <label className="flex shrink-0 items-center gap-2 text-[13px] text-muted-foreground">
                {tr('Ordina per:', 'Sort by:')}
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label={tr('Ordina per', 'Sort by')}
                  data-testid="content-list-sort"
                  className="h-9 rounded-full border border-input bg-card px-3 text-sm font-semibold text-foreground"
                >
                  <option value="reviews">{tr('Più recensiti', 'Most reviewed')}</option>
                  <option value="price">{tr('Prezzo più basso', 'Lowest price')}</option>
                </select>
              </label>
            )}
          </div>
          {(active.length > 0 || query) && (
            <div className="-mt-2 mb-3 flex justify-end">
              <button
                type="button"
                data-testid="content-list-reset"
                onClick={() => {
                  setActive([]);
                  setQuery('');
                  setAll(false);
                }}
                className="min-h-9 text-sm font-bold text-accent-foreground"
              >
                {tr('Azzera filtri e ricerca', 'Clear filters and search')}
              </button>
            </div>
          )}
        </>
      )}
      <div className="tour-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </div>
      {!list.length && (
        <p className="rounded-3xl bg-card p-6 shadow-soft">
          {tr('Non ho trovato tour con questa ricerca e questi filtri.', 'No boat tours match this search and these filters.')}
        </p>
      )}
      {list.length > shown.length && (
        <button
          type="button"
          onClick={() => setAll(true)}
          data-testid="button-show-more"
          className="press mx-auto mt-5 block min-h-12 rounded-full bg-secondary px-8 font-bold text-secondary-foreground"
        >
          {tr('Mostra altri tour', 'Show more tours')} ({list.length - shown.length})
        </button>
      )}
    </div>
  );
}

interface Place {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  tours: { title: string; activityUrl: string }[];
}

function PlacesMap({ places }: { places: Place[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current) return;
    const map = L.map(box.current, { scrollWheelZoom: false, maxZoom: 17 });
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    for (const p of places) {
      const popup = document.createElement('div');
      const name = popup.appendChild(document.createElement('strong'));
      name.textContent = p.name;
      for (const item of p.tours) {
        const link = popup.appendChild(document.createElement('a'));
        link.textContent = item.title;
        link.href = item.activityUrl.replace('%BASE%', base);
        link.style.display = 'block';
        link.style.marginTop = '6px';
        if (link.origin !== window.location.origin) {
          link.target = '_blank';
          link.rel = 'sponsored noopener noreferrer';
        }
      }
      L.marker([p.latitude, p.longitude], {
        title: p.name,
        icon: L.divIcon({ className: '', iconSize: [0, 0], html: '<div class="pin"><span class="pin-dot"></span></div>' }),
      })
        .bindPopup(popup, { maxWidth: 240 })
        .addTo(map);
    }
    map.fitBounds(L.latLngBounds(places.map((p) => [p.latitude, p.longitude])), { padding: [40, 40], maxZoom: 14 });
    return () => {
      map.remove();
    };
  }, [places]);
  return <div ref={box} className="app-map content-map" />;
}

type Slot =
  | { kind: 'grid'; node: Element; grid: number }
  | { kind: 'map'; node: Element; places: Place[] }
  | { kind: 'sights'; node: Element; list: typeof allPlaces };

function Body({ data, route }: { data: PageData; route: string }) {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [drill, setDrill] = useState<{ title: string; ids: number[] } | null>(null);
  const html = useMemo(() => ({ __html: data.html }), [data]);

  useLayoutEffect(() => {
    const el = root.current!;
    const found: Slot[] = [...el.querySelectorAll('[data-tours]')].map((node) => ({
      kind: 'grid',
      node,
      grid: Number(node.getAttribute('data-tours')),
    }));
    for (const map of el.querySelectorAll('[data-places]')) {
      const node = document.createElement('div');
      map.insertBefore(node, map.querySelector('.meeting-map-layout'));
      found.push({ kind: 'map', node, places: JSON.parse(map.getAttribute('data-places')!) });
    }
    // Gli elenchi di luoghi copiati dal sito diventano la stessa scheda della home.
    const replaced: HTMLElement[] = [];
    for (const grid of el.querySelectorAll<HTMLElement>('.ds-grid, .related-attractions-grid')) {
      const list = [...grid.querySelectorAll('a[href]')].flatMap((a) =>
        allPlaces.filter((p) => p.path === a.getAttribute('href')),
      );
      if (!list.length || list.length !== grid.children.length) continue;
      const node = document.createElement('div');
      grid.before(node);
      grid.style.display = 'none';
      replaced.push(grid);
      found.push({ kind: 'sights', node, list });
    }
    setSlots(found);
    const y = (window.history.state as { y?: number } | null)?.y;
    const anchor = window.location.hash.slice(1);
    requestAnimationFrame(() => {
      if (y) window.scrollTo(0, y);
      else if (anchor) document.getElementById(anchor)?.scrollIntoView();
    });
    return () => {
      found.forEach((s) => s.kind !== 'grid' && s.node.remove());
      replaced.forEach((grid) => grid.style.removeProperty('display'));
    };
  }, [data, route]);

  useEffect(() => {
    if (drill && !dialog.current?.open) dialog.current?.showModal();
  }, [drill]);

  const onClick = (event: MouseEvent) => {
    const target = event.target as Element;
    const bar = target.closest('[data-show]');
    if (bar) {
      const key = bar.getAttribute('data-show')!;
      setDrill({
        title: bar.getAttribute('data-title') ?? '',
        ids: data.drill.filter((d) => d.keys.includes(key)).map((d) => d.card.id),
      });
    }
    const story = target.closest('[data-story-open]');
    if (story) document.getElementById(story.getAttribute('aria-controls')!)?.closest('dialog')?.showModal();
    if (target.closest('.story-dialog-close') || target.matches('dialog.story-dialog')) target.closest('dialog')?.close();
    const port = target.closest('[data-port-toggle]');
    if (port) port.setAttribute('aria-expanded', String(port.getAttribute('aria-expanded') !== 'true'));
  };

  return (
    <>
      <div ref={root} className="content" onClick={onClick} dangerouslySetInnerHTML={html} />
      {slots.map((slot, i) =>
        createPortal(
          slot.kind === 'grid' ? (
            <Grid grid={data.grids[slot.grid]} />
          ) : slot.kind === 'map' ? (
            <PlacesMap places={slot.places} />
          ) : (
            <PlaceGrid list={slot.list} prefix="link-sight" />
          ),
          slot.node,
          `${route}-${i}`,
        ),
      )}
      {drill && (
        <dialog
          ref={dialog}
          aria-label={drill.title}
          onClose={() => setDrill(null)}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          className="sheet mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-background p-5 text-foreground md:my-auto md:rounded-[2rem]"
        >
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold">{drill.title}</h2>
            <button
              type="button"
              aria-label={tr('Chiudi', 'Close')}
              onClick={() => dialog.current?.close()}
              className="press grid size-11 shrink-0 place-items-center rounded-full bg-card"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="space-y-4">
            {drill.ids.map((id) => {
              const tour = byId(id);
              return tour && <TourCard key={id} tour={tour} />;
            })}
          </div>
        </dialog>
      )}
    </>
  );
}

export function Content({ route }: { route: string }) {
  const { data, failed } = usePage(route);

  useEffect(() => {
    if (!data) return;
    const previous = document.title;
    document.title = data.title;
    return () => {
      document.title = previous;
    };
  }, [data]);

  if (failed) {
    return (
      <div className="rounded-3xl bg-card p-7 shadow-soft">
        <h1 className="text-xl font-extrabold">{tr('Pagina non trovata', 'Page not found')}</h1>
        <a href={homeHref} className="mt-3 inline-block font-bold underline">
          {tr('Torna alla home', 'Back to the home page')}
        </a>
      </div>
    );
  }
  if (!data) {
    return (
      <p role="status" className="py-20 text-center text-muted-foreground">
        {tr('Apro la pagina', 'Loading the page')}
      </p>
    );
  }
  return <Body data={data} route={route} />;
}
