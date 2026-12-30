import config, { pick, route } from '@/lib/config';
import { lazy, Suspense, useEffect, useState } from "react";
import { Heart, Map, Menu as MenuIcon, Search } from "lucide-react";
import { Footer } from "@/components/bits";
import { ErrorBoundary } from "@/components/error-boundary";
import { Finder } from "@/components/finder";
import { Menu } from "@/components/menu";
import { useSaved } from "@/hooks/use-saved";
import { useLocation, useView } from "@/hooks/use-view";
import { base, homeHref, isEnglish, page, t as tr } from "@/lib/lang";
import pages from "@/data/pages.json";
import { Content } from "@/pages/content";
import { Explore } from "@/pages/explore";
import { Guides } from "@/pages/guides";
import { Saved } from "@/pages/saved";

const MapView = lazy(() => import("@/pages/map-view"));

const tabs = [
  { key: "esplora", label: tr("Esplora", "Explore"), Icon: Search },
  { key: "mappa", label: tr("Mappa", "Map"), Icon: Map },
  { key: "salvati", label: tr("Salvati", "Saved"), Icon: Heart },
];

function TabBar({
  current,
  alternate,
  menuOpen,
  onMenu,
}: {
  current: string;
  alternate: string;
  menuOpen: boolean;
  onMenu: () => void;
}) {
  const language = (
    <a
      href={alternate}
      data-full
      data-testid="link-language"
      aria-label={tr(
        "Read this page in English",
        "Leggi la pagina in italiano",
      )}
      className="press grid size-11 place-items-center rounded-full bg-card text-sm font-bold shadow-soft"
    >
      {isEnglish ? "IT" : "EN"}
    </a>
  );
  const savedCount = useSaved().length;
  return (
    <>
      <nav
        aria-label={tr("Menu principale", "Main menu")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:bottom-auto md:top-0 md:border-b md:border-t-0 md:pb-0"
      >
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center md:gap-2 md:px-8">
          <a
            href={`${homeHref}#esplora`}
            data-testid="link-logo"
            className="mr-auto hidden text-xl font-extrabold tracking-tight md:block"
          >
            {config.brand.name}{" "}
            <span className="text-primary">{pick(config.brand.accent)}</span>
          </a>
          {tabs.map(({ key, label, Icon }) => {
            const on = current === key;
            const href = key === "esplora"
              ? route(config.routes.catalog)
              : `${homeHref}#${key}`;
            return (
              <a
                key={key}
                href={href}
                aria-current={on ? "page" : undefined}
                data-testid={`link-tab-${key}`}
                onClick={(event) => {
                  if (key === "esplora" && window.location.pathname === href) {
                    event.preventDefault();
                    window.scrollTo({ top: 0 });
                  } else if (on && key !== "esplora") {
                    window.scrollTo({ top: 0 });
                  }
                }}
                className={`press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[13px] md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-[15px] ${on ? "font-bold text-accent-foreground md:bg-accent" : "text-muted-foreground"}`}
              >
                <span className="relative">
                  <Icon
                    aria-hidden
                    className="size-[22px] md:size-[18px]"
                    strokeWidth={on ? 2.5 : 2}
                  />
                  {key === "salvati" && savedCount > 0 && (
                    <span
                      data-testid="text-saved-badge"
                      className="absolute -right-3 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent-foreground px-1 text-[11px] font-bold text-background"
                    >
                      {savedCount}
                      <span className="sr-only">
                        {" "}
                        {tr("gite salvate", "saved tours")}
                      </span>
                    </span>
                  )}
                </span>
                {label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={onMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            data-testid="button-menu"
            className={`press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[13px] md:h-11 md:flex-none md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-[15px] ${current === "guide" ? "font-bold text-accent-foreground md:bg-accent" : "text-muted-foreground"}`}
          >
            <MenuIcon aria-hidden className="size-[22px] md:size-[18px]" />
            Menu
          </button>
          <div className="hidden md:block">{language}</div>
        </div>
      </nav>
      {/* Sul telefono scorre via con la pagina, per non coprire il testo. */}
      {current !== "mappa" && (
        <div className="absolute right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-30 md:hidden">
          {language}
        </div>
      )}
    </>
  );
}

function MapLoading() {
  return (
    <div
      role="status"
      className="grid h-[calc(100dvh-4.5rem)] place-items-center bg-sea font-semibold"
    >
      {tr("Apro la mappa", "Opening the map")}
    </div>
  );
}

function App() {
  const view = useView();
  const location = useLocation();
  const path = `/${location.slice(base.length)}`;
  const index = pages as Record<string, { alternate: string; lang: string; title: string }>;
  const isCatalog = path === route(config.routes.catalog);
  const isContent = path !== "/" && path !== "/en/" && !isCatalog;
  const alternate = `${base}${(index[path]?.alternate ?? (isEnglish ? "/" : "/en/")).slice(1)}${isContent ? "" : window.location.hash}`;
  const [finderOpen, setFinderOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isMap = !isContent && view.name === "mappa";
  const tab = isContent
    ? /guid/.test(path)
      ? "guide"
      : "esplora"
    : view.name === "gite" || view.name === "cerca" || view.name === "filtri"
      ? "esplora"
      : view.name;

  // Il tasto indietro cambia vista: il questionario non deve restare aperto sopra.
  useEffect(() => {
    if (!isContent) document.title = index[path].title;
  }, [isContent, path, index]);
  useEffect(() => {
    setFinderOpen(false);
    setMenuOpen(false);
  }, [view, location]);
  useEffect(() => {
    document.documentElement.lang = isEnglish ? "en" : "it";
  }, []);

  return (
    <div className="min-h-[100dvh] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 md:pt-[4.5rem]">
      <TabBar current={tab} alternate={alternate} menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
      <ErrorBoundary resetKey={`${location}${view.name}`}>
        {isMap ? (
          <main>
            <Suspense fallback={<MapLoading />}>
              <MapView />
            </Suspense>
          </main>
        ) : (
          <>
            <main className={`mx-auto max-w-6xl px-4 md:px-8 ${isCatalog || isContent ? 'pt-[calc(0.5rem+env(safe-area-inset-top))] md:pt-3' : 'pt-[calc(1.25rem+env(safe-area-inset-top))] md:pt-10'}`}>
              {isCatalog ? (
                <Explore catalogPage view={view} onOpenFinder={() => setFinderOpen(true)} />
              ) : isContent ? (
                <Content key={path} route={path} />
              ) : view.name === "salvati" ? (
                <Saved />
              ) : view.name === "guide" ? (
                <Guides />
              ) : (
                <Explore view={view} onOpenFinder={() => setFinderOpen(true)} />
              )}
            </main>
            <Footer />
          </>
        )}
      </ErrorBoundary>
      <Finder open={finderOpen} onClose={() => setFinderOpen(false)} />
      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}

export default App;
