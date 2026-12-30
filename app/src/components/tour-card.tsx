import { useState } from 'react';
import { Heart, Share2, Star } from 'lucide-react';
import { toggleSaved, useSaved } from '@/hooks/use-saved';
import {
  basisText,
  euro,
  isPrivate,
  shareTour,
  stars,
  type Tour,
} from '@/lib/tours';
import { t as tr } from '@/lib/lang';
import { sheets, TourSheet } from '@/components/tour-sheet';

export function TourPhoto({ tour, className = '' }: { tour: Tour; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`overflow-hidden bg-sea ${className}`}>
      {!failed && (
        <img
          src={tour.photo}
          alt={tour.title.replace(/\.$/, '')}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function SaveButton({ tour, small, compactMobile }: { tour: Tour; small?: boolean; compactMobile?: boolean }) {
  const on = useSaved().includes(tour.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${tr('Salva', 'Save')}: ${tour.title}`}
      data-testid={`button-save-${tour.id}`}
      onClick={() => toggleSaved(tour.id)}
      className={`press grid ${compactMobile ? 'size-8 md:size-11' : 'size-11'} place-items-center rounded-full bg-card shadow-pin ${small ? 'scale-90' : ''}`}
    >
      <Heart
        aria-hidden
        className={`${compactMobile ? 'size-4 md:size-5' : 'size-5'} ${on ? 'heart-on fill-primary text-primary' : 'text-foreground'}`}
      />
    </button>
  );
}

function ShareButton({ tour, compactMobile = false }: { tour: Tour; compactMobile?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`${tr('Condividi', 'Share')}: ${tour.title}`}
      data-testid={compactMobile ? undefined : `button-share-${tour.id}`}
      onClick={() => void shareTour(tour)}
      className={`press grid ${compactMobile ? 'size-8 bg-card/95 text-foreground md:hidden' : 'size-11 bg-accent text-accent-foreground'} shrink-0 place-items-center rounded-full shadow-pin`}
    >
      <Share2 aria-hidden className={compactMobile ? 'size-4' : 'size-[18px]'} />
    </button>
  );
}

export function Rating({ tour }: { tour: Tour }) {
  if (tour.rating === null) {
    return <p className="text-sm text-muted-foreground">{tr('Ancora senza recensioni', 'No reviews yet')}</p>;
  }
  return (
    <p className="flex items-center gap-1 text-xs md:text-sm">
      <Star aria-hidden className="size-3 fill-current md:size-3.5" />
      <span className="sr-only">{tr('Voto', 'Rating')} </span>
      {stars(tour.rating)}
      <span className="text-muted-foreground">
        ({tour.reviewCount})<span className="sr-only"> {tr('recensioni', 'reviews')}</span>
      </span>
    </p>
  );
}

export function Price({ tour, compactMobile = false }: { tour: Tour; compactMobile?: boolean }) {
  return (
    <p
      className={compactMobile ? 'text-right text-[13px] leading-tight md:text-left md:text-[15px]' : 'text-[15px]'}
      data-testid={`text-price-${tour.id}`}
    >
      {tr('da', 'from')} <strong className="text-[1.2em] font-extrabold">{euro(tour.amount)}</strong>{' '}
      <span className={compactMobile ? 'block text-[10px] text-muted-foreground md:inline md:text-[15px] md:text-inherit' : ''}>
        {basisText(tour)}
      </span>
    </p>
  );
}

/** Tutta la scheda è toccabile: per i tour in prova apre la scheda sul sito, per gli altri GetYourGuide. */
function TourLink({ tour }: { tour: Tour }) {
  const [open, setOpen] = useState(false);
  const sheet = tour.id in sheets;
  return (
    <>
      <a
        href={tour.url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="stretched"
        aria-haspopup={sheet ? 'dialog' : undefined}
        data-testid={`link-tour-${tour.id}`}
        onClick={(e) => {
          if (!sheet || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          setOpen(true);
        }}
      >
        {tour.title.replace(/\.$/, '')}
        {!sheet && <span className="sr-only"> {tr('(si apre in una nuova scheda)', '(opens in a new tab)')}</span>}
      </a>
      {open && <TourSheet tour={tour} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Scheda a elenco su mobile e scheda grande nel feed desktop. */
export function TourCard({ tour, className = '' }: { tour: Tour; className?: string }) {
  const details = [
    tour.boatType,
    tour.lunch === 'yes' ? tr('pranzo incluso', 'lunch included') : tour.lunch === 'no' ? tr('senza pranzo', 'no lunch') : '',
    isPrivate(tour) ? tr('privata', 'private') : '',
  ].filter((d) => d && !(d === tr('privata', 'private') && /privat/i.test(tour.boatType)));

  return (
    <article
      data-testid={`card-tour-${tour.id}`}
      className={`press relative flex min-h-[9.5rem] flex-row overflow-hidden rounded-2xl border border-border bg-card shadow-soft md:min-h-0 md:flex-col md:rounded-3xl md:border-0 ${className}`}
    >
      <div className="relative w-[32%] min-w-[112px] max-w-[160px] shrink-0 self-stretch md:w-full md:max-w-none">
        <TourPhoto
          tour={tour}
          className="absolute inset-0 h-full w-full rounded-l-2xl md:relative md:inset-auto md:h-auto md:aspect-[5/3] md:rounded-l-none md:rounded-t-3xl"
        />
        <span className="absolute left-3 top-3 hidden rounded-full bg-foreground/80 px-3 py-1.5 text-[13px] font-semibold text-background md:inline">
          {tour.duration}
        </span>
        <div className="absolute right-2 top-2 z-[2] md:right-3 md:top-3">
          <SaveButton tour={tour} compactMobile />
        </div>
        <div className="absolute bottom-2 right-2 z-[2]">
          <ShareButton tour={tour} compactMobile />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-3 md:p-4 md:pt-3.5">
        <h3 className="line-clamp-2 text-[14px] font-bold leading-snug md:text-[17px]">
          <TourLink tour={tour} />
        </h3>
        <p className="text-[12px] text-muted-foreground md:text-sm">
          <span className="md:hidden">{tour.duration}</span>
          <span className="hidden md:inline">
          {details.join(', ')} · {tr('da', 'from')} {tour.departure}
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-1">
          <div className="contents md:block">
            <Rating tour={tour} />
            <div className="text-right md:text-left">
              <span className="block text-[10px] leading-tight text-muted-foreground md:hidden">GetYourGuide</span>
              <Price tour={tour} compactMobile />
            </div>
          </div>
          <div className="relative z-[2] hidden md:block">
            <ShareButton tour={tour} />
          </div>
        </div>
      </div>
    </article>
  );
}

/** Scheda piccola per le righe da scorrere. */
export function TourTile({ tour, className = 'w-[10.5rem] md:w-56' }: { tour: Tour; className?: string }) {
  return (
    <article data-testid={`tile-tour-${tour.id}`} className={`relative ${className}`}>
      <TourPhoto tour={tour} className="relative aspect-[6/5] rounded-2xl" />
      <div className="absolute right-1 top-1 z-[2]">
        <SaveButton tour={tour} small />
      </div>
      <div className="space-y-0.5 pt-2.5">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug">
          <TourLink tour={tour} />
        </h3>
        <p className="text-[13px] text-muted-foreground">{tour.duration}</p>
        <Rating tour={tour} />
        <Price tour={tour} />
      </div>
    </article>
  );
}
