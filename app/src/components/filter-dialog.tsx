import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { filterGroups, toursForFilters, type Tour } from '@/lib/tours';
import { t as tr } from '@/lib/lang';

export function FilterDialog({
  open,
  selectedKeys,
  baseTours,
  onClose,
  onApply,
  hiddenGroups = [],
}: {
  open: boolean;
  selectedKeys: string[];
  baseTours: Tour[];
  onClose: () => void;
  onApply: (keys: string[]) => void;
  hiddenGroups?: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<string[]>(selectedKeys);
  const selectedKey = selectedKeys.join(',');
  const visibleGroups = filterGroups.filter((group) => !hiddenGroups.includes(group.key));

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const previousOverflow = document.body.style.overflow;
    if (open && !el.open) {
      setDraft(selectedKey ? selectedKey.split(',') : []);
      el.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && el.open) {
      el.close();
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, selectedKey]);

  const count = useMemo(() => toursForFilters(draft, baseTours).length, [draft, baseTours]);
  const toggle = (key: string) =>
    setDraft((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="filter-dialog-title"
      data-testid="dialog-filters"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      className="filter-dialog"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 md:px-6">
        <div>
          <h2 id="filter-dialog-title" className="text-xl font-extrabold">
            {tr('Filtra le escursioni', 'Filter boat tours')}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {hiddenGroups.includes('boat')
              ? tr('Combina durata, formula, attrazioni e partenza.', 'Combine duration, experience, attractions and departure.')
              : tr('Combina durata, barca, formula, attrazioni e partenza.', 'Combine duration, boat, experience, attractions and departure.')}
          </p>
        </div>
        <button
          type="button"
          aria-label={tr('Chiudi filtri', 'Close filters')}
          data-testid="button-close-filters"
          onClick={() => dialog.current?.close()}
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-accent"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="max-h-[calc(88dvh-9rem)] space-y-4 overflow-y-auto px-5 py-4 md:max-h-[min(62vh,34rem)] md:px-6">
        {visibleGroups.map((group) => (
          <fieldset key={group.key}>
            <legend className="mb-2 text-sm font-extrabold">{group.title}</legend>
            <div className="flex flex-wrap gap-2">
              {group.options.map((filter) => {
                const checked = draft.includes(filter.key);
                const remaining = toursForFilters(draft.filter((key) => !group.options.some((option) => option.key === key)), baseTours);
                const optionCount = remaining.filter((tour) => filter.test(tour)).length;
                const unavailable = optionCount === 0 && !checked;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    data-testid={`filter-option-${filter.key}`}
                    aria-pressed={checked}
                    aria-disabled={unavailable}
                    disabled={unavailable}
                    onClick={() => toggle(filter.key)}
                    className={`press inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm font-semibold transition-colors ${unavailable ? 'cursor-not-allowed opacity-40 line-through' : 'cursor-pointer'} ${checked ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-foreground'}`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-card px-5 py-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] md:px-6">
        <button
          type="button"
          data-testid="button-reset-filters"
          onClick={() => setDraft([])}
          className="press inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-bold text-accent-foreground"
        >
          <RotateCcw aria-hidden className="size-4" />
          {tr('Azzera', 'Clear')}
        </button>
        <button
          type="button"
          data-testid="button-apply-filters"
          onClick={() => {
            onApply(draft);
            dialog.current?.close();
          }}
          className="press min-h-12 flex-1 rounded-full bg-accent-foreground px-5 font-bold text-background sm:flex-none"
        >
          {tr(`Mostra ${count} ${count === 1 ? 'escursione' : 'escursioni'}`, `Show ${count} ${count === 1 ? 'boat tour' : 'boat tours'}`)}
        </button>
      </div>
    </dialog>
  );
}
