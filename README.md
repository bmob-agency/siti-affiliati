# @workspace/landing-ui

Libreria UI condivisa in Astro (componenti modulari, stili neutri e font locali) per i siti di destinazioni.

## Installazione in qualsiasi progetto Replit / Astro

```bash
pnpm add @workspace/landing-ui@github:bmob-agency/siti-affiliati
```

## Aggiornamento all’ultima versione

```bash
pnpm update @workspace/landing-ui
```

## Pubblicazione di nuovi aggiornamenti dal monorepo

```bash
pnpm run publish:landing-ui
```

Opzioni utili: `--bump minor|major`, `--version X.Y.Z`, `--message "..."`, `--dry-run`.

## Componenti inclusi

- `DestinationContext.astro` (mappa geografica neutra SVG, fascia 4 dati chiave SEO/LLM, fotografia e card con icone)
- `DestinationSights.astro`, `CoastalRouteMap.astro`, `DepartureLocations.astro`, `AvailabilityGrid.astro`, `TourFilterBar.astro`, `FinalActivityCta.astro`, `GuideNavigation.astro`, `HeaderTourLink.astro`, `OperatorLinks.astro`, `PlanningSections.astro`, `PlanningIcon.astro`, `PortableCard.astro`, `PortableQaList.astro`, `PortableSection.astro`
- Stili condivisi: `styles/fonts.css`, `styles/portable.css`, `styles/guide-index.css`
