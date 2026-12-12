// Builds the whole site into dist/: one HTML file per page with its CSS inlined (no render-blocking
// requests, no JavaScript), a Markdown twin of each page, and the files for AI assistants.
//
//   bun run build

import { cp, mkdir, rm } from "node:fs/promises";

import { llmsFull, llmsTxt, pricingJson, robots, sitemap } from "../src/agent-files.ts";
import { layout, markdownPath } from "../src/layout.ts";
import { allPages, notFound } from "../src/pages.ts";

const out = "dist";
await rm(out, { recursive: true, force: true });
await mkdir(`${out}/fonts`, { recursive: true });

// Tailwind scans src/ for class names and writes one small, minified stylesheet.
const tw = Bun.spawnSync(["bun", "x", "@tailwindcss/cli", "-i", "src/styles.css", "-o", ".build/site.css", "--minify"], {
  stderr: "pipe",
});
if (tw.exitCode !== 0) throw new Error(`Tailwind failed:\n${tw.stderr.toString()}`);
const css = await Bun.file(".build/site.css").text();

await cp("public", out, { recursive: true });
await cp(
  "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  `${out}/fonts/bricolage-grotesque.woff2`,
);

const pages = allPages();
for (const page of pages) {
  const file = page.path === "/" ? "index" : page.path.slice(1);
  await Bun.write(`${out}/${file}.html`, layout(page, css));
  await Bun.write(`${out}${markdownPath(page.path)}`, page.markdown);
}
await Bun.write(`${out}/404.html`, layout(notFound(), css));

await Bun.write(`${out}/llms.txt`, llmsTxt(pages));
await Bun.write(`${out}/llms-full.txt`, llmsFull(pages));
await Bun.write(`${out}/pricing.json`, pricingJson());
await Bun.write(`${out}/sitemap.xml`, sitemap(pages));
await Bun.write(`${out}/robots.txt`, robots());

console.log(`Built ${pages.length} pages (CSS ${Math.round(css.length / 1024)} KB inlined) into ${out}/`);
