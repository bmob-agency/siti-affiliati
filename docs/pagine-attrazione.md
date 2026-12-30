# Pagine attrazione: la guida da seguire

È l’unica procedura valida per creare o correggere le pagine attrazione (POI). Le note di versione nel README servono solo come storico: se dicono cose diverse, vale questa guida.

## 1. Com’è fatta la pagina

Sempre in quest’ordine, uguale per tutte le attrazioni, in italiano e in inglese:

1. Link «← Tutte le escursioni…» e H1.
2. Filtri, numero di risultati e «Ordina per» (sulla stessa riga).
3. Card dei tour collegati.
4. Foto e racconto breve.
5. Da 3 a 5 domande a fisarmonica.
6. «Altre attrazioni»: tutte le altre, esclusa quella aperta.
7. Invito finale.

Niente card «Perché vedere», sezione «Dove si trova», link a Google Maps, descrizione lunga apribile, copie locali o CSS che cambiano questi componenti.

Con un solo tour i filtri (e con loro risultati e ordinamento) non si mostrano: è corretto.

## 2. Quali luoghi meritano una pagina

1. Leggi **tutto** il JSON dei listing inclusi, non solo il campo dei luoghi: titolo, riassunto, descrizione, punti salienti e programma. Molte baie e isole compaiono solo nel testo.
2. Prepara una tabella: luogo, numero di tour, cosa si fa lì (sosta, bagno, solo passaggio) e proposta.
3. Hanno una pagina i luoghi scelti per «Cosa vedere» con almeno 1 tour verificato. Per un luogo nuovo trovato nel JSON servono di norma almeno 3 tour.
4. Non creare una pagina che ripete una guida esistente o la pagina di partenza: rafforza quella.
5. Mostra la tabella all’utente e fai scegliere, se non ha già indicato i luoghi.

## 3. Collegare i tour

- Elenca gli ID dei tour a mano, uno per attrazione. Mai aggiunte automatiche.
- Ogni ID deve essere nel catalogo verificato e la sua scheda deve nominare il luogo (titolo, descrizione, punti salienti o itinerario). **Un’etichetta geografica nel campo strutturato non basta da sola.** Il QA controlla il testo (per esempio con un’espressione sul nome del luogo).
- «Si costeggia» o «mare permettendo» non diventa mai «sosta garantita».

## 4. Foto e racconto

- Foto vera del luogo, luminosa, meglio se dal mare, con licenza per uso commerciale. Mai foto generate con AI. Guardala prima di usarla.
- Autore, fonte e licenza nei crediti fotografici.
- Racconto: un titolo, un paragrafo di 25–50 parole che descrive cosa si vede, una riga 📍 con il luogo. Voce di un esperto del posto, senza frasi generiche.
- Fatti verificati su fonti affidabili. Conserva le fonti nei dati.
- Controlla la grammatica dei nomi: «a Cala Dragunara», «alla Maddalenetta», «all’Isola Foradada». Vale per H1, titolo SEO, domande e pulsanti.

## 5. Domande

- Scegli quelle che aiutano a decidere: prezzo, distanza, cosa è incluso, sosta o passaggio, mare o terra, ingresso, parcheggio, servizi, periodo.
- La prima è sul prezzo, calcolato dal catalogo. Prezzi a persona e per gruppo restano separati; controlla che «con il pranzo» sia vero per ogni tour contato.
- Non ripetere quello che dice già il racconto.
- Link interni `[testo](/percorso)`: solo pagine esistenti, stessa lingua, una volta per destinazione.
- Orari, biglietti, parcheggi e servizi cambiano con la stagione: segnala all’utente quelli presi da fonti non ufficiali.

## 6. Codice

Usa `AttractionPageContent` con `story` e `faq`, `TourFilterControls` nello slot dei tour e `FinalActivityCta` nello slot `final-cta`. Quando ci sono più tour, usa `mobileSheet showSearch`, passa solo opzioni presenti e aggiungi a ogni card `searchText` con titolo, esperienza e luoghi verificati. Le combinazioni senza risultati devono essere disattivate; il badge mostra solo il numero di filtri attivi, senza chip riepilogative. L’esempio completo è nel README, «Novità 1.20.0». Per i dati strutturati usa `faqPlainText`, per `llms-full.txt` `faqMarkdown`.

## 7. Da aggiornare a ogni pagina nuova

- [ ] Dati dell’attrazione: nome, slug IT/EN, ID dei tour, foto.
- [ ] Testi IT/EN: titolo, meta description (120–155 caratteri), racconto, domande.
- [ ] Card in «Cosa vedere» (solo foto e nome: foto luminosa e leggibile in verticale 3:4) e «Altre attrazioni».
- [ ] Sitemap, `llms.txt`, `llms-full.txt`, dati strutturati, canonical e `hreflang`.
- [ ] Riscritture di produzione per ogni percorso, con e senza `/` finale, se l’hosting le richiede.
- [ ] Controlli QA e documentazione del sito.

## 8. Quando il lavoro è finito

1. Build, QA e typecheck superati.
2. **Tutte** le pagine attrazione controllate, non solo quella nuova: ordine delle sezioni, foto, domande, riga risultati/ordinamento, computer e telefono, IT ed EN.
3. Le correzioni comuni vanno nel template, non nel singolo sito.
4. Il sito online cambia solo con la pubblicazione. Dire sempre se è stata fatta.
5. Dopo la pubblicazione, aprire gli indirizzi pubblici: le pagine nuove non devono dare 404 e quelle vecchie devono avere il nuovo schema.

## Richiesta pronta da incollare

> Aggiorna `@workspace/landing-ui` e segui `docs/pagine-attrazione.md`. Analizza tutto il JSON dei listing, proponimi i luoghi con il numero di tour, poi crea o correggi tutte le pagine attrazione in italiano e inglese. Se sono almeno quattro, crea anche l’archivio dei luoghi. Controllale tutte e dimmi se sono già pubblicate.

## Archivio dei luoghi (`/attrazioni/`, `/en/attractions/`)

Riferimento: sito di Alghero. Si crea quando ci sono almeno quattro pagine attrazione. Richiede il pacchetto 1.28.0 o successivo. Questa pagina è un’eccezione alla regola «card solo foto» di «Cosa vedere»: qui le card hanno descrizione e prezzo.

| Parte (`AttractionDirectory`) | Contenuto |
|---|---|
| intestazione | percorso, H1 «Cosa vedere in barca a …», breve introduzione |
| slot `cards` | `DestinationSights boxed`: un unico riquadro cliccabile con foto e nome, tipo (`kicker`), una riga (`text`) e in fondo `price` («Da 55 €», tour a persona più economico che nomina il luogo). **Nessun conteggio di tour** |
| slot `map` | `TourMeetingPointMap`, un punto per luogo, `precision: "area"`, link `internal`. Coordinate da fonte verificabile (itinerario delle schede o OpenStreetMap), mai a memoria |
| slot `choices` | `QuickChoice` con link `internal`: «se cerchi X, guarda Y»; il prezzo è il tour più economico per quel luogo |
| `comparison` | luogo, tipo, tour da, durata minima, tipo di visita (passaggio, sosta bagno, sbarco, ingresso) |
| slot `faq` | `FaqAccordion`, 4–6 domande |
| slot `final-cta` | `FinalActivityCta`, il banner finale delle altre pagine: pulsante interno verso l’elenco completo |

Titoli delle sezioni (l’H1 resta quello ottimizzato per la ricerca; i titoli interni sono più spontanei). Li passa il sito:

| Sezione | Italiano | Inglese |
|---|---|---|
| card (`sights.titleTemplate`) | Luoghi da non perdere | Places not to miss |
| mappa | Esplora la costa | Explore the coast |
| consigli (`QuickChoice title`) | Che giornata hai in mente? | What kind of day do you have in mind? |
| confronto (`comparison.title`) | Confronta le destinazioni | Compare the destinations |
| domande (`FaqAccordion heading`) | Prima di partire | Before you set off |

Dove non c’è una costa, adatta il titolo della mappa (es. «Esplora la zona»).

### Passi

1. Controlla i collegamenti tour–luogo (regola qui sotto) **prima** di calcolare prezzi e durate.
2. Metti in un file dati del sito (es. `src/data/attraction-places.ts`), per ogni luogo: tipo, una riga, tipo di visita, coordinate, eventuale consiglio; più le domande. IT ed EN.
3. Crea il componente del sito e le due rotte `/attrazioni/` e `/en/attractions/`, dentro lo stesso layout (menu, footer, `<head>`) delle altre pagine.
4. Collega: menu, home, footer.
5. Aggiorna sitemap, `llms.txt`, `llms-full.txt`, riscritture di produzione e controlli.

Title: «Cosa vedere in barca a {destinazione}: {tipi di luogo}». H1: «Cosa vedere in barca a {destinazione}». Se le escursioni non sono in barca, adatta entrambi.

### Esempio

È lo schema del componente del sito (passo 3), da mettere dentro il suo layout. Il frontmatter deve definire le variabili usate: `rows` (luoghi con i dati già calcolati), `choices`, `faqs`, i testi, `ctaImage`, `labels` (le etichette della mappa già usate in home) e `t(it, en)`, che sceglie la lingua.

```astro
---
import AttractionDirectory from "@workspace/landing-ui/AttractionDirectory.astro";
import DestinationSights from "@workspace/landing-ui/DestinationSights.astro";
import TourMeetingPointMap from "@workspace/landing-ui/TourMeetingPointMap.astro";
import QuickChoice from "@workspace/landing-ui/QuickChoice.astro";
import FaqAccordion from "@workspace/landing-ui/FaqAccordion.astro";
import FinalActivityCta from "@workspace/landing-ui/FinalActivityCta.astro";
import { formatEuro } from "@workspace/landing-ui/money";
---
<AttractionDirectory
  lang={lang}
  crumbs={[{ label: "Home", href: home }, { label: t("Attrazioni", "Attractions") }]}
  title={h1}
  intro={intro}
  comparison={{
    title: t("Confronta le destinazioni", "Compare the destinations"),
    caption: captionText,
    columns: [t("Luogo", "Place"), t("Tour da", "Tours from"), t("Durata minima", "Shortest"), t("Visita", "Visit")],
    rows: rows.map((r) => ({ name: r.name, href: r.path, values: [formatEuro(lang, r.from), r.duration, r.visit] })),
    note: methodNote, // come si collegano tour e luoghi, e data dei dati
  }}
>
  <DestinationSights slot="cards" name={destination} basePath="/" boxed sights={{
    titleTemplate: t("Luoghi da non perdere", "Places not to miss"),
    intro: cardsIntro,
    items: rows.map((r) => ({
      title: r.name,
      kicker: r.type,
      text: r.line,
      price: `${t("Da", "From")} ${formatEuro(lang, r.from)}`,
      image: r.image,   // src, srcSet, alt, width, height e crediti, come in «Cosa vedere»
      source: r.source, // { name, url }
      link: { href: r.path, label: `${t("Scopri", "Discover")} ${r.name}` },
    })),
  }} />
  <section slot="map" class="wrap">
    <TourMeetingPointMap
      title={t("Esplora la costa", "Explore the coast")} headingLevel={2} showList={true}
      intro={mapIntro} ariaLabel={mapLabel} toursLabel={t("Scheda", "Page")}
      loadingLabel={labels.mapLoading} errorLabel={labels.mapError} reportMapIssueLabel={labels.mapIssue}
      variableLabel={labels.mapVariable} addressLabel={t("Zona", "Area")}
      areaNote={t("Posizione indicativa del luogo, non è un punto d’imbarco.", "Approximate location, not a boarding point.")}
      places={rows.map((r) => ({
        id: r.key, name: r.name, address: r.type, latitude: r.lat, longitude: r.lng, precision: "area",
        tours: [{ title: `${t("Scopri", "Discover")} ${r.name}`, activityUrl: r.path, internal: true }],
      }))}
    />
  </section>
  <QuickChoice slot="choices" lang={lang} id="quale-luogo"
    title={t("Che giornata hai in mente?", "What kind of day do you have in mind?")}
    items={choices.map((c) => ({ when: c.when, pick: c.pick, href: c.path, internal: true, price: formatEuro(lang, c.from) }))} />
  <FaqAccordion slot="faq" id="faq" heading={t("Prima di partire", "Before you set off")} items={faqs} />
  <FinalActivityCta slot="final-cta" title={ctaTitle} text={ctaText} button={ctaButton} href={allToursHref} image={ctaImage} />
</AttractionDirectory>
```

Collegamenti:

```astro
<SiteHeader attractionsHref={t("/attrazioni/", "/en/attractions/")} … />
<DestinationSights more={{ href: attractionsPath, label: t("Scopri tutte le attrazioni →", "See all attractions →") }} … />
```

Controlla il menu a 320 px e tra 900 e 1180 px: con sette voci non deve esserci testo sovrapposto.

Prezzi e durate:
- `from` è il prezzo più basso **a persona** tra i tour collegati. Se un luogo ha solo tour con prezzo per gruppo, ometti `price` sulla card, scrivi nella tabella «… a gruppo» e nel consiglio passa `perGroup: true`.
- In inglese i decimali della durata usano il punto («3.5 hours»).

Regole:
- **Un tour conta per un luogo solo se titolo, descrizione, punti salienti o itinerario lo nominano.** Le etichette geografiche della fonte non bastano: un tramonto di 2 ore può risultare collegato a luoghi dove non arriva. Controlla prima di calcolare prezzi e durate.
- Non promettere snorkeling, acque «cristalline», sbarco o ingresso se nessuna scheda lo prevede.
- Niente filtri sotto le 10 voci. Combinazioni e itinerari solo quando si distingue tra sosta e passaggio.
- Home: non aggiungere un secondo blocco. «Cosa vedere» mostra solo i **quattro luoghi principali** (di norma quelli con più tour verificati, scelti con un elenco esplicito) e passa `more` con «Vedi tutte le attrazioni →» / «See all attractions →». Menu: `attractionsHref` su ogni `SiteHeader` (mobile «Luoghi»). Aggiungi il link nel footer.
- JSON-LD: `CollectionPage`, `BreadcrumbList`, `ItemList` delle attrazioni con gli stessi `@id` delle schede, `FAQPage`. Aggiorna sitemap, file LLM, riscritture e controlli.
