export const prerender = true;
// Pre-lancio: nessuna scansione finché il go-live non è confermato.
export function GET() {
  return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
