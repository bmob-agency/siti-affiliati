# Fonti immagini

Il template non contiene fotografie locali né immagini generate con IA. I file locali in questa cartella sono segnaposto neutri e tipografici (SVG e WebP), dichiarati come tali nel sito. Quando si sostituiscono con immagini reali, aggiornare `path`/`src`, `alt` e `source` in `src/config/destination.ts` e annotare qui autore, fonte e licenza.

| File | Tipo | Uso | Fonte | Licenza |
|---|---|---|---|---|
| destination-placeholder.svg | Segnaposto SVG | Anteprima Open Graph e crediti (`hero.image`); non mostrato sopra il catalogo | Originale del template | Liberamente riutilizzabile e modificabile nel progetto |
| destination-og.webp | Segnaposto WebP 1200×630 | Anteprima Open Graph (`seo.ogImage`) | Originale del template | Liberamente riutilizzabile e modificabile nel progetto |
| experience-placeholder.svg | Segnaposto SVG | Card esperienze (`cardImage` / `experience.image`) | Originale del template | Liberamente riutilizzabile e modificabile nel progetto |
| ../favicon.svg | SVG tipografico | Favicon | Originale del template | Liberamente riutilizzabile e modificabile nel progetto |

## Generazione automatica di `destination-og.webp`

Per sostituire il segnaposto Open Graph a partire da una fotografia locale autorizzata, eseguire:

```bash
pnpm --filter @workspace/affiliate-landing-template run generate-og -- <percorso-foto>
```

Lo script ritaglia l'immagine a 1200×630 in formato WebP, rimuove i metadati e verifica dimensioni e firma WebP dell'output. Dopo la generazione, aggiornare questa tabella con autore, fonte e licenza della foto e aggiornare `seo.ogImage.alt` in `src/config/destination.ts`.
