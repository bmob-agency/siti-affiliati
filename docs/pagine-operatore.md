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
| `comparison` | **operatori in colonna, dati in riga** (voto, recensioni, prezzo, partenza, barche); al massimo 4, con barche simili; nessuna media di catalogo |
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

## 5. Controlli
- Operatori in home: 3, con link corretti.
- Menu desktop e mobile con la voce «Operatori».
- Pagina operatore a 320 px: tabella senza testo tagliato, sei voci del menu leggibili.
- Nessun prezzo con un solo decimale o «,00».

## Richiesta pronta da incollare all’agente del sito
> Aggiorna `@workspace/landing-ui` e crea la sezione operatori seguendo `docs/pagine-operatore.md`: 3 operatori in home, pagina Operatori e una pagina di esempio per l’operatore più recensito, in tutte le lingue del sito. Usa solo dati delle schede e mostrami l’esempio prima di fare le altre.
