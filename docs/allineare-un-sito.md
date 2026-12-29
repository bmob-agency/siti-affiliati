# Allineare un sito affiliato (versione 1.29.x)

## 1. Prima di iniziare
- Leggi le istruzioni del sito (`replit.md`) e annota la versione installata del pacchetto.
- Compila il sito e salva l’esito dei controlli: distingui i problemi già presenti da quelli nuovi.
- Cerca copie locali e CSS che ridefiniscono componenti del pacchetto (domande, card, consigli, operatori, menu).

## 2. Aggiorna il pacchetto
`pnpm update` non sposta una dipendenza fissata a un commit. Dalla cartella del sito:

```bash
pnpm add "@workspace/landing-ui@github:bmob-agency/siti-affiliati"
grep '"version"' node_modules/@workspace/landing-ui/package.json   # deve essere 1.29.x
```

## 3. Modifiche, nell’ordine

| # | Cosa | Quando | Come |
|---|---|---|---|
| 1 | Prezzi | sempre | Sostituisci ogni formattatore locale con `formatEuro(lang, amount)` da `@workspace/landing-ui/money`: «83,50 €», «55 €». Controlla card, FAQ, mappa, pagina prezzi, `llms*.txt`, script di verifica. |
| 2 | Domande in home | se la home usa `PortableSection` + `PortableQaList` | Usa `FaqAccordion` (README, 1.23.0). Il JSON-LD `FAQPage` resta uguale alle domande visibili. |
| 3 | «Cosa vedere» | se ci sono card con descrizione | Solo foto e nome (README, 1.22.0): foto luminose, accreditate, nel taglio 3:4; niente `showDescriptions` (l’unica eccezione è l’archivio dei luoghi, punto 5b). |
| 4 | Porti in home | con 3 o più porti | `PortMeetingPoints` (README, 1.21.0 e 1.29.0): mappa subito visibile; nessuna copia locale né CSS che la ridefinisce. |
| 5 | Pagine attrazione | se presenti | docs/pagine-attrazione.md. |
| 5b | Archivio dei luoghi | con 4 o più pagine attrazione | docs/pagine-attrazione.md, «Archivio dei luoghi»: pagina con card e prezzo «Da …», mappa, consigli, confronto, domande e banner finale; `attractionsHref` nel menu, in home «Cosa vedere» ridotto ai 4 luoghi principali con `more` («Vedi tutte le attrazioni →»), footer. |
| 6 | Operatori | catalogo con più operatori | docs/pagine-operatore.md: home, pagina Operatori, **una** pagina di esempio. |
| 7 | Menu | solo dopo il punto 6 | `operatorsHref={…}` su **ogni** `SiteHeader` del sito, nella lingua della pagina. Cerca tutti gli usi, comprese guide, prezzi e attrazioni. |
| 8 | Consigli di scelta | ovunque ci siano consigli | Solo `QuickChoice`. |

Non copiare dal sito di riferimento testi, ID dei tour, nomi di porti o operatori: ogni sito usa il proprio catalogo.

## 4. Attenzione ai dati
Verifica sulla scheda cosa è incluso ed escluso. Nei testi estratti le due liste possono risultare unite, e «pranzo al sacco» tra le cose da portare significa che il pranzo non è incluso. Controlla le eccezioni scritte a mano nel catalogo (es. un tour forzato «con pranzo»).

## 5. Controlli prima di dire «fatto»
- Build, typecheck e controlli del sito superati.
- 320 px, 390 px e desktop, in tutte le lingue: home, Operatori, pagina operatore, un’attrazione, archivio dei luoghi. Menu leggibile (anche tra 900 e 1180 px), niente testo tagliato.
- Nessun prezzo con un solo decimale o «,00» nelle pagine compilate.
- Sitemap, `llms.txt`, `llms-full.txt` e riscritture di produzione includono le pagine nuove; nessun link affiliato nei file LLM.
- Dopo la pubblicazione, ricontrolla la versione pubblica.

## Richiesta pronta da incollare all’agente del sito
> Allinea questo sito al template `@workspace/landing-ui` seguendo `node_modules/@workspace/landing-ui/docs/allineare-un-sito.md` (dopo aver aggiornato il pacchetto da github:bmob-agency/siti-affiliati). Usa solo il catalogo e le schede di questo sito, non copiare testi da altri. Se ci sono almeno quattro pagine attrazione crea anche l’archivio dei luoghi, dopo aver controllato che ogni tour collegato nomini davvero il luogo. Per gli operatori crea home, pagina Operatori e una sola pagina di esempio, e mostramela prima di fare le altre. Alla fine dimmi cosa hai cambiato, cosa hai saltato e perché, e cosa non hai potuto verificare.
