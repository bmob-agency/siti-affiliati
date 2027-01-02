import config, { pick, route } from '@/lib/config';
import { useEffect, useRef, type RefObject } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { toFilter } from '@/hooks/use-view';
import { homeHref, page, t as tr } from '@/lib/lang';
import { departures, toursFor } from '@/lib/tours';

/** Menu con tutte le sezioni del sito: si apre dal basso sul telefono, al centro sul computer. */
export function Menu({
  open,
  onClose,
  returnFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      el.scrollTop = 0;
      document.body.style.overflow = 'hidden';
    } else if (!open && el.open) {
      el.close();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const groups = [
    {
      title: tr('Guide', 'Guides'),
      rows: true,
      links: [
        [tr('Tutte le guide', 'All guides'), route(config.routes.guides)],
        ...(config.routes.attractions ? [[tr('Cosa vedere', 'What to see'), route(config.routes.attractions)]] : []),
        [tr('Operatori a confronto', 'Compare operators'), route(config.routes.operators)],
        [tr('Quanto costa', 'Prices'), route(config.routes.prices)],
      ],
    },
    {
      title: tr('Tipi di gita', 'Types of trip'),
      links: config.menuTypes
        .filter((type) => toursFor(type.filter).length > 0)
        .map((type) => [pick(type.label), toFilter(type.filter)]),
    },
    {
      title: tr('Partenze', 'Departures'),
      links: departures.map((d) => {
        const target = toFilter(`partenza-${d.key}`);
        const label = tr(`Partenze da ${d.name}`, `Departures from ${d.name}`);
        return [label, target.startsWith('#') ? `${homeHref}${target}` : target];
      }),
    },
  ];

  return (
    <dialog
      ref={dialog}
      id="site-menu"
      aria-label="Menu"
      data-testid="dialog-menu"
      onClose={() => {
        onClose();
        requestAnimationFrame(() => returnFocusRef.current?.focus());
      }}
      onClick={(e) => {
        // Un tocco fuori dal pannello, o su una voce, lo chiude.
        if (e.target === e.currentTarget || (e.target as Element).closest('a')) onClose();
      }}
      className="sheet mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-background p-0 text-foreground md:my-auto md:rounded-[2rem]"
    >
      <div className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-8">
        <div className="flex items-center justify-between">
          <p className="text-2xl font-extrabold tracking-tight">Menu</p>
          <button
            type="button"
            aria-label={tr('Chiudi', 'Close')}
            data-testid="button-menu-close"
            onClick={onClose}
            className="press grid size-11 place-items-center rounded-full bg-card shadow-soft"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title} className="mt-5">
            <h2 className="mb-2 text-sm font-bold text-muted-foreground">{group.title}</h2>
            <div className={group.rows ? 'rounded-3xl bg-card px-4 shadow-soft' : 'flex flex-wrap gap-2'}>
              {group.links.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className={
                    group.rows
                      ? 'flex min-h-12 items-center justify-between gap-3 border-b border-border font-bold last:border-b-0'
                      : 'press flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-[15px] font-semibold'
                  }
                >
                  {label}
                  {group.rows && <ArrowRight aria-hidden className="size-4 text-primary" />}
                </a>
              ))}
            </div>
          </nav>
        ))}
      </div>
    </dialog>
  );
}
