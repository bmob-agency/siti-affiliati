# Interfaccia «tipo app» (2.0.0): il modello di riferimento

È l’interfaccia di escursioni-alghero.com, resa condivisa. **È il modello per tutti i siti affiliati.** I componenti Astro restano disponibili per i siti non ancora passati.

Astro resta la fonte di testi, titoli, indirizzi e dati per Google. L’app sostituisce solo il contenuto visibile di ogni pagina.

## Cosa contiene il sito

Una cartella app (copia `templates/app-site/`) con:

| File | Contenuto |
|---|---|
| `config.ts` | nome, indirizzi, porti, luoghi, testi e schede del sito (tipo `SiteConfig`, `app/config.d.ts`) |
| `data/site.json` | `snapshotDate`, `tours`, `places`, `faqs`, `operators`, `guides` (forma usata in `app/src/lib/tours.ts`) |
| `data/english.json`, `credits.json`, `pages.json` | generati alla build: partono come `{"tours":{},"faqs":[],"operators":[]}`, `{"it":[],"en":[]}`, `{}` |
| `public/images` | foto dei cerchi, dei luoghi e delle guide |

Nessun testo di una destinazione va nel pacchetto.

## Larghezza delle guide (obbligatoria)

La pagina di una guida ha tutto il contenitore centrato, largo al massimo **920 px**: percorso, titolo, foto, indice, testo, tour, FAQ e guide collegate. Catalogo, home e archivio guide restano larghi. La regola è in `app/src/content.css` (`.content:has(> article.article)`): i siti non la sovrascrivono. Dentro il contenitore, titoli e paragrafi lo occupano per intero.

## Widget con menu, datepicker e popover

Nel markup Astro aggiungi `data-overlay-host` al contenitore più vicino che racchiude il widget interattivo. La regola condivisa è in `app/src/content.css`: mantiene il contenitore posizionato, non ritaglia il popover e lo mette davanti al contenuto che segue. Non applicare `overflow: hidden`, `overflow: clip` o `overflow: auto` al contenitore o a un suo antenato. Se serve ritagliare angoli o immagini, sposta quel clipping su un elemento interno che non contiene il widget. I dettagli di stacking, Shadow DOM e verifica sono in [docs/widget-popovers.md](widget-popovers.md).

## Build

Dalla cartella app, dopo la build Astro:

```bash
landing-app-build ../sito/dist/public
```

Copia i testi delle pagine Astro, costruisce l’app, riscrive ogni pagina e controlla titoli, indirizzi, H1, catalogo, dati strutturati e link interni.

## Dipendenze del sito

Le `peerDependencies` facoltative di `package.json` (React, Vite, Tailwind, Leaflet, lucide-react, tw-animate-css, font Albert Sans).

## Arrivare senza auto (facoltativo)

Se una tratta del widget di Sardegna senza auto serve un porto del sito, merita una pagina dedicata con la ricerca in alto, non un paragrafo in una guida. In `config.ts` l’opzione `transit` (porto, indirizzo, titolo, nota) aggiunge il riquadro in home e il collegamento nella scheda dei tour che partono da quel porto.

Per la pagina dedicata usa `TransitSearchHero.astro`: titolo, introduzione e widget sono l’apertura della pagina; i breadcrumb sono facoltativi e, se usati, compaiono sotto il widget. Non aggiungere una foto hero o un colore di sfondo estraneo al sito. La guida completa e i vincoli sulle raccomandazioni sono in [docs/pagina-trasporto-senza-auto.md](pagina-trasporto-senza-auto.md).
