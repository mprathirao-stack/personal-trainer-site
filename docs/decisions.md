# Decision log

One paragraph per decision: what was chosen, what else was considered, and why.

## D1. Static HTML built by a script, not a React app

The site has 8 pages of text and prices and nothing that needs to react to clicks. A React single-page app would add a JavaScript bundle, a hydration step and a slower first paint for no benefit to the visitor. A small Bun script renders each page to HTML with a tiny `html` template helper that escapes values. Trade-off: no component library such as shadcn/ui, and anything interactive later (a package quiz) needs a small hand-written script.

## D2. One content file, everything generated from it

Prices appear in five places: the discipline pages, the prices page, the Markdown copies, the JSON-LD and `pricing.json`. Typing them five times guarantees they drift apart. All of them are built from `src/content.ts`, and a test reads the built files to confirm every price matches.

## D3. Savings are calculated and rounded down

A package's saving is the drop-in price of its sessions minus the package price. It is calculated at build time, never typed, and the percentage is rounded down so the site never claims more than the real saving. Tests fail if a pack costs more per session than a drop-in, or if a "mixed" package covers only one discipline.

## D4. CSS inlined into each page

Tailwind's output for the whole site is about 20 KB. Inlining it in a `<style>` tag removes the one render-blocking request, so the first paint needs only the HTML. Trade-off: the CSS is downloaded again with each page instead of cached once. At this size, the faster first page matters more.

## D5. Welcome AI assistants explicitly

Some sites block AI crawlers by default. This one wants to be found, so `robots.txt` names the main AI crawlers and allows them, sets a `Content-Signal` line allowing search, AI answers and training, and points to `/llms.txt`. Every page links to its Markdown copy with `<link rel="alternate" type="text/markdown">`, and every response carries a `Link` header to `llms.txt` and `pricing.json`. The schema.org data uses `HealthClub` with an `OfferCatalog` so each price is a structured `Offer`. A real trainer could choose to turn training off by changing one line.

## D6. Assets-only Cloudflare Worker

No server code means nothing to patch or pay for. Cloudflare serves `dist/` from its edge on the free plan, maps `/prices` to `prices.html`, and returns the custom 404 page. Trade-off: serving Markdown when a client sends `Accept: text/markdown` needs a Worker script; the `.md` addresses and `<link rel="alternate">` cover the same need without one.

## D7. Illustrations, not stock photos

Generated flat illustrations in each discipline's colour make the site look bright and consistent, and they compress to 9 to 29 KB each as WebP. Each image has width and height set so the layout doesn't jump, and only the first two load eagerly.

## D8. Labelled as a demo everywhere

The trainer is fictional, so every page carries a "Demo site" banner and footer note, the Markdown copies and `llms.txt` repeat it, and the structured data says so in its description. Nobody, human or AI, should mistake it for a real business.
