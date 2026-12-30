# Pagine compatte: le foto si vedono subito (1.31.0)

Riferimento: sito di Alghero. Vale per tutti i siti affiliati, in tutte le lingue. Se una nota più vecchia dice il contrario, vale questa pagina.

## Home
- **Nessuna foto grande in apertura, né su telefono né su computer.** Titolo, ricerca o filtri e subito le card. La foto della destinazione resta per `og:image` e crediti.
- Se la home ha un riquadro di aiuto alla scelta («Indeciso? Ti aiuto io»), su telefono va **dopo il primo gruppo di tour**, mai prima.

## Catalogo ed elenchi (tipi di barca, partenze, attrazioni)
- Ordine: percorso, H1, ricerca e filtri, numero di risultati e ordinamento, card. Niente foto, introduzione o riga divisoria in mezzo.
- Da computer ricerca, icona filtri e pill stanno sulla stessa riga: lo fa `TourFilterControls` con `mobileSheet showSearch` (aggiungi `quickGroup="departure"` per le pill delle partenze).
- Intestazione con lo stile condiviso, senza margini locali:

```astro
---
import "@workspace/landing-ui/styles/listing-header.css";
---
<div class="listing-header wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href={homeHref}>Home</a> › <span aria-current="page">{name}</span></nav>
  <h1>{title}</h1>
</div>
<section id="esperienze" class="wrap">…</section>
```

## Pagine interne
- **Un solo modo di tornare indietro.** Se c’è il percorso in alto, niente link «← Confronta tutti i tour» o «← Tutte le guide» sotto (non passare `back` o `backLink`).
- Introduzione delle guide: una o due frasi. I dettagli vanno nelle sezioni.
- Su telefono il pulsante lingua non deve coprire il titolo, nemmeno con H1 lunghi.

## Testi e dati
- Il nome dell’ordinamento dice cosa fa: «Più recensiti» ordina per numero di recensioni. Mai «Più recenti» se l’elenco non è ordinato per data.
- Date per esteso: «22 dicembre 2026», mai «2026-12-22». `PriceReport` lo fa già con `comparison.checkedOn` in formato ISO; le note scritte nel sito vanno formattate.
- Niente etichette grezze: «Altre barche» / «Other boats», non «Barca, tipo non specificato».

## Controlli
- 390 px: nel catalogo si vedono almeno due card nella prima schermata.
- 1280 × 720: nel catalogo si vedono le foto della prima riga; in home titolo, ricerca e inizio dei contenuti.
- Nessun H1 coperto dal pulsante lingua; nessun doppio link «indietro»; nessuna data ISO visibile.
