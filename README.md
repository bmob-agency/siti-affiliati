# @workspace/landing-ui

Libreria UI condivisa in Astro (componenti modulari, stili neutri e font locali) per i siti di destinazioni.

## Installazione in qualsiasi progetto Replit / Astro

```bash
pnpm add @workspace/landing-ui@github:bmob-agency/siti-affiliati
```

## Aggiornamento all’ultima versione

```bashh
pnpm update @workspace/landing-ui
```

## Pubblicazione di nuovi aggiornamenti dal monorepo

```bash
pnpm run publish:landing-ui
```

Opzioni utili: `--bump minor|major`, `--version X.Y.Z`, `--message "..."`, `--dry-run`.

## Componenti inclusi

- `SourceLinks.astro` (elenco "Tutti i tour" con link GYG, prima del footer)
- `PortableHero.astro` (H1 SEO, risposta diretta, slot CTA)
- `DestinationContext.astro` (mappa geografica neutra SVG, fascia 4 dati chiave SEO/LLM, fotografia e card con icone)
- `DestinationSights.astro`, `CoastalRouteMap.astro`, `DepartureLocations.astro`, `AvailabilityGrid.astro`, `TourFilterBar.astro`, `FinalActivityCta.astro`, `GuideNavigation.astro`, `HeaderTourLink.astro`, `OperatorLinks.astro`, `PlanningSections.astro`, `PlanningIcon.astro`, `PortableCard.astro`, `StaticExperienceCard.astro`, `StaticExperienceGrid.astro`, `PortableQaList.astro`, `PortableSection.astro`
- Stili condivisi: `styles/fonts.css`, `styles/portable.css`, `styles/guide-index.css`

## Ordine canonico delle sezioni di pagina

Tutti i siti basati su questa libreria seguono la stessa sequenza verticale (omettendo solo i blocchi opzionali non configurati per la destinazione):

1. **Hero + indice iniziale** (`GuideNavigation.astro`) — titolo H1, risposta diretta, CTA principale, foto prioritaria e indice di pagina.
2. **Tour / esperienze** (`#esperienze`, `StaticExperienceGrid.astro` + `TourFilterBar.astro`) — card statiche alimentate da dati verificati e ordinate per numero di recensioni decrescente; `AvailabilityGrid.astro` e i widget restano disponibili solo quando serve mostrare disponibilità live.
3. **I migliori fornitori** (`#operatori`, `OperatorLinks.astro`) — subito sotto i tour, con link tracciati agli operatori reali verificati. Se tutti gli elementi hanno `reviewCount`, i fornitori vengono ordinati in modo decrescente. Il campo opzionale `logo` mostra il logo a 40 px con alt uguale al nome e caricamento lazy; logo e nome condividono lo stesso link tracciato.
4. **Partenze e mappa costiera** (`#partenza`, `DepartureLocations.astro` + `CoastalRouteMap.astro`) — porti di imbarco e rotta lungo la costa.
5. **Cosa vedere** (`#itinerari`, `DestinationSights.astro`) — punti di interesse con foto accreditate e fonti.
6. **Dove si trova e perché visitare** (`#territorio`, `DestinationContext.astro`) — 4 dati chiave SEO/LLM, mappa geografica neutra, foto verificata e schede editoriali.
7. **Informazioni pratiche / Cosa portare** (`#preparare`, `PlanningSections.astro`) — checklist con icone SVG e note utili.
8. **Domande frequenti** (`#faq`, `PortableQaList.astro`) — FAQ aperte nell’HTML iniziale e coerenti con JSON-LD `FAQPage`.
9. **Elenco tour** (`SourceLinks.astro`) — elenco dei tour reali con link tracciati, subito prima del banner CTA finale. Titoli e link solo dalle schede verificate del sito.
10. **Banner CTA finale** (`FinalActivityCta.astro`) — invito finale verso le attività della destinazione (senza citare piattaforme o nomi partner nel testo).

**Regola di navigazione:** le voci in `GuideNavigation` (indice iniziale e barra fissa allo scorrimento) devono sempre rispettare esattamente l’ordine delle sezioni presenti in pagina.


## Titolo della sezione fornitori

Il titolo della sezione operatori (`OperatorLinks.astro`, prop `title`) va impostato nel config di ogni sito con il formato "I migliori fornitori di escursioni a <località>". Non usare il titolo generico "I migliori fornitori": la località è una parola chiave per la SEO.

## Ordinamento per numero di recensioni

`StaticExperienceGrid.astro` riceve gli stessi dati di `StaticExperienceCard.astro` e ordina le card per `reviewCount` decrescente; a parità mantiene l’ordine in ingresso. `OperatorLinks.astro` ordina solo quando ogni fornitore ha un `reviewCount` numerico, altrimenti conserva l’ordine configurato. Se un fornitore ha più tour, valorizzare il suo `reviewCount` con il conteggio massimo di recensioni tra i suoi tour quando si vuole usare il criterio del tour più recensito.


## Regole SEO e contenuti per tutti i siti

Valgono per ogni sito creato dal template. I contenuti specifici (luoghi, porti, FAQ, tour) stanno nella configurazione di ogni destinazione, non qui.

- Hero: usa `PortableHero.astro` (props `h1`, `answer`, `kicker`, `note`, slot per la CTA). Un solo H1 per pagina, con la query principale "[attività] + [località]" (es. "Escursioni in barca a Buggerru"), senza prezzi, valutazioni o nomi di partner.
- Prima frase di `answer` (risposta diretta): deve nominare località e tipo di tour nelle prime parole.
- Value proposition e pulsante CTA della hero non indicano mai il numero di tour o esperienze (niente "10 tour", "sei esperienze", "sette proposte"): il conteggio resta nelle sezioni sotto. Il paragrafo non inizia con saluti ("Ciao!").
- Tipografia hero fissa nel template (`portable.css`, `.lp-hero h1`): H1 `clamp(1.75rem, 4vw, 2.5rem)`, interlinea 1.15, lettering -0.02em, larghezza massima 28ch. Il testo risposta è 1.0625rem con interlinea 1.55 e max 62ch. Non cambiare questi valori nei singoli siti.
- Ordine sezioni: Hero, Esperienze, Fornitori, Partenze, Cosa vedere, Territorio, Prepararsi, FAQ, CTA finale. GuideNavigation segue lo stesso ordine.
- Titolo fornitori: "I migliori fornitori di escursioni a <destinazione>".
- H1 e H2 di Esperienze contengono la query primaria "[attività] + [destinazione]".
- Prezzi, valutazioni e recensioni possono comparire nelle card tour statiche solo se provengono da una fonte verificata e aggiornata; non inserirli in copy editoriale, metadati o JSON-LD. Non dichiarare disponibilità live usando uno snapshot.
- Il banner CTA finale non cita GetYourGuide né la piattaforma affiliata.
- Nessuna nota di disclosure affiliata nel footer o nella pagina: il campo `affiliate.disclosure` resta vuoto ("") in ogni sito e non va riempito con testi di trasparenza o di partner_id.
- Immagini: niente immagini generate con AI; foto con licenza compatibile, alt descrittivi e attribuzione nei Crediti.
- Pre-lancio: noindex, nofollow e Disallow: / in robots.txt finché il dominio finale non è operativo.
- Parità IT/EN per struttura, metadati, FAQ, hreflang e llms.txt.
- 

## Indicizzazione (vale per tutti i siti)

- `noindex`/`index` non va mai scritto a mano nel layout di un sito. Il layout legge `seo.indexing` dalla configurazione del sito.
- Il valore `true` si attiva solo quando il dominio ufficiale risponde (vedi memoria `feedback-seo-after-domain-live`).

## Sitemap, llms.txt e crawler AI (vale per tutti i siti)

- `sitemap.xml` deve essere un XML reale (Content-Type application/xml o text/xml) con un `<loc>` per ogni pagina pubblica: home IT e /en/index.html. Non deve mai restituire la homepage HTML. Il controllo sul live va fatto su Content-Type e conteggio di `<loc>`, non solo sullo status 200.
- `robots.txt` deve contenere la riga `Sitemap:` con URL assoluto.
- `llms.txt`: il percorso inglese è /en/index.html (non /en/). Nessuna nota di pre-lancio (noindex, Disallow: /) una volta che il dominio ufficiale è attivo.
- Crawler di addestramento bloccati (`Disallow: /`): GPTBot, ClaudeBot, Google-Extended, Amazonbot.
- Crawler di ricerca e citazione aperti (`Allow: /`): OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, Applebot.


## Allineamento file SEO su tutti i siti

**URL inglese unico:** llms.txt, sitemap.xml, canonical e hreflang usano /en/index.html. Non mischiare /en/ e /en/index.html.

**Nessuna sezione vuota** in llms.txt: rimuovere le intestazioni senza contenuto.

**Nome inglese nei metadati:** il ramo /en/ usa il focusKeyword inglese in og:site_name, WebSite.name, Organization.name, BreadcrumbList e nel titolo inglese di llms.txt.

**BreadcrumbList:** nella homepage una sola voce per la root.

**sameAs:** solo link Wikidata o Wikipedia verificati e reali, mai inventati.

**Legenda mappa costiera:** la voce noHarbor e opzionale in CoastalRouteMap.astro e viene mostrata solo se valorizzata.


## Immagini (vale per tutti i siti)

Tutte le foto usano varianti dimensionate (srcset) e formati moderni WebP o AVIF con fallback, non solo hero e carosello: anche la foto del territorio e il banner CTA finale.

Dimensioni e peso vanno verificati su mobile prima della pubblicazione, per Core Web Vitals.

Licenza e attribuzione restano invariate: solo foto con licenza libera.


## Niente annotazioni nelle sezioni (vale per tutti i siti)

Non aggiungere sotto le card o nelle sezioni frasi di riempimento o di annotazione come "Porto di partenza citato nelle schede" o "Le partenze e gli itinerari dipendono dalla singola scheda.". Le sezioni mostrano solo titolo, intro e contenuto. Se un dato non è nella scheda, non va scritto.

Le prop `hint` e `note` di DepartureLocations e simili restano vuote di default.
## Tipografia della USP nella hero (vale per tutti i siti)

Riferimento: https://asinara-escursioni.com/ (misure a 1920px).

- Risposta diretta (USP, `.lp-answer` in PortableHero): font-size 1.22rem (circa 19.5px), line-height 1.65, font-weight 400, color #656565, max-width 845px.
- - Testo di corpo: 1rem–1.0625rem. La USP deve restare sempre più grande del corpo.
  - - H1: il riferimento usa 76px. Il tetto attuale del template è 2.5rem (40px): decisione aperta, da non cambiare senza conferma.
    ## Copy: informare, non riportare (vale per tutti i siti)

    Il sito deve informare. Non parlare mai delle schede come fonte.

    Vietato nel copy (IT e EN): "Le schede riportano...", "Le schede indicano...", "...nelle schede", "...basate sulle informazioni indicate nelle schede", "Le partenze e gli itinerari dipendono dalla singola scheda.".

    Scrivi il dato direttamente: "Partenze da Palau, Cannigione e La Maddalena." (EN: "Departures from Palau, Cannigione and La Maddalena.").
    


## Footer (vale per tutti i siti)

Il footer segue il riferimento https://carloforte-tours.com/ e non va inventato a parte.

Sotto il logo c'è una riga di intro. IT: "Una guida per scoprire <località> dal mare. Rotte e soste possono variare in base alle condizioni del giorno." EN: "A guide to discovering <place> from the sea. Routes and stops may vary with the day's conditions."

Colonna "In questa guida" / "In this guide": Tour in barca / Boat tours, Fornitori / Providers, Partenze / Departures, Cosa vedere / What to see.

Colonna "Pianifica" / "Plan": Cosa portare / What to bring, Domande frequenti / FAQ, Crediti foto / Photo credits.

Link "Torna in alto ↑" / "Back to top ↑" verso l'ancora della hero.

Crediti foto con titolo "Crediti foto" (IT) / "Photo credits" (EN), autore, titolo e licenza per ogni foto.

Nel footer non c'è nessuna nota di affiliazione.


Footer, correzione: i crediti foto non sono un blocco visibile in fondo alla pagina. Il link "Crediti foto" nel footer apre una modale (elemento dialog) con l'elenco completo: autore, titolo, licenza e link alla fonte per ogni foto. La modale si chiude con il pulsante di chiusura e con Esc.

Nel footer, accanto al link lingua, deve essere sempre visibile il link "Torna in alto ↑" / "Back to top ↑" verso l'ancora della hero. Non va mai nascosto né spostato nella modale.


Footer, correzione: i crediti foto non sono un blocco visibile in fondo alla pagina. Il link "Crediti foto" nel footer apre una modale (elemento dialog) con l'elenco completo: autore, titolo, licenza e link alla fonte per ogni foto. La modale si chiude con il pulsante di chiusura e con Esc.

Nel footer, accanto al link lingua, deve essere sempre visibile il link "Torna in alto ↑" / "Back to top ↑" verso l'ancora della hero. Non va mai nascosto né spostato nella modale.


## Card tour statiche con dati verificati (vale per tutti i siti)

`StaticExperienceCard.astro` mostra l’immagine, il titolo, la valutazione e il prezzo verificati di un tour. L’intera card apre la pagina affiliata tracciata; non aggiungere un calendario, una CTA separata, numerazione, porto o ID visibile se il layout approvato non li richiede.

- Conservare i dati in un modulo statico della destinazione insieme alla fonte e alla data dell’ultima verifica. Aggiornare i prezzi e le valutazioni almeno una volta al mese.
- Passare alla card un prezzo già formattato, valutazione, conteggio recensioni, URL tracciato e tag di località per `TourFilterBar.astro`.
- Non inventare titoli, prezzi o recensioni e non presentare uno snapshot come disponibilità in tempo reale.
- Le card statiche non richiedono `GygTourWidget.astro`, `GygWidgetScript.astro` o lo script GetYourGuide. Usare i widget solo quando il progetto richiede esplicitamente disponibilità live; non mostrare entrambi i formati per lo stesso tour.
- Prima della pubblicazione, verificare che immagini e dati siano quelli della destinazione e che i link affiliati siano correttamente tracciati.

## Parola "schede" e pulsanti commerciali (vale per tutti i siti)

Nel sito non si usa mai la parola "scheda" o "schede", né in testi, né in pulsanti, né in link, né nelle etichette accessibili. Il riferimento alle fonti non parla di "schede": si scrive direttamente il contenuto.

I pulsanti e i link di invito all'azione sono commerciali e descrivono il tour, non la pagina. Esempi IT: "Vedi tour in gommone", "Vedi tour in barca a vela", "Vedi tour in catamarano", "Vedi tour in barca". EN: "See gommone tours", "See sailing boat tours", "See catamaran tours", "See boat tours". Non usare "Vedi scheda tour in ..." né "Dettagli del tour" come etichetta di pulsante.

Le descrizioni delle barche e dei tour devono informare sul contenuto dell'esperienza. Non scrivere frasi che rimandano a una scheda o a una fonte.


## Icone per tipologia di barca (vale per tutti i siti)

Nella sezione che presenta le tipologie di barca (es. "Quale barca scegliere") ogni tipologia ha un'icona riconoscibile accanto al titolo:

Barca: icona di barca a motore o da pesca.

Gommone: icona di gommone (RIB).

Catamarano: icona di catamarano a due scafi.

Barca a vela: icona di barca a vela.

Le icone sono SVG inline con aria-hidden="true", non decorative per lo screen reader: il nome della tipologia è già nel titolo. Non usare immagini raster per le icone e non cambiare la tipologia nel titolo in base all'icona.


## Favicon (vale per tutti i siti)

Ogni sito ha un favicon proprio, non quello di default del browser. Il layout collega il file con `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`, e il file `public/favicon.svg` è nel progetto del sito.

Il favicon è un'icona semplice e riconoscibile della destinazione, con colori del sito, leggibile a 16px. Non usare foto, testo lungo o loghi di terzi.

Prima della pubblicazione, controllare nella preview che la scheda del browser mostri il favicon del sito e che il file risponda 200 su /favicon.svg.


## Anteprime social, Open Graph (vale per tutti i siti)

Ogni pagina ha i meta tag Open Graph e Twitter Card, così che le anteprime su WhatsApp, Facebook, LinkedIn e X mostrino titolo, descrizione e immagine corretti.

Tag obbligatori nel layout: og:type, og:site_name, og:title, og:description, og:url, og:locale, og:image (con og:image:width, og:image:height e og:image:alt), twitter:card con valore summary_large_image, twitter:title, twitter:description e twitter:image.

L'immagine social è una foto del sito con licenza compatibile, 1200x630 px, con alt descrittivo. Non usare il logo come immagine social. Il link og:image deve essere assoluto (dominio ufficiale).

Og:title e twitter:title coincidono con il title della pagina. Og:description e twitter:description coincidono con la meta description.

Prima della pubblicazione, controllare nella preview che og:image risponda 200 e che i tag siano presenti in IT e EN.


## Dati strutturati di pagina e destinazione (vale per tutti i siti)

Il JSON-LD della pagina è un solo `@graph` nel layout. Oltre a Organization, WebSite, Service, BreadcrumbList, ImageObject e FAQPage, include anche WebPage e TouristDestination, senza tipi duplicati.

WebPage: nome uguale al title della pagina, description uguale alla meta description, inLanguage "it" o "en", isPartOf collegato al WebSite, about collegato a TouristDestination.

TouristDestination: name con la località, geo o containedInPlace con la località e il paese, description con la stessa descrizione della pagina. Nessun prezzo, valutazione, disponibilità o recensione.

Il dominio nei dati strutturati è quello ufficiale. Finché il sito è noindex, questi dati restano nel codice ma non vengono indicizzati.


## Navigazione in alto (vale per tutti i siti)

La barra di navigazione (GuideNavigation, prop `items`) ha 9 voci nell'ordine della pagina: Esperienze, Fornitori, Partenze, Quale barca, Territorio, Cosa vedere, Informazioni pratiche, Cosa portare, FAQ. La voce "Partenze" (EN "Departures") punta sempre a `#partenza`. Le etichette in `nav` (IT e EN) hanno la stessa lunghezza di `navItems`.


## Stack obbligatorio (vale per tutti i siti)

Ogni sito va costruito in Astro con `@workspace/landing-ui` (questo repo). Non creare mai un sito come app React, Vite o altro stack generico su Replit. I nuovi progetti partono da un progetto Astro esistente (es. il sito Cagliari, via `sourceReplId`). Prima di dichiarare un progetto avviato, verificare che `package.json` contenga `astro` e `@workspace/landing-ui` e che le pagine siano in `src/pages/*.astro`.


## Stile del copy (vale per tutti i siti)

La risposta diretta sotto l'H1 è calda e diretta, non fredda o burocratica. Apre con una domanda in seconda persona ("Cerchi un'escursione in barca a <località>?", EN "Looking for a boat trip in <place>?"). Usa frasi concrete ("si parte da…", "si vedono dal mare") e non formule impersonali come "le partenze per l'area comprendono" o "sono indicate da". Non nominare tipologie di barca o tour che non sono nell'elenco scelto per il sito.


## Shell del sito (vale per tutti i siti)

Componenti condivisi per header, footer, crediti foto e carosello barche. Importarli da `@workspace/landing-ui` e caricare `@workspace/landing-ui/styles/site-shell.css` dopo gli altri stili.

- `SiteHeader.astro`: marchio, switch IT/EN e pulsante verso GetYourGuide.
- - `SiteFooter.astro`: colonne di link, link "Torna in alto" e dialog dei crediti foto.
  - - `BoatTypes.astro`: sezione "Quale barca" con carosello di tipologie di barca, usa `destination-carousel` di `DestinationSights`.
    - - `BoatTypeIcon.astro`: icone rib, sailboat, catamaran.
     
      - Non ricreare header, footer o carosello in un progetto: usare questi componenti.
      - 


## Foto obbligatoria nella hero (vale per tutti i siti)

Ogni pagina ha una foto nella hero. `PortableHero.astro` richiede lo slot `media` e il build fallisce se manca. Passare la foto con `<figure slot="media">` usando una foto già presente nel progetto, con licenza e attribuzione in Crediti. La hero su desktop (da 861px) ha due colonne di pari larghezza: testo a sinistra, foto a destra.


## Foto per tipologia di barca (essenziale, vale per tutti i siti)

Nella sezione "Quale barca" ogni tipologia (gommone/RIB, barca a vela, catamarano, barca a motore) deve avere una foto che mostri proprio quel tipo di imbarcazione, in mare, con licenza libera e attribuzione nei Crediti.

- Non usare una foto di spiaggia, di costa o di un'altra tipologia per rappresentare una barca.
- - Non riusare la stessa foto per due tipologie, né quella della hero.
  - - Se non esiste una foto adatta e attribuibile per una tipologia, la tipologia non va mostrata finché la foto non c'è: non sostituirla con una foto generica.
    - 


## Sezione "Quale barca" (vale per tutti i siti)

- Una card per tipologia presente tra i tour scelti del sito. Se una tipologia non ha un tour verificato, la card non compare.
- - Foto della card: deve mostrare quel tipo di imbarcazione in mare, con licenza libera e attribuzione. Mai foto di spiaggia o di costa al posto di una barca, mai la stessa foto per due tipologie o per la hero.
  - - Testo della card: solo da una scheda tour reale del sito. Niente descrizioni generiche di tipologie di barca.
    - - Intro della sezione: nessuna frase di riempimento. Se non c'è un testo dalle schede, si mostra solo il titolo.
      - - Pulsante: "Vedi tour in <tipologia>" per ogni card, mai lo stesso testo su tutte.
        - - Eyebrow ed etichette: nella lingua della pagina, presi dal copy tradotto.
         
          - ## Verifica prima di dichiarare (vale per tutti i siti e il template)
         
          - - Una correzione si dichiara fatta solo dopo averla riletta nel file di origine, non dopo l'invio della richiesta.
            - - Build, astro check e preview si dichiarano verificati solo con comando ed esito. Altrimenti si scrive "non verificato".
              - 


## Widget GetYourGuide: valori live (solo quando richiesti)

Per mostrare disponibilità in tempo reale, caricare `GygWidgetScript.astro` una sola volta e configurare `partnerId`, `cmp` e locale nella destinazione corrente; non ereditare valori di un altro sito. Le card statiche non caricano questo script.

- Per ogni tour live: `data-gyg-href="https://widget.getyourguide.com/default/availability.frame"`, `data-gyg-widget="availability"`, `data-gyg-variant="vertical"`, `data-gyg-currency="EUR"`, locale `it-IT` o `en-US`, `data-gyg-partner-id`, `data-gyg-cmp` e `data-gyg-tour-id`.
- Inserire un elemento per tour in `AvailabilityGrid.astro`. Se la sezione è vuota, controllare prima script e attributi del widget.

## Lunghezza della risposta diretta (vale per tutti i siti)

La risposta diretta sotto l'H1 è circa 40 parole, massimo 45. Tenere domanda di apertura, località, tipo di tour e due o tre mete riconoscibili. Partenze dettagliate e meteo vanno nella sezione Partenze o nelle FAQ, non nella hero.

Esempio approvato (IT): "Cerchi un'escursione in barca a Olbia? Scopri il Golfo di Olbia in gommone o in barca: Tavolara, Molara e Capo Figari si vedono davvero dal mare. Si parte da Olbia, Pittulongu e Golfo Aranci, e ogni giornata dipende dal mare."


## Barra CTA mobile (StickyTourCta, versione 1.0.6)

- Mostra sotto 720px, in basso, senza pulsante di chiusura.
- - Contenuto: titolo del tour con più recensioni, numero di recensioni, a partire da con il prezzo letto dalla scheda GetYourGuide, pulsante verso la scheda.
  - - Eccezione alla regola sul prezzo: il prezzo nella barra è un dato verificato sulla scheda, non copy. Va aggiornato quando cambia.
    - 


## Header e barra CTA mobile (versione 1.0.7, obbligatorio)

- Header sotto 720px: marchio compatto (solo la parola principale). Il pulsante "Vedi tour" del header è nascosto su mobile: al suo posto c'è la barra in basso.
- - Barra `StickyTourCta` su mobile: titolo, prezzo "a partire da" in grassetto, recensioni, pulsante pieno. Angoli superiori arrotondati, non chiudibile.
  - - Il sito usa `SiteHeader` e `StickyTourCta` dal template, senza CSS locale per header o barra.
    - 
