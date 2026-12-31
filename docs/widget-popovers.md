# Widget con menu, datepicker e popover

Queste regole si applicano alle pagine mostrate nell’interfaccia React e ai widget di terze parti, inclusi quelli che renderizzano i controlli dentro uno Shadow DOM.

## Markup

Aggiungi `data-overlay-host` al contenitore più vicino che deve permettere al popover di uscire dai propri bordi:

```astro
<section class="route-search" data-overlay-host aria-labelledby="route-title">
  <h1 id="route-title">Orari e fermate</h1>
  <sardegna-search-widget origin="alghero" destination="porto-conte" />
</section>
```

Non applicare l’attributo all’intera pagina se basta una singola hero o un pannello. Un host più piccolo evita di alzare inutilmente tutta la pagina sopra le sezioni vicine.

Il foglio comune `app/src/content.css` applica all’host:

```css
.content [data-overlay-host] {
  position: relative;
  z-index: 1;
  overflow: visible;
}
```

## Regole per evitare il clipping

- Non impostare `overflow: hidden`, `overflow: clip` o `overflow: auto` sull’host o sui suoi antenati: possono tagliare il calendario anche se il popover ha uno `z-index` alto.
- Se un bordo arrotondato deve ritagliare una foto o uno sfondo, applica `overflow: hidden` solo a un elemento decorativo interno, non al wrapper che contiene il widget.
- Uno `z-index` alto sul popover non può superare lo stacking context di un antenato. Se il menu appare dietro la sezione seguente, controlla prima l’host e i suoi livelli; non alzare a caso il valore del widget.
- Mantieni l’host sotto l’intestazione e la navigazione fissa del sito. Su mobile, verifica che la barra inferiore non copra gli ultimi controlli del calendario.
- Non cercare di modificare dal CSS del sito i dettagli interni di uno Shadow DOM. Il CSS esterno deve lasciare spazio al popover e ordinare il contenitore rispetto ai fratelli.

## Verifica obbligatoria

Non basta controllare la pagina con il widget chiuso. Apri il menu o il calendario e controlla lo stato visibile:

1. Verifica a desktop (circa 1280 px) e su telefono (circa 402 px).
2. Controlla che il popover resti visibile quando supera il bordo inferiore dell’host e si sovrappone alla sezione successiva.
3. Verifica che non finisca dietro a una riga, un pannello o la navigazione fissa.
4. Se il problema resta, controlla gli antenati del widget per `overflow`, `contain: paint`, `transform`, `filter` e stacking context. Correggi il primo contenitore che lo limita.

Per una diagnosi da console, misura il popover aperto e confronta il suo rettangolo con quello dell’host. Se il popover esiste ma non si vede fuori dall’host, è un problema di clipping; se si vede ma resta sotto un fratello, è un problema di stacking.
