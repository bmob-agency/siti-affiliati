import config from '@/lib/config';
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, Search, X } from 'lucide-react';
import { TourTile } from '@/components/tour-card';
import { euro, places, plain, shortPlace, tours } from '@/lib/tours';
import { t as tr } from '@/lib/lang';

const sides = config.mapSides;
// Con pochi luoghi i segnaposto si vedono tutti: la ricerca coprirebbe solo la mappa.
const showSearch = places.length > 10;

const icon = (key: string, name: string, on: boolean) =>
  L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<div class="pin pin-${sides[key] ?? 'up'} ${on ? 'pin-on' : ''}"><span class="pin-dot"></span><span class="pin-label">${name}</span></div>`,
  });

export default function MapView() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const [selected, setSelected] = useState(places[0].key);
  const [text, setText] = useState('');
  const [tilesFailed, setTilesFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const pins = markers.current;
    const m = L.map(box.current, {
      zoomControl: false,
      zoomSnap: 0.1,
      zoomDelta: 1,
      minZoom: 9,
      maxZoom: 17,
    });
    map.current = m;
    m.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright', zoomInTitle: tr('Ingrandisci', 'Zoom in'), zoomOutTitle: tr('Riduci', 'Zoom out') }).addTo(m);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
      .on('tileerror', () => setTilesFailed(true))
      .on('tileload', () => setTilesFailed(false))
      .addTo(m);
    m.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), {
      paddingTopLeft: [112, showSearch ? 120 : 64],
      paddingBottomRight: [52, 60],
    });
    for (const p of places) {
      pins.set(
        p.key,
        L.marker([p.lat, p.lng], { icon: icon(p.key, shortPlace(p), false) })
          .on('click', () => setSelected(p.key))
          .addTo(m),
      );
    }
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      m.remove();
      pins.clear();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    for (const p of places) {
      const on = p.key === selected;
      const marker = markers.current.get(p.key);
      const focused = marker?.getElement() === document.activeElement;
      marker?.setIcon(icon(p.key, shortPlace(p), on)).setZIndexOffset(on ? 1000 : 0);
      if (focused) marker?.getElement()?.focus();
    }
  }, [selected]);

  const place = places.find((p) => p.key === selected) ?? places[0];
  const list = tours.filter((t) => place.tourIds.includes(t.id));
  const matches = text.trim()
    ? places.filter((p) => plain(`${p.name} ${p.type}`).includes(plain(text.trim())))
    : [];

  const go = (key: string) => {
    const p = places.find((x) => x.key === key);
    if (!p) return;
    setSelected(key);
    setText('');
    map.current?.setView([p.lat, p.lng], 13, {
      animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  };

  return (
    <div className="relative flex h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] flex-col md:h-[calc(100dvh-4.5rem)] md:flex-row-reverse">
      <h1 className="sr-only left-0 top-0">{tr('Mappa dei luoghi', 'Map of places')}</h1>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <div ref={box} data-testid="map-places" className="app-map h-full w-full" />
        </div>
        {showSearch && (
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (matches[0]) go(matches[0].key);
            }}
            className="absolute left-4 right-16 top-4 z-10 md:max-w-sm"
          >
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-4 size-[18px] text-muted-foreground"
            />
            <input
              type="search"
              autoComplete="off"
              aria-label={tr('Cerca un luogo', 'Search a place')}
              placeholder={tr('Cosa vuoi vedere?', 'What do you want to see?')}
              data-testid="input-search-place"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="h-[3.25rem] w-full rounded-full bg-card pl-11 pr-12 text-base shadow-pin placeholder:text-muted-foreground"
            />
            {text && (
              <button
                type="button"
                aria-label={tr('Cancella la ricerca', 'Clear search')}
                data-testid="button-clear-place"
                onClick={() => setText('')}
                className="absolute right-1 top-1 grid size-11 place-items-center rounded-full"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
            {text.trim() && (
              <div className="mt-2 overflow-hidden rounded-3xl bg-card py-2 shadow-pin">
                {matches.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    data-testid={`button-place-${p.key}`}
                    onClick={() => go(p.key)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 px-5 text-left"
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className="text-sm text-muted-foreground">{p.type}</span>
                  </button>
                ))}
                {!matches.length && (
                  <p className="px-5 py-2 text-muted-foreground">
                    {tr('Luogo non trovato. Prova con “cala”, “isola” o “spiaggia”.', 'Place not found. Try “cove”, “island” or “beach”.')}
                  </p>
                )}
              </div>
            )}
          </form>
        )}
        {tilesFailed && (
          <p
            role="status"
            className="absolute bottom-10 left-4 right-4 z-10 rounded-2xl bg-card px-4 py-3 text-sm shadow-pin md:max-w-sm"
          >
            {tr('Lo sfondo della mappa non si carica. I luoghi si possono toccare lo stesso.', 'The map background is not loading. You can still tap the places.')}
          </p>
        )}
      </div>

      <section
        aria-live="polite"
        data-testid="panel-place"
        className="relative z-10 -mt-5 max-h-[52%] shrink-0 overflow-y-auto rounded-t-[1.75rem] bg-background px-4 pb-4 pt-2.5 md:mt-0 md:max-h-none md:w-[25rem] md:rounded-none md:px-6 md:pt-7"
      >
        <span aria-hidden className="mx-auto mb-3 block h-1 w-11 rounded-full bg-input md:hidden" />
        <h2 className="text-[1.3rem] font-extrabold tracking-tight md:text-[1.8rem]">{place.name}</h2>
        <p className="mt-0.5 text-[15px] text-muted-foreground">{place.line}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-[15px]">
            <strong>{tr('da', 'from')} {euro(place.from)}</strong> {tr('a persona', 'per person')}
          </p>
          {place.path && (
          <a
            href={place.path}
            data-testid={`link-place-page-${place.key}`}
            className="flex min-h-11 items-center gap-1 text-[15px] font-bold text-accent-foreground"
          >
            {tr('Scopri il luogo', 'See the place')} <ArrowRight aria-hidden className="size-4" />
          </a>
          )}
        </div>
        <div
          key={place.key}
          className="swipe -mx-4 mt-1 scroll-px-4 gap-3 px-4 md:mx-0 md:mt-3 md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-7 md:overflow-visible md:px-0"
        >
          {list.map((t) => (
            <TourTile key={t.id} tour={t} className="w-40 md:w-auto" />
          ))}
        </div>
      </section>
    </div>
  );
}
