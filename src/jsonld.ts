// Structured data (schema.org JSON-LD) so search engines and AI assistants can read the business,
// its services and every price without parsing the page.

import { type Bundle, type Discipline, classes, disciplines, faqs, packages, packs, site, unlimited } from "./content.ts";
import { classById } from "./pricing.ts";

const offer = (name: string, price: number, description: string, url: string) => ({
  "@type": "Offer",
  name,
  description,
  url,
  price: price.toFixed(2),
  priceCurrency: site.currency,
});

const bundleOffer = (b: Bundle) =>
  offer(
    b.name,
    b.price,
    `${b.items.map((i) => `${i.count} × ${classById(i.classId).name}`).join(", ")}. Valid ${b.valid}.`,
    `${site.url}/prices#${b.id}`,
  );

export function person() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${site.url}/#ada`,
    name: site.trainer,
    jobTitle: "Personal trainer",
    description: "Fictional personal trainer used for this demo site.",
    knowsAbout: ["Dance fitness", "Weight lifting", "Swimming", "Pilates"],
    url: `${site.url}/about`,
  };
}

export function business() {
  return {
    "@context": "https://schema.org",
    "@type": "HealthClub",
    "@id": `${site.url}/#business`,
    name: site.name,
    description: `${site.description} ${site.demoNote}`,
    url: site.url,
    image: `${site.url}/img/og.png`,
    priceRange: `$${Math.min(...classes.map((c) => c.price))}-$${unlimited.price}`,
    currenciesAccepted: site.currency,
    address: { "@type": "PostalAddress", addressLocality: "Chicago", addressRegion: "IL", addressCountry: "US" },
    areaServed: { "@type": "City", name: "Chicago" },
    employee: { "@id": `${site.url}/#ada` },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Classes, packs and packages",
      itemListElement: [
        ...disciplines.map((d) => ({
          "@type": "OfferCatalog",
          name: `${d.name} drop-in classes`,
          itemListElement: classes
            .filter((c) => c.discipline === d.id)
            .map((c) => offer(c.name, c.price, `${c.format}, ${c.minutes} minutes. ${c.description}`, `${site.url}${d.path}`)),
        })),
        { "@type": "OfferCatalog", name: "Class packs", itemListElement: packs.map(bundleOffer) },
        { "@type": "OfferCatalog", name: "Mixed packages", itemListElement: packages.map(bundleOffer) },
        offer(unlimited.name, unlimited.price, "Every group class, per month.", `${site.url}/prices#${unlimited.id}`),
      ],
    },
  };
}

export function service(d: Discipline) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${d.name} classes`,
    serviceType: d.name,
    description: d.summary,
    url: `${site.url}${d.path}`,
    provider: { "@type": "HealthClub", "@id": `${site.url}/#business`, name: site.name, url: site.url },
    areaServed: { "@type": "City", name: "Chicago" },
    offers: classes
      .filter((c) => c.discipline === d.id)
      .map((c) => offer(c.name, c.price, `${c.format}, ${c.minutes} minutes`, `${site.url}${d.path}`)),
  };
}

export function faq() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbs(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
    ],
  };
}
