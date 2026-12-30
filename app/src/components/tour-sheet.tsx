import config, { pick, route } from '@/lib/config';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, MapPin, X } from 'lucide-react';
import { Price, Rating, TourPhoto } from '@/components/tour-card';
import { t as tr } from '@/lib/lang';
import type { Tour } from '@/lib/tours';

/* Schede in finestra: dati dell'annuncio; il consiglio della guida c'è solo dove il sito l'ha scritto. */
export const sheets = Object.fromEntries(
  Object.entries(config.tourSheets).map(([id, sheet]) => [
    Number(id),
    { advice: sheet.advice && pick(sheet.advice), description: sheet.description && pick(sheet.description), included: sheet.included.map(pick), meeting: pick(sheet.meeting), know: sheet.know.map(pick) },
  ]),
);

export const bookLabel = tr('Date e prezzi', 'Dates and prices');

export function TourSheet({ tour, onClose }: { tour: Tour; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = sheets[tour.id];

  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={tour.title}
      data-testid="dialog-tour"
      onClose={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
      className="sheet mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-background p-0 text-foreground md:my-auto md:rounded-[2rem]"
    >
      <div className="relative">
        <TourPhoto tour={tour} className="relative aspect-[16/9]" />
        <button
          type="button"
          aria-label={tr('Chiudi', 'Close')}
          data-testid="button-tour-close"
          onClick={() => dialog.current?.close()}
          className="press absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-card shadow-pin"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="space-y-5 p-5">
        <div>
          <h2 className="text-xl font-extrabold leading-snug">{tour.title.replace(/\.$/, '')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {tour.duration} · {tour.boatType} · {tour.provider}
          </p>
          <Rating tour={tour} />
        </div>
        {sheet.advice && (
          <div className="rounded-3xl bg-accent p-4">
            <h3 className="font-extrabold">💡 {tr('Il mio consiglio', 'My advice')}</h3>
            <p className="mt-1 leading-relaxed">{sheet.advice}</p>
          </div>
        )}
        {sheet.description && (
          <div>
            <h3 className="font-extrabold">{tr('Cosa si fa', 'What you do')}</h3>
            <p className="mt-1 leading-relaxed">{sheet.description}</p>
          </div>
        )}
        <div>
          <h3 className="font-extrabold">{tr('Cosa è compreso', 'What is included')}</h3>
          <ul className="mt-1 space-y-1">
            {sheet.included.map((item) => (
              <li key={item} className="flex gap-2">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-extrabold">{tr('Dove si parte', 'Where you leave from')}</h3>
          <p className="mt-1 flex gap-2">
            <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
            {sheet.meeting}
          </p>
          {config.transit && (tour.departureKeys ?? [tour.departureKey]).includes(config.transit.departure) && (
            <a href={route(config.transit.path)} data-testid="link-sheet-transit" className="mt-2 inline-flex min-h-11 items-center font-bold text-accent-foreground underline">
              {pick(config.transit.title)} →
            </a>
          )}
        </div>
        {sheet.know.length > 0 && (
          <div>
            <h3 className="font-extrabold">{tr('Da sapere', 'Good to know')}</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {sheet.know.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <Price tour={tour} />
        <a
          href={tour.url}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="link-sheet-book"
          className="press flex min-h-12 items-center rounded-full bg-accent-foreground px-6 font-bold text-background"
        >
          {bookLabel} ↗<span className="sr-only"> {tr('(su GetYourGuide, in una nuova scheda)', '(on GetYourGuide, in a new tab)')}</span>
        </a>
      </div>
    </dialog>,
    document.body,
  );
}
