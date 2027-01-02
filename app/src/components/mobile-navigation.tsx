import config, { pick, route } from '@/lib/config';
import { useEffect, useRef, useState } from 'react';
import { Heart, Map, Menu as MenuIcon, Search } from 'lucide-react';
import { Menu } from '@/components/menu';
import { useSaved } from '@/hooks/use-saved';
import { base, homeHref, isEnglish, page, t as tr } from '@/lib/lang';

const tabs = [
  { key: 'esplora', label: tr('Esplora', 'Explore'), Icon: Search },
  { key: 'mappa', label: tr('Mappa', 'Map'), Icon: Map },
  { key: 'salvati', label: tr('Salvati', 'Saved'), Icon: Heart },
];

export function MobileNavigation({
  current,
  alternate,
  resetKey,
}: {
  current: string;
  alternate: string;
  resetKey: string;
}) {
  const savedCount = useSaved().length;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [resetKey]);

  const language = (
    <a
      href={alternate}
      data-full
      data-testid="link-language"
      aria-label={tr(
        'Read this page in English',
        'Leggi la pagina in italiano',
      )}
      className="press grid size-11 place-items-center rounded-full bg-card text-sm font-bold shadow-soft"
    >
      {isEnglish ? 'IT' : 'EN'}
    </a>
  );

  return (
    <>
      <nav
        aria-label={tr('Menu principale', 'Main menu')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:bottom-auto md:top-0 md:border-b md:border-t-0 md:pb-0"
      >
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center md:gap-2 md:px-8">
          <a
            href={`${homeHref}#esplora`}
            data-testid="link-logo"
            className="mr-auto hidden text-xl font-extrabold tracking-tight md:block"
          >
            {config.brand.name}{' '}
            <span className="text-primary">{pick(config.brand.accent)}</span>
          </a>
          {tabs.map(({ key, label, Icon }) => {
            const on = current === key;
            const href = key === 'esplora'
              ? route(config.routes.catalog)
              : `${homeHref}#${key}`;
            return (
              <a
                key={key}
                href={href}
                aria-current={on ? 'page' : undefined}
                data-testid={`link-tab-${key}`}
                onClick={(event) => {
                  if (key === 'esplora' && window.location.pathname === href) {
                    event.preventDefault();
                    window.scrollTo({ top: 0 });
                  } else if (on && key !== 'esplora') {
                    window.scrollTo({ top: 0 });
                  }
                }}
                className={`press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[13px] md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-[15px] ${on ? 'font-bold text-accent-foreground md:bg-accent' : 'text-muted-foreground'}`}
              >
                <span className="relative">
                  <Icon
                    aria-hidden
                    className="size-[22px] md:size-[18px]"
                    strokeWidth={on ? 2.5 : 2}
                  />
                  {key === 'salvati' && savedCount > 0 && (
                    <span
                      data-testid="text-saved-badge"
                      className="absolute -right-3 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-foreground px-1 text-[11px] font-bold text-background"
                    >
                      {savedCount}
                      <span className="sr-only">
                        {' '}
                        {tr('gite salvate', 'saved tours')}
                      </span>
                    </span>
                  )}
                </span>
                {label}
              </a>
            );
          })}
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            data-testid="button-menu"
            className={`press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[13px] md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-[15px] ${current === 'guide' ? 'font-bold text-accent-foreground md:bg-accent' : 'text-muted-foreground'}`}
          >
            <MenuIcon aria-hidden className="size-[22px] md:size-[18px]" />
            Menu
          </button>
          <div className="hidden md:block">{language}</div>
        </div>
      </nav>
      {/* Sul telefono scorre via con la pagina, per non coprire il testo. */}
      {current !== 'mappa' && (
        <div className="absolute right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-30 md:hidden">
          {language}
        </div>
      )}
      <Menu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        returnFocusRef={menuButton}
      />
    </>
  );
}
