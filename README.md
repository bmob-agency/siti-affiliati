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

Opzioni utili: `--bump minor|major`, `--version X.Y.Z`, `--message "..."`, `--dry-run`, `--preserve-remote-files`, `--include-template`.

## Componenti inclusi

- `SourceLinks.astro` (elenco "Tutti i tour" con link GYG, prima del footer)
- `PortableHero.astro` (H1 SEO, risposta diretta, slot CTA)
- `DestinationContext.astro` (mappa geografica neutra SVG, fascia 4 dati chiave SEO/LLM, fotografia e card con icone)
- `DestinationSights.astro`, `CoastalRouteMap.astro`, `DepartureLocations.astro`, `TourMeetingPointMap.astro`, `AvailabilityGrid.astro`, `TourFilterBar.astro`, `TourFilterControls.astro`, `TourFilterGroup.astro`, `TourTypeCards.astro`, `StaticExperienceCard.astro`, `StaticExperienceGrid.astro`, `StickyTourCta.astro`, `TourComparisonTable.astro`, `FinalActivityCta.astro`, `GuideNavigation.astro`, `HeaderTourLink.astro`, `OperatorLinks.astro`, `PlanningSections.astro`, `PlanningIcon.astro`, `PortableCard.astro`, `PortableQaList.astro`, `PortableSection.astro`
- Stili condivisi: `styles/fonts.css`, `styles/portable.css`, `styles/guide-index.css`
- Tipi condivisi: `types/meeting-points.ts`

`OperatorLinks.astro` accetta i campi opzionali `logo` e `reviewCount` per ogni fornitore. Se tutti gli elementi hanno un conteggio, ordina i fornitori dal maggiore al minore; i pareggi mantengono l’ordine iniziale. Il logo, se presente, appare a 40 px con `object-fit: contain`, `alt=""` (decorativo dentro il link per evitare la doppia lettura del nome dagli screen reader), `srcset` automatico 80w/120w su CDN GetYourGuide e caricamento lazy; immagine e nome restano nello stesso link tracciato. I loghi nel vecchio formato `https://cdn.getyourguide.com/img/profile_img/<file>` (presenti nei JSON dei listing) vengono convertiti automaticamente in `https://cdn.getyourguide.com/image/format=auto,fit=crop,gravity=auto,quality=60,width=80,height=80,dpr=1/profile_img/<file>`, perché il CDN GetYourGuide rifiuta il formato originale (HTTP 400): non serve convertirli a mano nei singoli siti.

`TourMeetingPointMap.astro` mostra la mappa interattiva dei punti d’imbarco (Leaflet + markercluster) con pin numerati per numero di tour e, sotto la mappa, righe compatte per punto d’imbarco nello stesso stile di `OperatorLinks.astro`: icona pin a sinistra, nome del punto d’imbarco (POI) sempre nel colore del testo scuro (sia chiuso sia aperto), icona pin e chevron neutri su sfondo azzurro tenue arrotondato, con pannello interno bianco dove i titoli dei tour usano il colore link blu (`var(--link)`) con separatori sottili e freccia `↗` così da risultare subito riconoscibili come listing cliccabili; niente badge di distanza da porto o aeroporto nelle card dei punti d’imbarco (con distanze e intestazione `addressesLabel` opzionali).

`TourFilterControls.astro` usa la stessa barra compatta su mobile e desktop: pulsante circolare con sola icona filtro (44 px, apre il pannello/modale con tutti i filtri: Tipo di barca, Durata, ecc.) affiancato dalle pill piatte di selezione/deselezione diretta dei punti di partenza sulla home (o delle tipologie sulle pagine di località), seguite da conteggio live dei risultati e selettore di ordinamento.

**Contratto `filterTags` e paginazione per `TourFilterControls.astro` + `StaticExperienceCard.astro`**: ogni card deve passare in `filterTags` i tag con prefisso esplicito del gruppo (`departure-<key>`, `category-<key>`, `duration-<key>` — es. `departure-la-spezia`, `category-vela`, `duration-half`); senza il prefisso del gruppo le opzioni vengono considerate a 0 risultati e disabilitate automaticamente. Quando si imposta `initialVisible` (consigliato `24` per cataloghi ampi), `TourFilterControls.astro` pagina in modo progressivo a blocchi di `initialVisible` per volta (es. 24 → 48 → 72 → tutti) con etichetta dinamica (`Mostra altri 24 tour` / `Show 24 more tours`, fino a `Mostra meno tour` quando tutte le card sono visibili), su qualunque filtro o ordinamento; la sezione `#esperienze` deve includere il blocco `[data-tours-more-wrap]` con il pulsante `[data-tours-expand]` (`data-label-more` / `data-label-less`).

`StaticExperienceGrid.astro` ordina le card statiche per `reviewCount` decrescente, mantenendo l’ordine iniziale a parità di conteggio. La griglia passa ogni attività a `StaticExperienceCard.astro` (che rispetta `[hidden]` e `.is-collapsed`, genera automaticamente `srcset` 400w/800w/1200w e `sizes` sulle immagini CDN GetYourGuide e supporta `eager`/`priority="high"` tramite `eagerCount` sulla griglia per migliorare l’LCP sopra la piega delle sottopagine) e si adatta a desktop, tablet e mobile.

## Ordine canonico delle sezioni di pagina

Tutti i siti basati su questa libreria seguono la stessa sequenza verticale (omettendo solo i blocchi opzionali non configurati per la destinazione):

1. **Hero** (`PortableHero.astro`) — titolo H1, risposta diretta, CTA principale e foto prioritaria (nessun riquadro "In breve" e nessun menu delle ancore `GuideNavigation` sotto l’hero, così filtri e card dei tour compaiono subito sopra la piega).
2. **Tour / esperienze** (`#esperienze`, `StaticExperienceGrid.astro` + `TourFilterControls.astro`) — card statiche con dati verificati, ordinate per numero di recensioni decrescente; i filtri per partenza, tipologia e durata si combinano. **Migrazione da siti precedenti**: se nel progetto sono ancora presenti vecchi widget GetYourGuide (`AvailabilityGrid`, `widget.getyourguide.com`, `data-gyg-widget`), **eliminarli completamente** (insieme ai relativi script e fallback) e sostituirli con `StaticExperienceCard.astro` + `TourFilterControls.astro`.
3. **I migliori fornitori** (`#operatori`, `OperatorLinks.astro`) — subito sotto i tour, con link tracciati agli operatori reali verificati. Con `reviewCount` su tutti gli elementi, il componente ordina i fornitori dal conteggio maggiore al minore.
4. **Tipologie di tour** (`#tipologie`, `TourTypeCards.astro`, facoltativa) — posizionata subito dopo i migliori fornitori e prima delle partenze; card uniformi di pari altezza (uguale all’altezza della foto a filo sul lato sinistro, sfondo azzurro tenue arrotondato come `DepartureLocations`, titolo scuro, conteggio reale e freccia `→` blu) con **foto reale del mezzo** presa dai tour verificati della categoria.
5. **Partenze e mappa costiera** (`#partenza`, `DepartureLocations.astro` + `CoastalRouteMap.astro`) — sulla home mostrare **solo gli entry point aggregati delle città** (es. `Stintino · 26 tour`, `Porto Torres · 3 tour`, senza `TourMeetingPointMap`), seguiti dalla rotta costiera; la mappa dettagliata dei punti d’imbarco (`TourMeetingPointMap.astro`) va esclusivamente nelle pagine dedicate di città e tipologie.
6. **Cosa vedere** (`#itinerari`, `DestinationSights.astro`) — punti di interesse con foto accreditate e fonti.
7. **Dove si trova e perché visitare** (`#territorio`, `DestinationContext.astro`) — 4 dati chiave SEO/LLM, mappa geografica neutra, foto verificata e schede editoriali.
8. **Informazioni pratiche / Cosa portare** (`#preparare`, `PlanningSections.astro`) — checklist con icone SVG e note utili.
9. **Confronto tour** (`#confronta-tour`, `TourComparisonTable.astro`) — tabella orizzontale accessibile con partenza, imbarcazione, durata e aree nominate; nessuna colonna per attività, prezzi o valutazioni.
10. **Domande frequenti** (`#faq`, `PortableQaList.astro`) — FAQ aperte nell’HTML iniziale e coerenti con JSON-LD `FAQPage`.
11. **Elenco tour** (`SourceLinks.astro`) — elenco dei tour reali con link tracciati, subito prima del banner CTA finale. Titoli e link solo dalle schede verificate del sito.
12. **Banner CTA finale** (`FinalActivityCta.astro`) — invito finale verso le attività della destinazione (senza citare piattaforme o nomi partner nel testo).

**Regola sulle ancore SEO:** non usare il menu delle ancore `GuideNavigation` né una seconda barra fissa sotto l’header; mantenere però sempre gli `id` semantici su ogni sezione (`#esperienze`, `#operatori`, `#tipologie`, `#partenza`, `#itinerari`, `#territorio`, `#inclusioni`, `#preparare`, `#confronta-tour`, `#faq`) con `scroll-margin-top` adeguato all’header, così link dal footer, redirect 301 e sitelink di salto SEO continuano a funzionare.

`TourComparisonTable.astro` riceve solo dati verificati dalla configurazione della destinazione. Le aree riportate nel nome di un tour non rappresentano soste garantite; la tabella non aggiunge dati di recensioni, prezzi o attività.


## Titolo della sezione fornitori

Il titolo della sezione operatori (`OperatorLinks.astro`, prop `title`) va impostato nel config di ogni sito con il formato:
- **Home**: `"I migliori fornitori di escursioni a <destinazione>"` (EN: `"Top providers for boat trips in <destination>"`).
- **Pagine per località di partenza**: `"I migliori fornitori di escursioni a <destinazione> da <località>"` (EN: `"Top providers for <destination> boat trips from <town>"`).

Non usare il titolo generico `"I migliori fornitori"` e non omettere la destinazione nelle pagine per località: destinazione e porto di partenza sono entrambi parole chiave SEO.


## Regole SEO e contenuti per tutti i siti

Valgono per ogni sito creato dal template. I contenuti specifici (luoghi, porti, FAQ, tour) stanno nella configurazione di ogni destinazione, non qui.

- Hero: usa `PortableHero.astro` (props `h1`, `answer`, `kicker`, `note`, slot per la CTA). Un solo H1 per pagina, con la query principale "[attività] + [località]" (es. "Escursioni in barca a Buggerru"), senza prezzi, valutazioni o nomi di partner.
- Prima frase di `answer` (risposta diretta): deve nominare località e tipo di tour nelle prime parole.
- Value proposition e pulsante CTA della hero non indicano mai il numero di tour o esperienze (niente "10 tour", "sei esperienze", "sette proposte"): il conteggio resta nelle sezioni sotto. Il paragrafo non inizia con saluti ("Ciao!").
- Tipografia hero fissa nel template (`portable.css`, `.lp-hero h1`): H1 `clamp(2.25rem, 4.5vw, 3.5rem)`, interlinea 1.08, lettering -0.03em, larghezza massima 18ch. Il testo risposta (`.lp-answer`) è `1.25rem` su desktop (`1.125rem` su mobile ≤ 720px) con interlinea 1.5 e max 52ch; l’occhiello (`.kicker`) è `0.875rem` in Outfit normale (non maiuscolo monospace). Non cambiare questi valori nei singoli siti.
- Ordine sezioni: Hero, Esperienze, Fornitori, Tipologie di tour (facoltativa), Partenze e mappa costiera, Cosa vedere, Territorio, Informazioni pratiche / Cosa portare, Confronto tour, FAQ (a tutta larghezza di `.wrap`, senza `max-width` locali), Elenco tour, CTA finale. Tutti i titoli `h2` delle sezioni principali usano la stessa scala `clamp(1.8rem, 3.4vw, 2.5rem)`.
- Titolo fornitori: `"I migliori fornitori di escursioni a <destinazione>"` sulla home e `"I migliori fornitori di escursioni a <destinazione> da <località>"` sulle pagine dedicate alle località di partenza.
- Altre partenze e link interni tra località: usare sempre titoli e ancore con focus su attività e destinazione, mai generici (es. `"Altre partenze per escursioni a <destinazione>"` / `"Other departures for boat trips to <destination>"` e link `"Escursioni a <destinazione> da <località>"` / `"Boat trips to <destination> from <town>"`).
- Pulsanti CTA (hero, barra fissa in basso e banner finale): includere sempre l’attività e il nome della destinazione (es. `"Vedi le escursioni a <destinazione>"`, `"Scopri i tour a <destinazione>"`, `"Esplora le escursioni a <destinazione>"` — EN: `"Explore <destination> trips"`, `"See <destination> boat trips"`), evitando etichette generiche come `"Vedi le escursioni"` o `"Scopri i tour"`.
- **Architettura SEO delle pagine (criterio anti-cannibalizzazione)**:
  - **Località di partenza**: creare una pagina dedicata solo dove partono **almeno 2 listing** (es. Olbia, Porto San Paolo, San Teodoro); le località con meno di 4 tour restano filtrabili nella home senza aprire pagine povere (*thin content*).
  - **Pagine tematiche**: creare pagine secondarie solo per **intenti di ricerca forti e ben distinti** dalla home con almeno 2 listing (es. tipo di barca specifico come *gommone*, esperienze distintive come *con pranzo a bordo* o *avvistamento delfini*). **Non creare pagine separate per la durata** (*mezza giornata*, *giornata intera*) né per attributi generici (*snorkeling*, *economiche*) che si sovrappongono alla home: gestirli tramite i filtri in pagina (`Durata ⌄`, `Tipo di barca ⌄`, ordinamento).
  - **Costruzione degli URL delle sottopagine (SEO)**: usare sempre slug parlanti che esplicitino l’attività e l’intento di ricerca (es. `/escursioni-barca-<località>/`, `/tour-barca-tramonto/`, `/escursioni-barca-<tema>/` — EN: `/en/boat-tours-from-<town>/`, `/en/sunset-boat-tours/`, `/en/<topic>-boat-tours/`), evitando slug generici di sola località o attributo come `/porto-venere/`, `/tramonto/` o `/borghi/` (soprattutto quando il dominio non contiene la parola «barca» o «escursioni»). Non ripetere il nome della destinazione nello slug se è già nel dominio, così l’URL resta breve e senza keyword stuffing; se si rinomina uno slug già pubblicato, mappare il vecchio percorso con redirect 301 in `retiredRoutes` (`routes.mjs`).
  - **Struttura pagine secondarie**: link di ritorno `← Tutte le escursioni a <destinazione>` sopra l’H1, filtri e listing dei tour subito in alto, fornitori della pagina, mappa punti d’imbarco a 2 colonne (sinistra card aperte senza accordion e senza etichetta "Tour da qui", destra mappa pastello sticky da 520 px), come arrivare, tabella di confronto, FAQ e collegamenti incrociati in fondo. Usare sempre percorsi espliciti `.../index.html` per compatibilità con l’hosting statico.
- **Titoli SEO (`<title>`) e meta description**: calcolare dinamicamente il `<title>` di ogni pagina (home, località e categorie) con formula `Focus keyword: <N> tour da <prezzo minimo> (<anno corrente>)` (in inglese `Focus keyword: <N> Tours from €<minPrice> (<year>)`) a partire dai dati reali del catalogo, mantenendo la `<meta name="description">` della home (IT e EN) sempre allineata al numero reale di tour.
- **Server statico e Open Graph (`serve.mjs`)**: includere sempre i MIME type delle immagini (`.webp` → `image/webp`, `.avif` → `image/avif`, `.png`, `.jpg`/`.jpeg`, `.gif`) con estensione normalizzata in minuscolo, così `og:image` e le foto locali non vengano mai servite come `application/octet-stream`.
- **Navigazione desktop e mobile (`Base.astro`)**:
  - **Logo e favicon**: creare sempre un marchio SVG dedicato alla destinazione e una favicon coordinata in `public/`, evitando il badge generico con le iniziali.
  - **Desktop (≥ 900 px)**: layout bilanciato a 3 zone (`grid-template-columns: 1fr auto 1fr`) su header bianco pieno (senza trasparenza né blur) con ombra morbida solo allo scroll: logo a sinistra, barra di navigazione centrata a pillola (`Partenze ⌄`, `Tipologie ⌄`, `Tutti i tour`) con dropdown puliti (solo nome e conteggio discreto senza icone né riquadri, stato attivo azzurro tenue sulla pagina corrente), e selettore lingua segmentato a pillola `IT | EN` a destra; nascondere l’hamburger su desktop.
  - **Mobile (< 900 px)**: logo a sinistra, mini-pillola discreta `Tour` (verso `#esperienze`) affiancata al pulsante circolare `☰` a destra; il drawer laterale (angoli arrotondati sul lato sinistro `20px`, animazione slide-in fluida, chiusura circolare) presenta **Partenze** e **Tipologie** come elenco minimalista su fondo bianco con soli divisori sottili, tipografia pulita e conteggi discreti senza icone né riquadri nidificati (senza duplicare voci tra Partenze e Tipologie e senza ancore di sezione ridondanti), seguito dalla CTA primaria blu (`Esplora tutti gli <N> tour →`) e dallo switch lingua segmentato `Italiano | English` in fondo con padding sicuro `env(safe-area-inset-bottom)`.
  - **CTA fissa (`StickyTourCta.astro`)**: mini-card compatta fissa in basso su mobile e flottante centrata su desktop con miniatura reale (ridimensionata automaticamente a 160 px su CDN GetYourGuide con `alt=""`), titolo su massimo 2 righe (`-webkit-line-clamp: 2`, `box-sizing: border-box` e `min-width: 0` così su mobile non spinge mai fuori schermo miniatura o pulsante), badge a pillola azzurro tenue `Più scelto` affiancato a `Da XX €` e pulsante `Vedi ↗` diretto al listing più recensito della pagina; resta nascosta in cima, compare dopo lo scroll iniziale (`320 px`) e si aggiorna automaticamente al primo tour visibile quando l’utente filtra o ordina `#esperienze`.
- **Card tour e sezioni compatte**: `StaticExperienceCard.astro` non mostra mai il tipo di imbarcazione nella card (né come badge/tag sopra il titolo né nella riga `meta`, che riporta solo `durata · partenza`); `TourTypeCards.astro` usa una lista orizzontale compatta a 2 colonne con mini-foto (senza muri di bottoni blu); `DepartureLocations.astro` usa card compatte 3×2 che collegano con `href` alle pagine località dedicate (e filtrano in pagina per le località minori). **Mostrare sempre in ogni card di partenza il numero reale di listing/tour associati** subito sotto il nome della località (es. `26 tour`, `3 tour` — EN: `26 tours`, `3 tours`), calcolato dal catalogo reale. **Non scrivere mai etichette tecniche o di navigazione** come "Pagina dedicata", "Filtra in pagina", "Dedicated page" o "Filter on this page" nelle card delle partenze o altrove.
- H1 e i principali titoli H2 di sezione (Esperienze, Fornitori, Partenze — es. `"Da dove partono le escursioni in barca a <destinazione>"` — Territorio, Cosa portare, FAQ) contengono la query/focus keyword "[attività] + [destinazione]". L’H2 di `#esperienze` (e di `#faq`) usa sempre `PortableSection` con `titleSize="large"` (stessa scala tipografica grande delle altre sezioni principali), senza suffissi come ": confronta e filtra" e senza riga descrittiva sotto il titolo che spieghi come usare i filtri.
- Nessun riquadro "In breve" / "At a glance" e nessun menu delle ancore `GuideNavigation` sotto l’hero: subito dopo l’hero si apre direttamente `#esperienze` con i filtri e le card dei tour.
- **Filtri catalogo (`TourFilterControls.astro` + `TourFilterGroup.astro`)**: su **mobile e desktop** la barra mostra il pulsante circolare con sola icona filtro da 44 px (che apre il pannello/modale per gli altri filtri, con `aria-label` e badge numerico **nascosto quando i filtri attivi sono 0**, lasciando il pulsante come cerchio neutro con sola icona finché non viene applicato almeno un filtro) affiancato dalle pill piatte dei punti di partenza sulla home (o delle tipologie sulle pagine di località), senza dropdown né testo riepilogativo. Nessuna opzione «Tutti» / «Tutte»: ogni filtro si seleziona con un clic/tocco e si deseleziona cliccandolo di nuovo. Quando i titoli del catalogo indicano raramente il tipo di scafo, preferire nel gruppo `categoryOptions` filtri reali di **Esperienza / Formula** (es. *Tour privato*, *Con aperitivo*, *Con pranzo*, *Snorkeling e bagno*, *Vela o gozzo*) invece di una voce generica «Barca da escursione»; sulle sottopagine nascondere sempre la dimensione già fissata (pill Esperienza sulle pagine di singolo porto; soli porti effettivamente presenti sulle pagine tematiche). Su mobile la pill rapida selezionata sale automaticamente in prima posizione (`order: -1`), eventuali chip secondari attivi vanno ordinatamente su una riga dedicata sotto senza schiacciare le pill e `× Azzera` resta visibile per ripulire tutti i filtri con un tocco.
- **Coerenza SEO e contenuti sulle sottopagine**: `ItemList` JSON-LD elenca sempre e solo i tour effettivamente visibili nella pagina (mai l’intero catalogo della home); ogni sottopagina (sia località `#come-arrivare` sia tipologia `#come-scegliere`) include una guida editoriale locale (`OverviewFactsSection.astro`) con 4 schede sintetiche e un banner `FinalActivityCta.astro` coerente con la pagina e collegato al listing più scelto (senza citare nomi di piattaforme nel testo).
- **Pagine secondarie (località di partenza e tipologie di barca)**: un solo `<h1>` compatto (`clamp(1.65rem, 3.2vw, 2.35rem)`), senza testo introduttivo sotto l’H1 e senza un secondo H2 duplicato sopra le card; spaziatura verticale ridotta per mostrare subito la prima riga di card sopra la piega; link di ritorno puntato a `/#esperienze` (IT) e `/en/#esperienze` (EN); nascondere il filtro ridondante della dimensione già fissata dalla pagina.
- Nei punti d’imbarco (`TourMeetingPointMap.astro`), l’intestazione della card contiene solo il nome pulito del molo/porto (POI), senza ripetere la via o la località già mostrate nella riga indirizzo sotto.
- Prezzi, valutazioni e recensioni: le card tour statiche mostrano dati verificati dalla relativa scheda sorgente; non inserire valutazioni o recensioni in copy editoriale, FAQ, metadati o JSON-LD. Nelle FAQ includere sempre una domanda dedicata a durate e fascia di prezzo indicativa calcolata dai dati reali dei tour (specificando che i prezzi variano per imbarcazione, durata e stagione), sia sulla home sia sulle pagine località.
- Stile delle FAQ e delle risposte: risposte chiare, dirette e naturali per chi visita il sito. Non usare mai espressioni autoreferenziali come "le schede indicano", "riportato nelle schede", "nella scheda", "in questa selezione", "the listings show" o "in this selection".
- `StaticExperienceCard.astro` presenta foto (in formato orizzontale a sinistra su mobile ≤ 640 px, verticale sopra su desktop/tablet), titolo, riga sintetica opzionale `meta` con **solo `durata · partenza`** (mai il tipo di imbarcazione, né come badge né nella riga `meta`), valutazione, recensioni e prezzo verificati; passa un URL affiliato tracciato e i `data-tour-*` per la sincronizzazione con `StickyTourCta.astro`. La card intera è cliccabile e non include un calendario o una CTA separata.
- Il banner CTA finale non cita GetYourGuide né la piattaforma affiliata.
- Nessuna nota di disclosure affiliata scritta a mano nella pagina.
- Immagini: niente immagini generate con AI; foto con licenza compatibile, alt descrittivi e attribuzione nei Crediti.
- Pre-lancio: noindex, nofollow e Disallow: / in robots.txt finché il dominio finale non è operativo.
- Parità IT/EN per struttura, metadati, FAQ, hreflang e llms.txt.
- 
