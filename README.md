# @workspace/landing-ui

Libreria UI condivisa in Astro (componenti modulari, stili neutri e font locali) per i siti di destinazioni.

## Modello di riferimento: interfaccia «tipo app»

Segui **[docs/interfaccia-app.md](docs/interfaccia-app.md)**. Le sezioni sotto riguardano i componenti Astro dei siti non ancora passati.

## Allineare un sito esistente

Parti da **[docs/allineare-un-sito.md](docs/allineare-un-sito.md)**: procedura unica, controlli e richiesta pronta da incollare. In caso di conflitto con una vecchia nota di versione, vale la guida più recente.

## Ricerca sulla mappa (2.1.1)

La mappa dei luoghi mostra la ricerca solo con più di 10 luoghi. Fino a 10 i segnaposto si vedono tutti e si toccano direttamente. È automatico: nessuna impostazione nei siti.

## Ricerca e filtri nell’interfaccia app (2.1.2)

Nell’interfaccia «tipo app» non mostrare la barra di ricerca né in home né nel catalogo: la home guida con luoghi e idee e il catalogo completo è esplorabile con filtri. In home non mostrare neppure il pulsante «Filtri»; i filtri restano disponibili nel catalogo. Le categorie e le pagine tematiche restano percorsi di navigazione distinti.

## Sezioni operatori e guide in home (2.1.5)

Nell’interfaccia «tipo app», mostra «Con chi andare» e «Prima di partire» come sezioni consecutive a tutta larghezza, operatori prima e guide subito dopo. Fino a 3 guide usa card semplici in griglia; da 4 in su evidenzia la prima e mostra al massimo altre 5 guide in righe editoriali con miniatura, titolo e breve descrizione. Mantieni l’elenco leggero e senza un riquadro alto che lasci spazio vuoto. Le descrizioni sono facoltative: usa `summary` nei dati italiani e la coppia IT/EN in `englishGuides`; non inventare testo se manca. Allinea tutte le guide pubblicate tra `site.json` e `englishGuides`, nello stesso ordine. Il link «Guide» nell’intestazione porta all’indice completo. La pagina indice delle guide mantiene la propria griglia.

Nelle pagine Astro, usa lo stesso schema di `GuideMagazine` nell’archivio `/guide/` e nelle guide correlate degli articoli. L’archivio mantiene H1 e introduzione, poi mette in evidenza la prima guida e dispone le altre in righe; negli articoli escludi la guida corrente e metti per prima la relazione più pertinente.

## Archivio guide nell’interfaccia app (2.1.6)

Anche la pagina `/guide/` dell’interfaccia React usa `GuideList magazine`, così l’archivio mostra lo stesso schema editoriale della home; sotto le 4 guide torna automaticamente alla griglia semplice. Mantieni questo layout allineato con `GuideMagazine` nelle pagine Astro e nelle guide correlate degli articoli.

## Stili delle guide nelle pagine copiate nell’app (2.1.7)

Le pagine Astro mostrate dentro l’interfaccia React non portano con sé gli stili dei componenti: replica gli stili visibili in `app/src/content.css`. Per `GuideMagazine`, mantieni in `content.css` la prima card in evidenza, le righe laterali a desktop e la disposizione impilata su mobile, così archivio e articoli correlati hanno lo stesso aspetto nella preview app.

## FAQ condivise tra home e guide (2.1.8)

`ArticlePage.astro` usa `FaqAccordion`, lo stesso elemento riutilizzato nelle FAQ della home e nelle pagine attrazione. Mantieni un unico riquadro con separatori interni; le risposte sono chiuse all’apertura e si espandono con il controllo nativo, senza JavaScript. `app/src/content.css` deve conservarne la stessa presentazione quando le pagine Astro vengono mostrate nell’interfaccia React. Non usare `PortableQaList` o CSS FAQ locali negli articoli.

## Overlay e widget a comparsa (2.1.10)

Nel contenuto dell’interfaccia app, marca con `data-overlay-host` il contenitore più vicino che deve lasciare uscire un menu, un calendario o un altro popover. Il template gli applica `position: relative`, `z-index: 1` e `overflow: visible`, così il popover può sovrapporsi alla sezione successiva senza essere tagliato. Non usare `overflow: hidden`, `clip` o `auto` sul contenitore o sui suoi antenati. Per la procedura completa, i casi con Shadow DOM e i controlli desktop/mobile, segui **[docs/widget-popovers.md](docs/widget-popovers.md)**.

## Scheda del tour in finestra (2.1.0)

Nell’interfaccia «tipo app» **ogni card deve aprire la scheda in finestra**: compila `tourSheets` per tutti i tour del catalogo. Ricava `description`, `included`, `meeting` e `know` dagli annunci del sito (JSON del catalogo), in breve e in tutte le lingue; se un annuncio si contraddice, ometti il dato. `advice` («Il mio consiglio») si scrive solo se è davvero un consiglio della guida: mai metterci il testo dell’operatore. Controlla che il numero di schede coincida con quello dei tour.

## Pagine compatte

Home senza foto grande, titolo e filtri in alto, date ed etichette leggibili: **[docs/pagine-compatte.md](docs/pagine-compatte.md)**.

## Pagine attrazione

Per creare o correggere una pagina attrazione segui **[docs/pagine-attrazione.md](docs/pagine-attrazione.md)**. Sostituisce le procedure delle note di versione precedenti.

## Archivio dei luoghi

Con almeno quattro pagine attrazione crea `/attrazioni/`: [docs/pagine-attrazione.md, «Archivio dei luoghi»](docs/pagine-attrazione.md#archivio-dei-luoghi-attrazioni-enattractions), con passi ed esempio di codice.

## Installazione in qualsiasi progetto Replit / Astro

```bash
pnpm add @workspace/landing-ui@github:bmob-agency/siti-affiliati
```

## Aggiornamento all’ultima versione

`pnpm update` non sposta una dipendenza fissata a un commit. Usa:

```bash
pnpm add "@workspace/landing-ui@github:bmob-agency/siti-affiliati"
```

Poi segui docs/allineare-un-sito.md.

## Novità 2.1.11: pagina di trasporto pubblico

`TransitSearchHero.astro` offre una hero riutilizzabile per le pagine di ricerca di autobus, treni o altri collegamenti pubblici: titolo, introduzione, pannello neutro con widget e breadcrumb facoltativi sotto la ricerca. L’host gestisce i menu e i calendari a comparsa; `app/src/content.css` conserva lo stesso layout nelle pagine copiate nell’interfaccia React. Per la struttura editoriale e i controlli obbligatori, seguire **[docs/pagina-trasporto-senza-auto.md](docs/pagina-trasporto-senza-auto.md)**.

## Novità 1.30.0: modello condiviso per home, catalogo e prezzi

`PriceReport` può renderizzare il confronto completo dei tour nella pagina prezzi, con conteggio dinamico e nota sulla data di verifica. `TourFilterControls` supporta la ricerca; il pannello mantiene le pills, disattiva le combinazioni senza risultati e non ripete i nomi dei filtri selezionati sotto la barra. Le card mobile riempiono l’area immagine e il footer usa gruppi compatti di link.

Regole e controlli aggiornati: **[docs/catalogo-e-prezzi.md](docs/catalogo-e-prezzi.md)** e **[docs/allineare-un-sito.md](docs/allineare-un-sito.md)**. La guida SEO usa l’helper `@workspace/landing-ui/catalog-seo` per impedire che title, H1 o H2 del catalogo ripetano la frase principale della home, in IT e EN.

Per aggiornare un sito esistente, aggiorna il pacchetto e segui l’intera checklist di allineamento. I dati della destinazione restano specifici del sito.

## Novità 1.29.2

`FaqAccordion`: più spazio sotto l’ultima domanda, così il divisore della sezione successiva non resta attaccato. Nessuna modifica nei siti.

## Novità 1.29.1

Solo istruzioni: con l’archivio dei luoghi, in home «Cosa vedere» mostra i quattro principali e il link «Vedi tutte le attrazioni».

## Novità 1.29.0

`PortMeetingPoints`: riquadro colorato, icona del segnaposto sulle card e mappa di tutti i porti subito visibile. Le props non cambiano.

## Novità 1.28.1

Solo istruzioni: comando di aggiornamento corretto, esempio dell’archivio compilato e chiarito, casi senza prezzo a persona.

## Novità 1.28.0

`DestinationSights boxed` con `kicker` e `price`: nell’archivio dei luoghi ogni card è un unico riquadro cliccabile.

## Novità 1.27.3

Solo istruzioni: passi ed esempio di codice per l’archivio dei luoghi; chiarito che un tour si collega a un luogo solo se la scheda lo nomina.

## Novità 1.27.2

`DestinationSights`: `price` facoltativo per card («Da 55 €»), usato nell’archivio dei luoghi. In docs/pagine-attrazione.md i titoli di sezione consigliati per l’archivio.

## Novità 1.27.1

`AttractionDirectory`: al posto del link `allTours`, lo slot `final-cta` con `FinalActivityCta`.

## Novità 1.27.0: archivio dei luoghi

Nuovo `AttractionDirectory` per `/attrazioni/`. `SiteHeader` accetta `attractionsHref` (su tutte le pagine), `DestinationSights` il link `more`, `QuickChoice` e la mappa i link `internal`. Istruzioni in docs/pagine-attrazione.md, sezione «Archivio dei luoghi».

## Novità 1.26.0: operatori, casi particolari

Il confronto in `OperatorPageContent` accetta **al massimo 3 colonne** (prima 4) e la pagina con un solo tour ha lo spazio corretto. Prima di aggiornare riduci i confronti a tre operatori. Casi particolari in docs/pagine-operatore.md.

## Novità 1.25.1

Solo istruzioni: guida `docs/allineare-un-sito.md` ed esempi di codice in `docs/pagine-operatore.md`.

## Novità 1.25.0: operatori (home, confronto, pagina singola)

Nuovi: `TopOperators`, `OperatorDirectory`, `OperatorPageContent`, `buildOperators` (`./operators`), `formatEuro` (`./money`). Istruzioni complete in **[docs/pagine-operatore.md](docs/pagine-operatore.md)**.

Regole valide per tutti i siti:
- **Prezzi:** un solo formato, `formatEuro`: «83,50 €», «55 €». Mai un solo decimale né «,00», anche in FAQ, `llms.txt` e testi.
- **Consigli di scelta:** sempre `QuickChoice`, mai blocchi fatti a mano.
- **Operatori in evidenza:** sempre `TopOperators`, in home e nelle pagine operatore.
- **Menu:** `operatorsHref` su tutte le pagine (vedi 1.24.0).

**Aggiornare un sito:** segui docs/allineare-un-sito.md.

## Novità 1.24.0: voce «Operatori» nel menu

`SiteHeader` accetta `operatorsHref`: se il sito ha una pagina di confronto degli operatori, passala in **tutte** le pagine, nella stessa lingua. La voce compare nel menu desktop e nella barra mobile. Non passarla se la pagina non esiste.

## Novità 1.23.0: domande condivise tra home e pagine attrazione

**Regola attuale:** le domande frequenti della home e delle pagine attrazione usano `FaqAccordion`; dalla versione 2.1.8 lo usano anche gli articoli guida. Non usare `PortableSection` + `PortableQaList` in home o guide e non aggiungere CSS locale.

```astro
import FaqAccordion from "@workspace/landing-ui/FaqAccordion.astro";

<FaqAccordion id="faq" heading={title} items={faqs.map(({ q, a }) => ({ question: q, answer: a }))} />
```

## Novità 1.22.0: card «Cosa vedere» solo foto

**Regola attuale:** le card di `DestinationSights` mostrano foto, nome e freccia, senza testo descrittivo. Il racconto sta nella pagina dell’attrazione.

- Il testo resta solo per le card senza pagina collegata, oppure con `showDescriptions`.
- Senza testo conta la foto: luminosa, riconoscibile nel ritaglio verticale 3:4, mai una sagoma in controluce. Accredita ogni foto.
- Rimuovi CSS locali che ridefiniscono la descrizione.

## Novità 1.21.0: card dei porti in home

**Regola attuale per i punti d’imbarco in home** (prevale sulle note precedenti):

- **Tre o più porti:** usa `PortMeetingPoints`. All’apertura si vedono solo le card dei porti (nome, numero di tour, prezzo «da»).
- **Porto con una sua pagina:** la card è un link (freccia) a quella pagina, nella stessa lingua. Indirizzi e mappa stanno lì.
- **Porto senza pagina** (compresa la città principale, che coincide con la home): la card (+) apre indirizzi, tour e mappa; una seconda card chiude la prima.
- **Meno di tre porti:** usa direttamente `TourMeetingPointMap`, come prima.
- Gli indirizzi restano chiusi: non passare `addressesOpen`. Con un solo punto il componente lo apre quando si sceglie il porto.
- Passa `href` solo se la pagina esiste. Non creare una pagina per la città principale né per un porto con un solo tour.
- Unisci i punti con lo stesso indirizzo; non unire pontili o coordinate diverse.

```astro
---
import PortMeetingPoints from "@workspace/landing-ui/PortMeetingPoints.astro";
---
<section id="partenza">
  <PortMeetingPoints
    title={mapTitle}
    intro="Scegli il porto per vedere indirizzi, tour e mappa."
    ports={ports} // { name (uguale a place.group), meta, href? }
    map={mapProps}
  />
</section>
```

## Novità 1.20.2

Solo istruzioni: guida unica alle pagine attrazione in `docs/pagine-attrazione.md`.

## Novità 1.20.1

Il numero di risultati e «Ordina per» restano sempre sulla stessa riga, anche se il sito impone `width: 100%` ai paragrafi. Non serve CSS locale.

## Novità 1.20.0: pagine POI con filtri, foto, racconto e domande

Schema da usare per **ogni nuova pagina POI**. Sostituisce le card «Perché vedere» e la descrizione lunga (1.19.0 e precedenti restano solo per compatibilità).

Ordine: H1 → filtri → tour → foto e racconto → domande → «Altre attrazioni» → invito finale.

```astro
---
import AttractionPageContent from "@workspace/landing-ui/AttractionPageContent.astro";
import TourFilterControls from "@workspace/landing-ui/TourFilterControls.astro";
import { faqPlainText, faqMarkdown } from "@workspace/landing-ui/faq-links";
---

<AttractionPageContent
  basePath={basePath}
  associatedToursCount={matchingTours.length}
  relatedTitle="Altre attrazioni"
  relatedAttractions={relatedPois}
  story={{
    heading: `${poi.name} visto dal mare`,
    paragraphs: [poi.story],
    place: poi.place,
    image: poi.storyImage, // { src, srcSet, alt, width, height }
  }}
  faq={{ heading: `Domande su ${poi.name}`, items: poi.faqs }}
>
  <section slot="associated-listings" id="esperienze" aria-label={`Escursioni vicino a ${poi.name}`}>
    {matchingTours.length > 1 && <TourFilterControls target="#esperienze" lang="it" mobileSheet showSearch {...filterOptions} />}
    <StaticExperienceGrid items={cards} columns={4} />
  </section>
  <FinalActivityCta slot="final-cta" {...ctaProps} />
</AttractionPageContent>
```

In inglese usa `target="#tours"`, `id="tours"`, `lang="en"`.

### Filtri

Passa a `TourFilterControls` solo le opzioni presenti tra i tour della pagina (tipo di barca, formula, partenza, durata). Con un solo tour non mostrare i filtri. Per gli elenchi ricercabili usa `showSearch` e passa a ogni card `searchText` con titolo, esperienza e luoghi verificati.

### Foto

- Foto vera, luminosa, preferibilmente scattata dal mare, con licenza che permette l’uso commerciale. Mai immagini generate con AI.
- Salva autore, fonte, licenza e URL e mostrali nei crediti fotografici del sito.
- Almeno 1024 px di larghezza, in WebP con `srcSet`. Il titolo può dire «visto dal mare» solo se la foto e il testo lo sostengono.

### Racconto

- Un solo paragrafo di 25–50 parole che descrive cosa si vede: niente elenco di numeri ripetuti altrove.
- `place` è una riga con parco o località. Nessun link a Google Maps.
- Solo fatti verificati; una tappa citata in un programma non è una sosta garantita.

### Domande

- Da tre a cinque domande che aiutano a scegliere: prezzo, tempo o distanza, cosa è incluso, mare o terra, ingresso, parcheggio, periodo.
- Prezzi calcolati dal catalogo, mai scritti a mano. Controlla che «con il pranzo» non includa uscite brevi classificate male.
- Non ripetere nel racconto e nelle risposte la stessa informazione.
- Informazioni pratiche (biglietti, parcheggi, accessi) verificate su fonti affidabili e ricontrollate a ogni stagione.
- Link interni nel formato `[testo](/percorso)`: solo pagine esistenti, nella stessa lingua, una volta per destinazione.
- JSON-LD `FAQPage` con `faqPlainText(answer)`; in `llms-full.txt` usa `faqMarkdown(answer, origin)`. Le domande non garantiscono i riquadri FAQ su Google.

### Aggiornare un sito esistente

1. `pnpm update @workspace/landing-ui`.
2. In ogni pagina POI passa `story` e `faq`, aggiungi i filtri nello slot `associated-listings` e togli `reasons`, `description` e lo slot `attraction-media`.
3. Rimuovi copie locali di racconto, domande, «Altre attrazioni» e il CSS che li ridefinisce.
4. Aggiorna i controlli QA (ordine delle sezioni, link delle risposte, foto e crediti).
5. Esegui build e QA e controlla ogni coppia IT/EN su computer e telefono.

Dalla 1.20.0 l’invito finale non usa più `content-visibility`: risultava un rettangolo nero nelle catture a pagina intera.

## Novità 1.19.0: sezione «Perché vedere» con card bianche

La sezione `reasons` di `AttractionPageContent.astro` usa card **bianche con bordo grigio sottile**, con **solo titolo e testo**: niente foto, icone, numeri, badge, fondi scuri o sfumature. Sono su tre colonne da 601 px in su e su una colonna su telefono, a tutta la larghezza del contenitore.

```astro
<AttractionPageContent
  ...
  reasons={{
    heading: `Perché vedere ${poi.name}`,
    items: poi.reasons, // tre elementi { title, text }, tradotti in IT ed EN
  }}
>
```

Come scrivere le card:

1. Tre card per POI, per riempire la riga senza spazi vuoti.
2. Titolo breve che nomina la cosa da vedere (es. «Il faro sulla sommità»).
3. Una o due frasi con un fatto verificato su fonti ufficiali; numeri e misure vanno nel testo.
4. Voce da esperto locale: niente ovvietà, consigli generici o rimandi alle schede del catalogo.
5. Se non hai fatti utili e verificati, non passare `reasons`: la sezione non compare.
6. Riporta le stesse informazioni in `llms-full.txt`, in italiano e in inglese.

Aggiornare un sito già esistente:

1. `pnpm update @workspace/landing-ui`.
2. Rimuovi il CSS locale che ridefinisce `.attraction-reason-card` o `.attraction-reasons-grid`.
3. Togli `highlight` dai dati: resta accettato per compatibilità, ma non viene mostrato.
4. Aggiorna i controlli QA che si aspettano numeri (`attraction-reason-number`) o badge (`attraction-reason-highlight`).
5. Esegui build e QA e controlla le pagine POI IT/EN su computer e telefono.

## Novità 1.17.0: pagine POI con i listing subito dopo l’H1

Le pagine POI aprono con link di ritorno e H1 compatto; il primo contenuto dopo il titolo è la griglia dei tour associati. Non inserire prima della griglia una foto hero, una descrizione introduttiva o un H2 che ripeta il titolo. In questo modo la prima riga di listing resta visibile senza perdere i contenuti editoriali.

`AttractionPageContent.astro` rendeva gli slot nell’ordine `associated-listings`, `attraction-media` (facoltativo), descrizione. Dalla versione 1.18.0 «Altre attrazioni» e le card sul motivo della visita seguono i listing. Inserisci la foto rappresentativa nello slot `attraction-media` solo quando serve; la sintesi e l’approfondimento restano dopo i listing.

## Novità 1.18.0: card POI, fonti facoltative e testo aperto

`AttractionPageContent.astro` mostra l’ordine `associated-listings` → «Altre attrazioni» → `reasons` (se forniti) → `attraction-media` (se fornito) → descrizione → `final-cta` (se fornito). Inserisci l’invito all’azione finale nello slot `final-cta`, dopo tutto il contenuto editoriale e prima del footer; non collocarlo dentro la griglia dei listing. Le card `reasons={{ heading, items: [{ title, text }] }}` spiegano con fatti verificati perché vedere quel POI; non inserire consigli generici per riempire la pagina.

L’aspetto delle card è descritto in «Novità 1.19.0». Le immagini dei POI vanno nello slot separato `attraction-media`, non dentro le card `reasons`.

La prop `showSources` è `true` per impostazione predefinita. Impostala a `false` per conservare le fonti verificate nei dati e nei file LLM senza mostrare i link nella pagina. `descriptionExpandable` è `true` per impostazione predefinita; impostala a `false` per lasciare l’approfondimento aperto come testo normale, senza accordion.

Per il CTA conclusivo importa `FinalActivityCta` e definisci `ctaProps` con titolo, testo, etichetta del pulsante, URL e immagine accessibile: il componente va nello slot `final-cta`.

```astro
<AttractionPageContent ...>
  <section slot="associated-listings" id="tour-associati" aria-label={`Escursioni vicino a ${poi.name}`}>
    {matchingTours.map((tour) => <SiteTourCard tour={tour} lang="it" />)}
  </section>
  <figure slot="attraction-media">
    <img src={poi.image.src} alt={poi.image.alt} width={poi.image.width} height={poi.image.height} />
  </figure>
  <FinalActivityCta slot="final-cta" {...ctaProps} />
</AttractionPageContent>
```

## Novità 1.16.0: card compatte delle attrazioni correlate

`AttractionPageContent.astro` mostra le altre attrazioni in righe compatte con miniatura, nome, località e numero di esperienze collegate: tre colonne desktop, due tablet e una mobile. Ogni card resta un link interno alla pagina POI nella stessa lingua.

Ogni elemento di `relatedAttractions` richiede `title`, `locality`, `linkedExperiencesCount`, `linkedExperiencesLabel`, `href` e `image`. Calcola `linkedExperiencesCount` soltanto dagli ID dei tour associati esplicitamente e verificati per quel POI; localizza `linkedExperiencesLabel` al singolare o plurale. Non usare il numero di menzioni incidentali del POI nel catalogo.

## Novità 1.15.0: pagine per i POI curati

Ogni punto di interesse scelto e curato nella sezione «Cosa vedere» deve avere una pagina dedicata in italiano e in inglese, anche quando è associato a un solo tour verificato. Non creare pagine per ogni luogo citato incidentalmente nei programmi: il POI deve essere stato selezionato come contenuto editoriale e avere almeno un listing realmente pertinente.

`AttractionPageContent.astro` riunisce le sezioni condivise: area obbligatoria per i listing associati, media POI facoltativo, sintesi visibile e approfondimento apribile con fonti ufficiali, collegamenti alle altre attrazioni curate. Dalla versione 1.17.0 questo è anche l’ordine di visualizzazione. Le descrizioni e gli abbinamenti restano specifici della destinazione; non copiare dati, testi o associazioni tra siti.

```astro
---
import AttractionPageContent from "@workspace/landing-ui/AttractionPageContent.astro";

const matchingTours = tours.filter((tour) => tour.poiIds.includes(poi.id));
---

<AttractionPageContent
  basePath={basePath}
  associatedToursCount={matchingTours.length}
  relatedTitle="Altre attrazioni"
  relatedAttractions={relatedPois}
  reasons={{
    heading: "Perché vedere questa attrazione",
    items: [{ title: "Falesie sul mare", text: "Il promontorio supera i 180 metri." }],
  }}
  showSources={false}
  descriptionExpandable={false}
  description={{
    id: `descrizione-${poi.slug}`,
    heading: `Cosa sapere su ${poi.name}`,
    summary: poi.summary,
    paragraphs: poi.description,
    sources: poi.sources.map((source) => ({ label: source.title, href: source.url })),
    readMoreLabel: "Leggi la descrizione completa",
    sourcesLabel: "Fonti ufficiali",
  }}
>
  <section slot="associated-listings" id="tour-associati" aria-label={`Escursioni in barca vicino a ${poi.name}`}>
    {matchingTours.map((tour) => <SiteTourCard tour={tour} lang="it" />)}
  </section>
  <figure slot="attraction-media">
    <img src={poi.image.src} alt={poi.image.alt} width={poi.image.width} height={poi.image.height} />
  </figure>
</AttractionPageContent>
```

Questo snippet mostra la rotta italiana: nella rotta inglese passa i testi, gli slug e le etichette EN. `SiteTourCard` rappresenta l’adattatore di card già usato dal sito; sostituiscilo con il componente reale del progetto, mantenendo una card per ogni elemento di `matchingTours`. `associatedToursCount` deve corrispondere ai listing realmente renderizzati e serve a bloccare pagine senza tour; non viene mostrato sopra la lista. Le card delle altre attrazioni mostrano invece il conteggio dei soli tour associati esplicitamente e verificati, insieme alla località. Se non esistono altre attrazioni curate, passa `relatedAttractions={[]}`; la sezione non apparirà. Imposta `showSources={false}` solo se le fonti restano disponibili nei dati e nei file LLM.

Per ogni lingua, la pagina deve inoltre avere slug, `title`, `description`, canonical e alternate `hreflang` propri; dati JSON-LD `TouristAttraction`, `BreadcrumbList` e lista dei tour associati; un link dalla card «Cosa vedere» e link interni pertinenti alle altre pagine POI. Aggiungere gli URL alla sitemap, a `llms.txt` e `llms-full.txt`. Le fonti devono sostenere i fatti, il testo deve essere originale e scritto con la voce di un esperto locale. Non mostrare conteggi delle menzioni incidentali nel catalogo, non descrivere una tappa come sosta garantita e non usare recensioni o rating strutturati non verificati. Nelle card delle attrazioni correlate è consentito mostrare solo il conteggio dei tour associati esplicitamente e verificati. I link alle fonti ufficiali sono l’eccezione consentita alla regola sui link esterni non commerciali.

## Novità 1.14.2: confronto tra tipi nelle domande sui prezzi

`priceFaqs` nomina il tipo meno caro solo se i tipi a confronto sono almeno due e il suo prezzo tipico non supera quello di tutti i tour. Prima, con un solo tipo, poteva definire «la scelta più economica» una formula più cara della media. Basta aggiornare il pacchetto (`pnpm update @workspace/landing-ui`); i siti che passano un array `faqs` scritto a mano devono controllare la frase a mano.

## Novità 1.14.1: larghezza di pagina prezzi e sintesi

La pagina prezzi (`PriceReport`) e la sintesi in home (`PriceSummary`) occupavano tutta la larghezza dello schermo: ora seguono il contenitore del sito (`--max`, 1180 px). Basta aggiornare il pacchetto (`pnpm update @workspace/landing-ui`) e **rimuovere** eventuali contenitori `.wrap` aggiunti dal sito attorno a `PriceSummary`.

## Novità 1.14.0: pagina prezzi completa

Sostituisce le istruzioni 1.13.0. Novità: testi per il turista (mai «mediana»: «prezzo tipico», «di solito si spende»), tour senza prezzo fuori da **tutti** i conteggi, «Cosa dicono questi prezzi», «Come calcoliamo i prezzi», domande frequenti generate dai dati, sintesi in home (`PriceSummary.astro`) e funzioni in `@workspace/landing-ui/price-report`.

**Se hai già la 1.13.0:** `types`/`ports` sono gli stessi; sposta la pagina al nuovo indirizzo, passa `faqs` e `tours[].duration`, rimuovi copie locali.

## Come creare la pagina prezzi

Indirizzi: `/prezzi-escursioni-<luogo>/` e `/en/<place>-boat-tour-prices/`. Se la pagina è già pubblicata con un altro indirizzo, aggiungi un reindirizzamento invece di eliminarlo.

### 1. Controlla i dati (prima del codice)

- **Prezzi non credibili** (es. 1.500 € «a persona» per un gommone in esclusiva): controlla la scheda online. Se resta dubbio, passa `price: null`, sulla card `price: "Vedi prezzo"` / “See price”, togli `offers` dal JSON-LD e il prezzo dai file LLM. Il tour resta nel catalogo, ma non entra in nessun conteggio della pagina prezzi. Tieni gli ID in `src/data/suspect-prices.json` e segnalali al proprietario.
- **Persona e gruppo** mai nella stessa statistica (`perGroup`).
- **Tipo di barca** su ogni tour (vedi «Novità 1.11.0»).
- **Pranzo a tre stati:** `yes` incluso, `no` tra le esclusioni, `unknown` non indicato.
- **Durata:** `half` o `full`.
- **Niente dati inventati:** niente stagionalità, storico, calcolo per famiglie senza tariffe bambini, né «aggiornato al …» senza conoscere la data di raccolta.

### 2. Dati condivisi (`src/data/prices.ts`)

Un solo file serve pagina e home, così le cifre coincidono.

```ts
import { ALL_TOURS, toStaticCards } from "./catalog";
import type { PriceTour } from "@workspace/landing-ui/price-report";

export function priceTours(lang: "it" | "en"): PriceTour[] {
  const cards = toStaticCards(ALL_TOURS, lang); // stesso ordine di ALL_TOURS, titoli nella lingua giusta
  return ALL_TOURS.map((t, i) => ({
    price: t.priceAmount > 0 ? t.priceAmount : null,
    perGroup: t.perGroup,
    types: t.categories,
    ports: t.departures,
    lunch: t.categories.includes("pranzo") ? "yes" : t.lunchExcluded ? "no" : "unknown",
    duration: t.durationKey,
    card: cards[i],
  }));
}
```

Nel catalogo: `lunchExcluded = !categories.includes("pranzo") && /pranzo/i.test((act.details?.exclusions || []).join(" "))`.

### 3. La pagina (`src/components/PriceReportPage.astro`)

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import PriceReport from "@workspace/landing-ui/PriceReport.astro";
import { priceFaqs, priceStats } from "@workspace/landing-ui/price-report";
import { priceTours } from "../data/prices";
import { SITE_YEAR } from "../data/catalog";

const { lang } = Astro.props;
const en = lang === "en";
const path = en ? "/en/la-maddalena-boat-tour-prices/" : "/prezzi-escursioni-la-maddalena/";
const altPath = en ? "/prezzi-escursioni-la-maddalena/" : "/en/la-maddalena-boat-tour-prices/";
const tours = priceTours(lang);
const types = [
  { key: "motore", label: en ? "Motorboat" : "Barca a motore", ask: en ? "motorboat tour" : "un’escursione in barca a motore", countAs: en ? "motorboat tours" : "tour in barca a motore" },
  { key: "gommone", label: en ? "RIB boat" : "Gommone", ask: en ? "RIB boat tour" : "un’escursione in gommone", countAs: en ? "RIB boat tours" : "tour in gommone" },
  { key: "vela", label: en ? "Sailing boat" : "Barca a vela", ask: en ? "sailing tour" : "un’uscita in barca a vela", countAs: en ? "sailing tours" : "tour in barca a vela" },
  { key: "catamarano", label: en ? "Catamaran" : "Catamarano", ask: en ? "catamaran tour" : "un’escursione in catamarano", countAs: en ? "catamaran tours" : "tour in catamarano" },
];
const ports = [
  { key: "palau", label: "Palau", href: en ? "/en/boat-tours-from-palau/" : "/escursioni-barca-palau/" },
  { key: "la-maddalena", label: "La Maddalena" }, // senza pagina propria: niente href
  { key: "cannigione", label: "Cannigione", href: en ? "/en/boat-tours-from-cannigione/" : "/escursioni-barca-cannigione/" },
];
const faqs = priceFaqs(priceStats(tours, types, ports), {
  lang, year: SITE_YEAR, comparePorts: ["palau", "cannigione"],
  place: { name: "La Maddalena", at: en ? "in La Maddalena" : "alla Maddalena" },
});
const h1 = en ? "La Maddalena boat tour prices" : "Prezzi delle escursioni in barca a La Maddalena";
---
<BaseLayout lang={lang} path={path} altPath={altPath} pageKind="content" pageTours={[]} pageFaqs={faqs}
  title={en ? `La Maddalena boat tour prices compared (${SITE_YEAR})` : `Prezzi escursioni La Maddalena a confronto (${SITE_YEAR})`}
  description="… 110–155 caratteri, nella lingua della pagina …" focusKeyword={h1}
  breadcrumbs={[{ name: "Home", path: en ? "/en/" : "/" }, { name: en ? "Prices" : "Prezzi", path }]}>
  <PriceReport lang={lang} title={h1} tours={tours} types={types} ports={ports} faqs={faqs}
    compareTypes={["vela", "catamarano"]}
    comparison={{ items: allToursForComparison(lang), checkedOn: PRICE_DATA_CHECKED_ON }} />
</BaseLayout>
```

`allToursForComparison(lang)` deve contenere tutti i tour selezionati per il catalogo, non solo quelli con prezzo attendibile. `PRICE_DATA_CHECKED_ON` arriva dalla data reale di verifica; non usare la data corrente della build.

Il titolo SEO deve stare in 60 caratteri. Scegli per ogni sito:

- `compareTypes`: due tipi con prezzo tipico **davvero vicino**, altrimenti omettilo (il testo dice «ballano solo»).
- `comparePorts`: due porti che il turista confronta davvero, entrambi con almeno `minPortTours` (10) tour.
- `bands` e `budget` (100 €): adatti ai prezzi del sito.
- I testi generati sono pensati per escursioni in barca e per articoli italiani come «un’escursione…». Rileggi domande e risposte; se non suonano naturali, passa un array `faqs` scritto per il sito (`{ id, q, a }`), con le stesse cifre.

Regole per le risposte: ognuna deve capirsi da sola (cosa, dove, su quali dati), in linguaggio semplice; se un gruppo ha pochi tour, dillo; niente consigli ovvi.

### 4. Sintesi in home

Dopo il catalogo e i consigli per scegliere, senza grafici:

```astro
---
import PriceSummary from "@workspace/landing-ui/PriceSummary.astro";
import { priceTours } from "../data/prices";
---
<PriceSummary lang={lang} tours={priceTours(lang)}
  title={en ? "How much does a La Maddalena boat tour cost?" : "Quanto costa un’escursione alla Maddalena?"}
  href={en ? "/en/la-maddalena-boat-tour-prices/" : "/prezzi-escursioni-la-maddalena/"} />
```

### 5. Rotte, SEO e file LLM

1. Due rotte: `src/pages/prezzi-escursioni-<luogo>/index.astro` (`lang="it"`) e `src/pages/en/<place>-boat-tour-prices/index.astro` (`lang="en"`).
2. Link nel footer, colonna «Pianifica»: «Quanto costa» / “Tour prices”.
3. Aggiungi la coppia IT/EN a `sitemap.xml`, `llms.txt` e `llms-full.txt`, con le FAQ visibili in `llms-full.txt`.
4. Se la produzione usa riscritture esatte, aggiungi le quattro (con e senza `/`) in `artifact.toml`.
5. Controllo del sito: aggiorna il numero di URL in sitemap, escludi le due pagine dai controlli delle pagine catalogo (mappa, ItemList) e ignora le card senza `offers` in `AggregateOffer`.

Le FAQ aiutano motori e assistenti a citare risposte corrette, ma non garantiscono posizioni né citazioni; Google mostra raramente le FAQ a tendina.

### 6. Verifica

- A persona + a gruppo = totale indicato (i tour senza prezzo non compaiono).
- Ogni elenco a comparsa contiene il numero di tour del grafico; si chiude con ×, Esc e tocco fuori.
- Le cifre di home, grafici e FAQ coincidono; nessun «NaN» o «0 €».
- Nessuna parola «mediana» / “median” visibile.
- Telefono a 360 px senza scorrimento orizzontale; computer a due colonne; IT ed EN.

### Richiesta pronta da incollare all’agente del sito

> Aggiorna `@workspace/landing-ui` alla 1.14.0 e crea la pagina prezzi e la sintesi in home seguendo tutti i passi di «Come creare la pagina prezzi» nel README. Controlla prima prezzi anomali, tipo di barca, pranzo e durata. Rileggi le FAQ, verifica IT ed EN su telefono e computer e mostrami l’anteprima.

## Novità 1.12.0: icona + tipi di barca (comportamento storico)

La barra conserva l’icona filtro e le pill rapide. Dalla versione 1.30.0 le scelte secondarie non compaiono come chip sotto la barra: il pulsante mostra soltanto il badge con il numero dei filtri attivi. Per il comportamento attuale seguire «Novità 1.30.0» e `docs/catalogo-e-prezzi.md`.

Basta aggiornare il pacchetto (`pnpm update @workspace/landing-ui`). Le soste non hanno più una riga propria: stanno nella sezione «Soste» del pannello.

## Novità 1.11.0: pill «Barca a motore» e tipo di barca

Senza questa voce motonavi, motoscafi, battelli, yacht a motore e gozzi spariscono appena si filtra per tipo.

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`): `motore` è già tra le chiavi che si sommano (una **o** l’altra).
2. Aggiungi l’opzione in `categoryOptions`, dopo «Barca a vela»: `{ key: "motore", label: "Barca a motore" }` (EN `"Motorboat"`). Sulle card il tag è `category-motore`.
3. **Ogni tour deve avere un tipo di barca.** Il titolo spesso non lo dice («tour in barca»): leggi descrizione, tappe e inclusioni, nei casi dubbi guarda la foto, e salva il tipo in un unico file dati che prevale sul titolo.
4. Nelle traduzioni «giro in barca a vela» compare anche per battelli a motore: da solo non basta per assegnare `vela`.
5. Aggiungi al controllo del sito un errore se una card non ha nessun tag di tipo.

> Aggiorna `@workspace/landing-ui` alla 1.11.0 e applica «Novità 1.11.0» del README: classifica a mano il tipo di barca di tutti i tour, aggiungi la pill «Barca a motore» e controlla conteggi e pagine per tipo di barca in IT e EN.

## Novità 1.10.0: filtri a scelta multipla e soste

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. La scelta multipla è automatica. Rimuovi le copie locali del filtro e i controlli QA che si aspettano una sola voce attiva per gruppo.
3. Facoltativo: aggiungi le soste seguendo «Filtri a scelta multipla e soste».

**Cambio di comportamento:** se il sito ha chiavi di barca diverse da `gommone`, `catamarano`, `vela`, `motore`, `gozzo`, `yacht`, `motoscafo`, `motonave`, `barca`, passale in `anyOfCategories`; altrimenti due tipi di barca selezionati insieme non danno risultati.

## Filtri a scelta multipla e soste

In ogni gruppo si possono scegliere più voci; un secondo clic le toglie.

| Gruppo | Tag sulla card | Più voci insieme |
|---|---|---|
| Partenze | `departure-<key>` | una **o** l’altra |
| Barche (chiavi in `anyOfCategories`) | `category-<key>` | una **o** l’altra |
| Formule (privato, pranzo, tramonto…) | `category-<key>` | **tutte** |
| Soste | `stop-<key>` | **tutte** |
| Durata | `duration-<key>` | una **o** l’altra |

Gruppi diversi si combinano sempre. Le voci che porterebbero a zero risultati sono disattivate.

```astro
---
const stops = [{ key: "cala-coticcio", label: "Cala Coticcio", tours: [427046, 458889] }];
const cards = toStaticCards(tours).map((card, i) => ({
  ...card,
  filterTags: [...card.filterTags, ...stops.filter((s) => s.tours.includes(tours[i].id)).map((s) => `stop-${s.key}`)],
}));
---
<TourFilterControls lang="it" categoryHeading="Tipo di barca e formula" categoryOptions={categoryOptions}
  stopOptions={stops} mobileSheet={true} showSearch />
```

### Regole per le soste

- **Mai mescolare barche e punti di interesse**: le soste si passano solo in `stopOptions`, mai in `categoryOptions`. Hanno una sezione propria «Soste» (“Stops”) nel pannello.
- **Il tag va solo se la tappa è nel programma** del tour (campo `itinerary`, completato da `full_description`). Soste «possibili», «opzionali», «a scelta dello skipper», luoghi solo visti dal mare o citati nell’introduzione **non** contano. Se le fonti si contraddicono, niente tag.
- **Nessuna etichetta «possibile» o «da confermare»** nel sito.
- Leggi e classifica ogni tour a mano: un riconoscimento per parole chiave confonde «si vede Budelli» con «ci si ferma a Budelli».
- Tieni gli ID in un unico file dati del sito e ricontrollalo quando cambia il catalogo.
- Mostra solo luoghi con almeno un tour nella pagina.

### Richiesta pronta da incollare all’agente del sito

> Aggiorna `@workspace/landing-ui` alla 1.10.0 e applica «Filtri a scelta multipla e soste» del README. Leggi il programma di ogni tour e assegna le soste solo se previste. Controlla IT e EN su telefono e computer, anche combinando più filtri.

## Novità 1.9.0: scelta rapida sotto i tour delle pagine di partenza

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. Aggiungi `QuickChoice` alle pagine di partenza seguendo «Scelta rapida (pagine di partenza)» e rimuovi le copie locali.
3. Controlla che ogni pagina con più di 8 tour abbia il pulsante «Mostra altri» (vedi sotto).

**Correzione da fare nei siti esistenti:** il blocco `[data-tours-more-wrap]` va stampato quando `cards.length > 8` (cioè più di `initialVisible`), non sopra altre soglie. Con `cards.length > 24` le pagine da 9 a 24 tour mostrano solo 8 card e non c’è modo di vedere le altre. Aggiungi nel CSS del sito `.tours-more-wrap[hidden] { display: none; }`, così il pulsante sparisce quando i filtri lasciano 8 risultati o meno.

## Scelta rapida (pagine di partenza)

`QuickChoice.astro` risponde a «Quale escursione scegliere?»: per ogni bisogno diverso indica un tour, cosa si fa, il prezzo di partenza e, se serve, un limite con la ⓘ. È diverso da `TourChooser.astro` (le due domande della home).

```astro
---
import QuickChoice from "@workspace/landing-ui/QuickChoice.astro";
---
<section id="esperienze">…filtri, card, «Mostra altri»…</section>

<QuickChoice
  lang="it"
  title="Da Palau, quale escursione scegliere?"
  intro="Le scelte tra le uscite di questa pagina, in base a quello che cerchi."
  items={[
    {
      when: "Hai solo mezza giornata?",
      pick: "Gommone di 3–4 ore, con attrezzatura snorkeling.",
      note: "il cibo non è incluso.",
      href: tour.href,
      price: tour.price,
      perGroup: tour.perGroup,
    },
  ]}
/>
```

### Dove va

- **Sempre sotto l’elenco dei tour** (dopo «Mostra altri») e prima dei fornitori. Mai prima delle card né in mezzo alla griglia: le foto e i tour vengono prima.
- Nelle pagine di partenza e nelle pagine operatore (vedi docs/pagine-operatore.md). Nessun link di salto sotto l’H1.
- Resta visibile anche quando si usano i filtri.
- Su desktop due colonne, su telefono una; 4 consigli visibili, gli altri dietro «Vedi tutti i consigli» (restano nell’HTML).

### Quanti consigli

| Tour nella pagina | Consigli |
|---|---|
| 2–3 | uno per tour |
| 4–15 | quanti sono i bisogni davvero diversi, di norma 3–8 |
| oltre 15 | quanti sono i bisogni davvero diversi, di norma 4–8 |

Il numero dipende da listing e varietà dell’offerta: non riempire per arrivare a una cifra. Ogni consiglio deve rispondere a un bisogno diverso (spendere poco, mezza giornata, pranzo compreso, pochi a bordo, tramonto, uscita privata, barca a vela…) e citare un tour diverso.

### Cosa scrivere

- `when`: una domanda breve sul bisogno («Vuoi il pranzo compreso e pochi a bordo?»).
- `pick`: descrizione diretta di barca, durata e cosa è compreso. **Niente «Guarderei…»** o «Io sceglierei…».
- `note`: solo un limite che cambia la scelta e che non si capisce da titolo e prezzo: cibo o attrezzatura non inclusi, tassa o carburante da pagare a parte con l’importo, numero minimo di iscritti, punto d’imbarco scomodo, nessuna recensione o pochissime, soste fuori destinazione. Senza un limite così, **non scrivere la nota**.
- **Niente ovvietà** («sconsigliato a chi soffre il mal di mare», «mezza giornata, meno tempo in mare», «costa di più», «le bevande extra si pagano»).
- **Niente etichette ripetute** («Da sapere», «Il compromesso»): basta la ⓘ.
- **Mai parlare delle fonti**: niente «la scheda cita/consiglia/sconsiglia», «l’annuncio dice».
- **Niente righe con la data** del controllo sotto il riquadro.
- IT e EN con gli stessi consigli.

### Dati

- Controlla ogni affermazione sulla scheda del tour (servizi inclusi ed esclusi, programma, punto d’incontro). Se un dato manca o le fonti si contraddicono, non scriverlo.
- Prezzo, link affiliato e `perGroup` arrivano dal catalogo, non si scrivono a mano.
- Nel file dati del sito cita i tour per ID e **fai fallire la build** se un ID non è più nella pagina: il testo va ricontrollato.

### Controlli

- Riquadro sotto le card, in IT e EN, con link `rel="sponsored"`.
- A 360 px nessuno scorrimento orizzontale e prezzo leggibile.
- Con più di 4 consigli, «Vedi tutti i consigli» apre e richiude.
- Nessun testo con «scheda», «annuncio», «Guarderei», «Da sapere».

### Richiesta pronta da incollare all’agente del sito

> Aggiorna `@workspace/landing-ui` alla 1.9.0 e applica per intero «Scelta rapida (pagine di partenza)» del README, compresa la correzione del pulsante «Mostra altri». Scrivi i consigli controllando le schede dei tour, senza inventare dati, in IT e EN. Controlla le pagine su telefono e computer.

## Novità 1.8.0: foto negli articoli, archivio a griglia, larghezza del corpo

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. Rimuovi dal CSS del sito ogni regola che cambia la larghezza di `.article` (per esempio `max-width: none`).
3. `ArticleSection` accetta `photo` (`src`, `srcSet`, `alt`, `width`, `height`, `caption`), mostrata sotto il titolo.
4. `GuideHub` mostra tutte le guide in una griglia (3, 2, 1 colonne) senza titoli di categoria; `ctaLabel` non è più usato. I siti con un indice locale lo sostituiscono con `GuideHub`.

## Novità 1.7.0: menu, banner interno e link affiliati

- `SiteHeader`: proprietà facoltative `categoriesLabel` (sostituisce «Tipologie») e `mobileBrandAsAllTours` (prima voce mobile verso `allToursHref`).
- `FinalActivityCta`: `href` può essere interno (`/…` o `#…`); in quel caso si apre nella stessa scheda, senza `rel="sponsored"`.
- `ArticleSection`: i link verso GetYourGuide e Viator ricevono `rel="sponsored"`.

Senza le nuove proprietà i siti esistenti restano invariati.

## Novità 1.6.0: riquadro consigli e voce delle guide

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. Sostituisci i riquadri locali con la proprietà `tip` di `ArticleSection` (negli articoli con markup proprio usa `<p class="article-tip">` dentro `ArticlePage`) e rimuovi il CSS locale.
3. Rivedi i testi secondo «Voce delle guide e riquadri consiglio».

## Novità 1.5.2: testo a tutta larghezza

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. Cerca nel CSS del sito `max-width` su titoli e paragrafi (per esempio `.lp-home-lead`, pagina crediti) e rimuovilo.
3. Controlla a 1280 px che i testi arrivino al bordo del contenitore (vedi «Larghezza del testo»).

## Larghezza del testo (obbligatoria)

**Titoli e paragrafi occupano tutta la larghezza del loro contenitore, allineati a filtri, card e tabelle.** Vale per home, pagine dei tour, guide, articoli, FAQ e crediti. Nelle pagine delle guide è il contenitore a essere più stretto (920 px, vedi le regole delle guide), non il singolo testo.

- Vietato `max-width` (o `max-inline-size`) in `ch`, `px` o `rem` su `h1`, `h2`, `h3`, `p`, introduzioni e intestazioni di pagina, anche nel CSS locale del sito.
- Vietato `text-wrap: balance` sui titoli di pagina, perché lascia righe corte.
- Per avere righe più corte si restringe l’intero contenitore (per esempio l’articolo), mai il singolo testo.
- Eccezioni: testo sopra il banner CTA finale, finestre di dialogo, card e footer.
- QA: a 1280 px ogni titolo e paragrafo in `main` con `max-width` calcolato diverso da `none` non deve essere più stretto del contenitore (tolleranza 24 px), eccezioni escluse.

## Novità 1.5.1: prezzo tagliato nelle card a 320 px

Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`): su schermi stretti il prezzo va a capo sotto la valutazione invece di uscire dalla card. Rimuovi eventuali correzioni locali e controlla a 320 px.

## Novità 1.5.0: componenti per articoli e pagina «Guide»

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`).
2. Sostituisci i layout locali degli articoli con `ArticlePage` e `ArticleSection`, e quello dell’indice con `GuideHub`; rimuovi il CSS locale duplicato (vedi «Struttura di un articolo»).
3. Aggiorna i controlli QA sulle classi `article-*`.

## Novità 1.4.0: voce «Guide» nel menu

Solo per i siti con pagine guida reali:

1. Aggiorna il pacchetto (`pnpm update @workspace/landing-ui`) e rimuovi l’eventuale patch locale di `SiteHeader`.
2. Crea l’indice delle guide in IT e EN (per esempio `/guide/` e `/en/guides/`) con un H1 allineato a `.wrap` e `<GuideMagazine hub …>`; aggiungilo a sitemap, `llms.txt` e `llms-full.txt`, con canonical e hreflang.
3. Passa `guidesHref` a `SiteHeader` in **tutte** le pagine: la voce «Guide» (“Guides”) compare nel menu desktop e nella barra mobile. Senza `guidesHref` l’header resta come prima.
4. In home collega l’indice con `allHref`/`allLabel` di `GuideMagazine`.
5. Controlla a 320–390 px che le cinque voci mobile stiano su una riga.

Regole per guide e home:

- Nelle guide le ancore sono descrittive nella lingua della pagina (`#poetto`, mai `#idea-9`); quando cambiano, aggiorna i link in entrata e verifica che ogni ancora abbia una destinazione.
- Nelle card storia di «Dove si trova», se una card ha il titolo grande (`big`) lo hanno tutte.
- Sulle card dei tour un prezzo per gruppo va indicato come tale («per gruppo», “per group”).

## Aggiornare un sito affiliato alla 1.3.0

Seguire i passi nell’ordine, un sito alla volta. Prima di aggiornare i testi, verificare la destinazione effettiva dei listing e ricalcolare tutti i dati derivati dal catalogo. Controllare il risultato su desktop e mobile prima di pubblicare.

### Nuovo ordine della home e 8 tour iniziali: cosa fare

Vale anche per i siti già aggiornati alla 1.2.11 (cambiano solo le pagine del sito, non il pacchetto).

1. Riordina la home secondo «Ordine canonico delle sezioni di pagina»: i fornitori scendono in fondo, «Cosa vedere» e «Territorio» salgono.
2. Aggiungi il selettore «Quale escursione scegliere?» (`id="quale-barca"`, due domande e fino a tre tour, vedi punto 3 dell’ordine canonico), in IT e EN, con titoli senza icone decorative, con il componente `TourChooser.astro` (dalla 1.3.0: `pnpm update @workspace/landing-ui`; vedi «Selettore di tour»). Rimuovi le copie locali del selettore.
3. Imposta `initialVisible={8}` e le etichette «Mostra altri 8 tour» / “Show 8 more tours”.
4. Aggiorna i controlli QA: ordine delle sezioni, 8 card iniziali, presenza di `#quale-barca`.

### Novità 1.2.9 e 1.2.10: cosa fare

1. **Aggiorna il pacchetto** (passo 1 qui sotto) e controlla che la versione sia 1.2.11 o successiva. La 1.2.11 corregge l’intestazione che su telefono usciva dai lati dello schermo: rimuovi l’eventuale regola locale `.site-header-inner { box-sizing: border-box; }` e controlla a 360–390 px che non ci sia scorrimento orizzontale.
2. **Partenze:** passa le località ordinate per numero reale di tour, dalla più alta. Le prime tre sono in evidenza, le altre nel gruppo «Altre partenze» (per cambiare nome: `otherLabel="Altri porti"`; in inglese `otherLabel="Other ports"`).
3. **Cosa vedere:** aggiungi `link: { href, label }` solo agli elementi che hanno una pagina o un paragrafo pertinente. La freccia compare da sola; senza `link` la card non ha freccia. Il link di testo sotto la descrizione non è più visibile.
4. **Indirizzi dei punti d’imbarco:** rimuovi `addressesOpen={true}` da tutte le chiamate a `TourMeetingPointMap` (pagine di località, tematiche e home). Il valore predefinito è chiuso.
5. **Tappe senza pagina:** non creare una pagina per ogni grotta, baia o scoglio. Segui «Tappe e attrazioni» qui sotto.
6. **Pulisci:** rimuovi copie locali e CSS del sito che ridefiniscono questi componenti, poi aggiorna i controlli QA che si aspettano tutte le partenze visibili o gli indirizzi aperti.
7. **Controlla** con `pnpm run build && pnpm run qa && pnpm run typecheck`, poi prova su computer e telefono: clic sulle frecce, apertura di «Altre partenze» e di un indirizzo.

### Pagine attrazione

Segui [docs/pagine-attrazione.md](docs/pagine-attrazione.md): scelta dei luoghi, collegamento dei tour, struttura della pagina e controlli.

### 1. Aggiornare il pacchetto

```bash
pnpm update @workspace/landing-ui
grep '"version"' node_modules/@workspace/landing-ui/package.json   # deve essere 1.2.11 o successiva
```

In un monorepo eseguire i comandi nella cartella del sito. Se la versione non cambia, rieseguire `pnpm add @workspace/landing-ui@github:bmob-agency/siti-affiliati`. Salvare anche il lockfile.

### 2. Cosa cambia

| Sezione | Cosa succede | Cosa deve fare il sito |
|---|---|---|
| Tipologie (`TourTypeCards`) | Diventa una griglia di foto, automaticamente | Usare foto **tutte diverse** e pertinenti, con URL ridimensionabile (`width=`) |
| Cosa vedere (`DestinationSights`) | Titolo e descrizione restano visibili; le card con `link` hanno una freccia e la foto cliccabile | Inserire testi tradotti e verificati; collegare solo pagine o paragrafi esistenti e pertinenti |
| Partenze (`DepartureLocations`) | Prime tre località in card bianche, le altre nel gruppo apribile | Passare le località ordinate per numero di tour; rimuovere eventuali copie locali; aggiornare i controlli che si aspettano tutte le card visibili |
| Dove si trova (`DestinationContext`) | Titolo, introduzione e card storia; la mappa resta facoltativa, senza fascia di dati né foto panoramica nel template predefinito | Aggiungere `image` e `big` a **tutti** gli items |
| Elenco tour (`SourceLinks`) | Mostra fino a 12 link; gli altri si aprono con «Mostra altri tour» / “Show more tours” | Passare tutti i tour della pagina, già filtrati e pertinenti; non troncare l’array nel sito |
| Guide (`GuideMagazine`) | Componente nuovo, facoltativo | Usarlo solo se esistono pagine guida reali |

### 3. Attivare le card storia in «Dove si trova»

Per ogni lingua, negli `items`:

```ts
{
  title: "Traversata rapida da …",
  text: "Testo completo verificato…",      // si apre cliccando la card
  big: "25–35 min",                        // dato breve e verificato (facoltativo)
  image: { src: "/images/foto-1280.webp", srcSet: "/images/foto-640.webp 640w, /images/foto-1280.webp 1280w", alt: "Cosa mostra la foto" },
  link: { href: "/pagina-pertinente/", label: "Escursioni da …" },
}
```

Se manca `image` anche in un solo item, la sezione resta nel formato precedente. `big` non va inventato: deve essere già sostenuto dal testo. Usare foto reali, accreditate nella pagina Crediti, e senza presentare un luogo per un altro. I percorsi relativi seguono `basePath`. Nella modalità storia, tutta la card apre un modale nativo; l’icona in alto segnala l’azione, il tasto di chiusura, `Esc` e il clic sullo sfondo lo chiudono. Il link specifico compare solo nel modale, sotto la descrizione: non viene mostrato sotto la card.

### 4. Testi nelle due lingue

In `DestinationContext`, il pulsante della card ha un’etichetta accessibile tradotta automaticamente («Apri approfondimento» / «Open details»); non aggiungere una CTA generica «Scopri di più». In `DestinationSights`, `text` è sempre visibile e va tradotto nella lingua della pagina; eventuali link devono avere un’etichetta specifica e restare nella stessa lingua.

### Verifica catalogo, esclusioni geografiche e prezzi

Prima di aggiornare statistiche, pagine o testi:

1. **Verificare la località effettiva di ogni listing dubbio** sulla scheda sorgente, usando ID, titolo, URL e luogo dell’attività. Il nome di un’attrazione non basta: grotte o punti d’interesse con lo stesso nome possono trovarsi in destinazioni diverse. Distinguere la località di partenza dalla destinazione dell’itinerario: non escludere un tour che parte da un’altra città se visita davvero la destinazione del sito.
2. **Mantenere una sola lista canonica delle esclusioni**, con ID stabile e motivazione verificabile. Importatore e catalogo runtime devono usare quella lista; non aggiungere eccezioni separate nelle statistiche dei prezzi o nei singoli componenti.
3. **Escludere i listing fuori destinazione prima di generare il catalogo derivato.** Non devono comparire in homepage, filtri, pagine per porto o tema, punti d’imbarco, fornitori, selettore/raccomandazioni, statistiche, FAQ, JSON-LD, `llms.txt` o `llms-full.txt`.
4. **Ricalcolare tutti i numeri dal catalogo filtrato.** Separare il prezzo minimo complessivo dai minimi di gruppo/condivisi verificati, privati, misti e non specificati. Non descrivere il minimo generale come prezzo dei tour di gruppo; aggiornare insieme homepage, FAQ, guida prezzi, guide tematiche e metadati.
5. **Bloccare le regressioni in `qa`/`verify.mjs`.** Verificare che gli ID esclusi non siano nel catalogo generato né nell’HTML finale; confrontare i conteggi per destinazione e tema e i prezzi per formula con il catalogo pulito. Dopo la modifica rieseguire importazione, build, QA e typecheck.

### SEO: titoli, link, foto e ancore

- **Titoli:** la card mostra sempre `title` completo come H3; scriverlo descrittivo. Il dato `big` non lo sostituisce.
- **Link interni:** in `DestinationContext` e `DestinationSights` aggiungere `link: { href, label }` solo verso pagine esistenti e pertinenti, nella lingua corrente, con testo che descrive la destinazione (mai «Scopri di più» o «Clicca qui»).
- **Foto:** `image.alt` descrive ciò che si vede.
- **Ancore:** il layout deve avere `<main id="main">` («Torna su» punta a `#main`). `OperatorLinks` ha già `id="operatori"`: non avvolgerlo in un contenitore con lo stesso id.

### 5. Pulizia delle copie locali

Se il sito ha copie locali di questi componenti (`TypeGrid`, `HomeGuides`, `DestinationContext`, `SightsStory` o CSS che ridisegna `#itinerari .ds-list` / `.ds-item`), sostituirle con i componenti condivisi e rimuovere gli override: le vecchie classi `.ds-list`, `.ds-item`, `.ds-media` non esistono più. Testi, guide e foto restano nel sito.

### 6. Controlli prima di pubblicare

```bash
pnpm run build && pnpm run qa && pnpm run typecheck
```

- [ ] Home IT ed EN viste su computer e su telefono (360–390 px).
- [ ] Nessuna foto ripetuta, sfocata o non pertinente.
- [ ] Le descrizioni di `DestinationSights` sono visibili e nella lingua giusta; i link sono contestuali. Le card di `DestinationContext` mostrano l’icona, si aprono in modale da mouse e tastiera, tengono il link contestuale dentro il modale e non mostrano link sotto la card.
- [ ] Nessuno scorrimento orizzontale della pagina.
- [ ] Nessun id ripetuto, nessuna ancora `#…` senza destinazione, nessun link interno a pagine inesistenti.
- [ ] Pagine tematiche con la griglia delle altre tipologie.
- [ ] Il catalogo sorgente è stato controllato per località effettiva; le esclusioni hanno ID e motivazione in un’unica lista e non compaiono nei dati generati o nelle pagine.
- [ ] Conteggi di partenze/temi e prezzi per formula coincidono con il catalogo filtrato in homepage, guide, filtri, raccomandazioni, JSON-LD e file LLM.
- [ ] `SourceLinks` mostra al massimo 12 tour inizialmente; il controllo bilingue apre e richiude i link restanti senza perdere elementi.

## Pubblicazione di nuovi aggiornamenti dal monorepo

> **Attenzione:** le versioni 1.1.92, 1.2.0, 1.2.1, 1.2.2, 1.2.3, 1.2.4, 1.2.5, 1.2.6, 1.2.7, 1.2.8, 1.2.9, 1.2.10, 1.2.11, 1.3.0, 1.4.0, 1.5.0, 1.5.1, 1.5.2, 1.6.0, 1.7.0, 1.8.0, 1.9.0, 1.10.0, 1.11.0, 1.12.0, 1.13.0, 1.14.0, 1.14.1 e 1.14.2 sono state modificate direttamente in questo repository. Prima di pubblicare dal monorepo, riportarvi queste modifiche, compreso il nuovo ordine della home con 8 tour iniziali, altrimenti verranno sovrascritte.

```bash
pnpm run publish:landing-ui
```

Opzioni utili: `--bump minor|major`, `--version X.Y.Z`, `--message "..."`, `--dry-run`, `--preserve-remote-files`, `--include-template`.

## Componenti inclusi

### Selettore di tour («Quale escursione scegliere?»)

`TourChooser.astro` fa due domande (partenza e priorità) e mostra fino a tre tour. Il sito passa i dati e i criteri; il componente calcola le combinazioni in build, nasconde le partenze senza risultati e disattiva le priorità vuote. La selezione usa `href` del tour come identificativo, che deve essere unico. Il titolo va scritto senza icone decorative; il componente rimuove anche un’eventuale emoji lampadina iniziale.

```astro
import TourChooser from "@workspace/landing-ui/TourChooser.astro";

<TourChooser
  lang="it"
  title="Quale escursione in barca a Cagliari scegliere?"
  tours={tours}
  departures={[{ key: "porto", label: "Porto di Cagliari", has: (t) => t.port === "porto", link: { href: "#partenza", label: "Tutti i punti d’imbarco" } }]}
  priorities={[{ key: "prezzo", label: "Spendere poco", note: "I prezzi a persona più bassi per questa partenza.", pick: (list) => list.filter((t) => t.perPerson).sort((a, b) => a.amount - b.amount) }]}
/>
```

Ogni tour ha `title`, `meta` (solo durata), `photo`, `photoAlt`, `href` affiliato, `price` già formattato (con «per gruppo» quando è un prezzo di gruppo), `rating`, `reviewCount`, più i campi che servono ai criteri del sito. `intro`, `departureQuestion`, `priorityQuestion` e `id` sono facoltativi.

### Ricerca Viator per disponibilità

`ViatorAvailabilitySearch.astro` carica i prodotti del catalogo per destinazione e tag, consente di selezionare fino a 50 productCode e invia una singola ricerca per data e viaggiatori a `POST /availability/search`. I risultati distinguono disponibilità, indisponibilità ed errori e conservano codici variante, orari e prezzi restituiti dal servizio. Non richiede chiavi nel browser.

`apiBase` deve puntare alla base `/api/viator` del Viator Hub; `destinationId` e `tagId` identificano i filtri specifici del sito. Passa anche `destinationName` e `categoryName` per mostrare nomi tradotti quando il Hub restituisce una sola lingua.

```astro
import ViatorAvailabilitySearch from "@workspace/landing-ui/ViatorAvailabilitySearch.astro";

<ViatorAvailabilitySearch
  lang="it"
  destinationId="26113"
  tagId={11932}
  destinationName="Lago di Como"
  categoryName="Noleggi barche"
  apiBase="https://viator-api-hub.replit.app/api/viator"
  title="Tour sul Lago di Como"
  intro="Seleziona i tour, la data e i viaggiatori per controllarne la disponibilità."
/>
```


**Stili e link condivisi per le card GetYourGuide e Viator:** StaticExperienceCard.astro e ViatorAvailabilitySearch.astro caricano styles/experience-cards.css. Il widget Viator genera un link sull’intera card usando l’URL HTTPS del prodotto restituito dal catalogo e ne conserva i parametri di tracciamento; il pulsante visibile resta disponibile. Checkbox e opzioni di disponibilità rimangono interattivi sopra il link. I renderer personalizzati che ricostruiscono la card devono spostare con essa l’anchor viator-search__product-link-overlay. Il foglio condiviso mantiene coerenti bordo, angoli, titoli e layout responsive.

- `SourceLinks.astro` (elenco "Tutti i tour" con link GYG, prima del footer)
- `PortableHero.astro` (H1 SEO, risposta diretta, slot CTA)
- `TransitSearchHero.astro` (apertura riutilizzabile per pagine di ricerca del trasporto pubblico)
- `DestinationContext.astro` (card in formato storia e mappa neutra SVG facoltativa; fascia di dati e foto panoramica restano per compatibilità con siti esistenti, non nel template predefinito)
- `DestinationSights.astro`, `CoastalRouteMap.astro`, `DepartureLocations.astro`, `TourMeetingPointMap.astro`, `AvailabilityGrid.astro`, `TourFilterBar.astro`, `TourFilterControls.astro`, `TourFilterGroup.astro`, `TourTypeCards.astro`, `GuideMagazine.astro`, `ViatorAvailabilitySearch.astro`, `StaticExperienceCard.astro`, `StaticExperienceGrid.astro`, `StickyTourCta.astro`, `TourComparisonTable.astro`, `FinalActivityCta.astro`, `GuideNavigation.astro`, `HeaderTourLink.astro`, `OperatorLinks.astro`, `PlanningSections.astro`, `PlanningIcon.astro`, `PortableCard.astro`, `PortableQaList.astro`, `PortableSection.astro`, `QuickChoice.astro`
- Stili condivisi: `styles/fonts.css`, `styles/portable.css`, `styles/guide-index.css`, `styles/site-shell.css`, `styles/experience-cards.css`
- Tipi e controlli condivisi: `types/meeting-points.ts`, `tour-comparison.ts`, `catalog-seo` (test dell’helper: `pnpm test`)

`OperatorLinks.astro` accetta i campi opzionali `logo` e `reviewCount` per ogni fornitore. Se tutti gli elementi hanno un conteggio, ordina i fornitori dal maggiore al minore; i pareggi mantengono l’ordine iniziale. Il logo, se presente, appare a 40 px con `object-fit: contain`, `alt=""` (decorativo dentro il link per evitare la doppia lettura del nome dagli screen reader), `srcset` automatico 80w/120w su CDN GetYourGuide e caricamento lazy; immagine e nome restano nello stesso link tracciato. I loghi nel vecchio formato `https://cdn.getyourguide.com/img/profile_img/<file>` (presenti nei JSON dei listing) vengono convertiti automaticamente in `https://cdn.getyourguide.com/image/format=auto,fit=crop,gravity=auto,quality=60,width=80,height=80,dpr=1/profile_img/<file>`, perché il CDN GetYourGuide rifiuta il formato originale (HTTP 400). Se il JSON contiene già la variante valida `.../<file>/8.webp`, il componente rimuove `/8.webp` prima di applicare le trasformazioni, così il percorso generato resta valido e produce il `srcset` 80w/120w.

`TourMeetingPointMap.astro` mostra la mappa interattiva dei punti d’imbarco (Leaflet + markercluster) con pin numerati per numero di tour e, sotto la mappa, righe compatte per punto d’imbarco nello stesso stile di `OperatorLinks.astro`: icona pin a sinistra, nome del punto d’imbarco (POI) sempre nel colore del testo scuro (sia chiuso sia aperto), icona pin e chevron neutri su sfondo azzurro tenue arrotondato, con pannello interno bianco dove i titoli dei tour usano il colore link blu (`var(--link)`) con separatori sottili e freccia `↗` così da risultare subito riconoscibili come listing cliccabili; niente badge di distanza da porto o aeroporto nelle card dei punti d’imbarco (con distanze e intestazione `addressesLabel` opzionali). I popup sulla mappa mostrano nome, indirizzo e listing associati, senza link o CTA «Apri su mappa».

`TourFilterControls.astro` usa la stessa barra compatta su mobile e desktop: pulsante circolare con sola icona filtro (44 px, apre il pannello/modale con tutti i filtri) affiancato dalle pill rapide dei punti di partenza o delle tipologie, seguite da conteggio live e ordinamento. Con `showSearch` la ricerca aggiorna tour visibili e opzioni selezionabili. Il badge indica il numero di scelte attive; non mostrare chip secondarie con i nomi dei filtri. Le opzioni che non producono risultati con la selezione attuale sono disattivate; una scelta già attiva resta cliccabile per poterla rimuovere.

**Contratto `filterTags` e paginazione per `TourFilterControls.astro` + `StaticExperienceCard.astro`**: ogni card deve passare in `filterTags` i tag con prefisso esplicito del gruppo (`departure-<key>`, `category-<key>`, `duration-<key>` — es. `departure-la-spezia`, `category-vela`, `duration-half`); senza il prefisso del gruppo le opzioni vengono considerate a 0 risultati e disabilitate automaticamente. Impostare sempre `initialVisible={8}`, `TourFilterControls.astro` pagina in modo progressivo a blocchi di `initialVisible` per volta (es. 8 → 16 → 24 → tutti) con etichetta dinamica (`Mostra altri 8 tour` / `Show 8 more tours`, fino a `Mostra meno tour` quando tutte le card sono visibili), su qualunque filtro o ordinamento; la sezione `#esperienze` deve includere il blocco `[data-tours-more-wrap]` con il pulsante `[data-tours-expand]` (`data-label-more` / `data-label-less`).

`StaticExperienceGrid.astro` ordina le card statiche per `reviewCount` decrescente, mantenendo l’ordine iniziale a parità di conteggio. La griglia passa ogni attività a `StaticExperienceCard.astro` (che rispetta `[hidden]` e `.is-collapsed`, genera automaticamente `srcset` 400w/800w/1200w e `sizes` sulle immagini CDN GetYourGuide e supporta `eager`/`priority="high"` tramite `eagerCount` sulla griglia per migliorare l’LCP sopra la piega delle sottopagine). Da 1024 px la griglia usa per default **quattro card compatte per riga**; tra 961 e 1023 px mostra tre colonne, fino a 960 px due e fino a 640 px una. Passare `columns={3}` quando i titoli richiedono più spazio su desktop; il layout responsivo resta invariato sotto i 1024 px.

**Foto dei tour GetYourGuide (obbligatorio)**: i JSON dei listing contengono spesso URL nel vecchio formato `https://cdn.getyourguide.com/img/tour/<file>/68.jpg` (una sola dimensione, nessun `srcset`). Prima di passarli alle card convertirli sempre nel formato ridimensionabile `https://cdn.getyourguide.com/image/format=auto,quality=60,width=800,dpr=1/tour_img/<file>` (senza `height`, così le varianti 400w/800w/1200w generate da `StaticExperienceCard.astro` restano proporzionate e il CDN serve WebP/AVIF in automatico). Per `TourTypeCards.astro` passare l’URL ridimensionabile: il componente genera da solo le varianti 400w/800w. Le foto editoriali locali vanno servite in WebP con due larghezze (640w e 1280w) tramite `srcSet` con percorsi assoluti (`/images/...`); per `og:image` mantenere un JPEG.

### Guide in stile rivista (facoltativa)

`GuideMagazine.astro` si aggiunge solo nei siti che hanno pagine guida reali. Riceve `items` (`href`, `title`, `summary`, `photo`, `alt`): la prima voce è in evidenza con foto grande, le altre in elenco con miniatura; su mobile si impila senza scorrimento laterale. Richiede `title` e `ctaLabel` nella lingua della pagina; `allHref`/`allLabel` collegano all’indice. Sulla home va dopo le partenze e prima di `#preparare`; nella pagina indice usare `hub` (niente H2 di sezione, titoli delle guide in H2). Per la voce nel menu passare a `SiteHeader` la proprietà `guidesHref` con il percorso dell’indice nella lingua della pagina.

```astro
import GuideMagazine from "@workspace/landing-ui/GuideMagazine.astro";
<GuideMagazine items={guides} title="Guide" ctaLabel="Leggi la guida" />
```

## Struttura di un articolo (obbligatoria)

Vale per ogni guida o articolo, in IT e EN. Usare i componenti condivisi: niente riquadri, elenchi o FAQ disegnati dal singolo sito.

1. **Titolo (un solo H1), risposta breve, data di verifica e indice** numerato con ancore descrittive.
2. **Testo**, con le fonti collegate dentro il paragrafo che sostengono (al massimo un link esterno per paragrafo, nessuna sezione «Fonti» a parte).
3. **Domande frequenti** con `FaqAccordion`, lo stesso elemento della home; le risposte partono chiuse e si aprono al tocco. Mantieni il JSON-LD `FAQPage` allineato alle domande e risposte visibili.
4. **Altre guide** (`GuideMagazine`), con foto e senza l’articolo corrente.
5. **Banner CTA** (`FinalActivityCta`), ultimo contenuto prima del footer. Il link è HTTPS e tracciato e porta al tour più recensito tra quelli pertinenti all’articolo; nessun nome di piattaforma o partner nel testo.

`ArticlePage.astro` impone quest’ordine; `ArticleSection.astro` rende le sezioni (paragrafi con link `[testo](url)`, tabelle, schede tour). `<head>`, header e footer restano nel sito.

```astro
import ArticlePage from "@workspace/landing-ui/ArticlePage.astro";
import ArticleSection from "@workspace/landing-ui/ArticleSection.astro";
<ArticlePage lang="it" title={title} intro={risposta} updated={{ date: "2026-12-23" }}
  toc={{ title: "In questa guida", items }} faq={{ id: "domande", title: "Domande frequenti", items: faq }}
  related={{ id: "altre-guide", title: "Altre guide", ctaLabel: "Leggi la guida", items: altreGuide }} cta={cta}>
  <ArticleSection lang="it" id="prezzi" title="Prezzi" paragraphs={testi} table={tabella} tours={tre} />
</ArticlePage>
```

La pagina «Guide» usa `GuideHub.astro` (`title`, `intro`, `items`).

Regole obbligatorie:

- **Data dei prezzi (obbligatoria):** sempre «Prezzi aggiornati al …» («Prices updated on …»), mai «verificati» o «controllati». Lo fanno già `PriceReport.astro` e l’interfaccia «tipo app»; vale anche per le note scritte dai siti.
- **Data dell’articolo (obbligatoria):** sotto l’introduzione si legge solo «Articolo aggiornato il …» («Article updated on …» in inglese). La frase la scrive `ArticlePage.astro`: i siti passano la data in `updated.date`. Vietate formule come «Informazioni verificate il …» o «Dati controllati il …», anche dentro il testo della guida.
- **Larghezza (obbligatoria):** nella pagina di una guida tutto il contenitore è centrato e largo al massimo **920 px**, più stretto del resto del sito (catalogo, home e archivio guide restano larghi): percorso, titolo, foto, indice, testo, tour, FAQ, «Altre guide» e banner finale. Vale per le pagine Astro e per l’interfaccia «tipo app». Il sito non deve sovrascrivere questa larghezza. Dentro il contenitore, titoli e paragrafi lo occupano per intero.
- **Archivio:** tutte le guide in un’unica griglia, senza titoli di categoria. Ogni guida ha una foto propria, pertinente e non ripetuta nell’archivio.
- **Foto nelle sezioni:** solo se mostrano davvero il luogo o l’attività; altrimenti la sezione resta senza. La didascalia indica autore, licenza e fonte, oppure il tour di provenienza (link `sponsored`).

Controlli QA: ordine FAQ → altre guide → banner, tutte le domande chiuse all’apertura e attivabili, link del banner tracciato, ogni ancora con una destinazione.

### Voce delle guide e riquadri consiglio

- Scrivere con la voce di un esperto del posto: dire cosa scegliere, cosa saltare e perché, rivolgendosi al lettore con frasi dirette («Se fai una sola camminata, fai questa»). Evitare il tono da scheda informativa.
- La voce è nel tono e nel giudizio, non in un’identità inventata: niente «vivo qui», «quando ci vado», aneddoti, amici del posto o fatti non verificati. I giudizi devono poggiare su fatti presenti nelle fonti o nel catalogo.
- Riquadro 💡 (`tip` di `ArticleSection`): un consiglio pratico che cambia l’esperienza (scarpe, orari, giorno di chiusura, rientro). Solo quando pertinente, di norma da 1 a 4 per articolo, mai più di uno per sezione, massimo due frasi.
- Il consiglio nel riquadro non si ripete nel testo. Informazioni di sicurezza con fonte e link restano nel paragrafo.

### Risposta iniziale e link interni

- La risposta breve sotto il titolo risponde davvero alla domanda della pagina (cosa, dove o quale scegliere), con un dato verificato quando serve a rispondere (prezzo, durata, distanza).
- Nel testo dell’articolo almeno 3 link a pagine esistenti, pertinenti e nella stessa lingua, con parole che descrivono la destinazione. Non contano il link di ritorno in alto, l’indice, «Altre guide», il banner e le schede tour. La soglia è una nostra regola editoriale, non un requisito dei motori di ricerca.
- Sigle e nomi propri mantengono le maiuscole anche nei titoli e link generati dal codice (es. «RIB», mai «rib»): non applicare `toLowerCase()` all’intera etichetta.
- Senza una ricerca documentata sulle domande degli utenti e sulle pagine che compaiono oggi, non definire un articolo «ottimizzato per la SEO».

### Dati per i motori di ricerca negli articoli

- `<title>` entro 60 caratteri, una `meta description` propria, `canonical`, `hreflang` IT, EN e `x-default`, Open Graph `article` con immagine.
- JSON-LD: `WebPage`, `Article` (`headline`, `dateModified`, `author` e `publisher` dell’organizzazione del sito, `image`), `BreadcrumbList` e `FAQPage` identica alle domande visibili. Mai `Review` o `AggregateRating`.
- La data visibile, `dateModified` e `lastmod` cambiano solo quando il contenuto è stato davvero ricontrollato o modificato.
- Ogni articolo entra in `sitemap.xml`, `llms.txt` e `llms-full.txt`.

### Schede tour negli articoli

- Facoltative, solo dove aiutano a scegliere: al massimo 3 per sezione (`ArticleSection` blocca la quarta).
- Solo tour pertinenti, ordinati per numero di recensioni o scelti con un criterio dichiarato nel testo.
- Un tour «va» in un luogo solo se il suo programma lo include: il nome nel titolo o nei punti salienti non basta.

### Affidabilità

- Per ogni luogo consigliato dire chiaramente se è accessibile; divieti e pericoli vanno prima del consiglio.
- Orari, prezzi e regole vengono da fonti ufficiali o dal fornitore; se le fonti si contraddicono, omettere il dato o dirlo.
- Prezzi a persona e per gruppo restano separati, con la data di rilevazione del catalogo.
- Correzioni verificate sui singoli annunci (formula, tipo di barca, pranzo incluso, base del prezzo) stanno in un’unica sorgente dati del sito, da ricontrollare a ogni aggiornamento del catalogo.
- Nessuna esperienza personale, recensione o identità locale inventata.

## Ordine canonico delle sezioni di pagina

**Pagine di partenza:** H1, elenco tour con filtri, `QuickChoice`, fornitori, punti d’imbarco, guida locale, confronto, FAQ (vedi «Scelta rapida»).

Tutti i siti basati su questa libreria seguono la stessa sequenza verticale (omettendo solo i blocchi opzionali non configurati per la destinazione):

1. **Apertura catalog-first (predefinita)** (`PortableHero.astro` compatto) — kicker, un solo titolo H1 su una riga da 768 px in su e breve riga `.lp-answer` con numero di tour e prezzo minimo reali subito sopra filtri e card (su mobile l’H1 può andare a capo; non ridurne la dimensione per forzare una sola riga). Senza foto hero, pulsante CTA hero, H2 duplicato, riquadro "In breve" o `GuideNavigation`, così filtri e card compaiono subito sopra la piega su desktop e mobile; nessuna foto grande nemmeno da computer (vedi docs/pagine-compatte.md).
2. **Tour / esperienze** (`#esperienze`, `StaticExperienceGrid.astro` + `TourFilterControls.astro`) — card statiche con dati verificati, ordinate per numero di recensioni decrescente; i filtri per partenza, tipologia e durata si combinano. **Migrazione da siti precedenti**: se nel progetto sono ancora presenti vecchi widget GetYourGuide (`AvailabilityGrid`, `widget.getyourguide.com`, `data-gyg-widget`), **eliminarli completamente** (insieme ai relativi script e fallback) e sostituirli con `StaticExperienceCard.astro` + `TourFilterControls.astro`.
3. **Quale escursione scegliere?** (`#quale-barca`, `TourChooser.astro`) — subito sotto i tour, in un riquadro azzurro tenue arrotondato. H2 senza icone decorative: `"Quale escursione in barca a <destinazione> scegliere?"` (EN: `"Which <destination> boat trip should you choose?"`), poi «Rispondi a due domande e confronta fino a tre tour.». Due gruppi di pillole a scelta singola: **«Da dove parti?»** (le partenze reali della destinazione) e **«Cosa conta per te?»** (es. Spendere poco, In coppia, Con bambini, l’attrazione principale, Tour privato). Sotto: «<partenza> · <priorità>», una riga che spiega il criterio, **fino a tre card tour** (`StaticExperienceCard.astro`: foto, titolo, durata, valutazione, prezzo; tre colonne su desktop, una su mobile) e il link «Tutti i tour da <partenza> →». Selezione calcolata dal catalogo: «Spendere poco» usa le quote a persona più basse; «Con bambini» e «Tour privato» includono solo tour che lo dichiarano; le priorità senza risultati per la partenza sono disattivate. **Non** sostituirlo con schede per tipo di imbarcazione. Usare sempre il componente condiviso, senza copie locali (vedi «Selettore di tour»). Riferimento visivo: sito di Capri.
4. **Cosa vedere** (`#itinerari`, `DestinationSights.astro`) — usare obbligatoriamente il componente condiviso: **griglia** di card fotografiche con nome sulla foto e descrizione sempre visibile sotto l’immagine, con punti di interesse, foto accreditate e fonti. I link contestuali sono facoltativi, puntano solo a pagine o paragrafi esistenti e compaiono come freccia sulla foto (tutta la foto è cliccabile). Nessun carosello; non ricreare localmente card o griglie equivalenti.
5. **Dove si trova e perché visitare** (`#territorio`, `DestinationContext.astro`) — titolo e introduzione, **4 card in formato storia** (foto, dato in grande, titolo completo, modale accessibile aperto dalla card e link interno pertinente); la mappa geografica neutra resta facoltativa. Nel template non inserire la fascia di dati né la foto panoramica.
6. **Tipologie di tour** (`#tipologie`, `TourTypeCards.astro`, facoltativa) — posizionata dopo «Territorio» e prima delle partenze; **griglia di foto** con nome e conteggio reale scritti sulla foto: tre colonne (quattro se le voci sono multiple di 4), due su mobile con l’eventuale ultima card dispari a tutta larghezza. Usare **foto reali e tutte diverse** prese dai tour verificati della categoria o foto locali accreditate pertinenti.
7. **Partenze e mappa costiera** (`#partenza`, `DepartureLocations.astro` + `CoastalRouteMap.astro`) — sulla home mostrare gli entry point aggregati delle città (es. `Stintino · 26 tour`, `Porto Torres · 3 tour`), seguiti dalla rotta costiera. Quando esistono pagine dedicate per le località di partenza, lasciare la mappa dettagliata dei punti d’imbarco (`TourMeetingPointMap.astro`) nelle pagine di città e tipologie. **Eccezione destinazione mono-città**: se c’è una sola città principale di partenza che coincide sostanzialmente con la home (quindi senza pagina località dedicata per evitare cannibalizzazione), **non mostrare le card di `DepartureLocations` sopra la mappa** (sarebbero ridondanti rispetto all’elenco dei moli); renderizzare direttamente `TourMeetingPointMap.astro` con `headingLevel={2}` e gli indirizzi dei punti d’imbarco dentro `#partenza` sulla home, seguito da `CoastalRouteMap.astro`.
8. **Guide** (`GuideMagazine.astro`, facoltativa) — solo se esistono pagine guida reali; sta prima delle informazioni pratiche.
9. **Informazioni pratiche / Cosa portare** (`#preparare`, `PlanningSections.astro`) — checklist con icone SVG e note utili.
10. **Sintesi prezzi** (`PriceSummary.astro`, facoltativa) — riepilogo breve con collegamento alla pagina prezzi. Non inserire qui la tabella completa di tutti i tour.
11. **I migliori fornitori** (`#operatori`; con una pagina Operatori usare `TopOperators.astro`, vedi docs/pagine-operatore.md, altrimenti `OperatorLinks.astro`) — nella parte bassa della home, dopo la sintesi prezzi e prima delle FAQ, con link tracciati agli operatori reali verificati. Con `reviewCount` su tutti gli elementi, il componente ordina i fornitori dal conteggio maggiore al minore.
12. **Domande frequenti** (`#faq`, `PortableQaList.astro`) — FAQ aperte nell’HTML iniziale e coerenti con JSON-LD `FAQPage`.
13. **Elenco tour** (`SourceLinks.astro`) — elenco dei tour reali con link tracciati, subito prima del banner CTA finale. Titoli e link solo dalle schede verificate del sito.
14. **Banner CTA finale** (`FinalActivityCta.astro`) — invito finale verso le attività della destinazione (senza citare piattaforme o nomi partner nel testo).

**Regola sulle ancore SEO (IT e EN):** non usare il menu delle ancore `GuideNavigation` né una seconda barra fissa sotto l’header; mantenere sempre gli `id` semantici sulle sezioni presenti (home: `#esperienze`, `#quale-barca`, `#operatori`, `#tipologie`, `#partenza`, `#itinerari`, `#territorio`, `#inclusioni`, `#preparare`, `#faq`; pagina prezzi: `#confronta-tour` / `#comparison` se configurata). Sulle pagine `/en/` usare ancore inglesi per le sezioni principali, mantenendo sincronizzati header `allToursHref`, link di ritorno, footer, `TourFilterControls`, `StickyTourCta` e `@id` di `ItemList` JSON-LD con `scroll-margin-top` adeguato.

`TourComparisonTable.astro` riceve solo dati verificati dalla configurazione della destinazione. Le aree riportate nel nome di un tour non rappresentano soste garantite; la tabella non aggiunge dati di recensioni, prezzi o attività.


## Titolo della sezione fornitori

Il titolo della sezione operatori (`OperatorLinks.astro`, prop `title`) va impostato nel config di ogni sito con il formato:
- **Home**: `"I migliori fornitori di escursioni a <destinazione>"` (EN: `"Top providers for boat trips in <destination>"`).
- **Pagine per località di partenza**: `"I migliori fornitori di escursioni a <destinazione> da <località>"` (EN: `"Top providers for <destination> boat trips from <town>"`).

Non usare il titolo generico `"I migliori fornitori"` e non omettere la destinazione nelle pagine per località: destinazione e porto di partenza sono entrambi parole chiave SEO.


## Regole SEO e contenuti per tutti i siti

Valgono per ogni sito creato dal template. I contenuti specifici (luoghi, porti, FAQ, tour) stanno nella configurazione di ogni destinazione, non qui.

- Apertura / Hero: usa `PortableHero.astro` (props `h1`, `answer`, `kicker`). Di default sulla home si usa l’apertura **catalog-first** (senza foto hero e senza pulsante CTA hero): un solo H1 per pagina con la query principale "[attività] + [località]" (es. "Escursioni in barca a Cagliari"), senza prezzi, valutazioni o nomi di partner nell’H1.
- Prima frase di `answer` (risposta diretta): in modalità catalog-first indica numero di tour e prezzo minimo reali insieme a località e principali partenze (es. `"Confronta 62 tour da 35 € tra..."`). Il paragrafo non inizia mai con saluti ("Ciao!").
- Solo se viene richiesta esplicitamente la hero fotografica classica a 2 colonne (`slot="media"`), omettere i conteggi nella value proposition e nel pulsante CTA.
- Tipografia hero fissa nel template (`portable.css`, `.lp-hero h1`): H1 `clamp(2.25rem, 4.5vw, 3.5rem)`, interlinea 1.08 e lettering -0.03em. Sulle home catalog-first, da 768 px in su impostare `white-space: nowrap` per mantenere l’H1 su una riga senza ridurne la dimensione; sotto i 768 px può andare a capo naturalmente. Anche le altre hero usano tutta la larghezza, senza limite in caratteri (vedi «Larghezza del testo»). Il testo risposta (`.lp-answer`) occupa tutta la larghezza del contenitore (`align-self: stretch; width: 100%; max-width: none`), con `1.25rem` su desktop (`1.125rem` su mobile ≤ 720px) e interlinea 1.5; l’occhiello (`.kicker`) è `0.875rem` in Outfit normale (non maiuscolo monospace). Non cambiare gli altri valori tipografici nei singoli siti.
- Ordine sezioni della home: Hero, Esperienze, Quale escursione scegliere, Cosa vedere, Territorio (titolo, introduzione e card storia; senza fascia di dati né foto panoramica), Tipologie di tour (facoltativa), Partenze e mappa costiera, Guide (facoltativa), Informazioni pratiche / Cosa portare, breve `PriceSummary` collegata alla pagina prezzi, Fornitori, FAQ (a tutta larghezza di `.wrap`, senza `max-width` locali), Elenco tour, CTA finale. La tabella completa di tutti i tour sta nella pagina prezzi, non si ripete in home o nel catalogo. Tutti i titoli `h2` delle sezioni principali usano la stessa scala `clamp(1.8rem, 3.4vw, 2.5rem)`.
- Titolo fornitori: `"I migliori fornitori di escursioni a <destinazione>"` sulla home e `"I migliori fornitori di escursioni a <destinazione> da <località>"` sulle pagine dedicate alle località di partenza.
- Altre partenze e link interni tra località: usare sempre titoli e ancore con focus su attività e destinazione, mai generici (es. `"Altre partenze per escursioni a <destinazione>"` / `"Other departures for boat trips to <destination>"` e link `"Escursioni a <destinazione> da <località>"` / `"Boat trips to <destination> from <town>"`).
- **Bordo della CTA hero**: `.hero-cta` eredita `.btn`; impostare `border: 0` per evitare il bordo scuro e mantenere `:focus-visible` per la navigazione da tastiera.
- Pulsanti CTA (hero, barra fissa in basso e banner finale): includere sempre l’attività e il nome della destinazione (es. `"Vedi le escursioni a <destinazione>"`, `"Scopri i tour a <destinazione>"`, `"Esplora le escursioni a <destinazione>"` — EN: `"Explore <destination> trips"`, `"See <destination> boat trips"`), evitando etichette generiche come `"Vedi le escursioni"` o `"Scopri i tour"`.
- **Architettura SEO delle pagine (criterio anti-cannibalizzazione)**:
  - **Home e catalogo**: title, H1 e H2 del catalogo non devono contenere la frase principale della home, in nessuna sezione. Scegliere per il catalogo un intento distinto (es. «Confronta i tour in barca da <destinazione>») e verificare title, H1 e tutti gli H2 del markup compilato con `@workspace/landing-ui/catalog-seo`, in IT e EN. Per il controllo italiano passare le varianti con «a» e «ad»; per l’inglese la frase primaria localizzata. La home conserva i consigli di scelta; rimuoverli dal catalogo.
  - **Confronto completo**: se esiste una pagina prezzi, renderizzare lì tutti i tour con `PriceReport` e `comparison`; usare l’H2 «Tutti i tour a confronto» / “All trips compared”, contare `comparison.items.length` e mantenere la data reale di verifica. Il confronto resta server-rendered e non aggiunge recensioni o valutazioni. La home può mostrare un riepilogo breve con link, non la tabella completa.
  - **Località di partenza**: creare una pagina dedicata solo dove partono **almeno 2 listing** (es. Olbia, Porto San Paolo, San Teodoro) **e** la località è distinta dalla destinazione principale della home; se quasi tutti i listing partono da un’unica città che coincide sostanzialmente con la home, **non creare una pagina dedicata per quella città** (evita cannibalizzazione SEO) e mostrare gli indirizzi dei punti d’imbarco (`TourMeetingPointMap.astro`) direttamente nella home. Le località minori restano filtrabili nella home senza aprire pagine povere (*thin content*).
  - **Pagine tematiche (obbligatorie di default sugli intenti forti)**: alla creazione o allineamento di ogni sito, analizzare il catalogo e **generare di default le pagine verticali (IT + EN)** per tutti gli **intenti di ricerca forti e ben distinti** dalla home che contano almeno 3 listing reali (es. *avvistamento delfini*, *isole / Area Marina Protetta*, *tour in gommone*, *escursioni al tramonto*, *con pranzo a bordo*), collegandole subito dal menu `Tipologie` in `SiteHeader`, da `TourTypeCards`, dal `SiteFooter`, da `sitemap.xml` e da `llms.txt`. **Non creare pagine separate per la durata** (*mezza giornata*, *giornata intera*) né per attributi generici (*snorkeling*, *economiche*) che si sovrappongono alla home: gestirli tramite i filtri in pagina (`Durata ⌄`, `Tipo di barca ⌄`, ordinamento).
  - **Costruzione degli URL delle sottopagine (SEO)**: usare sempre slug parlanti che esplicitino l’attività e l’intento di ricerca (es. `/escursioni-barca-<località>/`, `/tour-barca-tramonto/`, `/escursioni-barca-<tema>/` — EN: `/en/boat-tours-from-<town>/`, `/en/sunset-boat-tours/`, `/en/<topic>-boat-tours/`), evitando slug generici di sola località o attributo come `/porto-venere/`, `/tramonto/` o `/borghi/` (soprattutto quando il dominio non contiene la parola «barca» o «escursioni»). Non ripetere il nome della destinazione nello slug se è già nel dominio, così l’URL resta breve e senza keyword stuffing; se si rinomina uno slug già pubblicato, mappare il vecchio percorso con redirect 301 in `retiredRoutes` (`routes.mjs`).
  - **Home con tre o più porti**: vale «Novità 1.21.0» (card dei porti).
  - **Struttura pagine secondarie**: link di ritorno `← Tutte le escursioni a <destinazione>` sopra l’H1, filtri e listing dei tour subito in alto, fornitori della pagina, mappa punti d’imbarco a 2 colonne su desktop (sinistra indirizzi in accordion **chiusi di default**, senza passare `addressesOpen={true}`, e senza etichetta "Tour da qui", destra mappa pastello sticky da 520 px); su tablet e mobile, elenco indirizzi prima della mappa, entrambi fluidi a larghezza piena e mappa mobile alta 320 px (avvolgendo sempre `TourMeetingPointMap` in `<section id="partenza" class="departures wrap">` così rispetti i margini laterali e l’ancora `#partenza`, e preservando le maiuscole dei nomi propri di città/località nei titoli `H2` senza `.toLowerCase()` globale), come arrivare, tabella di confronto, FAQ e collegamenti incrociati in fondo. Usare sempre URL puliti con trailing slash (`/<slug>/`, `/#esperienze`, `/en/#tours`) senza `index.html`, coerenti tra header, sottopagine, footer, canonical, `hreflang`, `sitemap.xml` e `llms.txt`.
- **Titoli SEO (`<title>`) e meta description**: calcolare dinamicamente il `<title>` di ogni pagina (home, località e categorie) con formula `Focus keyword: <N> tour da <prezzo minimo> (<anno corrente>)` (in inglese `Focus keyword: <N> Tours from €<minPrice> (<year>)`) a partire dai dati reali del catalogo, mantenendo la `<meta name="description">` della home (IT e EN) sempre allineata al numero reale di tour.
- **Server statico e Open Graph (`serve.mjs`)**: includere sempre i MIME type delle immagini (`.webp` → `image/webp`, `.avif` → `image/avif`, `.png`, `.jpg`/`.jpeg`, `.gif`) con estensione normalizzata in minuscolo, così `og:image` e le foto locali non vengano mai servite come `application/octet-stream`.
- **Pubblicazione statica multipagina (obbligatorio)**: nell’`artifact.toml` di produzione (`serve = "static"`) **non usare mai** la regola generica `from = "/*"` → `to = "/index.html"`. La pubblicazione statica non apre da sola `/cartella/index.html`, quindi quella regola fa mostrare la home italiana su **tutte** le sottopagine (IT ed EN) e restituisce la home con codice 200 anche per indirizzi inesistenti: Google vede solo copie della home. Creare invece **una regola esatta per ogni cartella di pagina**, sia con sia senza barra finale (`/en/` e `/en` → `/en/index.html`, `/escursioni-barca-capri/` e `/escursioni-barca-capri` → `/escursioni-barca-capri/index.html`, ecc.), da aggiornare ogni volta che si aggiunge una pagina, e generare una pagina `src/pages/404.astro` (`noindex, follow`, link alla home IT/EN e alle pagine tematiche) così gli indirizzi inesistenti rispondono con un vero 404. In sviluppo `serve.mjs` deve servire `404.html` con stato 404.
- **Peso e lavoro di rendering della home (obbligatorio)**: le pagine con molte card (home con 50+ tour) devono (1) usare `scopedStyleStrategy: "class"` in `astro.config` (stessa specificità CSS, niente attributo `data-astro-cid-*` ripetuto su ogni elemento; le regex di `verify.mjs` devono accettare classi aggiuntive, es. `class="static-experience-card-meta(?: [^"]*)?"`); (2) eseguire dopo `astro build` lo script `scripts/optimize-html.mjs` (anche nello script `dev`) che salva una sola volta come `<symbol>` le icone SVG ripetute 3+ volte (es. la stella delle 57 card) e le richiama con `<use>`; (3) applicare in `site.css` `content-visibility: auto` con `contain-intrinsic-size: auto <altezza reale>` (valori mobile e desktop misurati) alle sezioni sotto la piega e alle card dalla 7ª in poi, **escludendo la sezione della mappa** (`#partenza`), che misura il contenitore al caricamento. Non ridurre il JSON-LD: l’`ItemList` deve restare uguale alle card della pagina. Il contenuto resta tutto nell’HTML (SEO invariata); il risparmio principale è sul lavoro del telefono (Total Blocking Time da ~90 ms a 0 ms sulla home di Sorrento).
- **Preload del font principale (obbligatorio)**: nel layout importare il file del font del testo con `?url` (es. `import outfitFontUrl from "../../node_modules/@workspace/landing-ui/src/assets/fonts/outfit-latin.woff2?url";`) e aggiungere subito dopo `<title>` `<link rel="preload" as="font" type="font/woff2" href={outfitFontUrl} crossorigin />`. Così l’URL con hash coincide con quello del CSS e il font parte insieme alla pagina invece che dopo il CSS. Precaricare solo il font del testo (non Fraunces/JetBrains Mono). Nota: con il server di anteprima (`no-store`) Chrome lo scarica due volte; in produzione (header cacheabili) una sola: verificarlo sul dominio live.
- **Apertura catalog-first (predefinita per tutte le home)**: la home apre direttamente con intestazione compatta (`kicker` + un solo `<h1>` su una riga da 768 px in su + una riga breve `.lp-answer` con numero di tour e prezzo minimo reali) subito sopra `TourFilterControls` e `StaticExperienceGrid` (`eagerCount={3}`, così solo la foto della prima card riceve `fetchpriority="high"`), senza foto hero, senza pulsante CTA hero e senza un secondo H2 duplicato sopra le card. Su mobile l’H1 può andare a capo naturalmente; non ridurne la dimensione per tenerlo su una riga. Mantenere comunque la foto panoramica locale della destinazione come `og:image` / `primaryImageOfPage` e accreditata nella pagina Crediti; impostare `revealOffset={900}` su `StickyTourCta` per evitare che la barra fissa duplichi la prima card visibile all’apertura.
- **Navigazione desktop e mobile (`Base.astro`)**:
  - **Logo e favicon**: creare sempre un marchio SVG dedicato alla destinazione e una favicon coordinata in `public/`, evitando il badge generico con le iniziali.
  - **Desktop (≥ 900 px)**: layout bilanciato a 3 zone (`grid-template-columns: 1fr auto 1fr`) su header bianco pieno (senza trasparenza né blur) con ombra morbida solo allo scroll: logo a sinistra, barra di navigazione centrata a pillola (`Partenze ⌄`, `Tipologie ⌄`, `Tutti i tour`) con dropdown puliti (solo nome e conteggio discreto senza icone né riquadri, stato attivo azzurro tenue sulla pagina corrente), e selettore lingua segmentato a pillola `IT | EN` a destra; nascondere l’hamburger su desktop.
  - **Comportamento allo scroll (desktop e mobile)**: l’header non resta sticky fisso durante la lettura — rimane visibile in cima, scorre fuori vista (`transform: translateY(-100%)`) quando l’utente fa scroll verso il basso e ricompare subito allo scroll verso l’alto (mantenendosi aperto se un menu a tendina desktop è attivo).
  - **Mobile (< 900 px) — Barra compatta senza hamburger: 4 icone, 5 con «Guide»**: altezza minima `48 px`, icone SVG spesse (`stroke-width="2.15"`, `19×19 px`, icona brand `20×20 px`) ed etichette compatte (`0.66rem`) su 4 colonne uguali: **Brand** (home), **Partenze** / **Departures**, **Tipologie** / **Types** e **EN / IT** (cambio lingua diretto in un tocco). Con `guidesHref` si aggiunge **Guide** / **Guides** prima del cambio lingua, su colonne uguali. Mostrare **Partenze** solo quando sono configurati item `departures` o `departuresHref`; se mancano, omettere la voce e disporre le altre tre su tre colonne, senza collegamenti a `#partenza` inesistenti. Toccando **Partenze** o **Tipologie** si apre un pannello scorrevole nativo (`<dialog class="mobile-nav-sheet">`) fissato al bordo inferiore dello schermo (`position: fixed; inset: auto 0 0 0; margin: 0; max-height: 82dvh`) con conteggio tour, stato attivo sulla pagina corrente e CTA in fondo (*«Vedi mappa dei punti d’imbarco →»* / *«Tutti i tour →»*). **Regola per `departures`**: inserire nel menu *Partenze* solo le **città/località distinte** con destinazione reale (es. città principale + località con pagina dedicata), mai elencare più moli della stessa città che puntano tutti alla stessa ancora `#partenza`. **Dimensioni e spaziatura (obbligatorio)**: applicare box-sizing: border-box a dialog, pannello, lista, link delle voci e CTA; le righe devono essere alte almeno 48 px inclusi padding e bordo. Impostare la lista con align-content: start e grid-auto-rows: min-content, senza distribuire lo spazio vuoto tra le voci. La CTA può usare width: 100% solo con box-sizing: border-box, così il padding interno non la fa uscire dal pannello. Verificare il pannello aperto su viewport mobile strette (360–390 px) e con elenchi lunghi: deve restare entro lo schermo e scorrere internamente senza gonfiare le righe.
  - **CTA fissa (`StickyTourCta.astro`)**: mini-card compatta fissa in basso su mobile e flottante centrata su desktop con miniatura reale (ridimensionata automaticamente a 160 px su CDN GetYourGuide con `alt=""`), titolo su massimo 2 righe (`-webkit-line-clamp: 2`, `box-sizing: border-box` e `min-width: 0` così su mobile non spinge mai fuori schermo miniatura o pulsante), badge a pillola azzurro tenue `Più scelto` affiancato a `Da XX €` e pulsante `Vedi ↗` diretto al listing più recensito della pagina; resta nascosta in cima, compare dopo lo scroll iniziale (`320 px` con hero; `900 px` su home catalog-first senza hero e pagine categoria così non si sovrappone alla prima card) e si aggiorna automaticamente al primo tour visibile quando l’utente filtra o ordina `#esperienze`.
- **Dialog filtri mobile (obbligatorio)**: il pannello `mobile-filter-dialog` deve usare `box-sizing: border-box` sia nella regola desktop sia nel breakpoint mobile; su mobile `width: 100%` deve corrispondere alla larghezza esterna del viewport, padding incluso. Impostare `min-width: 0` sulla griglia dei gruppi e usare `grid-template-columns: minmax(0, 1fr)`; i gruppi devono contenere pillole che vanno a capo, non allargano la griglia e non vengono tagliate. Il pulsante di chiusura e le azioni sticky devono restare dentro il pannello. Verificare il dialog aperto a 360 px, 390 px e 430 px, con opzioni lunghe e scroll: il pulsante di chiusura è interamente visibile, nessuna pillola causa overflow orizzontale e le azioni in fondo restano accessibili.
- **Card tour e sezioni compatte**: `StaticExperienceCard.astro` non mostra mai il tipo di imbarcazione né note di prelievo/navetta nella card (né come badge/tag sopra il titolo né nella riga `meta`, che riporta solo la durata, senza città, località, porto o punto di partenza); `TourTypeCards.astro` usa la griglia di foto (senza muri di bottoni blu); `DepartureLocations.astro` mette in evidenza le **prime tre località** in card bianche con freccia tonda (tre colonne su desktop, una su mobile/tablet) e raccoglie le altre nel gruppo apribile «Altre partenze» / «Other departures» (etichetta modificabile con `otherLabel`, ad es. «Altri porti»). Il componente non riordina: **passare le località già ordinate per numero reale di tour decrescente**. Le voci usano `href` verso le pagine località dedicate (o `filter` per filtrare in pagina le località minori); tutti i link restano nell’HTML anche a gruppo chiuso. **Mostrare sempre in ogni card di partenza il numero reale di listing/tour associati** subito sotto il nome della località (es. `26 tour`, `3 tour` — EN: `26 tours`, `3 tours`), calcolato dal catalogo reale. **Non scrivere mai etichette tecniche o di navigazione** come "Pagina dedicata", "Filtra in pagina", "Dedicated page" o "Filter on this page" nelle card delle partenze o altrove.
- H1 e titoli H2 di home, pagine località e pagine tematiche usano la query completa della rispettiva pagina (attività + destinazione e, sulle sottopagine, località o tema), evitando titoli generici. **Il catalogo dedicato è l’eccezione intenzionale:** usa un intento distinto e non ripete la frase principale della home nel title, H1 o in alcun H2; controllalo con `catalog-seo`. L’H2 di `#esperienze` (e di `#faq`) usa sempre `PortableSection` con `titleSize="large"` e senza riga descrittiva su come usare i filtri. La regola non si applica ai titoli interni di guide e articoli.
- Nessun riquadro "In breve" / "At a glance" e nessun menu delle ancore `GuideNavigation` sotto l’hero: subito dopo l’hero si apre direttamente `#esperienze` con i filtri e le card dei tour.
- **Filtri catalogo (`TourFilterControls.astro` + `TourFilterGroup.astro`)**: su **mobile e desktop** la barra mostra il pulsante circolare con sola icona filtro da 44 px; il badge numerico è nascosto con 0 filtri e indica quante scelte sono attive. La barra rapida contiene solo pill di partenza o tipologia; formule, soste e durata restano nel pannello, senza chip secondarie che ripetono i filtri selezionati. Nessuna opzione «Tutti» / «Tutte»; ogni opzione si seleziona e deseleziona con un clic/tocco. Le combinazioni che danno zero risultati sono disattivate, senza disattivare le scelte già attive che l’utente deve poter rimuovere. `showSearch` abilita la ricerca locale per titolo, barca, esperienza e luogo e aggiorna conteggi e opzioni. Preferire filtri reali di esperienza/formula invece di una voce generica «Barca da escursione»; il prelievo in hotel sta nel pannello, mai tra le pill di partenza né nella riga `meta`. Sulle sottopagine nascondere la dimensione già fissata e le opzioni senza tour. `× Azzera` resta disponibile per pulire i filtri.
- **Coerenza SEO e contenuti sulle sottopagine**: `ItemList` JSON-LD elenca sempre e solo i tour effettivamente visibili nella pagina (mai l’intero catalogo della home); ogni sottopagina (sia località `#come-arrivare` sia tipologia `#come-scegliere`) include una guida editoriale locale (`OverviewFactsSection.astro`) con 4 schede sintetiche e un banner `FinalActivityCta.astro` coerente con la pagina e collegato al listing più scelto (senza citare nomi di piattaforme nel testo).
- **Pagine secondarie (località di partenza e tipologie di barca)**: un solo `<h1>` compatto (`clamp(1.65rem, 3.2vw, 2.35rem)`), senza testo introduttivo sotto l’H1 e senza un secondo H2 duplicato sopra le card; spaziatura verticale ridotta per mostrare subito la prima riga di card sopra la piega; link di ritorno puntato a `/#esperienze` (IT) e `/en/#tours` (EN); nascondere il filtro ridondante della dimensione già fissata dalla pagina.
- Nei punti d’imbarco (`TourMeetingPointMap.astro`), l’intestazione della card contiene solo il nome pulito del molo/porto (POI), senza ripetere la via o la località già mostrate nella riga indirizzo sotto. Non mostrare «Apri su mappa» nei popup: la mappa interattiva e i link ai listing restano disponibili.
- Prezzi, valutazioni e recensioni: le card tour statiche mostrano dati verificati dalla relativa scheda sorgente; non inserire valutazioni o recensioni in copy editoriale, FAQ, metadati o JSON-LD. Nelle FAQ includere sempre una domanda dedicata a durate e fascia di prezzo indicativa calcolata dai dati reali dei tour (specificando che i prezzi variano per imbarcazione, durata e stagione), sia sulla home sia sulle pagine località. Distinguere il minimo generale dai prezzi delle formule esplicitamente condivise, private, miste e non specificate; usare in ogni sezione la stessa sorgente filtrata.
- Stile delle FAQ e delle risposte: risposte chiare, dirette e naturali per chi visita il sito. Non usare mai espressioni autoreferenziali come "le schede indicano", "riportato nelle schede", "nella scheda", "in questa selezione", "the listings show" o "in this selection".
- `StaticExperienceCard.astro` presenta foto (in formato orizzontale a sinistra su mobile ≤ 640 px, verticale sopra su desktop/tablet), titolo, riga sintetica opzionale `meta` con **solo la durata** (mai città, località, porto o punto di partenza, tipo di imbarcazione o diciture di prelievo/navetta come «prelievo disponibile» o «navetta inclusa», che vanno invece esposte come filtro nel pannello `categoryOptions`), valutazione, recensioni e prezzo verificati; passa un URL affiliato tracciato e i `data-tour-*` per la sincronizzazione con `StickyTourCta.astro`. La card intera è cliccabile e non include un calendario o una CTA separata.
- Il banner CTA finale non cita GetYourGuide né la piattaforma affiliata.
- Nessuna nota di disclosure affiliata scritta a mano nella pagina, anche se una skill di scrittura la suggerisce, salvo richiesta del proprietario. Gli obblighi legali sulla trasparenza pubblicitaria vanno verificati a parte prima del go-live.
- Immagini: niente immagini generate con AI; foto con licenza compatibile, alt descrittivi e attribuzione nei Crediti.
- **Pre-lancio vs. Go-live (checklist obbligatoria)**:
  - *Pre-lancio*: mantenere `noindex,nofollow` e `Disallow: /` in `robots.txt` finché il dominio finale non è operativo.
  - *Go-live*: attivare `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`, aprire `robots.txt` (`User-agent: *` → `Allow: /`), verificare quale host risponde HTTP 200 (con o senza `www`) e allineare ovunque dominio canonico, `hreflang`, `sitemap.xml`, `robots.txt` e `llms.txt`; su hosting con directory index (Replit, Cloudflare, Vercel) usare URL puliti `/<slug>/` e `/en/` senza `index.html` in canonical, `hreflang`, `sitemap.xml`, `llms.txt`, header e footer (evitando duplicati tra `/<slug>/` e `/<slug>/index.html`); includere `og:locale:alternate` bilingue e `twitter:image:alt`; arricchire `public/llms.txt` con i dati reali del catalogo (numero tour, fascia di prezzo, durate, pagine verticali IT/EN, operatori principali, attrazioni e indirizzi fisici d’imbarco) e collegarlo nel `<head>` con `<link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />`; usare in entrambi i file Markdown valido con H1 e link assoluti nel formato `[testo](https://...)` (non URL nude), verificati da `verify.mjs`; generare inoltre `public/llms-full.txt` (panoramica bilingue, pagine verticali, indirizzi fisici d’imbarco, top operatori, top tour e FAQ complete IT/EN) collegandolo sia da `llms.txt` sia nel `<head>` con `<link rel="alternate" type="text/plain" title="LLMs Full" href="/llms-full.txt" />`.
- **Sitemap: `hreflang` e `lastmod` obbligatori**: ogni URL di `sitemap.xml` riporta gli alternate `hreflang` (incluso `x-default`) e un `<lastmod>` (`YYYY-MM-DD`) con la data dell’ultima modifica **reale** di quella pagina. La data non deve cambiare a ogni build o pubblicazione: per i siti con più pagine, calcolare in build un’impronta di `title`, meta description e contenuto di `<main>`, salvarla con la data in un file versionato (es. `src/data/lastmod.json`) e aggiornare la data solo quando l’impronta cambia. Verificare in `verify.mjs` che il numero di `lastmod` coincida con il numero di URL.
- **Dati strutturati JSON-LD (`@graph`) per SEO e visibilità LLM / AI Overviews**:
  - Sulla home includere sempre nel `@graph` anche i nodi `Organization` (nome brand, URL, logo) e `WebSite` (`inLanguage: ["it-IT", "en-US"]`, `publisher`), collegati via `isPartOf` da tutte le pagine; sulle pagine Crediti (`/crediti/` e `/en/credits/`) includere `WebPage` + `BreadcrumbList` e una meta description di 120–155 caratteri.
  - Tipizzare ogni pagina catalogo come `["WebPage", "CollectionPage"]` con `dateModified`, `mainEntity` puntato a `#tour-list` e `SpeakableSpecification` sui selettori principali (`h1`, `.lp-answer`, `#faq summary`, `#faq p`).
  - Arricchire `TouristDestination` con `alternateName`, `touristType`, `sameAs` (Wikidata/Wikipedia) e `includesAttraction` (`TouristAttraction` con link Wikipedia `sameAs`).
  - Aggiungere `AggregateOffer` su `Service` (`lowPrice`, `highPrice`, `offerCount` calcolati dai soli tour visibili nella pagina) e descrivere i singoli elementi di `ItemList` come `TouristTrip` (con `name` nella lingua della pagina, `url`, `image`, `provider` e `Offer` in EUR), mantenendo sempre fermo il divieto di inserire `AggregateRating` o `Review` nel JSON-LD, affiancati da `BreadcrumbList` e `FAQPage` allineati al contenuto visibile.
- Parità IT/EN per struttura, metadati, FAQ, hreflang, llms.txt e **titoli dei tour**: quando il catalogo/JSON sorgente contiene i titoli solo in italiano, tradurre sempre in inglese naturale tutti i titoli dei tour nelle pagine `/en/` (card statiche, tabella di confronto, punti d’imbarco, elenco finale, barra fissa `StickyTourCta` e JSON-LD `ItemList`), senza lasciare titoli italiani nelle pagine inglesi.

    ## Checklist bloccante di consegna (obbligatoria prima di dichiarare il sito pronto)

    Ogni sito creato o allineato con `@workspace/landing-ui` **non va considerato completo** finché tutti i punti seguenti non risultano verificati con script/audit sul build finale:

    - [ ] **Catalogo e pagine località (IT + EN)**: verifica automatica sul JSON sorgente — nessuna pagina dedicata per la città principale della home (anti-cannibalizzazione), ma **pagina dedicata obbligatoria per ogni località distinta con almeno 2 listing reali**, completa di `#come-arrivare`, titolo fornitori `"I migliori fornitori di escursioni a <destinazione> da <località>"` e link in header, footer, `sitemap.xml` e `llms.txt`.
    - [ ] **Integrità geografica e coerenza prezzi**: verificare le località effettive sugli annunci originali, registrare le esclusioni per ID e motivazione in un’unica sorgente, applicarle prima della generazione e controllare automaticamente che nessun ID escluso ricompaia. Conteggi e minimi per formula devono coincidere in catalogo, homepage, filtri, raccomandazioni, pagine, FAQ, JSON-LD e file LLM; non confondere il minimo generale con il minimo dei tour di gruppo verificati.
    - [ ] **Pagine tematiche / Tipologie (IT + EN)**: verifica automatica sul JSON sorgente — **pagina verticale obbligatoria per tutti gli intenti di ricerca forti e distinti con almeno 3 listing reali** (mai per durata o attributi generici), con `#come-scegliere`, collegamenti incrociati in fondo (`TourTypeCards`) e dimensione già fissata nascosta nei filtri.
    - [ ] **Sezioni della home nell’ordine esatto** di «Ordine canonico»: Apertura catalog-first (H1 su una riga da 768 px in su, senza foto hero, CTA hero, H2 duplicato o `GuideNavigation`, con `revealOffset={900}` su `StickyTourCta`), `#esperienze` con **8 card iniziali** (`initialVisible={8}`) e zero widget GYG legacy, `#quale-barca`, `#itinerari` (`DestinationSights.astro`), `#territorio` senza fascia di dati né foto panoramica, `#tipologie`, `#partenza`, guide se esistono, `#preparare`, breve `PriceSummary`, `#operatori`, `#faq` aperte con fascia di prezzo reale, `SourceLinks`, `FinalActivityCta` senza citare GetYourGuide. La tabella completa dei tour resta nella pagina prezzi.
    - [ ] **Elementi UI condivisi obbligatori**: renderizzare `#itinerari` tramite `DestinationSights.astro` da `@workspace/landing-ui`; non sostituirlo con una replica locale. Il QA deve verificare sia l’import sia il rendering del componente condiviso.
    - [ ] **Card statiche e filtri puliti**: `meta` della card con **solo la durata** (mai città, località, porto o punto di partenza, tipo di barca o diciture di prelievo/navetta); **Prelievo in hotel** / **Hotel pickup** solo nel pannello filtri `categoryOptions`, mai tra le pillole rapide delle partenze.
    - [ ] **Confronto completo dei tour**: la pagina prezzi usa `PriceReport` con l’intero catalogo in `comparison.items`; H2 esatto «Tutti i tour a confronto» / “All trips compared”, righe e conteggio dinamici, nota con la data reale. Il confronto resta nel markup server-rendered, senza recensioni o valutazioni.
    - [ ] **File SEO, title ≤ 60 caratteri e AI discovery**: tutti i `<title>` (home, catalogo, località, tematiche e crediti) devono rispettare il limite quando previsto; `catalog-seo` deve bloccare la frase principale della home nel title, H1 e in ogni H2 del catalogo IT/EN. `sitemap.xml` bilingue con URL puliti senza `index.html`, `hreflang` e `lastmod` veritiero per ogni URL; `llms.txt` e `llms-full.txt` collegati nel `<head>`, entrambi con H1 e link Markdown assoluti verificati da `verify.mjs`, JSON-LD `@graph` valido sul 100% delle pagine (inclusi `Organization`/`WebSite` in home e `WebPage`/`BreadcrumbList` sui Crediti, sempre senza `AggregateRating`/`Review`).
    - [ ] **Parità bilingue IT/EN completa**: 100% dei titoli tour, `alt` immagini, FAQ, punti d’imbarco, tabella comparativa, `StickyTourCta` e JSON-LD tradotti in inglese naturale sulle pagine `/en/`.
    - [ ] **Immagini ottimizzate**: nessuna foto tour GetYourGuide nel vecchio formato `/img/tour/` nell’HTML generato (tutte nel formato `/image/...width=...` con `srcset` automatico), foto locali in WebP con `srcSet` 640w/1280w, `og:image` in JPEG.
    - [ ] **Card e footer mobile**: le foto delle card riempiono l’area senza bande vuote su viewport stretti; il footer compatto non introduce overflow, colonne strette o spazi verticali eccessivi.
    - [ ] **Pre-lancio vs Go-live**: in pre-lancio mantenere `noindex, nofollow` e `Disallow: /` senza pubblicare finché l’utente non conferma il go-live.
    - [ ] **Build e pubblicazione verificati sul dominio live**: usare sempre una versione esplicita di TypeScript (es. `"~5.9.3"`, mai `"catalog:"`) in `package.json` per evitare errori `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC` in Publish; nessuna regola `"/*"` → `"/index.html"` nell’`artifact.toml`, una regola per ogni pagina, `404.html` presente; al go-live verificare che ogni URL della sitemap risponda 200 con il **proprio** `<title>` e canonical, `index, follow` attivo, `robots.txt` aperto (`Allow: /` + `Sitemap:`), 404 funzionante, dominio canonico allineato al dominio live e redirect 301 configurato da `www.` verso l’host canonico.
    - [ ] **Performance Mobile (FCP/LCP) e home leggera**: `scopedStyleStrategy: "class"`, `build: { inlineStylesheets: "always" }` in `astro.config.mjs` (0 `<link rel="stylesheet">` esterni render-blocking nell’HTML finale; il template condiviso imposta l’opzione in `templates/affiliate-landing/astro.config.ts` e la verifica in `qa`), `<link rel="preconnect" href="https://cdn.getyourguide.com" crossorigin />` + `dns-prefetch` nel `<head>`, `optimize-html.mjs` eseguito dopo la build e `content-visibility` sulle sezioni sotto la piega (mappa esclusa); verificare in `verify.mjs` e su PageSpeed Insights Mobile.
    - [ ] **Font precaricato**: `verify.mjs` controlla che ogni pagina abbia il preload `outfit-latin.*.woff2` con `crossorigin` e che il file esista in `dist`; sul live il font deve essere scaricato una sola volta.
    