import config, { pick } from '@/lib/config';
import { ArrowRight } from 'lucide-react';
import { page, t as tr } from '@/lib/lang';

const categories = config.categories;

export function CatalogEditorial() {
  return (
    <>
      <section className="mt-10 border-t border-border pt-8" aria-labelledby="catalog-categories-title" data-catalog-categories>
        <h2 id="catalog-categories-title" className="text-2xl font-extrabold tracking-tight md:text-3xl">
          {tr('Tour per tipo', 'Trips by type')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {tr(
            'Se hai già un’idea di imbarcazione o di formula, queste pagine raccolgono i tour più pertinenti e aiutano a confrontarli.',
            'If you already have a boat type or experience in mind, these pages bring together the most relevant tours and make them easier to compare.',
          )}
        </p>
        <nav aria-label={tr('Tipi di tour', 'Trip types')} className="mt-4">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.path[0]}>
                <a
                  href={page(category.path[0], category.path[1])}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 font-bold shadow-soft transition-colors hover:bg-muted"
                >
                  <span>{pick(category.label)}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-accent-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </>
  );
}
