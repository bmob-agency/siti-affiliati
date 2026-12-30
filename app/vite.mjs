/**
 * Configurazione Vite dell’interfaccia «tipo app».
 * La cartella del sito contiene: index.html, main.tsx, entry-server.tsx, config.ts, data/ e public/.
 */
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export function appConfig({ siteDir, base = process.env.BASE_PATH || "/", port = Number(process.env.PORT || 5173), plugins = [] }) {
  const app = path.resolve(import.meta.dirname, "src");
  return ({ isSsrBuild } = {}) => ({
    root: siteDir,
    base,
    publicDir: path.join(siteDir, "public"),
    cacheDir: path.join(siteDir, "node_modules/.vite"),
    ssr: { noExternal: true },
    // I sorgenti dell’app stanno nel pacchetto: le librerie vanno preparate esplicitamente per l’anteprima.
    optimizeDeps: { exclude: ["@workspace/landing-ui"], include: ["leaflet", "react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime", "lucide-react"] },
    plugins: [react(), tailwindcss(), ...plugins],
    resolve: {
      alias: [
        ...(isSsrBuild ? [{ find: /^leaflet$/, replacement: path.join(app, "no-map.ts") }] : []),
        { find: /^@site\/data(?=\/)/, replacement: path.join(siteDir, "data") },
        { find: /^@site\/config$/, replacement: path.join(siteDir, "config.ts") },
        { find: /^@\/data(?=\/)/, replacement: path.join(siteDir, "data") },
        { find: /^@(?=\/)/, replacement: app },
      ],
      dedupe: ["react", "react-dom", "leaflet"],
    },
    build: { outDir: path.join(siteDir, "dist/public"), emptyOutDir: true },
    server: { port, strictPort: true, host: "0.0.0.0", allowedHosts: true },
    preview: { port, host: "0.0.0.0", allowedHosts: true },
  });
}
