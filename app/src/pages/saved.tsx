import config, { pick } from '@/lib/config';
import { Heart, Share2 } from 'lucide-react';
import { TourCard } from '@/components/tour-card';
import { useSaved } from '@/hooks/use-saved';
import { toFilter } from '@/hooks/use-view';
import { basisText, countTours, euro, share, tours, type Tour } from '@/lib/tours';
import { t as tr } from '@/lib/lang';

export function Saved() {
  const list = useSaved()
    .map((id) => tours.find((t) => t.id === id))
    .filter((t): t is Tour => t !== undefined);

  const shareAll = () =>
    share(
      pick(config.savedTitle),
      [
        tr('Quale scegliamo?', 'Which one shall we pick?'),
        ...list.map((t) => `${t.title} · ${tr('da', 'from')} ${euro(t.amount)} ${basisText(t)}\n${t.url}`),
      ].join('\n\n'),
    );

  return (
    <>
      <h1 className="text-[2.1rem] font-extrabold tracking-tight md:text-5xl">{tr('Salvati', 'Saved')}</h1>
      {list.length ? (
        <>
          <div className="mb-5 mt-1 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-muted-foreground" data-testid="text-saved-count">
              {countTours(list.length)} {tr('su questo dispositivo', 'on this device')}
            </p>
            <button
              type="button"
              onClick={() => void shareAll()}
              data-testid="button-share-saved"
              className="press flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 font-bold text-secondary-foreground"
            >
              <Share2 aria-hidden className="size-4" /> {tr('Manda la lista al gruppo', 'Send the list to your group')}
            </button>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-3xl bg-card px-6 py-12 text-center shadow-soft">
          <span className="mx-auto grid size-20 place-items-center rounded-full border-[3px] border-primary p-1">
            <span className="grid size-full place-items-center rounded-full bg-accent">
              <Heart aria-hidden className="size-7 text-primary" />
            </span>
          </span>
          <h2 className="mt-5 text-xl font-extrabold">{tr('Non hai ancora salvato niente', 'Nothing saved yet')}</h2>
          <p className="mx-auto mt-1 text-muted-foreground">
            {tr('Tocca il cuore su una gita e la ritrovi qui, anche se chiudi la pagina.', 'Tap the heart on a tour and you will find it here, even after closing the page.')}
          </p>
          <a
            href={toFilter('tutte')}
            data-testid="link-saved-empty-all"
            className="press mt-6 inline-flex min-h-12 items-center rounded-full bg-secondary px-6 font-bold text-secondary-foreground"
          >
            {tr(`Guarda le ${tours.length} escursioni`, `Browse all ${tours.length} boat tours`)}
          </a>
        </div>
      )}
    </>
  );
}
