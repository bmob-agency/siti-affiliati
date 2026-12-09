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

## Ordine canonico delle sezioni di pagina

Tutti i siti basati su questa libreria seguono la stessa sequenza verticale (omettendo solo i blocchi opzionali non configurati per la destinazione):

1. **Hero + indice iniziale** (`GuideNavigation.astro`) — titolo H1, risposta diretta, CTA principale, foto prioritaria e indice di pagina.
2. **Tour / esperienze** (`#esperienze`, `AvailabilityGrid.astro` + `TourFilterBar.astro`) — griglia dei widget ufficiali di disponibilità.
3. **I migliori fornitori** (`#operatori`, `OperatorLinks.astro`) — subito sotto i tour, con link tracciati agli operatori reali verificati.
4. **Partenze e mappa costiera** (`#partenza`, `DepartureLocations.astro` + `CoastalRouteMap.astro`) — porti di imbarco e rotta lungo la costa.
5. **Dove si trova e perché visitare** (`#territorio`, `DestinationContext.astro`) — 4 dati chiave SEO/LLM, mappa geografica neutra, foto verificata e schede editoriali.
6. **Cosa vedere** (`#itinerari`, `DestinationSights.astro`) — punti di interesse con foto accreditate e fonti.
7. **Informazioni pratiche / Cosa portare** (`#preparare`, `PlanningSections.astro`) — checklist con icone SVG e note utili.
8. **Domande frequenti** (`#faq`, `PortableQaList.astro`) — FAQ aperte nell’HTML iniziale e coerenti con JSON-LD `FAQPage`.
9. **Banner CTA finale** (`FinalActivityCta.astro`) — invito finale verso le attività della destinazione (senza citare piattaforme o nomi partner nel testo).

**Regola di navigazione:** le voci in `GuideNavigation` (indice iniziale e barra fissa allo scorrimento) devono sempre rispettare esattamente l’ordine delle sezioni presenti in pagina.


## Titolo della sezione fornitori

Il titolo della sezione operatori (`OperatorLinks.astro`, prop `title`) va impostato nel config di ogni sito con il formato "I migliori fornitori di escursioni a <località>". Non usare il titolo generico "I migliori fornitori": la località è una parola chiave per la SEO.


## Ordine aggiornato (2026-12-09)

Dopo "Partenze e mappa costiera" (#partenza) va subito "Cosa vedere" (#itinerari, DestinationSights.astro), prima di "Dove si trova" (#territorio). La barra di navigazione (GuideNavigation) segue lo stesso ordine. L'elenco numerato sopra resta come riferimento per le altre sezioni.
