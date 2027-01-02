import config, { route } from '@/lib/config';
import { lazy, Suspense, useEffect, useState } from "react";
import { Footer } from "@/components/bits";
import { ErrorBoundary } from "@/components/error-boundary";
import { Finder } from "@/components/finder";
import { MobileNavigation } from "@/components/mobile-navigation";
import { useLocation, useView } from "@/hooks/use-view";
import { base, homeHref, isEnglish } from "@/lib/lang";
import pages from "@/data/pages.json";
import { Content } from "@/pages/content";
import { Explore } from "@/pages/explore";
import { Guides } from "@/pages/guides";
import { Saved } from "@/pages/saved";

const MapView = lazy(() => import("@/pages/map-view"));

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
  }, [view, location]);
  useEffect(() => {
    document.documentElement.lang = isEnglish ? "en" : "it";
  }, []);

  return (
    <div className="min-h-[100dvh] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 md:pt-[4.5rem]">
      <MobileNavigation
        current={tab}
        alternate={alternate}
        resetKey={`${location}${window.location.hash}`}
      />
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
    </div>
  );
}

export default App;
