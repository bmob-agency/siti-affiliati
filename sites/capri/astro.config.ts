import { defineConfig } from "astro/config";

// Pre-lancio: il dominio è quello di test; cambiare solo al go-live confermato.
export default defineConfig({
  site: "https://capritestclaude.com",
  output: "static",
  outDir: "./dist/public",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  scopedStyleStrategy: "class",
});
