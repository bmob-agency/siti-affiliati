/** L'esistenza dell'iframe non prova il caricamento: serve il riscontro del loader ufficiale. */
export function widgetLoadState(
  frames: readonly { rendered: boolean; height: number }[],
  unavailable: boolean,
): "loading" | "ready" | "unavailable" {
  if (frames.some(frame => frame.rendered && frame.height > 0)) return "ready";
  return unavailable ? "unavailable" : "loading";
}
