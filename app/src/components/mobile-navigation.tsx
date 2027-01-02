import * as React from "react";
import { Heart, Map, Menu as MenuIcon, Search } from "lucide-react";
import type { MouseEvent } from "react";

type NavigationAction = "explore" | "map" | "saved";

type SavedAction =
  | { savedHref: string; onOpenSaved?: never }
  | { savedHref?: never; onOpenSaved: () => void };

export type MobileNavigationProps = {
  activeItem: string;
  navigationLabel: string;
  explore: { href: string; label: string };
  map: { href: string; label: string };
  language: { href: string; label: string; ariaLabel: string };
  savedLabel: string;
  savedCount: number;
  savedCountLabel: string;
  menuLabel: string;
  menuOpen: boolean;
  menuDialogId?: string;
  brand?: { name: string; accent: string; href: string };
  showFloatingLanguage?: boolean;
  onOpenMenu: () => void;
  onNavigate?: (action: NavigationAction, event: MouseEvent<HTMLAnchorElement>) => void;
} & SavedAction;

const itemClass = (active: boolean) =>
  `press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[13px] md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-[15px] ${
    active
      ? "font-bold text-accent-foreground md:bg-accent"
      : "text-muted-foreground"
  }`;

function SavedIcon({ count, countLabel }: { count: number; countLabel: string }) {
  return (
    <span className="relative">
      <Heart aria-hidden="true" className="size-[22px] md:size-[18px]" />
      {count > 0 && (
        <span
          data-testid="text-saved-badge"
          className="absolute -right-3 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-foreground px-1 text-[11px] font-bold text-background"
        >
          {count}
          <span className="sr-only"> {countLabel}</span>
        </span>
      )}
    </span>
  );
}

/** Shared responsive navigation. Site-specific routes, copy and actions are supplied by the caller. */
export function MobileNavigation({
  activeItem,
  navigationLabel,
  explore,
  map,
  language,
  savedHref,
  onOpenSaved,
  savedLabel,
  savedCount,
  savedCountLabel,
  menuLabel,
  menuOpen,
  menuDialogId,
  brand,
  showFloatingLanguage = true,
  onOpenMenu,
  onNavigate,
}: MobileNavigationProps) {
  const exploreActive = activeItem === "explore";
  const mapActive = activeItem === "map";
  const savedActive = activeItem === "saved";
  const menuActive = activeItem === "menu";
  const languageLink = (
    <a
      href={language.href}
      data-full
      data-testid="link-language"
      aria-label={language.ariaLabel}
      className="press grid size-11 place-items-center rounded-full bg-card text-sm font-bold shadow-soft"
    >
      {language.label}
    </a>
  );

  return (
    <>
      <nav
        aria-label={navigationLabel}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:bottom-auto md:top-0 md:border-b md:border-t-0 md:pb-0"
      >
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center md:gap-2 md:px-8">
          {brand && (
            <a
              href={brand.href}
              data-testid="link-logo"
              className="mr-auto hidden text-xl font-extrabold tracking-tight md:block"
            >
              {brand.name} <span className="text-primary">{brand.accent}</span>
            </a>
          )}
          <a
            href={explore.href}
            aria-current={exploreActive ? "page" : undefined}
            data-testid="link-tab-esplora"
            onClick={(event) => onNavigate?.("explore", event)}
            className={itemClass(exploreActive)}
          >
            <Search
              aria-hidden="true"
              className="size-[22px] md:size-[18px]"
              strokeWidth={exploreActive ? 2.5 : 2}
            />
            {explore.label}
          </a>
          <a
            href={map.href}
            aria-current={mapActive ? "page" : undefined}
            data-testid="link-tab-mappa"
            onClick={(event) => onNavigate?.("map", event)}
            className={itemClass(mapActive)}
          >
            <Map
              aria-hidden="true"
              className="size-[22px] md:size-[18px]"
              strokeWidth={mapActive ? 2.5 : 2}
            />
            {map.label}
          </a>
          {savedHref ? (
            <a
              href={savedHref}
              aria-current={savedActive ? "page" : undefined}
              data-testid="link-tab-salvati"
              onClick={(event) => onNavigate?.("saved", event)}
              className={itemClass(savedActive)}
            >
              <SavedIcon count={savedCount} countLabel={savedCountLabel} />
              {savedLabel}
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenSaved}
              aria-current={savedActive ? "page" : undefined}
              data-testid="button-open-saved"
              className={itemClass(savedActive)}
            >
              <SavedIcon count={savedCount} countLabel={savedCountLabel} />
              {savedLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls={menuDialogId}
            aria-current={menuActive ? "page" : undefined}
            data-testid="button-menu"
            className={itemClass(menuActive)}
          >
            <MenuIcon
              aria-hidden="true"
              className="size-[22px] md:size-[18px]"
              strokeWidth={menuActive ? 2.5 : 2}
            />
            {menuLabel}
          </button>
          <div className="hidden md:block">{languageLink}</div>
        </div>
      </nav>
      {showFloatingLanguage && (
        <div className="absolute right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-30 md:hidden">
          {languageLink}
        </div>
      )}
    </>
  );
}
