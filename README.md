# personal-trainer-site

[![check](https://github.com/mprathirao-stack/personal-trainer-site/actions/workflows/check.yml/badge.svg)](https://github.com/mprathirao-stack/personal-trainer-site/actions/workflows/check.yml)

A colourful, fast website for a personal trainer who teaches dance, weight lifting, swimming and Pilates. It lists every class with its price, plus class packs and monthly packages that mix disciplines. The trainer, "Ada", is fictional and every price is a sample.

**Live site: [trainer.mprathi.com](https://trainer.mprathi.com)**

![The home page: a pink and yellow gradient hero with four illustrated cards for dance, weight lifting, swimming and Pilates](docs/img/home.png)

## Why I built this

A small fitness business needs a site that does three things well: shows what the trainer teaches, answers "how much does it cost?" without a phone call, and gets found. Getting found now means two audiences: search engines, and AI assistants that people ask "find me a Pilates class in Chicago under $30". Most small-business sites are slow page builders with prices hidden in images or PDFs, so neither audience can read them.

## What I decided

- **One content file drives everything.** Every class, price, pack and package lives in [`src/content.ts`](src/content.ts). The pages, the Markdown copies, `llms.txt`, the JSON-LD and `pricing.json` are all built from it, so a price can't say $22 on one page and $24 on another. Tests check that every price agrees across the HTML, the Markdown and the JSON.
- **Savings are calculated, never typed.** "You save $33 (17%)" is the drop-in price of everything in the package minus its price ([`src/pricing.ts`](src/pricing.ts)), rounded down so it never overstates. A test fails if any package costs more than its parts.
- **Static HTML with no JavaScript.** Each page is plain HTML with its CSS inlined, so there is nothing to download before the page can show. The mobile menu and FAQ use the browser's built-in `<details>` element. Trade-off: anything interactive (a booking calendar) would need a small script or a third-party widget.
- **AI assistants are a first-class audience.** `robots.txt` welcomes AI crawlers by name, `/llms.txt` gives a short guide, every page has a Markdown copy (`/prices.md`), every price is in `/pricing.json`, and the HTML carries schema.org data (business, offers, FAQ) that both Google and assistants read.
- **One bright colour per discipline.** Dance is pink, weight lifting orange, swimming aqua and Pilates violet, used on cards, dots in package lists and page headers, so a mixed package shows at a glance which disciplines it covers. All text is dark ink on these colours, which passes WCAG AA contrast.

More detail in [docs/decisions.md](docs/decisions.md).

## Results

- **Lighthouse 100 / 100 / 100 / 100** (performance, accessibility, best practices, SEO) on all 8 pages, using the mobile test. CI fails if any page drops below 95 for performance or 100 for the others (each page gets up to three runs, because performance scores on shared CI machines are noisy).
- **No accessibility violations** found by axe on any page, at desktop and phone sizes.
- **Each page is one HTML request** plus a font and lazy-loaded images; the whole stylesheet is 20 KB.

![The prices page: drop-in tables per discipline, then class packs and mixed packages](docs/img/prices.png)

## Tech stack

TypeScript, Bun, Tailwind CSS v4, Playwright and axe for browser tests, Lighthouse, Cloudflare Workers static assets.

## Run it in 60 seconds

```sh
bun install
bun run dev        # builds the site and serves it at http://localhost:4321
```

Other commands: `bun run check` (types, lint, build, tests), `bun run test:e2e` (browser and accessibility tests), `bun run lighthouse` (scores every page), `bun run deploy` (Cloudflare).

## How it works

1. [`src/content.ts`](src/content.ts) holds the facts: disciplines, classes, packs, packages, FAQ.
2. [`src/pricing.ts`](src/pricing.ts) works out each bundle's drop-in value, saving and price per session.
3. [`src/pages.ts`](src/pages.ts) turns the content into page bodies; [`src/layout.ts`](src/layout.ts) adds the shared header, footer and `<head>` tags.
4. [`src/markdown.ts`](src/markdown.ts), [`src/jsonld.ts`](src/jsonld.ts) and [`src/agent-files.ts`](src/agent-files.ts) produce the copies for AI assistants and search engines.
5. [`scripts/build.ts`](scripts/build.ts) runs Tailwind, inlines the CSS and writes everything to `dist/`, which Cloudflare serves as static files.

```mermaid
flowchart LR
  C[content.ts] --> P[pricing.ts]
  C --> G[pages.ts + layout.ts]
  P --> G
  C --> A[markdown, JSON-LD, llms.txt, pricing.json]
  P --> A
  G --> B[build.ts]
  A --> B
  B --> D[dist/ on Cloudflare]
```

## Files for AI assistants

| File | What it is |
|---|---|
| [`/llms.txt`](https://trainer.mprathi.com/llms.txt) | Short guide: key facts and links to every page |
| [`/llms-full.txt`](https://trainer.mprathi.com/llms-full.txt) | Every page as Markdown in one file |
| [`/pricing.json`](https://trainer.mprathi.com/pricing.json) | Every class, pack and package with contents and savings |
| `/<page>.md` | Each page as Markdown, e.g. [`/prices.md`](https://trainer.mprathi.com/prices.md) |
| JSON-LD in each page | schema.org `HealthClub`, `Service`, `Offer`, `FAQPage`, `BreadcrumbList` |

## What's next

See [docs/roadmap.md](docs/roadmap.md): a weekly timetable page, a real booking link, and a short quiz that suggests a package.

## Credits

Illustrations were made with a local image model and re-encoded without metadata. Display font: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (SIL Open Font License).
