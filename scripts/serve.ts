// Serves dist/ the way Cloudflare does: /prices → prices.html, unknown paths → 404.html.
//   bun scripts/serve.ts [port]   (also used by the browser tests)

const port = Number(process.argv[2] ?? process.env.PORT ?? 4321);
const types: Record<string, string> = { md: "text/markdown; charset=utf-8", txt: "text/plain; charset=utf-8" };

Bun.serve({
  port,
  hostname: process.env.HOST ?? "127.0.0.1",
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.includes("..")) return new Response("Bad request", { status: 400 });
    if (path.endsWith("/")) path += "index";
    for (const candidate of [`dist${path}`, `dist${path}.html`]) {
      const file = Bun.file(candidate);
      if (await file.exists()) {
        const ext = candidate.split(".").pop() ?? "";
        return new Response(file, types[ext] ? { headers: { "Content-Type": types[ext] } } : undefined);
      }
    }
    return new Response(Bun.file("dist/404.html"), { status: 404, headers: { "Content-Type": "text/html" } });
  },
});
console.log(`Serving dist/ on http://localhost:${port}`);
