import http from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { redirectMiddleware } from "../routes.mjs";

const defaultRoot = fileURLToPath(new URL("../dist/public/", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

/** Serve solo file statici compilati e redirect HTTP 301: nessuna API o sessione. */
export function createStaticServer(root = defaultRoot, base = "/") {
  root = resolve(root);
  const prefix = base === "/" ? "" : `/${base.split("/").filter(Boolean).join("/")}`;
  const redirect = redirectMiddleware(base);
  return http.createServer((req, res) => {
    redirect(req, res, async () => {
      if (!["GET", "HEAD"].includes(req.method ?? "")) {
        res.writeHead(405, { Allow: "GET, HEAD" });
        res.end();
        return;
      }
      try {
        const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
        if (pathname.includes("\0") || pathname.includes("\\")) {
          res.writeHead(400);
          res.end();
          return;
        }
        if (prefix && !pathname.startsWith(`${prefix}/`)) {
          res.writeHead(404);
          res.end();
          return;
        }
        let file = resolve(root, `.${pathname.slice(prefix.length)}`);
        if (file !== root && !file.startsWith(root + sep)) {
          res.writeHead(403);
          res.end();
          return;
        }
        let info = await stat(file);
        if (info.isDirectory()) {
          if (!pathname.endsWith("/")) {
            const query = new URL(req.url ?? "/", "http://localhost").search;
            res.writeHead(301, { Location: `${pathname}/${query}` });
            res.end();
            return;
          }
          file = resolve(file, "index.html");
          info = await stat(file);
        }
        if (!info.isFile()) {
          res.writeHead(404);
          res.end();
          return;
        }
        const relPath = pathname.slice(prefix.length);
        const cacheControl = relPath.startsWith("/_astro/")
          ? "public, max-age=31536000, immutable"
          : (relPath.startsWith("/images/") || relPath === "/favicon.svg")
            ? "public, max-age=604800"
            : "no-cache";
        res.writeHead(200, {
          "Content-Type": mime[extname(file).toLowerCase()] ?? "application/octet-stream",
          "Content-Length": info.size,
          "Cache-Control": cacheControl,
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "X-Frame-Options": "SAMEORIGIN",
        });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        const stream = createReadStream(file);
        stream.on("error", () => res.destroy());
        stream.pipe(res);
      } catch (error) {
        res.writeHead(error instanceof URIError ? 400 : 404);
        res.end("Pagina non trovata");
      }
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 4321);
  createStaticServer(defaultRoot, process.env.BASE_PATH ?? "/").listen(port, "0.0.0.0", () => {
    console.log(`Sito statico con redirect HTTP 301 in ascolto sulla porta ${port}`);
  });
}
