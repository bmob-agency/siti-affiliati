# Template Astro — singola landing affiliata

Base tecnica riutilizzabile per i **prossimi siti Bmob**. Non è la Website Factory completa. La configurazione fotografica corrente illustra l’Asinara, come richiesto; i componenti restano generici.

Gli snippet, il partner ID e il link di prova GetYourGuide del pilota **non si ereditano**: questo template resta generico, senza integrazioni attive. Per ogni nuovo sito conservare il design mobile-first. **Per impostazione predefinita nome e logo derivano dalla focus keyword; un nome visuale diverso richiede una scelta esplicita dell’utente**, senza sostituire automaticamente la keyword con il dominio.

La direzione visiva segue la landing aggiornata: **sfondi bianchi, testo scuro, bordi neutri e link blu `#0071eb`**. Outfit è il carattere sans-serif locale per testi e titoli, con licenza documentata; niente fasce grigie o dipendenze da Google Fonts in runtime. Foto e segnaposto mantengono il proprio rapporto d’aspetto. Riutilizzare principi di chiarezza e schede compatte, non marchi o materiali di altri siti; non aggiungere ricerche, filtri o preferiti senza una funzione reale. Nella copia il nome/logo predefinito deriva dalla propria focus keyword, salvo personalizzazione del marchio richiesta dall’utente. La configurazione iniziale conserva tre categorie generiche, nessun tour reale, nessun operatore o luogo inventato e tutte le CTA disattivate.

> **Ambito di questo file:** descrive la base di partenza a landing singola, con affiliazione disattivata. Quando diventa un sito reale con affiliazione attiva prevalgono le regole del [README principale](../../README.md): pagine tematiche, guide, articoli e nessuna disclosure scritta a mano. I requisiti di disclosure qui sotto valgono solo per la base non ancora attivata.

> **Pagine attrazione: segui [la guida](../../docs/pagine-attrazione.md).**
>
> **Pagine POI nei siti reali:** questa base resta una landing singola e non genera rotte di attrazione da contenuti dimostrativi. Aggiornare `@workspace/landing-ui` rende disponibile `AttractionPageContent.astro`, ma non crea le rotte o gli abbinamenti specifici del sito. Quando il sito reale ha POI curati con listing verificati, seguire nell’ordine la procedura «Applicare le pagine POI a un sito affiliato» nel [README principale](../../README.md): dati bilingui, rotte statiche, card dei tour e relative verifiche.

## Contratto del template

- Doppia lingua predefinita: italiano su `/` e inglese su `/en/`, con sezioni raggiungibili tramite ancore, selettore compatto `IT / EN` nell’header (`aria-current="page"` sulla lingua attiva), tag `<link rel="alternate" hreflang>` reciproci (`it-IT`, `en`, `x-default`), `og:locale` / `og:locale:alternate`, `sitemap.xml` con `xhtml:link` e `routes.mjs` per la normalizzazione dello slash senza ereditare rotte dismesse del pilota.
- Quando un futuro sito attiva link affiliati HTTPS, `withAffiliateLocale(url, lang)` in `src/config/destination.ts` separa automaticamente il parametro `locale` per lingua (`it-IT` / `en-US`); nel template tutti i collegamenti commerciali restano disattivati.
- Un wordmark minimale può usare il nome o il dominio scelto per il nuovo sito al posto del monogramma, mantenendo leggibilità mobile e priorità della CTA. Il nome nel logo non autorizza a configurare il canonical, attivare l’indicizzazione o pubblicare. Non ereditare il marchio `asinara-escursioni.com` del pilota.
- Il titolo delle FAQ usa tutta la larghezza disponibile nella sua area, senza limiti in caratteri o bilanciamento artificiale delle righe; anche le risposte usano tutta la larghezza della loro colonna (vedi «Larghezza del testo» nel README principale).
- L’header mostra logo e CTA commerciale, senza duplicare il menu delle ancore. Configurare `affiliate.header` con `label`, `href` HTTPS verificato e `partnerRef` opzionale; nel template è `null` e non eredita link del pilota.
- In `SiteHeader`, la voce mobile Partenze appare solo se sono configurate partenze o `departuresHref`; senza dati la voce viene omessa e le altre tre si distribuiscono su tre colonne, senza link a `#partenza` inesistenti. Con `guidesHref` compare anche la voce «Guide» e le colonne si adattano al numero di voci.
- `GuideNavigation` mantiene l’indice iniziale leggibile e mostra una barra fissa soltanto dopo averlo superato: link su desktop, pills scorrevoli lateralmente su mobile. `headerSelector` individua l’intestazione fissa; il componente misura le altezze e lascia scoperti i titoli quando si naviga alle ancore, anche da un link diretto.
- Le voci dell’indice e delle pills seguono sempre l’ordine delle sezioni renderizzate. Se presenti, gli operatori vengono subito dopo le esperienze anche nel menu; spostando una sezione, aggiornare la navigazione. Il QA confronta entrambi i menu con le posizioni effettive nell’HTML.
- Anche su desktop l’ancora attiva resta secondaria rispetto alla CTA commerciale: testo blu sottolineato e fondo azzurro tenue arrotondato, mai un pulsante blu pieno con testo bianco. Conservare `aria-current` e focus visibile.
- Fino a 1100 px la barra fissa usa pills con link diretti: padding verticale della barra di 2 px per lato, area di tocco di almeno 44 px e testo leggibile. L’indice iniziale usa invece pills tutte visibili su più righe, a larghezza del testo, senza colonne fisse o scorrimento orizzontale: testo 15 px, altezza minima 44 px, tutte neutre con fondo bianco e bordo sottile. Nessuna voce iniziale pre-evidenziata; l’azzurro identifica solo la sezione effettivamente attiva nella barra fissa. Nessun pulsante “Menu” duplicato nell’header.
- Aspetto mobile approvato: **pills leggere senza selettore o menu nativo**, corpo visibile circa 30 px, testo 13 px di peso medio e area di tocco di almeno 44 px. La sezione attiva usa azzurro tenue e testo blu, non blu pieno: le pills devono restare secondarie rispetto a “Vedi i tour”. Focus da tastiera visibile. La pill attiva torna visibile al cambio di sezione, senza spostare verticalmente la pagina né contrastare lo swipe manuale mentre la sezione resta la stessa.
- `PlanningSections` supporta anche `layout: "checklist"` e un elenco `checklist` di voci con `icon`, `title` e `text`: sei icone SVG riutilizzabili, griglia a tre colonne su desktop e due su mobile. I blocchi pratici restano sotto l’elenco.
- Le sezioni facoltative `departures`, `destinationContext`, `planningSections`, `tourComparison` e `tourChooser` sono configurabili per lingua. Il selettore «Quale escursione scegliere?» appare solo quando la lingua ha dati editoriali e tour statici verificati; non usare dati demo. Per i nuovi siti, `destinationContext` usa titolo, introduzione e card storia, senza fascia di dati né foto panoramica; la mappa resta facoltativa. Questa base resta una landing singola: per un sito completo con home, catalogo e prezzi distinti, seguire anche [docs/catalogo-e-prezzi.md](../../docs/catalogo-e-prezzi.md).
- `TourComparisonTable` confronta soltanto titolo, località di partenza, tipo d’imbarcazione, durata e aree nominate. Non aggiungere colonne per attività, prezzi, recensioni o valutazioni; un’area citata nel titolo non garantisce una sosta o uno sbarco. In questa base a pagina singola può restare una sezione facoltativa; nei siti con pagina prezzi dedicata, la tabella completa va nel `PriceReport`, non nel catalogo.
- Le FAQ devono rispondere a domande reali della destinazione: punto d’incontro, trasporti, preparazione, condizioni e cosa è incluso. Verificare i dettagli per ogni lingua; non trasferire risposte o dati locali da una destinazione all’altra.
- Quando presente, la sezione “Cosa portare” ha una propria voce nell’indice e nelle pills, nella posizione corrispondente al contenuto. Il titolo della checklist occupa tutta la larghezza, senza limiti di colonna o bilanciamento artificiale delle righe; mantenere dimensioni e ritorni a capo naturali. Non aggiungere una voce alla base se la relativa sezione non è stata configurata.
- `PlanningSections` supporta card fotografiche (`layout: "cards"`) con collegamenti opzionali `block.link`: `label`, `href` HTTPS verificato, `tourId` e `partnerRef`. Foto e CTA aprono lo stesso listing con `rel="sponsored noopener noreferrer"`; nessun partner del pilota è preconfigurato.
- Nei blocchi con card fotografiche, il titolo della sezione usa tutta la larghezza sopra la griglia, senza un limite di colonna o bilanciamento artificiale delle righe. Mantenere dimensioni e ritorni a capo naturali, anche per il confronto tra tipi di attività.
- Apertura del catalogo con occhiello geografico, un solo H1, descrizione breve e subito dopo le esperienze. Non renderizzare una hero separata, una CTA hero o un’immagine introduttiva; `hero.image` resta disponibile per Open Graph e crediti fotografici. Gli elementi della `.catalog-intro` usano tutta la larghezza del contenitore: non applicare limiti massimi separati a introduzione, H1 o descrizione. Nelle home catalog-first che usano `PortableHero.astro`, anche `.lp-answer` occupa tutta la larghezza (`align-self: stretch; width: 100%; max-width: none`), senza il limite di 52ch.
- Per i siti multipagina, la home conserva la query principale e i consigli; il catalogo dedicato usa un title/H1 distinto e nessun H2 del catalogo ripete la frase principale della home. Includere il controllo build `@workspace/landing-ui/catalog-seo` su ogni pagina catalogo IT/EN.
- Metadati social e dati strutturati di base: `og:image` (usa la foto configurata in `hero.image` senza mostrarla sopra il catalogo, oppure la prima fotografia di `sights` se è un segnaposto), `og:image:alt`, `twitter:card` impostato su `summary_large_image` e JSON-LD con `WebPage` e `BreadcrumbList`.
- Se si attiva un widget esterno in un futuro progetto, prevedere caricamento, errore e link affiliato alternativo verificato, senza riservare un grande spazio vuoto. `src/lib/widget-load-state.ts` offre la logica di stato riutilizzabile; il template resta senza widget o partner attivi. La sola presenza dell’iframe non dimostra che le offerte siano caricate.
- `PlanningSections.astro` supporta `layout: "cards"` per consigli visivi: foto accreditata, etichetta breve, titolo e testo per ogni blocco. Le card si impilano su mobile; niente contatori o interazioni social fittizie.
- Copy SEO orientato al cliente: rispondere alle domande su scelta e preparazione dell’attività con consigli diretti, titoli descrittivi e parole chiave naturali. Non elencare ciò che dichiarano i fornitori; conservare le verifiche nei dati editoriali, senza promettere servizi non confermati.
- Se pertinente alla nuova destinazione, “Quando andare” può essere un breve blocco delle informazioni pratiche, senza una nuova pagina: verificare le indicazioni stagionali su fonti locali autorevoli, distinguere paesaggio e visita a terra dalle condizioni dell’uscita in barca e non garantire meteo, partenze o disponibilità. Non ereditare le stagioni consigliate per l’Asinara.
- Non mostrare link esterni di approfondimento verso siti non commerciali, salvo le fonti ufficiali visibili nelle guide, negli articoli e nelle descrizioni dei POI curati (vedi «Novità 1.15.0» nel README principale). Conservare le fonti nei dati editoriali e i collegamenti necessari ai crediti e alle licenze delle foto; i link commerciali si attivano solo quando approvati.
- Le partenze si presentano per località aggregate, non con una riga per tour o un elenco di indirizzi e punti d’incontro. Nel pilota: Stintino e Porto Torres. Il punto preciso si verifica nella prenotazione.
- `DepartureLocations.astro` è il componente riutilizzabile delle partenze: riceve `title`, `intro`, `locations` e `note`, senza dati del pilota. Mette in evidenza le prime tre località (tre colonne su desktop, una su mobile) e raccoglie le altre in un gruppo apribile; le località vanno passate già ordinate per numero di tour.
- Il titolo delle partenze mantiene la stessa tipografia degli H2 di `PlanningSections`: Outfit 600, dimensione `clamp(1.6rem, 3vw, 2.3rem)`, interlinea `1.15` e spaziatura `-.035em`, senza imporre la stessa larghezza alle sezioni.
- Fino a 760 px le schede delle partenze sono compatte: altezza minima 60 px, icona 24 px, padding verticale 12 px e distanza 8 px tra schede. Evitare grandi card con solo un nome e molto spazio vuoto. `note` può essere vuoto: non aggiungere automaticamente avvisi generici prima della partenza.
- 3–6 categorie o esperienze configurabili; valori mancanti indicati come “Da verificare”.
- Testi delle categorie segnaposto e foto illustrative dell’Asinara; nessuna tariffa, recensione, disponibilità o commissione reale.
- Nessuna dashboard, database, autenticazione, API applicativa o servizio esterno.
- CTA partner disabilitata e barra affiliata superiore nascosta finché non vengono configurati partner e URL verificati.
- Disclosure visibile che distingue predisposizione e affiliazione attiva.
- `noindex, nofollow` e `Disallow: /` come impostazioni iniziali.
- Nessun dominio definitivo configurato: `SITE_URL` usa provvisoriamente l’URL preview; impostare il dominio corretto prima della pubblicazione.
- Tutti i testi editoriali e i metadati di destinazione si modificano in un unico file.
- “Cosa vedere” è obbligatoria: punti di interesse con descrizioni, fonti e foto accreditate. Nei siti reali, i POI selezionati e associati a listing verificati hanno una pagina bilingue; non creare pagine per ogni luogo menzionato in un itinerario. La landing singola di questa base non genera rotte POI e non contiene abbinamenti demo. La sezione operatori resta facoltativa.
- **Ogni modifica riutilizzabile al pilota deve valere anche per questo template**, così i prossimi siti ne ereditano il comportamento senza dipendere dalla destinazione del pilota.
- **Nessun contenuto specifico di La Maddalena o di un'altra destinazione hardcoded nei componenti.** Il contenuto specifico va esclusivamente in `src/config/destination.ts` e nei dati; i componenti restano generici.
- **Nome e logo predefiniti derivano dalla focus keyword del sito**, impostata nella configurazione unica. Un marchio o dominio visuale diverso è ammesso solo se scelto dall’utente: documentarlo separatamente, senza cambiare implicitamente keyword, canonical o indicizzazione.
- Design mobile-first: tour/esperienze subito in evidenza, card grandi e leggibili su smartphone, ampio spazio bianco, tipografia chiara e accento coerente. L'ispirazione di usabilità è Airbnb, non una copia del marchio o dei contenuti.
- Nessuna immagine generata con AI: soltanto segnaposto neutri dichiarati o fotografie autentiche con fonte e licenza verificate.

## Sezioni visive: cosa compilare in un nuovo sito

La procedura completa, anche per i siti esistenti, è nel README della libreria, sezione «Aggiornare un sito affiliato».

- **Dove si trova** (`destinationContext.items`): per le card storia aggiungere a **tutti** gli items `image` (con `alt`) e, se sostenuto dal testo, `big`; `title` resta completo e descrittivo.
- **Quale escursione scegliere?** (`tourChooser`): usare un titolo senza icone decorative e configurare in IT e EN le partenze e le priorità editoriali; ogni priorità indica da uno a tre ID presenti in `staticTours`. La sezione appare solo se almeno una combinazione ha risultati verificati.
- **Link interni:** `link: { href, label }` negli items di «Dove si trova» e «Cosa vedere», solo verso pagine esistenti, pertinenti e nella stessa lingua. Per ogni POI curato di un sito reale, crea prima le pagine IT/EN richieste dal README principale e collega la card alla rotta corrispondente.
- **Tipologie:** foto tutte diverse e pertinenti.
- **Guide** (`GuideMagazine`): solo se esistono pagine guida reali; in quel caso creare l’indice delle guide e passare `guidesHref` a `SiteHeader` (vedi «Novità 1.4.0» nel README principale).
- **Ricerca e filtri**: nei siti multipagina usare `TourFilterControls` con ricerca, pills e conteggio; le opzioni incompatibili si disattivano e il pulsante mostra solo icona e numero, senza chip che elencano i filtri secondari attivi.

## Struttura della landing

1. Avviso di base da personalizzare, nome del sito e navigazione interna.
2. **Catalogo in apertura**: occhiello geografico, un solo H1, descrizione breve e subito le esperienze. Non c’è una hero separata, CTA hero o immagine introduttiva; la foto della destinazione resta disponibile per Open Graph e crediti.
3. **Tipologie di tour** (facoltativa): `tourTypes` mostra card con titolo, descrizione, conteggio e foto solo quando sono configurati tour statici verificati. I titoli condividono la tipografia del titolo di sezione; ogni CTA richiede un URL HTTPS verificato.
4. **Categorie e operatori**: da tre a sei categorie generiche con area immagine, senza tour fittizi o pagine aggiuntive; ogni card ha la propria CTA disattivata, senza `href` o tracking. L’eventuale sezione operatori va immediatamente sotto queste esperienze.
5. **Località di partenza** (facoltativa): località aggregate, con nota che invita a verificare il punto d’incontro esatto.
6. **Cosa si vede** (obbligatorio): griglia di card fotografiche verticali (4 per riga, 2 su mobile) con il nome del luogo sulla foto e la descrizione apribile con «Scopri di più». Nessun carosello. Metadati fotografici conservati anche quando i crediti non sono visibili nell’anteprima.
7. **Territorio** (facoltativo): contesto geografico, dati chiave, eventuale mappa, fotografia verificata e schede editoriali.
8. **Informazioni pratiche** (facoltative): checklist e blocchi editoriali per logistica, accesso e preparazione.
9. **Confronto tour** (facoltativo nella landing singola): tabella scorrevole e accessibile con dati verificati; non promette soste nei luoghi citati. Nei siti completi con una pagina prezzi, il confronto di tutti i tour va nel report prezzi.
10. **FAQ**: tutte le domande e risposte visibili già nell’HTML iniziale; gli eventuali `details` hanno `open`, senza JavaScript necessario per leggerle.
11. **CTA affiliata disattivata**: non genera una prenotazione o un collegamento; la barra superiore appare solo dopo aver configurato un URL affiliato HTTPS verificato.
12. **Disclosure affiliate**: spiegazione trasparente dello stato attuale e della futura relazione commerciale.

Tutto il contenuto è generato nell'HTML. Non serve JavaScript nel browser per leggere, usare i link dell’indice iniziale o vedere le risposte delle FAQ, aperte di default. La comparsa della barra fissa, l’evidenziazione della pill attiva e l’allineamento dinamico delle ancore richiedono JavaScript: sono un miglioramento, non l’unico accesso ai contenuti. Il confronto si adatta agli schermi piccoli senza allargare la pagina.

I componenti `Portable*.astro` sono mantenuti identici a quelli del pilota, ma ricevono esclusivamente contenuti generici dalla configurazione di questo template. Non importare codice o dati dal pilota: la copia deve continuare a compilare da sola. Nella radice del repository originale, `node scripts/verify-affiliate-reuse.mjs` controlla parità dei componenti portabili e assenza di valori specifici della destinazione nelle viste.

## File

```text
affiliate-landing/
  astro.config.ts                  Build statica con CSS incorporato
  routes.mjs                       Rotte bilingui (/ e /en/) e normalizzazione slash
  package.json                     Comandi e dipendenze
  tsconfig.json                    Controlli TypeScript
  src/
    config/destination.ts          UNICA configurazione destinazione e contenuti (IT e EN)
    layouts/Base.astro             Layout condiviso: meta, hreflang reciproci, header IT/EN, footer
    components/LandingPage.astro   Struttura comune delle sezioni per / e /en/
    components/HomeTourGrid.astro  Griglia catalogo home: quattro card desktop, con preload iniziale
    components/AffiliateButton.astro
    components/Logo.astro           Nome/logo derivati dalla focus keyword
    pages/index.astro              Landing italiana (/)
    pages/en/index.astro           Landing inglese (/en/)
    pages/sitemap.xml.ts           Sitemap XML multilingua con xhtml:link hreflang
    pages/llms.txt.ts              Indice bilingue con link Markdown per LLM/AI
    pages/robots.txt.ts            Genera un file di testo statico
    styles/landing.css             Stili responsive locali
  public/images/destination-placeholder.svg
  public/images/destination-og.webp
  public/images/experience-placeholder.svg
  public/images/SOURCES.md         Fonti e licenze immagini
  scripts/generate-og.mjs          Generazione e validazione di destination-og.webp (1200×630 WebP)
  scripts/verify.mjs               QA dell'output compilato (IT + EN, hreflang, sitemap, routes)
```

I due file per sitemap e robots sono generatori eseguiti durante la compilazione: non richiedono un server, un'API attiva o servizi esterni.

## Configurazione in un solo file

Personalizzare **`src/config/destination.ts`**:

| Campo | Cosa inserire nella copia |
|---|---|
| `name`, `language` | Nome geografico della destinazione e lingua |
| `focusKeyword` | Focus keyword SEO: nel codice attuale genera `siteName` e il logo testuale predefinito; non sovrascriverla con il dominio solo per cambiare il logo |
| `logo` | `type: "text"` per il logo automatico; `type: "svg"` e `svgPath` per un file SVG locale con la stessa dicitura |
| `basePath` | `/` oppure un prefisso come `/nuova-destinazione/` |
| `seo.title`, `seo.description` | Testi unici per la landing |
| `SITE_URL` | Origine usata da canonical, Open Graph, sitemap e configurazione Astro; valore iniziale impostato sull’URL preview |
| `seo.indexing` | Lasciare `false` fino all'approvazione esplicita |
| `hero` | Occhiello geografico, titolo e descrizione del catalogo; `image` e fonte servono per Open Graph e crediti, non vengono mostrate sopra le esperienze |
| `cardImage`, `experiences[].image` | Segnaposto predefinito e immagine facoltativa per singola esperienza; `kind`, `path`, `alt`, `source` |
| `experiences` | Da 3 a 6 alternative, con ID univoci |
| `staticTours` | Schede tour verificate; `categoryKey` collega ogni tour alla tipologia configurata |
| `tourChooser` | Titolo senza icone decorative, partenze e priorità; ogni priorità ordina gli ID dei tour statici verificati da mostrare |
| `tourTypes` | Titolo sezione, etichette dei filtri e da 3 a 6 card tipologia con foto, descrizione e URL HTTPS |
| `tourFilters` | Filtro per località di partenza e impostazioni «Mostra altri» |
| `operators` | Titolo, testo, etichetta del conteggio e lista vuota finché i fornitori non sono verificati |
| `departures` | Località aggregate, titolo, introduzione e nota sul punto d’incontro |
| `sights` | Sezione obbligatoria: titolo con `{destinazione}`, introduzione e punti di interesse con descrizione, fonte e foto accreditata; `link` è facoltativo e va usato solo per una pagina esistente e pertinente |
| `destinationContext` | Titolo, introduzione e card storia; mappa facoltativa. Nei nuovi siti niente fascia di dati o foto panoramica |
| `planningSections` | Blocchi pratici e checklist; verificare trasporti, accessi e condizioni per la destinazione e la data |
| `tourComparison` | Righe e testi della tabella: titolo, partenza, imbarcazione, durata e aree nominate, con link HTTPS facoltativi |
| `faq.items` | Domande e risposte originali della destinazione, utili su accesso, punto d’incontro, preparazione e condizioni |
| `affiliate` | Testi della CTA inattiva e disclosure; `header` e `topBar` restano `null` finché non sono approvati etichetta e URL HTTPS affiliato |
| `templateNotice` | Avviso coerente con lo stato effettivo della base da personalizzare |

`SITE_URL` deve contenere soltanto l’origine HTTPS del sito, senza percorso, query o frammento. Se non è impostata, viene usato l’URL preview configurato in `seo.siteUrl`. Il percorso della landing viene aggiunto da `basePath`, così canonical, Open Graph, sitemap e configurazione Astro condividono la stessa origine e lo stesso percorso. Prima di pubblicare, impostare `SITE_URL` sul dominio definitivo.

La sezione `operators` è facoltativa; `sights` (“Cosa vedere”) è obbligatoria e un elenco vuoto blocca la compilazione. La sezione è una griglia di card fotografiche con nome sulla foto e descrizione apribile. Ogni punto di interesse conserva nome, descrizione, fonte e metadati della foto: autore, fonte, licenza, dimensioni e alt. Le immagini remote Wikimedia non vengono scaricate. La configurazione fotografica attuale illustra l’Asinara: per un’altra destinazione sostituire le foto e le attribuzioni, senza presentarle come immagini dei tour. Nell’anteprima corrente, su richiesta dell’utente, i crediti non sono mostrati sotto le foto; tutti i dati restano salvati. Prima di pubblicare, definire una presentazione delle attribuzioni conforme alle licenze. I luoghi non sono tappe garantite dei tour. Nei siti reali, un POI curato è un luogo scelto editorialmente per «Cosa vedere», con descrizione verificabile e almeno un listing realmente associato: va creato in IT e EN usando `AttractionPageContent.astro`, con link ai listing e alle altre attrazioni curate. Una menzione incidentale non basta. Le fonti ufficiali devono comparire nell’approfondimento apribile. Questa base non ha dati tour reali, quindi non genera pagine o abbinamenti POI dimostrativi; per applicare la sezione a un sito reale seguire la procedura end-to-end nel README principale.

Quando `tourTypes` è configurato, ogni `staticTours[].categoryKey` deve corrispondere a una categoria e ogni categoria deve avere almeno un tour verificato. Il template calcola i conteggi dalle schede, filtra i tour combinando partenza e tipologia e deseleziona la tipologia se non ci sono risultati per la partenza scelta. Le card delle tipologie restano fuori dalla pagina predefinita finché non sono configurate; nessun link o tour del pilota viene ereditato.

Quando `tourChooser` è configurato, il template accetta solo ID presenti in `staticTours`, tag di partenza esistenti e combinazioni con almeno un risultato. Prezzi, foto, valutazioni e link vengono presi dalle schede statiche verificate; senza questa configurazione la sezione resta assente. Il componente rimuove l’eventuale emoji lampadina iniziale dal titolo per uniformare i siti già configurati.

I controlli bloccano la compilazione se il numero di esperienze non è tra 3 e 6, se gli ID sono duplicati o se si tenta di abilitare l'indicizzazione con il dominio `.invalid`. Questo non sostituisce una revisione editoriale dei placeholder.

### Logo minimale, marchio e focus keyword

Prima di scrivere i contenuti, scegliere la focus keyword del nuovo sito e inserirla in `focusKeyword` in **`src/config/destination.ts`**. Nel codice attuale `siteName` e il logo testuale derivano da questa keyword: questo resta il comportamento predefinito, non un divieto di usare un marchio scelto dall’utente.

Se l’utente richiede un nome o dominio visuale diverso:

- Preferire un **wordmark minimale in Outfit**, senza un monogramma dentro un riquadro obbligatorio. Un segmento può usare il blu del sito e il resto un tono scuro, mantenendo il nome completo leggibile.
- Se l’utente richiede un simbolo, affiancare un’icona SVG semplice senza riquadro, coerente con l’attività, e usare lo stesso simbolo come favicon. Il pilota usa vela e onda: non imporre questo soggetto alle altre destinazioni. Nomi e percorsi degli asset restano nella configurazione; il simbolo non deve ridurre la leggibilità del nome o della CTA a 320 px.
- Usare lo stesso logo in header e footer; aggiornare anche il nome accessibile del collegamento alla home. Su mobile non spezzare il dominio e non togliere priorità alla CTA.
- Tenere il marchio visuale nei dati, non hardcoded nei componenti. **Non sostituire la focus keyword con il dominio solo per ottenere il logo.**
- Il template attuale supporta `logo.type: "text"` oppure `"svg"` con `svgPath`: non esistono ancora un tipo `"wordmark"` o un campo di override del marchio. Per un wordmark HTML con nome diverso, la generazione deve adeguare esplicitamente configurazione, componente `Logo.astro`, nomi accessibili e relativi controlli. Non documentare questa possibilità come già attivabile con un parametro inesistente.
- Il nuovo logo **non attiva il dominio**, non cambia automaticamente canonical, Open Graph, sitemap o dati strutturati e non autorizza indicizzazione o pubblicazione. Prima di pubblicare, verificare separatamente la coerenza dell’identità editoriale e del marchio.
- Verificare logo completo e CTA a 320, 390 e 430 px e su desktop, senza overflow. Non ereditare il nome, il dominio o il badge del pilota.

### Widget GetYourGuide nelle copie autorizzate

Il test di disponibilità del pilota **non è il nuovo default del template**. Questa base resta senza widget, partner e campagne attivi; i dettagli del test stanno nel README del pilota.

- Attivare soltanto snippet ufficiali e tour autorizzati per la nuova destinazione. Non ereditare gli ID, il partner o la campagna dell’Asinara.
- Per un formato `availability`, conservare variante, lingua, valuta, campagna e ID effettivamente forniti o verificati. Ogni widget deve corrispondere alla propria card. Caricare una sola volta lo script condiviso e mantenere gli stati di caricamento/errore con collegamento alternativo verificato.
- **Layout approvato:** sotto 600 px una sola fila orizzontale scorrevole con il dito, card larghe `80vw`, `overflow-x: auto`, `scroll-snap-type: x mandatory`, aggancio all’inizio di ogni card e barra di scorrimento nascosta. Da 600 px in su **tre colonne**, non due. Il componente `AvailabilityGrid.astro` contiene solo questo layout: inserire nello slot un contenitore per ogni snippet autorizzato, senza bordi o titoli aggiunti. Non attivarlo sulle categorie editoriali predefinite.
- Incollare gli snippet ufficiali esattamente come approvati, incluso l’eventuale segnaposto “Powered by”; non rimuoverlo automaticamente nelle nuove copie. Non aggiungere titoli inventati sopra le card: i titoli delle attività sono già nei widget.
- Verificare a 375 px che tutte le card siano raggiungibili scorrendo orizzontalmente, senza allargare la pagina. Verificare anche le tre colonne desktop. Distinguere il test dello scorrimento dal gesto touch, se il browser di verifica non lo supporta.

### Banner CTA finale con foto di sfondo

- Il componente `FinalActivityCta.astro` riprende la direzione approvata: foto a tutto sfondo, sfumatura scura per il contrasto, titolo e descrizione bianchi, bottone blu arrotondato. Su mobile testo e bottone restano sovrapposti alla foto, non sotto un’immagine separata.
- Il banner è **l’ultimo contenuto della pagina, subito prima del footer**, dopo FAQ, fonti e ogni eventuale altra sezione. Non inserirlo nel blocco tour.
- Configurare `destination.finalCta` con `title`, `text`, `button`, `href` e `image: { src, alt, width, height }`. Il valore iniziale è `null`: nessuna CTA commerciale viene attivata senza i dati approvati per il nuovo sito. La pagina gestisce già il posizionamento e i percorsi locali; gli URL HTTPS delle foto vengono mantenuti.
- Usare una foto già autorizzata nel progetto o un collegamento Wikimedia verificato, senza scaricarla automaticamente. Fonte e licenza restano nella documentazione fotografica della nuova destinazione.
- Il collegamento richiede HTTPS, apre una nuova scheda e usa `rel="sponsored noopener"`. Testi, foto e URL devono essere specifici del nuovo sito: non copiare il marchio, i testi, il partner o la campagna dell’Asinara.
- Controllare leggibilità e bottone su desktop e a 375 px, anche se l’immagine non viene caricata: il fondo scuro mantiene leggibile il testo.

### Controlli dei widget prima della consegna
- Prezzi e valutazioni restano dentro il widget ufficiale: non trascriverli nei testi o nei dati strutturati. La sola presenza dell’iframe non prova che calendario, partecipanti e pulsante di disponibilità siano visibili.
- Quando il widget include già una card, lasciare il **contenitore esterno senza una seconda cornice**; mantenere indipendenti spaziature e griglia responsive. Non applicare questa indicazione ai bordi interni dell’iframe.
- Non aggiungere automaticamente note ripetitive sotto le offerte. Nei siti nautici non reinserire la frase rimossa “Itinerari e soste possono variare in base alle condizioni del mare e alle decisioni dello skipper.” come nota standard sotto i widget; lasciare le informazioni pertinenti nelle sezioni editoriali dedicate.
- Il footer promozionale o di attribuzione del partner può essere dentro l’iframe: il CSS del sito non può rimuoverlo. Non inventare parametri per nasconderlo, non sovrapporre maschere e non ritagliare o imporre altezze fisse che nascondano parti del widget.
- Controllare il risultato effettivo su desktop e mobile dopo il caricamento asincrono. Se mancano controlli nelle verifiche, dichiarare il limite senza presentare il widget come completamente verificato.
- Prima di un rilascio, allineare gli ID delle attività mostrate con testi, FAQ, elenchi strutturati e numero di proposte dichiarato. Un esperimento limitato alle offerte non rende automaticamente coerente il dossier editoriale precedente.

Il pilota segue questa regola con **Tour in barca Asinara**. Il template rimane generico: non ereditarne la destinazione né inventare volumi keyword; validare la keyword con dati reali quando disponibili. L'eventuale nome tecnico del pacchetto non è il nome pubblico del sito.

### Immagini, fonti e licenze

Gli SVG sono segnaposto geometrici neutri, non fotografie né rappresentazioni di luoghi reali. Possono restare visibili finché non è disponibile materiale autorizzato. **Non usare immagini generate con AI** e non inventare fotografie, autori o licenze.

Per inserire fotografie autentiche nella copia, aggiornare nella configurazione percorso, testo alternativo e fonte dell’immagine di destinazione usata per Open Graph e delle immagini delle card. Le foto Wikimedia già autorizzate restano collegate direttamente, senza download; altri file locali ottimizzati richiedono diritti di riutilizzo verificati. Impostare `kind: "photo"` soltanto per fotografie autentiche autorizzate; lasciare `kind: "placeholder"` per i segnaposto, evitando etichette fuorvianti. Conservare `source` e i dati di attribuzione anche se nell’anteprima i crediti sono nascosti in tutto il sito su richiesta dell’utente. Registrare anche in `public/images/SOURCES.md` autore, URL della fonte e licenza verificata; prima di pubblicare definire come mostrare le attribuzioni richieste. La foto deve corrispondere a quanto dichiarato, senza presentare un'immagine generica come ripresa di un tour o luogo specifico. Conservare dimensioni e rapporto d'aspetto per prevenire spostamenti del layout. Il segnaposto Open Graph andrà sostituito con una risorsa compatibile prima di una futura pubblicazione, senza ricorrere a immagini AI.

### Promemoria per la prossima generazione

1. Usare questo template e queste regole come base, non una precedente versione multipagina del pilota.
2. Impostare destinazione, attività, focus keyword, testi e foto pertinenti. Le immagini illustrative Asinara sono un’eccezione autorizzata nella base attuale, non immagini universali da ereditare.
3. Conservare header senza “Menu”, indice iniziale evidente, barra persistente compatta, “Cosa vedere” a tutta larghezza e card delle partenze compatte. Riutilizzare la checklist con icone per i consigli di preparazione quando pertinente. Allineare sempre indice e pills all’ordine delle sezioni della nuova pagina, senza copiare automaticamente l’elenco Asinara.
4. Se autorizzata l’affiliazione, configurare separatamente `affiliate.header` e i link delle singole card per il listing più pertinente. Non esiste una CTA hero; non ereditare URL, partner o tour Asinara e non attivare il commercio per il solo fatto di generare una copia.
5. Lasciare nascosti i crediti sotto le foto nell’anteprima, senza eliminare i metadati; definire la presentazione conforme alle licenze prima del lancio.
6. Configurare un’origine propria: l’URL preview attualmente in `seo.siteUrl` appartiene a questa base e non è il dominio del prossimo sito. Non pubblicare né abilitare l’indicizzazione senza approvazione.
7. Verificare la copia con i comandi e la checklist sotto. Le misure approvate e i controlli automatici non sostituiscono una verifica visiva su mobile.

### Ordine del menu nelle nuove copie

- Definire prima l’ordine effettivo delle sezioni della pagina, poi ordinare allo stesso modo le voci di navigazione.
- Nel template la lista `jump` di `src/pages/index.astro` alimenta sia l’indice iniziale sia le pills: mantenere un’unica lista, non due menu ordinati separatamente.
- Dopo aver aggiunto, rimosso o spostato una sezione, aggiornare anche questa lista. Omettere le voci delle sezioni facoltative assenti; non lasciare collegamenti senza destinazione.
- Se si usa la sezione operatori, collocarla subito dopo le esperienze anche nel menu. Gli altri nomi e raggruppamenti dipendono dal nuovo sito, non dalla destinazione del pilota.
- Compilare nuovamente e lanciare `qa`: il controllo confronta entrambi i menu con l’ordine dei rispettivi ID nell’HTML. Controllare anche la pill attiva e i titoli di arrivo nella visualizzazione mobile.

### Design mobile-first e prodotti

Conservare la priorità delle esperienze rispetto ai contenuti editoriali lunghi. Su smartphone le card devono essere ampie, con area immagine, titolo e condizioni ben leggibili e una CTA propria facilmente raggiungibile. **Nessuna scheda di tour demo**: il template contiene solo categorie generiche, non prodotti fittizi. `tourChooser` resta disattivato finché non si configurano tour statici verificati e priorità editoriali. Widget, link e tracking restano assenti/disattivati; non copiare i prodotti, il partner ID o le foto della destinazione del pilota. In una futura copia autorizzata, ogni prodotto reale dovrà avere il proprio URL verificato, mai un unico pulsante condiviso tra offerte diverse; durata e prezzo si mostrano solo con fonte e data verificate, senza voti o recensioni. Una selezione priva di offerte pertinenti va nascosta, non riempita con altre attività. Il confronto si adatta ai piccoli schermi senza allargare l'intera pagina.

Quando una nuova copia configura `staticTours`, usare `HomeTourGrid.astro` per la home: il wrapper applica sempre `columns={4}` da 1024 px e `eagerCount={3}` per dare priorità alle prime immagini. Non impostare `columns={3}` sulla griglia della home; riservare tre colonne ai listing in cui i titoli richiedono più spazio. Sotto 1024 px la griglia condivisa si adatta a tre, due e una colonna secondo la larghezza. `StaticExperienceGrid.astro` ordina le card per `reviewCount` decrescente. `StaticTour.operatorName` può collegare ciascun tour a un fornitore; il template usa il conteggio massimo dei tour associati per ordinare `OperatorLinks.astro`. I pareggi mantengono l’ordine originale e i conteggi devono provenire da fonti verificate.

## Duplicare per una nuova destinazione

Esempio dalla radice di questo repository, **da eseguire soltanto quando si avvia davvero un nuovo sito**:

```sh
# Cartella nuova; non usare artifacts/maddalena.
# Il comando fallisce se la cartella di destinazione esiste già.
mkdir -p sites
mkdir sites/nuova-destinazione
cp templates/affiliate-landing/package.json sites/nuova-destinazione/
cp templates/affiliate-landing/astro.config.ts sites/nuova-destinazione/
cp templates/affiliate-landing/tsconfig.json sites/nuova-destinazione/
cp templates/affiliate-landing/.gitignore sites/nuova-destinazione/
cp templates/affiliate-landing/README.md sites/nuova-destinazione/
cp -R templates/affiliate-landing/src sites/nuova-destinazione/
cp -R templates/affiliate-landing/public sites/nuova-destinazione/
cp -R templates/affiliate-landing/scripts sites/nuova-destinazione/
```

Questa procedura non copia `node_modules`, `.astro`, build, dati o pagine del pilota.

Poi:

1. Nel **nuovo** `package.json` sostituire il nome con `@workspace/nuova-destinazione`, usando un nome univoco.
2. Se la copia resta in questo repository, aggiungere `sites/*` all'elenco `packages` di `pnpm-workspace.yaml`. Non è aggiunto in anticipo: oggi non esiste un nuovo sito.
3. Personalizzare `sites/nuova-destinazione/src/config/destination.ts`, a partire da `focusKeyword`: nome e logo predefiniti derivano dalla keyword. Se viene richiesto un wordmark con marchio diverso, seguire la sezione dedicata e adeguare esplicitamente il codice necessario, senza confonderlo con l’attivazione del dominio. Sostituire i segnaposto solo con foto autentiche autorizzate e documentate, mai con immagini AI.
4. Conservare inizialmente `indexing: false`, il dominio segnaposto e la CTA inattiva.
5. Eseguire:

```sh
pnpm install
pnpm --filter @workspace/nuova-destinazione run typecheck
PORT=21287 BASE_PATH=/ pnpm --filter @workspace/nuova-destinazione run build
pnpm --filter @workspace/nuova-destinazione run qa
```

Il risultato è in `sites/nuova-destinazione/dist/public/`: una landing e i file statici. Non viene avviato un server né effettuata una pubblicazione. Eventuale anteprima dedicata, dominio, affiliazione e pubblicazione vanno richiesti e configurati separatamente.

`PORT=21287 BASE_PATH=/` sono valori per la compilazione da shell di questo esempio: usare porta e percorso della nuova configurazione quando diversi. I workflow gestiti li impostano automaticamente.

Per copiare in un repository indipendente, sostituire prima `"@types/node": "catalog:"` nel nuovo `package.json` con una versione esplicita compatibile (nel template verificato: `25.9.9`), perché il catalogo appartiene a questo monorepo. Usare pnpm e generare il lockfile del nuovo progetto.

## Build e QA del template attuale

Dalla radice del repository:

```sh
pnpm --filter @workspace/affiliate-landing-template run typecheck
PORT=21287 BASE_PATH=/ pnpm --filter @workspace/affiliate-landing-template run build
pnpm --filter @workspace/affiliate-landing-template run qa
```

**Risultato verificato:** controllo Astro con 0 errori e 0 avvisi; build completata con **1 pagina HTML**; QA automatico superato con **3 esperienze**, confronto, FAQ, metadati, CTA disattivata e sitemap/robots coerenti.

`qa` legge la build e controlla che ci sia un solo HTML, un solo H1, sezioni/ancore coerenti, 3–6 esperienze, righe del confronto corrispondenti, immagine locale esistente, canonical coerente con la sitemap, JSON-LD valido, `llms.txt` e `llms-full.txt` con H1 e link Markdown assoluti, assenza di link CSS esterni render-blocking e nessun widget, form o script remoto.

Il template imposta `build.inlineStylesheets: "always"` in `astro.config.ts`: Astro incorpora i fogli CSS generati nell'HTML invece di richiederli con link esterni che bloccano il rendering iniziale. Il controllo `qa` verifica che ogni pagina finale non contenga `<link rel="stylesheet">`. Questa scelta aumenta il peso dell'HTML e non consente di memorizzare il CSS in cache separatamente; dopo la pubblicazione, verificare l'effetto su PageSpeed Insights da mobile.

## Checklist QA per ogni nuova destinazione

### Contenuto e configurazione

- [ ] Base di partenza: una sola landing (nei siti reali valgono le pagine previste dal README principale).
- [ ] Focus keyword, nome del sito, logo, introduzione del catalogo, metadati, esperienze e FAQ sono coerenti con la configurazione unica.
- [ ] Nome/logo derivati dalla focus keyword oppure marchio diverso richiesto esplicitamente, configurato nei dati e coerente tra header, footer e nomi accessibili.
- [ ] Logo completo e CTA leggibili anche a 320 px; nessuna attivazione implicita di dominio, canonical, indicizzazione o pubblicazione.
- [ ] Rimossi i placeholder nella copia prima dell'eventuale approvazione commerciale.
- [ ] Tra 3 e 6 esperienze, con ID univoci.
- [ ] Nessun prezzo, durata, recensione, disponibilità, dato SEO o commissione inventati.
- [ ] Norme locali e informazioni logistiche verificate con fonte e data quando applicabili.
- [ ] Nessuna immagine generata con AI: segnaposto neutri dichiarati oppure foto autentiche con fonte, autore, licenza e testo alternativo.
- [ ] “Cosa vedere” presente, con titolo e introduzione a tutta larghezza e testi delle card fuori dalle immagini; luoghi non presentati come tappe garantite.
- [ ] Se il progetto è un sito affiliato reale con rotte POI: una pagina IT e una EN per ogni POI curato con almeno un listing verificato; card e link interni puntano alla lingua corretta, i listing associati sono pertinenti e le altre attrazioni sono collegate. Nessuna pagina per luoghi citati solo incidentalmente.
- [ ] In home, con tre o più porti i punti d’imbarco usano `PortMeetingPoints` (README del pacchetto, «Novità 1.21.0»).
- [ ] Ogni pagina attrazione rispetta [la guida](../../docs/pagine-attrazione.md), compresi i controlli finali su **tutte** le pagine e sul sito pubblicato.
- [ ] Crediti non reinseriti automaticamente nell’anteprima; metadati conservati e attribuzioni conformi organizzate prima della pubblicazione.

### SEO e accessibilità

- [ ] Title e description unici; un solo H1 coerente con il tema della landing.
- [ ] Introduzione del catalogo breve e originale a tutta larghezza nel contenitore, senza spazi vuoti inutili su desktop o overflow su mobile; `og:image` compatibile (non SVG), `twitter:card` `summary_large_image` e `BreadcrumbList` validi.
- [ ] Canonical, Open Graph e sitemap utilizzano la stessa origine e lo stesso percorso.
- [ ] Nel template di partenza la sitemap contiene soltanto la landing, senza ancore o URL inesistenti. Nei siti reali con pagine POI, aggiungere tutte le rotte IT/EN effettivamente pubblicate alla sitemap e ai file LLM.
- [ ] `llms.txt` e `llms-full.txt` contengono un H1 e link Markdown assoluti nel formato `[testo](https://...)`; il riepilogo collega le home IT/EN, il catalogo completo e la sitemap.
- [ ] Indicizzazione bloccata fino all'approvazione; `robots.txt` non è una misura di riservatezza.
- [ ] Nessun `Offer` o `Review` strutturato non verificato.
- [ ] In una copia con widget autorizzati, tour visibili, testi, FAQ e dati strutturati allineati; nessun conteggio o dossier ereditato da un test differente.
- [ ] Navigazione interna, FAQ e contenuti utilizzabili anche senza JavaScript.
- [ ] Layout verificato su schermi piccoli (320, 390 e 430 px): tour prioritari, card grandi e leggibili, CTA raggiungibili.
- [ ] Tabella scorrevole senza allargare la pagina; menu, testo lungo e logo non causano overflow.
- [ ] Tastiera, focus visibile, gerarchia titoli e contrasto verificati.
- [ ] Header senza “Menu” duplicato; CTA “Vedi i tour” presente solo con un URL affiliato autorizzato.
- [ ] Indice iniziale e pills con le stesse voci nello stesso ordine delle sezioni; nessuna voce per una sezione assente.
- [ ] Barra fissa solo dopo l’indice; pills senza menu nativo, visivamente circa 30 px con area di tocco di almeno 44 px; pill attiva visibile, ancore dirette e titoli non coperti.
- [ ] Pills secondarie rispetto a “Vedi i tour”: testo 13 px di peso medio, stato attivo azzurro tenue e nessun riempimento blu pieno.
- [ ] Schede delle partenze compatte; swipe disponibile senza frecce o numeri fino a 760 px.

### Affiliazione e limiti

- [ ] CTA realmente disabilitata, senza link affiliato, tracking o widget reale.
- [ ] Disclosure presente e coerente con l'assenza di affiliazione attiva.
- [ ] Nessuna dashboard, database, login, API applicativa o dominio aggiunti.
- [ ] Nessun servizio a pagamento o pubblicazione senza richiesta separata.
- [ ] Pilota Asinara mantenuto separato dal template.
- [ ] In una copia con widget autorizzati, contenitore esterno senza doppia cornice; iframe non ritagliati e controlli di disponibilità verificati anche su mobile.

### Verifica tecnica

- [ ] `typecheck`, `build` e `qa` superati sulla copia.
- [ ] `astro.config.ts` usa `build.inlineStylesheets: "always"` e il QA conferma che le pagine HTML non hanno link CSS esterni render-blocking.
- [ ] Output composto da una sola pagina HTML e risorse statiche.
- [ ] Esclusi `dist`, `.astro` e `node_modules` dal versionamento.

La checklist manuale è un promemoria per i futuri siti, non una dichiarazione di test browser già svolti sul template. L'attivazione affiliate è volutamente fuori scope della base: `affiliate.header` richiede un URL verificato e resta inattivo per impostazione iniziale; le CTA delle categorie restano disabilitate.

## Libreria UI condivisa (`@workspace/landing-ui`) e blocchi opzionali

I componenti riutilizzabili, gli stili base (`portable.css`, `fonts.css`, `guide-index.css`) e i font locali vivono in `lib/landing-ui/src/` e sono importati direttamente dal template e dai siti esistenti tramite `@workspace/landing-ui/*`:

- **`PortableCard.astro`**, **`PortableQaList.astro`**, **`PortableSection.astro`** e fogli di stile **`styles/portable.css`**, **`styles/fonts.css`**, **`styles/guide-index.css`**: primitive di layout, tipografia Outfit locale, token di colore e stile dell'indice condivisi tra tutti i siti.
- **`DestinationContext.astro`** (`destinationContext` in `destination.ts`): blocco «Dove si trova e perché visitare» con titolo, introduzione e card in formato storia (`items`); la mappa neutra (`map`) è facoltativa. La fascia di dati e la foto panoramica sono mantenute solo per compatibilità con siti esistenti, non nel template predefinito.
- **`TourChooser.astro`** (`tourChooser` in `destination.ts`): scelta di partenze e priorità, con un massimo di tre tour verificati per risultato; le priorità sono ordinate tramite ID espliciti e le scelte senza risultati vengono disabilitate.
- **`CoastalRouteMap.astro`** (`coastalMap`): schema visivo orizzontale della costa (desktop) e timeline verticale interattiva (mobile).
- **`TourFilterControls.astro`** (`tourFilters` + `tourTypes`) e **`TourTypeCards.astro`**: filtri combinati per partenza e tipologia; titoli di sezione grandi a tutta larghezza e card con titoli compatti, conteggi verificati, foto e link HTTPS.
- **`TourFilterBar.astro`** e **`AvailabilityGrid.astro`**: componenti disponibili per progetti che richiedono un singolo filtro o disponibilità live.
- **`DepartureLocations.astro`** e **`DestinationSights.astro`**: card partenze (statiche o cliccabili verso i filtri) e griglia «Cosa vedere» con `srcSet` responsive.
- **`FinalActivityCta.astro`** (`finalCta`): banner finale con immagine `srcSet` e blocco automatico in compilazione contro riferimenti testuali a GetYourGuide o GYG.
