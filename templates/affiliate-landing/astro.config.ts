import { defineConfig } from "astro/config";
import { canonicalSiteUrl, destination } from "./src/config/destination";

export default defineConfig({
  site: canonicalSiteUrl.href,
  base: destination.basePath,
  output: "static",
  outDir: "./dist/public",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
});
