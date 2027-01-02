import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("React FAQ export shares the native accordion markup and styling", async () => {
  const [pkgText, astro, react, css] = await Promise.all([
    read("package.json"),
    read("src/components/FaqAccordion.astro"),
    read("src/components/FaqAccordionReact.tsx"),
    read("src/styles/faq-accordion.css"),
  ]);
  const pkg = JSON.parse(pkgText);
  assert.equal(pkg.exports["./FaqAccordionReact"], "./src/components/FaqAccordionReact.tsx");
  assert.match(astro, /faq-accordion\.css/);
  assert.match(react, /faq-accordion\.css/);
  assert.match(react, /faqParts\(item\.answer\)/);
  assert.match(react, /<details/);
  assert.match(react, /<summary>/);
  assert.match(css, /details\[open\] summary::after/);
});
