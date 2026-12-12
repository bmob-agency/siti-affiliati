/** Landing bilingue (IT su / e EN su /en/): eventuali indirizzi dismessi si mappano in retiredRoutes. */
export const contentPaths = ["/", "/en/"];
export const retiredRoutes = {};

/** Conserva query e attribuzione senza catene, loop o destinazioni esterne. */
export function redirectTarget(rawUrl, base = "/") {
  const url = new URL(rawUrl, "http://localhost");
  const prefix = base === "/" ? "" : `/${base.split("/").filter(Boolean).join("/")}`;
  if (prefix && !url.pathname.startsWith(`${prefix}/`)) return null;
  const path = url.pathname.slice(prefix.length).replace(/\/?$/, "/");
  const target = retiredRoutes[path] ?? (
    contentPaths.includes(path) && url.pathname !== `${prefix}${path}` ? path : null
  );
  if (!target) return null;
  const [pathname, fragment] = target.split("#");
  return `${prefix}${pathname}${url.search}${fragment ? `#${fragment}` : ""}`;
}

export function redirectMiddleware(base = "/") {
  return (req, res, next) => {
    const target = redirectTarget(req.url ?? "/", base);
    if (!target) return next();
    res.writeHead(301, { Location: target, "Cache-Control": "no-store" });
    res.end();
  };
}
