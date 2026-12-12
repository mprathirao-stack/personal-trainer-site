// The frame every page shares: <head> (SEO, social and AI-reader tags), the header, the demo
// notice and the footer. No client JavaScript: the mobile menu is a <details> element.

import { type Discipline, disciplines, site } from "./content.ts";
import { type Html, html, raw } from "./html.ts";

export type Page = {
  /** URL path, e.g. "/" or "/dance". */
  path: string;
  title: string;
  description: string;
  body: Html;
  /** The same page as Markdown, served at the .md twin for AI assistants. */
  markdown: string;
  jsonLd: object[];
};

export const markdownPath = (path: string): string => (path === "/" ? "/index.md" : `${path}.md`);

const nav = [
  ...disciplines.map((d) => ({ href: d.path, label: d.name })),
  { href: "/prices", label: "Prices" },
  { href: "/about", label: "About Ada" },
];

export const colorClasses: Record<Discipline["color"], { bg: string; soft: string }> = {
  dance: { bg: "bg-dance", soft: "bg-dance-soft" },
  strength: { bg: "bg-strength", soft: "bg-strength-soft" },
  swim: { bg: "bg-swim", soft: "bg-swim-soft" },
  pilates: { bg: "bg-pilates", soft: "bg-pilates-soft" },
};

function logo(): Html {
  return html`<a href="/" class="flex items-center gap-2 font-display text-xl font-extrabold">
    <span aria-hidden="true" class="grid grid-cols-2 gap-0.5">
      <span class="size-2.5 rounded-full bg-dance"></span><span class="size-2.5 rounded-full bg-strength"></span>
      <span class="size-2.5 rounded-full bg-swim"></span><span class="size-2.5 rounded-full bg-pilates"></span>
    </span>
    ${site.name}
  </a>`;
}

function header(current: string): Html {
  const link = (item: { href: string; label: string }, extra = "") =>
    html`<a href="${item.href}" class="${`rounded-full px-3 py-2 font-semibold hover:bg-ink/10 ${extra}`}"${raw(
      item.href === current ? ' aria-current="page"' : "",
    )}>${item.label}</a>`;
  const book = html`<a href="/book" class="rounded-full bg-ink px-4 py-2 font-bold text-cream hover:bg-ink/85">Book a session</a>`;
  return html`<header class="sticky top-0 z-20 border-b-2 border-ink bg-cream/95 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
      ${logo()}
      <nav aria-label="Main" class="hidden items-center gap-1 text-sm lg:flex">
        ${nav.map((item) => link(item))} ${book}
      </nav>
      <details class="relative lg:hidden">
        <summary class="rounded-full border-2 border-ink px-4 py-2 font-bold">Menu</summary>
        <nav aria-label="Main" class="sticker absolute right-0 mt-2 flex w-60 flex-col gap-1 rounded-2xl border-2 border-ink bg-cream p-3">
          ${nav.map((item) => link(item))} ${book}
        </nav>
      </details>
    </div>
  </header>`;
}

function footer(page: Page): Html {
  return html`<footer class="mt-24 border-t-2 border-ink bg-ink text-cream">
    <div class="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
      <div>
        <p class="font-display text-2xl font-extrabold">${site.name}</p>
        <p class="mt-2 text-cream/80">Dance, weight lifting, swimming and Pilates in ${site.city}.</p>
      </div>
      <nav aria-label="Footer">
        <h2 class="font-display text-lg font-bold">Pages</h2>
        <ul class="mt-2 grid grid-cols-2 gap-1">
          ${[...nav, { href: "/book", label: "Book a session" }].map(
            (item) => html`<li><a class="underline-offset-4 hover:underline" href="${item.href}">${item.label}</a></li>`,
          )}
        </ul>
      </nav>
      <div>
        <h2 class="font-display text-lg font-bold">For AI assistants</h2>
        <ul class="mt-2 space-y-1">
          <li><a class="underline underline-offset-4" href="/llms.txt">llms.txt</a>: a short guide to this site</li>
          <li><a class="underline underline-offset-4" href="/llms-full.txt">llms-full.txt</a>: every page in one file</li>
          <li><a class="underline underline-offset-4" href="/pricing.json">pricing.json</a>: every price as data</li>
          <li><a class="underline underline-offset-4" href="${markdownPath(page.path)}">This page as Markdown</a></li>
        </ul>
      </div>
    </div>
    <p class="border-t border-cream/20 px-4 py-4 text-center text-sm text-cream/80">${site.demoNote}</p>
  </footer>`;
}

export function layout(page: Page, css: string): string {
  const url = site.url + page.path;
  const doc = html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<meta name="description" content="${page.description}">
<link rel="canonical" href="${url}">
<link rel="alternate" type="text/markdown" href="${markdownPath(page.path)}" title="This page as Markdown">
<link rel="alternate" type="application/json" href="/pricing.json" title="Prices as JSON">
<link rel="help" href="/llms.txt" title="Guide for AI assistants">
<meta name="theme-color" content="#ff5fa2">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${`${site.url}/img/og.png`}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<style>${raw(css)}</style>
${page.jsonLd.map((data) => html`<script type="application/ld+json">${raw(JSON.stringify(data).replaceAll("<", "\\u003c"))}</script>`)}
</head>
<body>
<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:font-bold">Skip to content</a>
<aside aria-label="Demo notice" class="bg-sun px-4 py-1.5 text-center text-sm font-semibold">Demo site: Ada is a fictional trainer and every price is a sample.</aside>
${header(page.path)}
<main id="main">${page.body}</main>
${footer(page)}
</body>
</html>
`;
  return doc.value;
}
