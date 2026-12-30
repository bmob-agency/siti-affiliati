import assert from "node:assert/strict";
import test from "node:test";
import { assertCatalogHeadingsSeparated } from "../scripts/catalog-seo.mjs";

test("accetta title, H1 e H2 distinti dalla frase principale della home", () => {
  const result = assertCatalogHeadingsSeparated({
    html: `
      <title>Confronta i tour in barca da Alghero</title>
      <h1>Confronta i tour in barca da Alghero</h1>
      <h2>Tour per tipo</h2>
      <h2>Partenze disponibili</h2>
    `,
    homePhrases: ["escursioni in barca a Alghero", "escursioni in barca ad Alghero"],
    locale: "it",
    path: "/escursioni/",
  });

  assert.equal(result.checkedHeadings, 4);
});

test("blocca una frase della home in qualsiasi H2 del catalogo", () => {
  assert.throws(
    () => assertCatalogHeadingsSeparated({
      html: `
        <title>Confronta i tour in barca da Alghero</title>
        <h1>Confronta i tour in barca da Alghero</h1>
        <h2>Escursioni in barca ad Alghero per tipologia</h2>
      `,
      homePhrases: ["escursioni in barca ad Alghero"],
      locale: "it",
      path: "/escursioni/",
    }),
    /<h2>.*repeats/,
  );
});

test("ignora maiuscole, accenti e tag inline quando confronta le frasi", () => {
  assert.throws(
    () => assertCatalogHeadingsSeparated({
      html: `<title>Boat tours in <strong>Alghero</strong></title><h1>Catalog</h1><h2>More trips</h2>`,
      homePhrases: ["boat tours in Alghero"],
      locale: "en",
    }),
    /<title>.*repeats/,
  );
});
