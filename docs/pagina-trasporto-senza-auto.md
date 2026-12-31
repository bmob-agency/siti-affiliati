# Pagina di trasporto pubblico senza auto

Questa guida vale per ogni sito affiliato che pubblica una pagina dedicata a un collegamento in autobus, treno o altro trasporto pubblico verso una località o un punto d’incontro. Il contenuto, le fonti, le tratte e le lingue restano specifici del sito.

## Apertura della pagina

Usa `TransitSearchHero.astro` del template condiviso. La pagina deve aprirsi come una home di ricerca dedicata:

1. titolo H1 chiaro sulla tratta o sulla destinazione;
2. introduzione breve che spiega cosa si può verificare;
3. widget ufficiale o provider di ricerca, ben visibile dentro il pannello;
4. breadcrumb facoltativo sotto il widget, mai sopra l’H1.

Non aggiungere una foto hero, un fondale giallo o un colore decorativo non coerente con il sito. Il componente usa uno sfondo trasparente, un pannello neutro e `data-overlay-host` per lasciare aprire calendari e menu sopra le sezioni successive.

```astro
import TransitSearchHero from "@workspace/landing-ui/TransitSearchHero.astro";

<TransitSearchHero lang="it" title={title} intro={intro} breadcrumbs>
  <sardegna-search-widget origin="alghero" destination="porto-conte" />
  <Fragment slot="breadcrumbs">
    <a href="/">Home</a> › <span aria-current="page">{title}</span>
  </Fragment>
</TransitSearchHero>
```

Se non servono breadcrumb, ometti `breadcrumbs` e lo slot. Il widget occupa lo slot predefinito; non costruire un secondo riquadro intorno al componente.

## Informazioni e raccomandazioni

- Scrivi e mantieni la pagina in tutte le lingue pubblicate. Aggiorna insieme il testo visibile, le FAQ, i dati strutturati e i file SEO/LLM.
- Usa orari, fermate, codici di linea, tariffe e calendari solo se verificati presso la fonte ufficiale. Collega la fonte accanto all’informazione sostenuta e segnala quando un calendario può cambiare.
- Non ricavare un orario di rientro dalla durata massima di un tour. Se non esiste un orario di fine esatto e verificato, non consigliare o filtrare i tour in base all’orario dell’autobus.
- Non ordinare, classificare o suggerire listing in base alla compatibilità presunta con una corsa. Mostra solo collegamenti di andata/ritorno verificabili e informazioni utili per raggiungere il luogo.
- Le distanze a piedi sono ammesse solo tra una fermata identificata e un punto d’incontro verificato e geolocalizzato. Indica il percorso pedonale e la fonte dei dati; non dedurre la distanza dall’etichetta del porto o della località.
- Se il punto d’incontro cambia da un tour all’altro, mostra la destinazione corretta per ciascun tour. Non accorpare i pin distinti in un generico “porto”.
- Presenta tariffe e modalità di pagamento solo con una fonte ufficiale aggiornata; non promettere validità futura.

## Controlli prima della pubblicazione

- Verifica che la hero mostri titolo, introduzione e widget nell’ordine corretto, senza foto di sfondo, fondali estranei o breadcrumb sopra il titolo.
- Apri calendario e menu del widget su desktop e telefono. Verifica che escano dal pannello e restino davanti al contenuto seguente; applica tutte le regole di [widget-popovers.md](widget-popovers.md).
- Controlla ogni fermata, punto d’incontro, distanza, URL pedonale e affermazione di orario rispetto alla fonte.
- Cerca nel copy, nelle FAQ e nei dati strutturati qualsiasi consiglio basato su un orario di fine stimato: deve essere assente.
- Mantieni `FAQPage`, canonical, hreflang, sitemap, `llms.txt` e `llms-full.txt` allineati alla pagina visibile.
