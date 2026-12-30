import config, { pick, route } from '@/lib/config';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Anchor, ArrowLeft, ArrowRight, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  FaqList,
  GuideList,
  OperatorList,
  PhotoTile,
  PlaceGrid,
  Row,
  Section,
} from '@/components/bits';
import { HomeText } from '@/components/home-text';
import { FilterDialog } from '@/components/filter-dialog';
import { TourCard, TourTile } from '@/components/tour-card';
import { CatalogEditorial } from '@/components/catalog-editorial';
import { usePageData } from '@/pages/content';
import { toFilter, toFilterSelection, toSearch, type View } from '@/hooks/use-view';
import {
  countTours,
  departures,
  euro,
  findFilter,
  image,
  isGroup,
  places,
  priceFacts,
  searchTours,
  stories,
  tours,
  filterGroups,
  toursForFilters,
  toursFor,
  type Tour,
} from '@/lib/tours';
import { homeHref, page, t as tr } from '@/lib/lang';

function SearchBar({ query, catalogPage = false }: { query: string; catalogPage?: boolean }) {
  const [text, setText] = useState(query);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setText(query), [query]);

  const close = () => {
    setOpen(false);
    input.current?.blur();
  };
  const submit = () => {
    const value = text.trim();
    if (value && !catalogPage) {
      window.location.assign(`${route(config.routes.catalog)}${toSearch(value)}`);
    } else {
      window.location.hash = value ? toSearch(value) : '#esplora';
    }
    close();
  };
  const found = text.trim() ? searchTours(text).length : 0;

  return (
    <form
      role="search"
      className="relative z-20"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground"
      />
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={tr('Cerca un’escursione', 'Search boat tours')}
        placeholder={tr('Cerca per barca, esperienza o luogo', 'Search by boat, experience or place')}
        data-testid="input-search"
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        className={`${catalogPage ? 'h-11' : 'h-14'} w-full rounded-full bg-card pl-12 pr-12 text-base shadow-soft placeholder:text-muted-foreground`}
      />
      {text && (
        <button
          type="button"
          aria-label={tr('Cancella la ricerca', 'Clear search')}
          data-testid="button-clear-search"
          onClick={() => {
            setText('');
            if (query) window.location.hash = '#esplora';
            input.current?.focus();
          }}
          className={`absolute right-1.5 grid size-11 place-items-center rounded-full ${catalogPage ? 'top-0' : 'top-1.5'}`}
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
      {open && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full mt-2 rounded-3xl bg-card p-4 shadow-pin"
        >
          {text.trim() ? (
            <button
              type="submit"
              data-testid="button-submit-search"
              className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-bold"
            >
              {found ? `${tr('Vedi', 'See')} ${countTours(found)}` : tr('Nessun risultato per ora', 'No results yet')}
              <ArrowRight aria-hidden className="size-4 text-primary" />
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              {['tramonto', 'mezza-giornata', 'giornata-intera'].map((key) => (
                <a
                  key={key}
                  href={toFilter(key)}
                  onClick={close}
                  data-testid={`link-suggestion-${key}`}
                  className="flex min-h-11 items-center rounded-full bg-accent px-4 text-[15px] font-semibold text-accent-foreground"
                >
                  {findFilter(key)?.title}
                </a>
              ))}
            </div>
          )}
          <p className="mt-2 text-sm text-muted-foreground">
            {tr('Puoi scrivere anche “pranzo”, “catamarano” o un luogo. Le date libere sono nella pagina di ogni tour.', 'You can also type “lunch”, “catamaran” or a place. Available dates are on each tour page.')}
          </p>
        </div>
      )}
    </form>
  );
}

function FinderCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid="button-open-finder"
      className="finder-card press flex w-full items-center gap-3 rounded-3xl px-4 py-4 text-left text-background"
    >
      {config.helperPhoto && <img src={image(config.helperPhoto)} alt="" width="56" height="56" loading="lazy" decoding="async" className="size-14 shrink-0 rounded-full border-2 border-card object-cover" />}
      <span className="flex-1">
        <span className="block text-lg font-extrabold">{tr('Indeciso? Ti aiuto io', 'Not sure? Let me help')}</span>
        <span className="text-[15px] font-medium">{tr('3 tocchi e ti consiglio la gita', '3 taps and I suggest your trip')}</span>
      </span>
      <ArrowRight aria-hidden className="size-6 shrink-0" />
    </button>
  );
}

/** `own`: elenco completo o di una partenza, pagina a sé con il ritorno alla home. */
function Results({ list, title, subtitle, own = false, showBack = own, backHref = '#esplora', catalogToolbar = false, children }: { list: Tour[]; title: string; subtitle?: string; own?: boolean; showBack?: boolean; backHref?: string; catalogToolbar?: boolean; children?: ReactNode }) {
  const Heading = own ? 'h1' : 'h2';
  const [sort, setSort] = useState('recensioni');
  const sorted =
    sort === 'prezzo'
      ? [...list].sort(
          (a, b) => Number(isGroup(a)) - Number(isGroup(b)) || a.amount - b.amount,
        )
      : [...list].sort((a, b) => b.reviewCount - a.reviewCount);

  return (
    <section>
      {own && showBack && (
        <a
          href={backHref}
          data-testid="link-back-home"
          className="mb-2 inline-flex min-h-11 items-center gap-1.5 font-bold text-accent-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" /> Home
        </a>
      )}
      <div className={`${catalogToolbar ? 'mb-2' : 'mb-4'} flex flex-wrap items-end justify-between gap-x-6 gap-y-2`}>
        <div>
          <Heading className={`${catalogToolbar ? 'pr-12 md:pr-0' : ''} text-[1.5rem] font-extrabold tracking-tight md:text-[2rem]`}>{title}</Heading>
          {!catalogToolbar && (
            <p role="status" className="text-muted-foreground" data-testid="text-result-count">
              {countTours(list.length)}
            </p>
          )}
          {subtitle && (
            <p className="mt-1 text-sm font-semibold text-accent-foreground" data-testid="text-filter-summary">
              {subtitle}
            </p>
          )}
        </div>
        {!own && (
          <a
            href="#esplora"
            data-testid="link-reset-filter"
            className="flex min-h-11 items-center gap-1.5 font-bold text-accent-foreground"
          >
            <X aria-hidden className="size-4" /> {tr('Togli filtro', 'Remove filter')}
          </a>
        )}
      </div>

      {children}

      {catalogToolbar ? (
          <div
            className="mb-3 mt-2 flex items-center justify-between gap-3"
            data-testid="catalog-results-toolbar"
          >
            <p role="status" className="text-sm font-semibold" data-testid="text-result-count">
              {tr(
                `${list.length} ${list.length === 1 ? 'risultato' : 'risultati'}`,
                `${list.length} ${list.length === 1 ? 'result' : 'results'}`,
              )}
            </p>
            {list.length > 1 && (
              <label className="flex shrink-0 items-center gap-2 text-[13px] text-muted-foreground">
                {tr('Ordina per:', 'Sort by:')}
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  data-testid="select-sort"
                  className="h-9 rounded-full border border-input bg-card px-3 text-sm font-semibold text-foreground"
                >
                  <option value="recensioni">{tr('Più recensiti', 'Most reviewed')}</option>
                  <option value="prezzo">{tr('Prezzo più basso', 'Lowest price')}</option>
                </select>
              </label>
            )}
          </div>
      ) : list.length > 1 ? (
          <label className="mb-4 flex items-center gap-2 text-[13px]">
            {tr('Ordina per', 'Sort by')}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              data-testid="select-sort"
              className="h-10 rounded-full border border-input bg-card px-3 text-sm font-semibold"
            >
              <option value="recensioni">{tr('più recensite', 'most reviewed')}</option>
              <option value="prezzo">{tr('prezzo più basso', 'lowest price')}</option>
            </select>
          </label>
      ) : null}

      {list.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((t) => (
            <TourCard key={t.id} tour={t} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-card p-7 shadow-soft">
          <p className="text-lg font-bold">{tr('Qui non abbiamo trovato niente.', 'We found nothing here.')}</p>
          <p className="mt-1 text-muted-foreground">
            {tr('Prova una parola sola, come “tramonto” o “vela”. Le date non si possono cercare qui: quelle libere sono nella pagina di ogni tour.', 'Try a single word, such as “sunset” or “sailing”. You cannot search by date here: availability is on each tour page.')}
          </p>
          <a
            href={toFilter('tutte')}
            data-testid="link-empty-all"
            className="press mt-5 inline-flex min-h-12 items-center rounded-full bg-secondary px-6 font-bold text-secondary-foreground"
          >
            {tr(`Vedi tutte le ${tours.length} escursioni`, `See all ${tours.length} boat tours`)}
          </a>
        </div>
      )}
    </section>
  );
}

function BigCards({ filter }: { filter: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {toursFor(filter)
        .slice(0, 3)
        .map((t, i) => (
          <TourCard
            key={t.id}
            tour={t}
            className={i === 1 ? 'max-md:hidden' : i === 2 ? 'max-lg:hidden' : ''}
          />
        ))}
    </div>
  );
}

/** Disegno indicativo della costa, con i punti di partenza. */
function CoastSketch() {
  const { spots, path, shortNames } = config.coast;
  return (
    <div className="relative h-44 overflow-hidden rounded-3xl bg-sea md:h-full md:min-h-60">
      <svg
        aria-hidden
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          className="fill-land"
          d={path}
        />
      </svg>
      {departures
        .filter((d) => spots[d.key])
        .map((d) => (
          <span
            key={d.key}
            aria-hidden="true"
            className={`absolute flex min-h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-card px-3 text-[13px] font-bold shadow-pin `}
            style={{ left: `${spots[d.key][0]}%`, top: `${spots[d.key][1]}%` }}
          >
            <MapPin aria-hidden className="size-3.5 text-primary" />
            {shortNames[d.key] ?? d.name}
          </span>
        ))}
      <span className="absolute bottom-2 left-3 text-xs text-foreground/75">
        {tr('Disegno indicativo', 'Sketch, not to scale')}
      </span>
    </div>
  );
}

function Feed({
  onOpenFinder,
  onOpenFilters,
}: {
  onOpenFinder: () => void;
  onOpenFilters: () => void;
}) {
  const kinds = config.kinds.map((k) => ({ ...k, title: pick(k.title) }));
  const prices = [
    { label: tr('Più economico', 'Cheapest'), value: priceFacts.lowest, note: tr('a persona', 'per person') },
    { label: tr('Prezzo tipico', 'Typical price'), value: priceFacts.typical, note: tr('a persona', 'per person') },
    { label: tr('Barca privata da', 'Private boat from'), value: priceFacts.group, note: tr('per tutto il gruppo', 'for the whole group') },
  ];

  return (
    <div className="space-y-9 md:space-y-16">
      <Section title={tr('Al tramonto', 'At sunset')} href={toFilter('tramonto')} more={tr('Tutti', 'All')}>
        <BigCards filter="tramonto" />
      </Section>

      <div className="lg:hidden">
        <FinderCard onOpen={onOpenFinder} />
      </div>

      <Section title={tr('Mezza giornata', 'Half day')} href={toFilter('mezza-giornata')} more={tr('Tutti', 'All')}>
        <div className="swipe -mx-4 scroll-px-4 gap-3 px-4 pb-1 md:-mx-8 md:scroll-px-8 md:gap-5 md:px-8">
          {toursFor('mezza-giornata').map((t) => (
            <TourTile key={t.id} tour={t} />
          ))}
        </div>
      </Section>

      <Section title={tr('Giornata intera', 'Full day')} href={toFilter('giornata-intera')} more={tr('Tutti', 'All')}>
        <BigCards filter="giornata-intera" />
        <a
          href={toFilter('tutte')}
          data-testid="link-all-tours"
          className="press mx-auto mt-5 grid min-h-14 place-items-center rounded-full bg-secondary px-8 font-bold text-secondary-foreground md:mt-8 md:w-fit"
        >
          {tr(`Vedi tutte le ${tours.length} escursioni`, `See all ${tours.length} boat tours`)}
        </a>
      </Section>

      <Section title={tr('Quanto costa', 'What it costs')} href={route(config.routes.prices)} more={tr('Tutti i prezzi', 'All prices')}>
        <dl className="grid grid-cols-3 gap-2.5 md:gap-5">
          {prices.map(
            (p) =>
              p.value !== null && (
                <div
                  key={p.label}
                  className="flex flex-col rounded-2xl bg-card px-1.5 py-3.5 text-center shadow-soft md:py-6"
                >
                  <dt className="text-xs text-muted-foreground md:text-base">{p.label}</dt>
                  <dd className="mt-0.5">
                    <span className="block text-[1.35rem] font-extrabold tracking-tight md:text-4xl">
                      {euro(p.value)}
                    </span>
                    <span className="block text-xs leading-tight text-muted-foreground md:text-base">
                      {p.note}
                    </span>
                  </dd>
                </div>
              ),
          )}
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">
          {tr('Prezzo tipico: metà delle gite a persona costa meno, metà costa di più.', 'Typical price: half of the per-person tours cost less, half cost more.')}
        </p>
      </Section>

      {places.length > 0 && (
        <Section title={tr('Cosa vedere', 'What to see')} href={config.routes.attractions && route(config.routes.attractions)} more={tr('Vedi tutte', 'See all')}>
          <PlaceGrid
            prefix="link-place"
            list={config.homePlaces.flatMap((key) => places.filter((p) => p.key === key))}
          />
        </Section>
      )}

      <Section title={tr('Che gita cerchi?', 'What kind of trip?')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {kinds.map((k) => {
            const list = toursFor(k.key);
            const cover = list[k.photo] ?? list[0];
            return (
              cover && (
                <PhotoTile
                  key={k.key}
                  href={toFilter(k.key)}
                  photo={cover.photo}
                  title={k.title}
                  note={countTours(list.length)}
                  testId={`link-kind-${k.key}`}
                />
              )
            );
          })}
        </div>
      </Section>

      <Section title={tr('Da dove si parte', 'Where you leave from')} href="#mappa" more={tr('Mappa', 'Map')}>
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          <CoastSketch />
          <div className="rounded-3xl bg-card px-4 shadow-soft">
            {departures.map((d) => (
              <Row
                key={d.key}
                href={toFilter(`partenza-${d.key}`)}
                badge={<Anchor className="size-5" />}
                title={tr(`Partenze da ${d.name}`, `Departures from ${d.name}`)}
                note={`${countTours(d.count)} · ${d.price}`}
                testId={`link-departure-${d.key}`}
              />
            ))}
          </div>
        </div>
      </Section>

      <div className="grid gap-9 md:grid-cols-2 md:gap-8">
        <Section title={tr('Con chi andare', 'Who to sail with')} href={route(config.routes.operators)} more={tr('Confronta', 'Compare')}>
          <OperatorList />
        </Section>
        <Section title={tr('Prima di partire', 'Before you go')} href={route(config.routes.guides)} more={tr('Guide', 'Guides')}>
          <GuideList />
        </Section>
      </div>

      <div className="grid gap-9 md:grid-cols-[1.4fr_1fr] md:items-start md:gap-8">
        <Section title={tr('Domande frequenti', 'FAQs')}>
          <FaqList />
        </Section>
        {/* Il consiglio della guida: stesso questionario, con la voce di una persona del posto. */}
        <section className="rounded-3xl bg-accent p-5 md:mt-14 md:p-7">
          <div className="flex items-center gap-4">
            {config.helperPhoto && <img src={image(config.helperPhoto)} alt="" width="80" height="80" loading="lazy" className="size-20 shrink-0 rounded-full border-4 border-card object-cover shadow-soft" />}
            <h2 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">
              {tr('Indeciso? Ti aiuto io', 'Not sure? Let me help')}
            </h2>
          </div>
          <div className="relative mt-5 rounded-3xl bg-card p-5 text-[17px] leading-relaxed shadow-soft">
            <span aria-hidden className="absolute -top-2 left-8 size-4 rotate-45 bg-card" />
            <p>
              {tr('Dimmi cosa cerchi: in 3 tocchi ti consiglio la gita.', 'Tell me what you fancy: 3 taps and I will suggest your trip.')}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFinder}
            data-testid="button-open-finder-bottom"
            className="press mt-5 min-h-12 w-full rounded-full bg-accent-foreground px-6 font-bold text-background"
          >
            {tr('Fatti consigliare', 'Get my advice')}
          </button>
        </section>
      </div>

      <HomeText />
    </div>
  );
}

export function Explore({ view, onOpenFinder, catalogPage = false }: { view: View; onOpenFinder: () => void; catalogPage?: boolean }) {
  const catalogData = usePageData(catalogPage ? pick(config.routes.catalog) : null);
  const query = view.name === 'cerca' || view.name === 'filtri' ? view.query ?? '' : '';
  const active = view.name === 'gite' ? view.filter : '';
  const selected = view.name === 'filtri'
    ? view.keys
    : view.name === 'gite' && !['tutte'].includes(view.filter)
      ? [view.filter]
      : [];
  const showAll = active === 'tutte';
  const home = !catalogPage && !query && (!active || showAll) && view.name !== 'filtri';
  const filter = findFilter(active);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchBase = query ? searchTours(query) : tours;
  const departureGroup = filterGroups.find((group) => group.key === 'departure');
  const activeTours = selected.length
    ? toursForFilters(selected, searchBase)
    : view.name === 'gite'
      ? toursFor(active)
      : searchBase;
  const filterSummary = filterGroups
    .map((group) => {
      const labels = group.options
        .filter((option) => selected.includes(option.key))
        .map((option) => option.label);
      if (!labels.length) return '';
      return `${group.title}: ${labels.join(tr(' o ', ' or '))}`;
    })
    .filter(Boolean)
    .join(' · ');

  const shortcuts = (
    <>
      <p className={`mt-4 text-sm font-bold text-muted-foreground ${home ? 'lg:mt-9' : ''}`}>
        {tr('Luoghi e idee', 'Places and ideas')}
      </p>
      <nav
        aria-label={tr('Idee veloci', 'Quick ideas')}
        className="swipe -mx-4 mt-1 scroll-px-4 gap-3 px-4 py-1 md:-mx-8 md:scroll-px-8 md:gap-7 md:px-8"
      >
        {stories.map(({ filter: f, photo }) => {
          const on = selected.includes(f.key) || active === f.key;
          return (
            <a
              key={f.key}
              href={on ? '#esplora' : toFilter(f.key)}
              aria-current={on ? 'true' : undefined}
              data-testid={`link-story-${f.key}`}
              className="press w-[4.75rem] text-center md:w-24"
            >
              <span
                className={`block aspect-square rounded-full border-[3px] p-[3px] ${on ? 'border-foreground' : 'border-primary'}`}
              >
                <img
                  src={image(photo)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full rounded-full bg-sea object-cover"
                />
              </span>
              <span className={`mt-1.5 block whitespace-nowrap text-[13px] ${on ? 'font-bold' : ''}`}>
                {f.label}
              </span>
            </a>
          );
        })}
      </nav>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={filtersOpen}
          data-testid="button-open-filters"
          onClick={() => setFiltersOpen(true)}
          className={`press inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-bold ${selected.length ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card'}`}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {tr('Filtri', 'Filters')}
          {selected.length > 0 && (
            <span className="grid size-6 place-items-center rounded-full bg-accent-foreground text-xs text-background">
              {selected.length}
            </span>
          )}
        </button>
        {selected.map((key) => {
          const choice = findFilter(key);
          return choice ? (
            <span key={key} className="rounded-full bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground">
              {choice.label}
            </span>
          ) : null;
        })}
      </div>
    </>
  );

  const dialog = (
    <FilterDialog
      open={filtersOpen}
      selectedKeys={selected}
      baseTours={searchBase}
      hiddenGroups={[]}
      onClose={() => setFiltersOpen(false)}
      onApply={(keys) => {
        setFiltersOpen(false);
        if (!catalogPage) {
          const selection = keys.length || query ? toFilterSelection(keys, query) : '';
          window.location.assign(`${route(config.routes.catalog)}${selection}`);
        } else {
          window.location.hash = keys.length || query ? toFilterSelection(keys, query) : '';
        }
      }}
    />
  );

  if (catalogPage) {
    const catalogTitle = pick(config.catalogTitle);
    const catalogCrumb = tr('Confronta tutti i tour', 'Compare all trips');
    const summary = query ? `${tr('Ricerca', 'Search')}: “${query}”` : undefined;
    return (
      <>
        <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <a href={homeHref} className="font-semibold text-accent-foreground">{tr('Home', 'Home')}</a>
          <span aria-hidden>›</span>
          <span aria-current="page">{catalogCrumb}</span>
        </nav>
        <Results
          key={`${query}-${selected.join(',')}-${active}`}
          own
          showBack={false}
          catalogToolbar
          backHref={homeHref}
          list={activeTours}
          title={catalogTitle}
          subtitle={summary}
        >
          <div className="md:flex md:items-center md:gap-3">
            <div className="md:w-[23rem] md:shrink-0">
              <SearchBar query={query} catalogPage />
            </div>
            <div className="mt-2 flex min-w-0 flex-1 items-center gap-2 md:mt-0" data-testid="catalog-filter-row">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={filtersOpen}
                data-testid="button-open-filters"
                onClick={() => setFiltersOpen(true)}
                aria-label={tr('Filtri', 'Filters')}
                className={`press relative grid size-9 shrink-0 place-items-center rounded-full border ${selected.length ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card'}`}
              >
                <SlidersHorizontal aria-hidden className="size-4" />
                {selected.length > 0 && (
                  <span data-testid="filter-count-badge" className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent-foreground text-[10px] text-background">
                    {selected.length}
                  </span>
                )}
              </button>
              <nav
                aria-label={tr('Filtra per partenza', 'Filter by departure')}
                data-testid="catalog-departures"
                className="swipe min-w-0 flex-1 gap-2 py-1"
              >
                {departureGroup?.options.map((option) => {
                  const on = selected.includes(option.key);
                  const unavailable = !on && toursForFilters([...selected, option.key], searchBase).length === 0;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={on}
                      disabled={unavailable}
                      aria-disabled={unavailable}
                      data-testid={`button-catalog-departure-${option.key}`}
                      onClick={() => {
                        const next = on
                          ? selected.filter((key) => key !== option.key)
                          : [...selected, option.key];
                        window.location.hash = next.length || query ? toFilterSelection(next, query) : '';
                      }}
                      className={`press min-h-9 shrink-0 rounded-full border px-3 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'border-foreground bg-secondary text-secondary-foreground' : 'border-border bg-card'}`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            {dialog}
          </div>
        </Results>
        <CatalogEditorial />
        {catalogData?.catalogIntroHtml && (
          <section
            id="catalog-intro"
            className="wrap mb-10 mt-8"
            aria-label={tr('Informazioni per confrontare i tour', 'Information for comparing trips')}
          >
            <div
              className="max-w-none text-sm leading-relaxed text-muted-foreground md:text-base"
              data-testid="catalog-intro"
              dangerouslySetInnerHTML={{ __html: catalogData.catalogIntroHtml }}
            />
          </section>
        )}
      </>
    );
  }

  if (active.startsWith('partenza-') && filter) {
    return (
      <>
        <Results key={active} own list={activeTours} title={filter.title}>
          <div className="mb-5 mt-1">{shortcuts}</div>
        </Results>
        {dialog}
      </>
    );
  }

  if (view.name === 'filtri') {
    return (
      <>
        <Results
          own
          list={activeTours}
          title={tr('Escursioni filtrate', 'Filtered boat tours')}
          subtitle={filterSummary}
        >
          <div className="mb-5 mt-1">{shortcuts}</div>
        </Results>
        {dialog}
      </>
    );
  }

  return (
    <>
      <header>
        <h1
          className={`mb-4 text-[2.1rem] font-extrabold leading-[0.98] tracking-[-0.03em] ${home ? 'pr-14 md:pr-0 md:text-[2.75rem]' : ''}`}
        >
          {pick(config.homeTitle)}{' '}
          <span className="text-primary">{pick(config.homeTitleAccent)}</span>
        </h1>
        <div className={home ? 'lg:grid lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-4' : 'lg:max-w-2xl'}>
          <SearchBar query={query} />
          {home && (
            <div className="hidden lg:block">
              <FinderCard onOpen={onOpenFinder} />
            </div>
          )}
        </div>
      </header>

      {shortcuts}
      {dialog}

      <div className="mt-8 md:mt-12">
        {home ? (
          <Feed
            onOpenFinder={onOpenFinder}
            onOpenFilters={() => setFiltersOpen(true)}
          />
        ) : query ? (
          <Results key={query} list={activeTours} title={`“${query}”`} />
        ) : (
          <Results key={`${active}-${selected.join(',')}`} list={activeTours} title={filter?.title ?? tr('Filtro non trovato', 'Filter not found')} />
        )}
      </div>
    </>
  );
}
