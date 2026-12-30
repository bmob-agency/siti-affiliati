import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { toFilter } from '@/hooks/use-view';
import { isGroup, isPrivate, periodOf, tours, type Tour } from '@/lib/tours';
import { t as tr } from '@/lib/lang';
import { TourCard } from './tour-card';

type Option = { value: string; label: string; hint?: string };
type Answers = { when: string; who: string; budget: string };

const whenOptions: Option[] = [
  { value: 'tramonto', label: tr('Al tramonto', 'At sunset'), hint: tr('Circa 2 o 3 ore, verso sera', 'About 2 or 3 hours, towards evening') },
  { value: 'mezza', label: tr('Mezza giornata', 'Half day'), hint: tr('Da 2 ore e mezza a 5 ore', 'From 2.5 to 5 hours') },
  { value: 'intera', label: tr('Giornata intera', 'Full day'), hint: tr('Dalle 6 ore in su', '6 hours or more') },
  { value: '', label: tr('Per me è uguale', 'No preference') },
];
const whoOptions: Option[] = [
  { value: 'condivisa', label: tr('In barca con altre persone', 'Sharing the boat'), hint: tr('Si paga a persona', 'Priced per person') },
  { value: 'privata', label: tr('Barca solo per noi', 'A boat just for us'), hint: tr('Di solito un prezzo unico per il gruppo', 'Usually one price for the group') },
  { value: '', label: tr('Per me è uguale', 'No preference') },
];
const personBudgets: Option[] = [
  { value: '70', label: tr('Fino a 70 € a persona', 'Up to €70 per person') },
  { value: '120', label: tr('Fino a 120 € a persona', 'Up to €120 per person') },
  { value: '200', label: tr('Fino a 200 € a persona', 'Up to €200 per person') },
  { value: '', label: tr('Senza limite', 'No limit') },
];
const groupBudgets: Option[] = [
  { value: '1000', label: tr('Fino a 1.000 € per tutto il gruppo', 'Up to €1,000 for the whole group') },
  { value: '1700', label: tr('Fino a 1.700 € per tutto il gruppo', 'Up to €1,700 for the whole group') },
  { value: '', label: tr('Senza limite', 'No limit') },
];

function match(a: Answers): Tour[] {
  return tours
    .filter((t) => {
      if (a.when && periodOf(t) !== a.when) return false;
      if (a.who && isPrivate(t) !== (a.who === 'privata')) return false;
      if (!a.budget) return true;
      // Un prezzo a persona e uno per gruppo non sono confrontabili.
      return isGroup(t) === (a.who === 'privata') && t.amount <= Number(a.budget);
    })
    .slice(0, 3);
}

function closestMatches(a: Answers): Tour[] {
  const criteria: (keyof Answers)[] = [
    ...(a.when ? ['when' as const] : []),
    ...(a.who ? ['who' as const] : []),
    ...(a.budget ? ['budget' as const] : []),
  ];
  const candidates: Tour[] = [];
  for (const relaxed of criteria) {
    const closestForOneChange = tours
      .filter((tour) => {
        if (relaxed !== 'when' && a.when && periodOf(tour) !== a.when) return false;
        if (relaxed !== 'who' && a.who && isPrivate(tour) !== (a.who === 'privata')) return false;
        if (
          relaxed !== 'budget' &&
          relaxed !== 'who' &&
          a.budget &&
          (isGroup(tour) !== (a.who === 'privata') || tour.amount > Number(a.budget))
        ) return false;
        return true;
      })
      .sort((left, right) => right.reviewCount - left.reviewCount);
    candidates.push(...closestForOneChange.slice(0, 2));
  }

  if (!candidates.length) {
    candidates.push(
      ...tours
        .map((tour) => ({
          tour,
          differences:
            Number(Boolean(a.when && periodOf(tour) !== a.when)) +
            Number(Boolean(a.who && isPrivate(tour) !== (a.who === 'privata'))) +
            Number(Boolean(a.budget && (isGroup(tour) !== (a.who === 'privata') || tour.amount > Number(a.budget)))),
        }))
        .sort((left, right) => left.differences - right.differences || right.tour.reviewCount - left.tour.reviewCount)
        .slice(0, 3)
        .map(({ tour }) => tour),
    );
  }

  return [...new Map(candidates.map((tour) => [tour.id, tour])).values()].slice(0, 3);
}

const empty: Answers = { when: '', who: '', budget: '' };

export function Finder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(empty);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setStep(0);
      setAnswers(empty);
      el.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && el.open) {
      el.close();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      heading.current?.focus();
      dialog.current?.scrollTo(0, 0);
    }
  }, [step, open]);

  const questions = [
    { key: 'when' as const, title: tr('Quando vuoi uscire?', 'When do you want to go?'), options: whenOptions },
    { key: 'who' as const, title: tr('Con chi vuoi stare in barca?', 'Who do you want on board?'), options: whoOptions },
    {
      key: 'budget' as const,
      title: tr('Quanto vuoi spendere?', 'What is your budget?'),
      options: answers.who === 'privata' ? groupBudgets : personBudgets,
    },
  ];
  const question = questions[step];
  const results = step === 3 ? match(answers) : [];
  const alternatives = step === 3 && results.length === 0 ? closestMatches(answers) : [];

  const choose = (value: string) => {
    const next = { ...answers, [question.key]: value };
    if (question.key === 'who') next.budget = '';
    setAnswers(next);
    setStep(step + 1);
  };
  const restart = () => {
    setAnswers(empty);
    setStep(0);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="finder-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="sheet mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-background p-0 text-foreground md:my-auto md:rounded-[2rem]"
    >
      <div className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:p-8">
        <div className="mb-5 flex h-11 items-center justify-between">
          {step > 0 ? (
            <button
              type="button"
              aria-label={tr('Torna alla domanda precedente', 'Back to the previous question')}
              data-testid="button-finder-back"
              onClick={() => setStep(step - 1)}
              className="press -ml-2 grid size-11 place-items-center rounded-full"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </button>
          ) : (
            <span className="font-bold text-accent-foreground">{tr('Trova la tua gita', 'Find your boat trip')}</span>
          )}
          <div className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-1.5 w-8 rounded-full ${i < step || i === step ? 'bg-primary' : 'bg-border'}`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={tr('Chiudi', 'Close')}
            data-testid="button-finder-close"
            onClick={onClose}
            className="press -mr-2 grid size-11 place-items-center rounded-full"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <h2
          id="finder-title"
          ref={heading}
          tabIndex={-1}
          className="mb-5 text-[1.75rem] font-extrabold leading-tight tracking-tight outline-none"
        >
          {question
            ? question.title
            : results.length === 0
              ? tr('Nessuna gita con queste risposte', 'No trip matches these answers')
              : results.length === 1
                ? tr('Una gita va bene per te', 'One trip suits you')
                : tr(`${results.length} gite che vanno bene per te`, `${results.length} trips that suit you`)}
        </h2>

        {question ? (
          <div className="space-y-2.5">
            {question.options.map((o) => (
              <button
                key={o.label}
                type="button"
                data-testid={`button-finder-${question.key}-${o.value || 'uguale'}`}
                onClick={() => choose(o.value)}
                className="press flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl bg-card px-5 py-3 text-left shadow-soft"
              >
                <span>
                  <span className="block text-[17px] font-bold">{o.label}</span>
                  {o.hint && <span className="text-sm text-muted-foreground">{o.hint}</span>}
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-primary" />
              </button>
            ))}
          </div>
        ) : results.length ? (
          <>
            <div className="space-y-4">
              {results.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              {tr('Se ce ne sono di più, qui vedi le più recensite. Date e posti liberi si controllano nella pagina del tour.', 'If there are more, these are the most reviewed. Check dates and availability on the tour page.')}
            </p>
            <button
              type="button"
              data-testid="button-finder-restart"
              onClick={restart}
              className="press mt-4 min-h-12 w-full rounded-full border-2 border-foreground px-5 font-bold"
            >
              {tr('Ricomincia', 'Start again')}
            </button>
          </>
        ) : (
          <>
            <p className="text-muted-foreground">
              {answers.budget
                ? tr(
                    'Nessun tour rispetta tutte le scelte. Prova un budget più alto, un altro momento o una formula diversa. Qui trovi le alternative più vicine.',
                    'No tour matches every choice. Try a higher budget, another time or a different experience. Here are the closest alternatives.',
                  )
                : tr(
                    'Nessun tour combina tutte le preferenze. Il budget è già senza limite: prova a cambiare momento o formula. Qui trovi le alternative più vicine.',
                    'No tour combines all your preferences. Your budget is already unlimited: try another time or experience. Here are the closest alternatives.',
                  )}
            </p>
            {alternatives.length > 0 && (
              <section
                className="mt-5 space-y-4"
                aria-label={tr('Alternative più vicine', 'Closest alternatives')}
                data-testid="finder-closest-alternatives"
              >
                <h3 className="text-lg font-bold">{tr('Le alternative più vicine', 'Closest alternatives')}</h3>
                {alternatives.map((tour) => <TourCard key={tour.id} tour={tour} />)}
              </section>
            )}
            <div className="mt-6 grid gap-2.5">
              {answers.budget && (
                <button
                  type="button"
                  data-testid="button-finder-change-budget"
                  onClick={() => setStep(2)}
                  className="press min-h-12 rounded-full bg-secondary px-5 font-bold text-secondary-foreground"
                >
                  {tr('Cambia budget', 'Change budget')}
                </button>
              )}
              <button
                type="button"
                data-testid="button-finder-change-when"
                onClick={() => setStep(0)}
                className="press min-h-12 rounded-full bg-secondary px-5 font-bold text-secondary-foreground"
              >
                {tr('Cambia momento', 'Change time')}
              </button>
              <button
                type="button"
                data-testid="button-finder-change-experience"
                onClick={() => setStep(1)}
                className="press min-h-12 rounded-full bg-secondary px-5 font-bold text-secondary-foreground"
              >
                {tr('Cambia la formula', 'Change the experience')}
              </button>
              <button
                type="button"
                data-testid="button-finder-restart"
                onClick={restart}
                className="press min-h-12 rounded-full border-2 border-foreground px-5 font-bold"
              >
                {tr('Ricomincia', 'Start again')}
              </button>
              <a
                href={toFilter('tutte')}
                onClick={onClose}
                data-testid="link-finder-all"
                className="grid min-h-12 place-items-center font-bold text-accent-foreground"
              >
                {tr('Confronta tutti i tour', 'Compare all trips')}
              </a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
