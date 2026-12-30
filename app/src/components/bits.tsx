import config, { pick, route } from '@/lib/config';
import { type ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { checkedOn, departures, faqs, guides, image, operators, places } from '@/lib/tours';
import credits from '@/data/credits.json';
import { base, homeHref, lang, page, t as tr } from '@/lib/lang';
import { toFilter } from '@/hooks/use-view';

export function Section({
  title,
  action,
  href,
  more,
  children,
  className = '',
}: {
  title: string;
  action?: ReactNode;
  href?: string;
  more?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="mb-3 flex items-center justify-between gap-4 md:mb-4">
        <h2 className="text-[1.3rem] font-extrabold tracking-tight md:text-[1.7rem]">{title}</h2>
        {action}
        {href && (
          <a
            href={href}
            aria-label={`${more}: ${title}`}
            data-testid={`link-more-${title.toLowerCase().replace(/\W+/g, '-')}`}
            className="flex min-h-11 shrink-0 items-center gap-1 text-[15px] font-bold text-accent-foreground"
          >
            {more} <ArrowRight aria-hidden className="size-4" />
          </a>
        )}
      </div>
      {children}
    </section>
  );
}

/** Foto con titolo sopra: luoghi, tipi di gita e guide. */
export function PhotoTile({
  href,
  photo,
  title,
  note,
  testId,
  className = 'aspect-[6/5]',
}: {
  href: string;
  photo: string;
  title: string;
  note?: string;
  testId: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      data-testid={testId}
      className={`press relative block overflow-hidden rounded-2xl bg-secondary text-background ${className}`}
    >
      <img
        src={photo}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span className="photo-shade absolute inset-0" />
      <span className="absolute inset-x-0 bottom-0 p-3.5">
        <span className="block text-[17px] font-bold leading-snug">{title}</span>
        {note && <span className="text-sm">{note}</span>}
      </span>
    </a>
  );
}

export function Row({
  href,
  badge,
  title,
  note,
  testId,
}: {
  href: string;
  badge: ReactNode;
  title: string;
  note: string;
  testId: string;
}) {
  return (
    <a
      href={href}
      data-testid={testId}
      className="flex min-h-[4.5rem] items-center gap-4 border-b border-border py-3 last:border-0"
    >
      {badge && (
        <span
          aria-hidden
          // I loghi sono spesso larghi: riquadro bianco, non un cerchio che li taglia.
          className={`grid h-11 shrink-0 place-items-center overflow-hidden ${typeof badge === 'string' ? 'w-11 rounded-full bg-accent font-extrabold text-accent-foreground' : 'w-16 rounded-xl border border-border bg-white'}`}
        >
          {badge}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        <span className="text-sm text-muted-foreground">{note}</span>
      </span>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-primary" />
    </a>
  );
}

export function OperatorList() {
  return (
    <div className="rounded-3xl bg-card px-4 shadow-soft">
      {operators.map((o) => (
        <Row
          key={o.path}
          href={o.path}
          // Il logo è quello usato dal sito; se manca resta solo il nome.
          badge={o.logo && <img src={o.logo} alt="" width={64} height={44} loading="lazy" className="h-9 w-14 object-contain" />}
          title={o.name}
          note={o.meta}
          testId={`link-operator-${o.path.split('/').at(-2)}`}
        />
      ))}
    </div>
  );
}

export function GuideList({
  className = 'grid gap-3',
  magazine = false,
}: {
  className?: string;
  magazine?: boolean;
}) {
  if (magazine && guides.length >= 4) {
    const featured = guides[0];
    const remaining = guides.slice(1, 6);
    return (
      <div className="grid gap-3 md:grid-cols-[1.08fr_.92fr] md:gap-5" data-testid="guide-list-magazine">
        <a
          href={featured.path}
          data-testid={`link-guide-${featured.path.split('/').at(-2)}`}
          className="press group relative block aspect-[5/3] overflow-hidden rounded-2xl bg-secondary text-background md:aspect-auto md:min-h-[22rem]"
        >
          <img
            src={image(featured.image)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="photo-shade absolute inset-0" />
          <span className="absolute inset-x-0 bottom-0 p-4 md:p-6">
            <span className="mb-1 block text-xs font-bold uppercase tracking-[0.12em] text-background/80">
              {tr('In evidenza', 'Featured guide')}
            </span>
            <span className="block max-w-[28ch] text-xl font-extrabold leading-tight md:text-2xl">{featured.title}</span>
          </span>
        </a>
        <div className="grid content-center divide-y divide-border/80 pt-1 md:px-1 md:pt-0">
          {remaining.map((g) => (
            <a
              key={g.path}
              href={g.path}
              data-testid={`link-guide-${g.path.split('/').at(-2)}`}
              className="press group flex items-center gap-3 py-3 first:pt-2 last:pb-2 md:gap-4 md:py-3.5"
            >
              <img
                src={image(g.image)}
                alt=""
                width="96"
                height="72"
                loading="lazy"
                decoding="async"
                className="h-[4.25rem] w-[5.25rem] shrink-0 rounded-xl bg-secondary object-cover md:h-[4.5rem] md:w-24"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-snug md:text-base">{g.title}</span>
                {'summary' in g && g.summary && (
                  <span className="mt-1 block text-[13px] leading-snug text-muted-foreground md:text-sm">
                    {g.summary}
                  </span>
                )}
              </span>
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={magazine ? 'grid gap-3 md:grid-cols-2 md:gap-5' : className}>
      {guides.map((g) => (
        <PhotoTile
          key={g.path}
          href={g.path}
          photo={image(g.image)}
          title={g.title}
          note={tr('Guida locale', 'Local guide')}
          testId={`link-guide-${g.path.split('/').at(-2)}`}
          className="aspect-[5/2]"
        />
      ))}
    </div>
  );
}

export function FaqList() {
  return (
    <div id="faq" className="faq-accordion rounded-3xl bg-card px-5 shadow-soft">
      {faqs.map((f, i) => (
        <details key={f.question} className="faq-accordion-item faq border-b border-border last:border-0">
          <summary
            data-testid={`button-faq-${i}`}
            className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-bold"
          >
            {f.question}
            <Plus aria-hidden className="plus size-5 shrink-0 text-primary" />
          </summary>
          <p className="max-w-[65ch] pb-5 text-[15px] leading-relaxed text-muted-foreground">
            {f.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function Footer() {
  const links = [
    [tr('Operatori', 'Operators'), route(config.routes.operators)],
    ...(config.routes.attractions ? [[tr('Attrazioni', 'Attractions'), route(config.routes.attractions)]] : []),
    [tr('Prezzi', 'Prices'), route(config.routes.prices)],
    [tr('Guide', 'Guides'), route(config.routes.guides)],
  ];
  return (
    <footer className="mx-auto w-full max-w-3xl px-4 pb-6 pt-8 text-center text-sm leading-relaxed text-muted-foreground">
      <div className="space-y-1">
        <p>
          {tr('Guida indipendente alle ', 'An independent guide to ')}
          <a href={homeHref} data-testid="link-footer-home" className="font-semibold text-accent-foreground underline underline-offset-4">
            {pick(config.footerLink)}
          </a>.
        </p>
        <p className="mx-auto max-w-2xl text-[13px]" data-testid="text-data-date">
          {tr(
            `Prezzi e recensioni aggiornati ${/^(1|8|11)\D/.test(checkedOn) ? 'all’' : 'al '}${checkedOn}. Possono cambiare: vale il prezzo che vedi nella pagina del tour.`,
            `Prices and reviews updated on ${checkedOn}. They can change: the price on the tour page applies.`,
          )}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-0 border-y border-border py-1">
        <details className="max-w-full" data-testid="details-credits">
          <summary className="flex min-h-9 items-center justify-center font-semibold underline underline-offset-4">
            {tr('Crediti fotografici', 'Photo credits')}
          </summary>
          {/* Testo preso dal sito, con autore, fonte e licenza di ogni foto. */}
          <ul className="mx-auto w-[min(32rem,calc(100vw-2rem))] space-y-2 py-2 text-left [&_a]:underline [&_strong]:block">
            {credits[lang].map((item) => (
              <li key={item} dangerouslySetInnerHTML={{ __html: item }} />
            ))}
          </ul>
        </details>
        {/* La scelta sulle statistiche esiste solo sul sito pubblicato. */}
        {base === '/' && (
          <button type="button" data-analytics-open className="min-h-9 font-semibold underline underline-offset-4">
            {tr('Preferenze privacy', 'Privacy preferences')}
          </button>
        )}
      </div>

      <nav aria-label={tr('Punti di partenza', 'Departure points')} className="mt-3">
        <p className="mb-1 text-xs font-bold tracking-wide">{tr('Punti di partenza', 'Departure points')}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-0">
          {departures.map((d) => {
            const target = toFilter(`partenza-${d.key}`);
            return (
              <a
                key={d.key}
                // I filtri vivono nella home: dalle altre pagine serve l'indirizzo completo.
                href={target.startsWith('#') ? `${homeHref}${target}` : target}
                data-testid={`link-footer-departure-${d.key}`}
                className="flex min-h-9 items-center font-semibold underline underline-offset-4"
              >
                {tr(`Partenze da ${d.name}`, `Departures from ${d.name}`)}
              </a>
            );
          })}
        </div>
      </nav>

      <nav aria-label={tr('Altre pagine', 'More pages')} className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-0 border-t border-border pt-2">
        {links.map(([label, href]) => (
          <a
            key={href}
            href={href}
            data-testid={`link-footer-${label.toLowerCase()}`}
            className="flex min-h-9 items-center font-semibold underline underline-offset-4"
          >
            {label}
          </a>
        ))}
      </nav>
    </footer>
  );
}

type Place = (typeof places)[number];

/** La scheda di un luogo, una sola per tutta l'app: home, archivio, operatori, luoghi e guide. */
export function PlaceCard({ place, testId, className = '' }: { place: Place; testId: string; className?: string }) {
  return (
    <PhotoTile
      // Senza una pagina propria il luogo apre i tour che lo nominano.
      href={place.path || toFilter(`luogo-${place.key}`)}
      photo={image(place.image)}
      title={place.name}
      testId={testId}
      className={`aspect-[4/5] ${className}`}
    />
  );
}

export function PlaceGrid({ list, prefix }: { list: Place[]; prefix: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {list.map((p) => (
        <PlaceCard key={p.key} place={p} testId={`${prefix}-${p.key}`} />
      ))}
    </div>
  );
}
