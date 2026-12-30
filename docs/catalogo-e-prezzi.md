# Home, catalogo e pagina prezzi

Queste regole valgono per i siti affiliati con pagine distinte di home, catalogo e prezzi. Il catalogo aiuta a trovare e confrontare le attività; i consigli editoriali restano in home; il confronto completo dei tour sta nella pagina prezzi.

## Intenzione di ogni pagina

- **Home (`/` e `/en/`)**: risponde alla ricerca principale della destinazione e contiene consigli di scelta con `QuickChoice`.
- **Catalogo (`/escursioni/` e percorso EN equivalente)**: offre ricerca, filtri, ordinamento, card e link alle tipologie. Non ripetere la sezione «Quale escursione scegliere?» della home.
- **Prezzi**: contiene il report prezzi e la tabella completa di tutti i tour, inclusi quelli senza un prezzo affidabile se sono presenti nel catalogo.

La home e il catalogo devono avere title e H1 distinti. Per esempio, la home può rispondere a «escursioni in barca ad Alghero», mentre il catalogo usa «Confronta i tour in barca da Alghero». Nel catalogo la frase principale della home non deve comparire nel `<title>`, nell’`<h1>` o in **nessun** `<h2>`. In inglese applicare la stessa regola alla frase principale «boat tours in Alghero».

### Controllo automatico SEO

Importa l’helper durante il controllo post-build del sito e chiamalo su ogni pagina catalogo compilata. Passa le varianti della frase principale della home per quella lingua:

```js
import { assertCatalogHeadingsSeparated } from "@workspace/landing-ui/catalog-seo";

assertCatalogHeadingsSeparated({
  html: catalogHtml,
  homePhrases: ["escursioni in barca a Alghero", "escursioni in barca ad Alghero"],
  locale: "it",
  path: "/escursioni/",
});

assertCatalogHeadingsSeparated({
  html: englishCatalogHtml,
  homePhrases: ["boat tours in Alghero"],
  locale: "en",
  path: "/en/boat-tours/",
});
```

L’helper controlla il title, il primo H1 e ogni H2 del markup compilato. Il controllo fallisce la build indicando lingua, percorso, intestazione e frase che si sovrappongono. Le varianti italiane devono comprendere sia «a» sia «ad» quando entrambe sono usate nei contenuti del sito.

Nel catalogo mantenere i link alle tipologie con un’intestazione breve e distinta:

- IT: **Tour per tipo**
- EN: **Trips by type**

Non usare qui un’intestazione che riprenda la frase principale della home.

## Confronto completo sulla pagina prezzi

`PriceReport.astro` accetta la proprietà facoltativa `comparison`. Quando il sito ha un catalogo completo, passa tutti i tour come `TourComparisonItem[]` e una data reale di verifica:

```astro
<PriceReport
  lang={lang}
  title={priceTitle}
  tours={priceTours}
  types={types}
  ports={ports}
  faqs={faqs}
  comparison={{
    items: allToursForComparison,
    checkedOn: PRICE_DATA_CHECKED_ON,
  }}
/>
```

La proprietà genera nel markup Astro della pagina prezzi:

- H2 **Tutti i tour a confronto** / **All trips compared**;
- una frase con il numero dinamico di righe, ricavato da `comparison.items.length`;
- la tabella accessibile e scorrevole di `TourComparisonTable`;
- la nota bilingue sulla data di verifica e sulla possibile variazione dei prezzi.

Non passare solo i tour inclusi nei calcoli statistici dei prezzi: la tabella confronta tutto il catalogo. Non aggiungere colonne di recensioni o valutazioni. La nota sulla data non deve rinviare a card o filtri «sopra».

Se il report prezzi è assemblato a mano invece di usare `PriceReport`, importa `TourComparisonTable.astro` nella pagina prezzi, passa lo stesso array completo e renderizzalo direttamente nel template Astro. Mantieni la tabella visibile nell’HTML iniziale; non caricarla soltanto dopo un’interazione.

## Ricerca e filtri condivisi

Per gli elenchi con ricerca e filtri usa `TourFilterControls.astro` e `StaticExperienceGrid.astro`; non ricreare un pannello locale:

```astro
<TourFilterControls
  target="#esperienze"
  lang={lang}
  mobileSheet
  showSearch
  departureOptions={departures}
  categoryOptions={categories}
  durationOptions={durations}
  stopOptions={stops}
/>
<StaticExperienceGrid items={cards} columns={3} />
```

- La ricerca filtra soltanto i tour già presenti nella pagina; includi in `searchText` titolo, barca, esperienza e luoghi pertinenti.
- Mantieni le pill di accesso rapido per la dimensione principale della pagina (per esempio le partenze nel catalogo o i tipi nelle pagine di partenza).
- Il pannello mostra le opzioni come pills, non come checkbox. Le combinazioni senza risultati sono disattivate e non selezionabili; una scelta già attiva resta selezionabile per poterla rimuovere.
- Il pulsante filtro mostra solo l’icona e il numero di selezioni attive. Non mostrare una seconda riga di chip con i nomi dei filtri secondari. Lo stato resta disponibile ai lettori di schermo.
- Conteggio risultati e ordinamento si aggiornano con la ricerca e con ogni filtro.
- I filtri devono usare i tag espliciti `departure-<key>`, `category-<key>`, `stop-<key>` e `duration-<key>`. Passa `searchText` tradotto e basato sui dati reali.

## Card e footer

- Su mobile la card mostra una foto a tutta altezza, ritagliata con `object-fit: cover`: niente bande vuote sopra o sotto. La card intera resta cliccabile; nessun carosello o spazio riservato a un’immagine non caricata.
- La riga `meta` della card contiene solo la durata. Partenza, tipo di barca, formula e prelievo sono rappresentati dai filtri o dagli altri dati della pagina.
- Usa `SiteFooter.astro` e `styles/site-shell.css`. Il footer è compatto e centrato: nota editoriale e data, righe di link di partenza e navigazione, crediti foto e cambio lingua. Evita tre colonne ampie, titoli ripetuti e lunghi blocchi separati.
- Mantieni attribuzioni fotografiche, link privacy e funzioni esistenti del sito; il layout condiviso non deve inventare dati o rimuovere controlli necessari.

## Verifica prima di completare

- Build e script di verifica passano in italiano e inglese.
- Il controllo SEO gira su ogni HTML catalogo compilato e controlla tutti gli H2.
- Il numero mostrato per il confronto coincide con il numero di righe della tabella; title e H1 non cambiano.
- Prova più filtri insieme, una combinazione che deve risultare disabilitata, la rimozione di un filtro, la ricerca senza risultati e il pulsante «Azzera».
- Verifica a 320 px, 390 px e desktop: immagine della card senza spazi vuoti, pills scorrevoli, pannello filtri usabile, footer senza overflow.
- Verifica che canonical, hreflang, indexability, URL e dati strutturati preesistenti restino invariati. Non aggiungere markup `AggregateRating` o `Review`.
