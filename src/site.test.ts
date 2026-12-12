// Checks the built site in dist/ (run `bun run build` first; `bun run check` does both).

import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";

import { classes, packages, packs, site } from "./content.ts";
import { markdownPath } from "./layout.ts";
import { allPages } from "./pages.ts";
import { money } from "./pricing.ts";

const pages = allPages();
const fileFor = (path: string) => `dist/${path === "/" ? "index" : path.slice(1)}.html`;
const read = (path: string) => readFileSync(path, "utf8");

describe("every page", () => {
  for (const page of pages) {
    const doc = read(fileFor(page.path));

    test(`${page.path} has a title, description, canonical URL and one h1`, () => {
      expect(doc).toContain(`<title>`);
      expect(page.description.length).toBeGreaterThan(50);
      expect(page.description.length).toBeLessThanOrEqual(170);
      expect(doc).toContain(`<link rel="canonical" href="${site.url}${page.path}">`);
      expect(doc.match(/<h1[\s>]/g)?.length).toBe(1);
    });

    test(`${page.path} has a Markdown twin and valid JSON-LD`, () => {
      expect(existsSync(`dist${markdownPath(page.path)}`)).toBe(true);
      for (const [, json] of doc.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
        expect(() => JSON.parse(json ?? "")).not.toThrow();
      }
    });

    test(`${page.path} links only to pages and files that exist`, () => {
      for (const [, href] of doc.matchAll(/href="(\/[^"#]*)/g)) {
        const target = href ?? "/";
        const exists = existsSync(`dist${target}`) || existsSync(fileFor(target));
        expect(exists, `${page.path} → ${target}`).toBe(true);
      }
    });

    test(`${page.path} loads no JavaScript and every image has alt text and a size`, () => {
      expect(doc).not.toMatch(/<script(?! type="application\/ld\+json")/);
      for (const [img] of doc.matchAll(/<img[^>]*>/g)) {
        expect(img).toMatch(/alt="[^"]+"/);
        expect(img).toMatch(/width="\d+" height="\d+"/);
      }
    });
  }
});

describe("prices agree everywhere", () => {
  const pricesHtml = read("dist/prices.html");
  const llmsFull = read("dist/llms-full.txt");
  const json = JSON.parse(read("dist/pricing.json"));

  test("every drop-in price is on the prices page, in llms-full.txt and in pricing.json", () => {
    for (const c of classes) {
      expect(pricesHtml).toContain(c.name);
      expect(llmsFull).toContain(`| ${c.name} | ${c.format} | ${c.minutes} min |`);
      expect(json.dropIn.find((x: { id: string }) => x.id === c.id)?.price).toBe(c.price);
    }
  });

  test("every pack and package is on the prices page with its price", () => {
    for (const b of [...packs, ...packages]) {
      expect(pricesHtml).toContain(`id="${b.id}"`);
      expect(llmsFull).toContain(`- Price: ${money(b.price)}`);
    }
  });
});

describe("files for search engines and AI assistants", () => {
  test("llms.txt links every page's Markdown copy", () => {
    const llms = read("dist/llms.txt");
    expect(llms.startsWith(`# ${site.name}`)).toBe(true);
    for (const page of pages) expect(llms).toContain(`${site.url}${markdownPath(page.path)}`);
  });

  test("the sitemap lists every page and robots.txt allows everyone", () => {
    const map = read("dist/sitemap.xml");
    for (const page of pages) expect(map).toContain(`<loc>${site.url}${page.path}</loc>`);
    const robots = read("dist/robots.txt");
    expect(robots).toContain("User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /");
    expect(robots).not.toMatch(/Disallow: \/\s/);
    expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`);
  });

  test("every page says it is a demo", () => {
    for (const page of pages) {
      expect(read(fileFor(page.path))).toContain("Demo site");
      expect(page.markdown).toContain(site.demoNote);
    }
  });
});

describe("Cloudflare settings", () => {
  test("unknown addresses get the 404 page, not an empty response", async () => {
    const config = (await import("../cloudflare.config.ts")).default;
    expect(config.worker.assets.notFoundHandling).toBe("404-page");
    expect(existsSync("dist/404.html")).toBe(true);
  });
});
