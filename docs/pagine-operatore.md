# Operatori: home, confronto e pagina singola

Riferimento: sito di Alghero. I dati stanno nel sito, grafica e ordine nel pacchetto. Niente copie locali.

## 1. Dati (prima del codice)

- `buildOperators(CATALOG)` raggruppa per `providerUrl`, ordina per recensioni e calcola voto (media pesata) e prezzo di partenza.
- Recensioni e voto contano **solo i tour del catalogo**. Non usare il totale del profilo GetYourGuide.
- Ogni affermazione viene dalle schede dei tour. Controlla in particolare **pranzo e bevande**: nei testi estratti «Include» ed «Escluso» possono finire in un’unica lista, e «pranzo al sacco» in «Cosa portare» significa che il pranzo **non** è incluso.
- L’ordine per numero di recensioni non è una classifica di qualità: dillo nel metodo.

## 2. Home

`TopOperators` con i 3 operatori più recensiti, meta «★ 4,86 (772) · 5 tour», link alla pagina Operatori. Ogni scheda porta alla pagina dell’operatore se esiste (`→`), altrimenti al profilo affiliato (`external: true`, `↗`).

```astro
import TopOperators from "@workspace/landing-ui/TopOperators.astro";
<TopOperators title={…} intro={…} items={items} moreHref={operatorsPath} moreLabel={…} />
```

## 3. Pagina Operatori (`/operatori/`, `/en/operators/`)

`OperatorDirectory`: tabella di tutti gli operatori (una riga ciascuno), schede con i tour, metodo con data dei dati e nota sui link affiliati; nello slot `faq` un `FaqAccordion` con 5 domande. Passa `href` agli operatori che hanno una pagina.

## 4. Pagina del singolo operatore (`/operatori/{slug}/`)

### Quali operatori
Almeno due tour recensiti (o un solo tour con molte recensioni, se è tra i tre in home). Parti da un operatore come esempio e fallo approvare. Testi scritti a mano, uno per uno: mai lo stesso testo col nome cambiato.

### Struttura (`OperatorPageContent`)
| Parte | Contenuto |
|---|---|
| Intestazione | percorso, logo 80 px, nome, voto/recensioni/n. escursioni, **solo** luogo di partenza (niente lingue) |
| slot `listings` | `StaticExperienceGrid` con **4 colonne** |
| `choices` | «Quale scegliere» con `QuickChoice`: domanda breve, risposta diretta, `note` solo per un limite che cambia la scelta |
| `tip` | un consiglio pratico 💡 |
| `facts` | 6 dati: prezzi, durata, barche, pranzo, gruppo minimo, mobilità (solo se verificati) |
| `comparison` | **operatori in colonna, dati in riga** (voto, recensioni, prezzo, partenza, barche); al massimo 3 colonne (l’operatore più due), con barche simili; nessuna media di catalogo |
| slot `sights` | `DestinationSights`: card con foto e nome, link alle pagine attrazione, nessun conteggio |
| slot `map` | `<section slot="map" id="partenza" class="wrap">` con `TourMeetingPointMap` e nomi riconoscibili per ogni punto d’imbarco |
| slot `faq` | `FaqAccordion`: prezzi e recensioni calcolati dal catalogo + 4 domande specifiche |
| slot `others` | `TopOperators` escluso l’operatore corrente |
| `about` | presentazione + riepilogo (n. tour, prezzo minimo, voto, recensioni, data): **in fondo, piccolo e grigio** |

### SEO, dati strutturati e LLM
- Title «{Operatore} {Destinazione}: tour in barca, prezzi e recensioni» (max 60); meta description 120–155; un solo H1; canonical e hreflang.
- JSON-LD: `WebPage` (con `about` verso operatore e attrazioni), `Organization` (`@id` stabile, `legalName`, `description`, `areaServed`, `sameAs`), `BreadcrumbList`, `ItemList` di `TouristTrip` con `Offer` (prezzo e URL), `FAQPage`.
- **Niente `aggregateRating` sull’operatore:** le recensioni sono di GetYourGuide e riguardano i singoli tour.
- Nell’elenco `ItemList` della pagina Operatori punta alla pagina dell’operatore.
- Aggiungi le pagine a sitemap, `llms.txt`, `llms-full.txt` (presentazione, tour con prezzi e voti, dati in breve, confronto, consigli, FAQ; **senza link affiliati**), riscritture di produzione e controlli di build.

## Casi particolari (emersi sul sito di Alghero)

| Caso | Cosa fare |
|---|---|
| Un solo tour | `choices={[]}`: il riquadro non compare. Titolo, riepilogo e conteggio al singolare («1 escursione»). |
| Nessuna pagina attrazione collegata | Ometti lo slot `sights`; nei crediti fotografici non citare foto non usate. |
| Prezzi a persona e per gruppo | Mai in un unico intervallo né in un unico «da». In domande, riepilogo, dati in breve e `llms-full.txt` indica «a persona» e «per tutto il gruppo». |
| Ditta individuale | `legalName` è il nome di una persona: non metterlo nei dati strutturati. Solo per le società. |
| Ritrovi diversi | Dai un nome riconoscibile a ogni punto e ricordalo nel consiglio 💡. |
| Itinerario non garantito | Se la rotta dipende dal meteo (nord o sud), dillo: non promettere il luogo. |
| Fonti in conflitto (es. inclusioni «pranzo», descrizione «aperitivo») | Non assegnare il tag: correggi l’eccezione nel catalogo, così sparisce anche da filtri e pagine tematiche. |
| Età minima, lingua della guida | Scrivile nella `note` solo quando cambiano la scelta. |

Ogni affermazione del testo di confronto («più recensioni», «prezzo più basso») va ricontrollata contro la tabella che il lettore vede: nomina solo operatori presenti nelle colonne, o dati verificabili nella pagina Operatori.

## Codice

Il sito deve avere `SiteHeader`/`SiteFooter` e le variabili di stile del template. File consigliati: `src/data/operators.ts`, `src/data/operator-pages.ts` (testi scritti a mano), una rotta per lingua.

```ts
// src/data/operators.ts
import { buildOperators } from "@workspace/landing-ui/operators";
import { formatEuro } from "@workspace/landing-ui/money";
// Ogni tour richiede: provider, providerUrl, providerLogo?, rating, reviewCount, amount, priceBasis ("person" | "group").
export const OPERATORS = buildOperators(CATALOG);
// Ogni voce: { name, url, logo, tours, reviewCount, rating, from, perGroup }.
// `rating` e `from` possono essere null: filtrali prima di formattarli.
export const operatorsPath = (lang) => (lang === "en" ? "/en/operators/" : "/operatori/");
```

```astro
<!-- Pagina Operatori -->
<OperatorDirectory
  lang={lang}
  back={{ href: homeHref, label: "← Tutte le escursioni" }}
  title="Operatori di … a confronto"
  intro="…"
  cardsTitle="Gli operatori, uno per uno"
  operators={OPERATORS.map((o, i) => ({
    anchor: `operator-${i + 1}`, name: o.name, href: pageHrefOrUndefined, logo: o.logo,
    ratingText, reviewCount: o.reviewCount, price, boats: "…", departures: "…",
    places: [{ label, href }],               // [] se non ci sono pagine attrazione
    tours: [{ title, href, price }],
  }))}
  method={{ title: "Come li confrontiamo", items: ["Fonte e data dei dati", "Solo i tour del nostro catalogo", "Voto pesato sulle recensioni", "Ordine per recensioni, non per qualità", "Link affiliati"] }}
>
  <FaqAccordion slot="faq" id="faq" heading="…" items={faqs} />
</OperatorDirectory>
```

```astro
<!-- Pagina di un operatore -->
<OperatorPageContent
  lang={lang}
  crumbs={[{ label: "Home", href: homeHref }, { label: "Operatori", href: operatorsPath(lang) }, { label: name }]}
  name={name} logo={logo}
  stats="★ 4,86 · 772 recensioni dei tour a … · 5 escursioni"
  departures="Porto A e Porto B"
  toursTitle={`Le escursioni in barca di ${name}`}
  choicesTitle="Quale scegliere"
  choices={[{ when, pick, note, href, price: formatEuro(lang, amount), perGroup: false }]}
  tip="…"
  factsTitle="In breve" facts={[{ label, value }]}
  comparison={{
    title: `${name} a confronto`, intro: "…", caption: "…",
    columns: [{ name, current: true }, { name: other, href }],   // massimo 3
    rows: [{ label: "Voto", values: ["★ 4,86", "★ 4,97"] }],     // un valore per colonna
    note: "Criterio e data dei dati.",
    method: { href: `${operatorsPath(lang)}#method-h`, label: "Come li confrontiamo" },
  }}
  about="Presentazione e riepilogo con data."
>
  <StaticExperienceGrid slot="listings" items={cards} eagerCount={4} columns={4} />
  <DestinationSights slot="sights" name="…" sights={sights} />
  <section slot="map" id="partenza" class="wrap"><TourMeetingPointMap {...mapProps} headingLevel={2} /></section>
  <FaqAccordion slot="faq" id="faq" heading={`Domande su ${name}`} items={faqs} />
  <TopOperators slot="others" title="Altri operatori di …" intro="…" items={others} moreHref={operatorsPath(lang)} moreLabel="Confronta tutti →" />
</OperatorPageContent>
```

`sights`, `map` e `others` si omettono se il sito non ha quei dati. In `items` di `TopOperators`: `{ name, meta, logo?, href, external? }`.

## 5. Controlli
- Apri almeno: un operatore con un solo tour, uno con prezzi per gruppo, uno senza luoghi, e il confronto a 320–360 px.
- Lo script di verifica del sito controlla per ogni pagina titolo (max 60), descrizione, un solo H1, domande, link dalla pagina Operatori e assenza di `aggregateRating`.
- Operatori in home: 3, con link corretti.
- Menu desktop e mobile con la voce «Operatori».
- Pagina operatore a 320 px: tabella senza testo tagliato, sei voci del menu leggibili.
- Nessun prezzo con un solo decimale o «,00».

## Richiesta pronta da incollare all’agente del sito
> Aggiorna `@workspace/landing-ui` e crea la sezione operatori seguendo `docs/pagine-operatore.md`: 3 operatori in home, pagina Operatori e una pagina di esempio per l’operatore più recensito, in tutte le lingue del sito. Usa solo dati delle schede e mostrami l’esempio prima di fare le altre.
