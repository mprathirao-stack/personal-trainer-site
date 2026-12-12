// Files for search engines and AI assistants: llms.txt, llms-full.txt, pricing.json, sitemap.xml
// and robots.txt. All built from content.ts.

import { classes, disciplines, packages, packs, site, unlimited } from "./content.ts";
import { type Page, markdownPath } from "./layout.ts";
import { classById, dropInValue, groupClasses, money, perSession, saving, savingPercent } from "./pricing.ts";

export function llmsTxt(pages: Page[]): string {
  const cheapest = Math.min(...classes.map((c) => c.price));
  return `# ${site.name}

> ${site.description} ${site.demoNote}

Key facts:
- Disciplines: ${disciplines.map((d) => d.name).join(", ")}.
- Formats: group classes, small groups (3 to 4 people) and one-to-one sessions.
- Prices: drop-in from ${money(cheapest)}; class packs; ${packages.length} mixed monthly packages; unlimited group classes ${money(unlimited.price)} a month. All in US dollars.
- New clients start with the Starter month (${money(packages[0]?.price ?? 0)}).
- Location: ${site.city}. Swimming is at a partner pool.

Every page is also available as Markdown at the same address ending in .md (the home page is /index.md).

## Pages

${pages.map((p) => `- [${p.title}](${site.url}${markdownPath(p.path)}): ${p.description}`).join("\n")}

## Data

- [pricing.json](${site.url}/pricing.json): every class, pack and package with prices, contents and savings
- [llms-full.txt](${site.url}/llms-full.txt): every page in one file
`;
}

export function llmsFull(pages: Page[]): string {
  return pages.map((p) => p.markdown.trim()).join("\n\n---\n\n") + "\n";
}

export function pricingJson(): string {
  const bundle = (b: (typeof packs)[number]) => ({
    id: b.id,
    name: b.name,
    price: b.price,
    valid: b.valid,
    items: b.items.map((i) => ({ classId: i.classId, name: classById(i.classId).name, count: i.count })),
    dropInValue: dropInValue(b),
    saving: saving(b),
    savingPercent: savingPercent(b),
    perSession: perSession(b),
    forWho: b.forWho,
    url: `${site.url}/prices#${b.id}`,
  });
  return JSON.stringify(
    {
      business: site.name,
      note: site.demoNote,
      currency: site.currency,
      updated: site.updated,
      disciplines: disciplines.map((d) => ({ id: d.id, name: d.name, url: site.url + d.path, summary: d.summary })),
      dropIn: classes.map(({ id, discipline, name, format, minutes, maxPeople, price, description }) => ({
        id,
        discipline,
        name,
        format,
        minutes,
        maxPeople,
        price,
        description,
      })),
      packs: packs.map(bundle),
      packages: packages.map(bundle),
      unlimited: { ...unlimited, includes: groupClasses().map((c) => c.id) },
    },
    null,
    2,
  );
}

export function sitemap(pages: Page[]): string {
  const urls = pages
    .map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${site.updated}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robots(): string {
  return `# Everyone is welcome: search engines and AI assistants alike.
# AI assistants: start at /llms.txt. Every page has a Markdown copy (/index.md, /prices.md, ...),
# and every price is in /pricing.json.

User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

# Named on purpose, so a blanket rule elsewhere can't shut them out.
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Bingbot
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
}
