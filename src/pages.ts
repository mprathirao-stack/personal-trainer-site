// Every page on the site, built from content.ts. Each page carries its HTML body, a Markdown
// copy for AI assistants and its structured data (JSON-LD).

import {
  type Bundle,
  type ClassType,
  type Discipline,
  classes,
  disciplines,
  faqs,
  packages,
  packs,
  site,
  unlimited,
} from "./content.ts";
import { html, type Html } from "./html.ts";
import { colorClasses, type Page } from "./layout.ts";
import * as md from "./markdown.ts";
import * as ld from "./jsonld.ts";
import {
  classById,
  dropInValue,
  groupClasses,
  money,
  perSession,
  saving,
  savingPercent,
  unlimitedBreakEven,
} from "./pricing.ts";

const disciplineOf = (c: ClassType): Discipline => {
  const d = disciplines.find((x) => x.id === c.discipline);
  if (!d) throw new Error(`No discipline ${c.discipline}`);
  return d;
};

const fromPrice = (d: Discipline): number => Math.min(...classes.filter((c) => c.discipline === d.id).map((c) => c.price));

const imageAlt: Record<Discipline["id"], string> = {
  dance: "Illustration of a woman dancing mid-jump",
  strength: "Illustration of a woman lifting a barbell",
  swim: "Illustration of a woman swimming freestyle",
  pilates: "Illustration of a woman doing a Pilates side plank",
};

function illustration(d: Discipline, cls: string, eager = false): Html {
  return html`<img src="${`/img/${d.id}-800.webp`}" srcset="${`/img/${d.id}-480.webp 480w, /img/${d.id}-800.webp 800w`}"
    sizes="(min-width: 1024px) 400px, 90vw" width="800" height="800" alt="${imageAlt[d.id]}"
    class="${cls}" ${eager ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async">`;
}

function button(href: string, label: string, kind: "dark" | "light" = "dark"): Html {
  const style =
    kind === "dark"
      ? "bg-ink text-cream hover:bg-ink/85"
      : "border-2 border-ink bg-cream text-ink hover:bg-sun";
  return html`<a href="${href}" class="${`inline-block rounded-full px-6 py-3 font-bold ${style}`}">${label}</a>`;
}

function sectionTitle(title: string, intro?: string): Html {
  return html`<div class="max-w-2xl">
    <h2 class="text-4xl font-extrabold md:text-5xl">${title}</h2>
    ${intro ? html`<p class="mt-3 text-lg">${intro}</p>` : ""}
  </div>`;
}

function dot(d: Discipline): Html {
  return html`<span aria-hidden="true" class="${`inline-block size-3 shrink-0 rounded-full border border-ink ${colorClasses[d.color].bg}`}"></span>`;
}

function classTable(list: ClassType[], caption: string): Html {
  return html`<div class="sticker overflow-x-auto rounded-3xl border-2 border-ink bg-white" role="region" aria-label="${caption}" tabindex="0">
    <table class="w-full min-w-[36rem] text-left">
      <caption class="sr-only">${caption}</caption>
      <thead class="border-b-2 border-ink bg-sun font-display">
        <tr><th scope="col" class="px-4 py-3">Class</th><th scope="col" class="px-4 py-3">Format</th>
        <th scope="col" class="px-4 py-3">Length</th><th scope="col" class="px-4 py-3">Up to</th>
        <th scope="col" class="px-4 py-3 text-right">Drop-in</th></tr>
      </thead>
      <tbody>
        ${list.map(
          (c) => html`<tr class="border-b border-ink/15 last:border-0">
            <th scope="row" class="px-4 py-3 font-semibold"><span class="flex items-center gap-2">${dot(disciplineOf(c))}${c.name}</span>
              <span class="block text-sm font-normal text-ink/75">${c.description}</span></th>
            <td class="px-4 py-3">${c.format}</td>
            <td class="px-4 py-3">${c.minutes} min</td>
            <td class="px-4 py-3">${c.maxPeople === 1 ? "Just you" : `${c.maxPeople} people`}</td>
            <td class="px-4 py-3 text-right font-display text-xl font-bold">${money(c.price)}</td>
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}

const cardColors = ["bg-dance-soft", "bg-swim-soft", "bg-strength-soft", "bg-pilates-soft"];

function bundleCard(b: Bundle, i: number): Html {
  return html`<article class="${`sticker flex flex-col rounded-3xl border-2 border-ink p-6 ${cardColors[i % cardColors.length]}`}" id="${b.id}">
    <div class="flex items-start justify-between gap-3">
      <h3 class="text-2xl font-extrabold">${b.name}</h3>
      ${b.badge ? html`<span class="shrink-0 rounded-full border-2 border-ink bg-sun px-3 py-0.5 text-sm font-bold">${b.badge}</span>` : ""}
    </div>
    <p class="mt-3"><span class="font-display text-5xl font-extrabold">${money(b.price)}</span>
      <span class="font-semibold"> ${b.valid === "per month" ? "a month" : `· ${b.valid}`}</span></p>
    <p class="mt-2">${b.forWho}</p>
    <ul class="mt-4 space-y-2 border-t-2 border-dashed border-ink/30 pt-4">
      ${b.items.map((item) => {
        const c = classById(item.classId);
        return html`<li class="flex items-center gap-2">${dot(disciplineOf(c))}<span><strong>${item.count} ×</strong> ${c.name}</span></li>`;
      })}
    </ul>
    <p class="mt-auto pt-5 text-sm">Worth ${money(dropInValue(b))} at drop-in prices.
      <strong class="rounded bg-lime px-1.5 py-0.5">You save ${money(saving(b))} (${savingPercent(b)}%)</strong>
      · ${money(perSession(b))} a session</p>
  </article>`;
}

function unlimitedCard(): Html {
  return html`<article id="${unlimited.id}" class="sticker hero-gradient rounded-3xl border-2 border-ink p-8">
    <div class="max-w-xl rounded-2xl bg-cream/90 p-6">
      <h3 class="text-3xl font-extrabold">${unlimited.name}</h3>
      <p class="mt-2"><span class="font-display text-5xl font-extrabold">${money(unlimited.price)}</span> <span class="font-semibold">a month</span></p>
      <p class="mt-2">Every group class: ${groupClasses().map((c) => c.name).join(", ")}. Small groups and one-to-one sessions are not included.</p>
      <p class="mt-2 font-semibold">It costs less than drop-in prices from your ${unlimitedBreakEven()}th group class in a month. ${unlimited.forWho}</p>
    </div>
  </article>`;
}

function faqList(): Html {
  return html`<div class="space-y-3">
    ${faqs.map(
      (f) => html`<details class="group rounded-2xl border-2 border-ink bg-white p-5">
        <summary class="flex items-center justify-between gap-4 font-display text-xl font-bold">${f.q}
          <span aria-hidden="true" class="text-2xl transition-transform group-open:rotate-45">+</span></summary>
        <p class="mt-3">${f.a}</p>
      </details>`,
    )}
  </div>`;
}

const container = "mx-auto max-w-6xl px-4";

// ---------------------------------------------------------------- pages

function home(): Page {
  const featured = packages.filter((p) => ["starter-month", "all-four", "land-and-water"].includes(p.id));
  const body = html`
  <section class="hero-gradient border-b-2 border-ink">
    <div class="${`${container} grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]`}">
      <div>
        <p class="inline-block rounded-full border-2 border-ink bg-cream px-4 py-1 font-bold">Personal trainer in ${site.city}</p>
        <h1 class="mt-5 text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">Dance, weight lifting, swimming and Pilates with Ada</h1>
        <p class="mt-6 max-w-xl text-lg font-medium sm:text-xl">Group classes, small groups and one-to-one sessions in all four. New clients start with a Starter month: an assessment and five classes for ${money(packages[0]?.price ?? 0)}.</p>
        <div class="mt-8 flex flex-wrap gap-3">${button("/prices", "See all prices")} ${button("/book", "Book a first session", "light")}</div>
      </div>
      <ul class="grid grid-cols-2 gap-4" aria-label="The four disciplines">
        ${disciplines.map(
          (d, i) => html`<li><a href="${d.path}" class="${`wiggle sticker block overflow-hidden rounded-3xl border-2 border-ink ${colorClasses[d.color].bg}`}">
            ${illustration(d, "aspect-square w-full object-cover", i < 2)}
            <span class="block border-t-2 border-ink bg-cream px-4 py-2 font-display text-lg font-bold">${d.name}</span></a></li>`,
        )}
      </ul>
    </div>
  </section>

  <section class="${`${container} py-20`}" aria-labelledby="ways">
    <h2 id="ways" class="text-4xl font-extrabold md:text-5xl">Four ways to train</h2>
    <div class="mt-10 grid gap-6 md:grid-cols-2">
      ${disciplines.map(
        (d) => html`<article class="${`sticker flex flex-col rounded-3xl border-2 border-ink p-7 ${colorClasses[d.color].soft}`}">
          <div class="flex items-center justify-between gap-4">
            <h3 class="text-3xl font-extrabold">${d.name}</h3>
            <span class="${`rounded-full border-2 border-ink px-3 py-1 font-bold ${colorClasses[d.color].bg}`}">From ${money(fromPrice(d))}</span>
          </div>
          <p class="mt-3 text-lg">${d.summary}</p>
          <ul class="mt-4 flex flex-wrap gap-2">${classes
            .filter((c) => c.discipline === d.id)
            .map((c) => html`<li class="rounded-full border border-ink/40 bg-white px-3 py-1 text-sm">${c.name}</li>`)}</ul>
          <a class="mt-6 font-bold underline decoration-2 underline-offset-4" href="${d.path}">More about ${d.name.toLowerCase()} classes</a>
        </article>`,
      )}
    </div>
  </section>

  <section class="border-y-2 border-ink bg-white py-20" aria-labelledby="mixes">
    <div class="${container}">
      <h2 id="mixes" class="text-4xl font-extrabold md:text-5xl">Packages that mix disciplines</h2>
      <p class="mt-3 max-w-2xl text-lg">Each package lists exactly what is inside and what it would cost at drop-in prices.</p>
      <div class="mt-10 grid gap-6 lg:grid-cols-3">${featured.map(bundleCard)}</div>
      <div class="mt-10">${button("/prices", "All packages, packs and drop-in prices")}</div>
    </div>
  </section>

  <section class="${`${container} py-20`}" aria-labelledby="how">
    <h2 id="how" class="text-4xl font-extrabold md:text-5xl">How to start</h2>
    <ol class="mt-10 grid gap-6 md:grid-cols-3">
      ${[
        ["Book a Starter month", "It covers your first month: one assessment and five classes across three disciplines."],
        ["Meet Ada one-to-one", "She checks how you move, asks about injuries and goals, and suggests where to begin."],
        ["Pick what fits", "After a month, choose a package, a class pack or the unlimited membership."],
      ].map(
        ([title, text], i) => html`<li class="sticker rounded-3xl border-2 border-ink bg-white p-6">
          <span class="${`grid size-12 place-items-center rounded-full border-2 border-ink font-display text-2xl font-extrabold ${["bg-dance", "bg-swim", "bg-pilates"][i]}`}">${i + 1}</span>
          <h3 class="mt-4 text-2xl font-bold">${title}</h3><p class="mt-2">${text}</p></li>`,
      )}
    </ol>
  </section>

  <section class="${`${container} pb-8`}" aria-labelledby="faq">
    <h2 id="faq" class="text-4xl font-extrabold md:text-5xl">Questions</h2>
    <div class="mt-8">${faqList()}</div>
  </section>`;

  return {
    path: "/",
    title: `${site.name}: dance, weight lifting, swimming and Pilates in Chicago`,
    description: site.description,
    body,
    markdown: md.home(),
    jsonLd: [ld.business(), ld.faq()],
  };
}

function disciplinePage(d: Discipline): Page {
  const own = classes.filter((c) => c.discipline === d.id);
  const touches = (b: Bundle) => b.items.some((i) => classById(i.classId).discipline === d.id);
  const ownPacks = packs.filter(touches);
  const ownPackages = packages.filter(touches);
  const c = colorClasses[d.color];
  const body = html`
  <section class="${`border-b-2 border-ink ${c.bg}`}">
    <div class="${`${container} grid items-center gap-10 py-14 md:grid-cols-[1.2fr_1fr]`}">
      <div>
        <nav aria-label="Breadcrumb" class="text-sm font-semibold"><a class="underline" href="/">Home</a> / ${d.name}</nav>
        <h1 class="mt-4 text-5xl font-extrabold sm:text-7xl">${d.name} classes with Ada</h1>
        <p class="mt-5 max-w-xl text-xl font-medium">${d.summary}</p>
        <p class="mt-4 font-display text-2xl font-bold">From ${money(fromPrice(d))} a session</p>
        <div class="mt-6 flex flex-wrap gap-3">${button("/book", "Book a session")} ${button("#prices", "See prices", "light")}</div>
      </div>
      ${illustration(d, "sticker aspect-square w-full max-w-md justify-self-center rounded-3xl border-2 border-ink object-cover", true)}
    </div>
  </section>

  <section class="${`${container} grid gap-10 py-16 lg:grid-cols-[1.4fr_1fr]`}">
    <div class="space-y-4 text-lg">${d.body.map((p) => html`<p>${p}</p>`)}</div>
    <div class="space-y-6">
      <div class="${`sticker rounded-3xl border-2 border-ink p-6 ${c.soft}`}">
        <h2 class="text-2xl font-bold">Good for</h2>
        <ul class="mt-3 list-disc space-y-1 pl-5">${d.goodFor.map((x) => html`<li>${x}</li>`)}</ul>
      </div>
      <div class="sticker rounded-3xl border-2 border-ink bg-white p-6">
        <h2 class="text-2xl font-bold">What to bring</h2>
        <ul class="mt-3 list-disc space-y-1 pl-5">${d.bring.map((x) => html`<li>${x}</li>`)}</ul>
      </div>
    </div>
  </section>

  <section id="prices" class="${`${container} scroll-mt-24 py-8`}">
    ${sectionTitle(`${d.name} prices`, "Drop-in prices for one session. Packs and packages below bring the price down.")}
    <div class="mt-8">${classTable(own, `${d.name} classes and drop-in prices`)}</div>
    ${ownPacks.length ? html`<h2 class="mt-14 text-3xl font-extrabold">Class packs</h2><div class="mt-6 grid gap-6 md:grid-cols-2">${ownPacks.map(bundleCard)}</div>` : ""}
    <h2 class="mt-14 text-3xl font-extrabold">Packages that include ${d.name.toLowerCase()}</h2>
    <div class="mt-6 grid gap-6 lg:grid-cols-3">${ownPackages.map(bundleCard)}</div>
  </section>`;

  return {
    path: d.path,
    title: `${d.name} classes in Chicago | ${site.name}`,
    description: `${d.summary} Drop-in classes from ${money(fromPrice(d))}, plus packs and mixed packages.`,
    body,
    markdown: md.discipline(d),
    jsonLd: [ld.service(d), ld.breadcrumbs(d.name, d.path)],
  };
}

function prices(): Page {
  const body = html`
  <section class="hero-gradient border-b-2 border-ink">
    <div class="${`${container} py-16`}">
      <h1 class="text-5xl font-extrabold sm:text-7xl">Prices</h1>
      <p class="mt-4 max-w-2xl text-xl font-medium">Drop-in classes, class packs, packages that mix disciplines, and an unlimited membership. All prices are in US dollars and are samples.</p>
      <nav aria-label="On this page" class="mt-8 flex flex-wrap gap-3">
        ${[
          ["#drop-in", "Drop-in classes"],
          ["#packs", "Class packs"],
          ["#packages", "Mixed packages"],
          ["#unlimited", "Unlimited"],
        ].map(([href, label]) => html`<a class="rounded-full border-2 border-ink bg-cream px-4 py-2 font-bold hover:bg-sun" href="${href}">${label}</a>`)}
      </nav>
    </div>
  </section>

  <section id="drop-in" class="${`${container} scroll-mt-24 py-16`}">
    ${sectionTitle("Drop-in classes", "Pay for one session at a time.")}
    <div class="mt-8 space-y-10">
      ${disciplines.map(
        (d) => html`<div><h3 class="mb-4 flex items-center gap-3 text-2xl font-bold">${dot(d)}<a class="hover:underline" href="${d.path}">${d.name}</a></h3>
          ${classTable(classes.filter((c) => c.discipline === d.id), `${d.name} drop-in prices`)}</div>`,
      )}
    </div>
  </section>

  <section id="packs" class="${`${container} scroll-mt-24 py-16`}">
    ${sectionTitle("Class packs", "Several sessions of one class, at a lower price per session.")}
    <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">${packs.map(bundleCard)}</div>
  </section>

  <section id="packages" class="${`${container} scroll-mt-24 py-16`}">
    ${sectionTitle("Mixed packages", "Monthly bundles across two or more disciplines.")}
    <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">${packages.map(bundleCard)}</div>
  </section>

  <section id="unlimited" class="${`${container} scroll-mt-24 py-16`}">
    ${unlimitedCard()}
    <p class="mt-8 max-w-2xl text-sm">How the savings are worked out: the drop-in price of every session in a pack or package, minus its price. Percentages are rounded down.</p>
  </section>`;

  return {
    path: "/prices",
    title: `Prices for classes, packs and packages | ${site.name}`,
    description: `Every price for Ada's dance, weight lifting, swimming and Pilates sessions: drop-in from ${money(Math.min(...classes.map((c) => c.price)))}, class packs, mixed packages and unlimited group classes for ${money(unlimited.price)} a month.`,
    body,
    markdown: md.prices(),
    jsonLd: [ld.business(), ld.breadcrumbs("Prices", "/prices")],
  };
}

function about(): Page {
  const body = html`
  <section class="${`${container} grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]`}">
    <div>
      <h1 class="text-5xl font-extrabold sm:text-7xl">About Ada</h1>
      <div class="mt-6 space-y-4 text-lg">
        <p>Ada grew up dancing, swam for her school team and found weight lifting and Pilates in her twenties, when a back injury stopped her dancing for a year. Lifting made her strong again and Pilates taught her how to move without pain.</p>
        <p>She now teaches all four because they fit together: lifting builds strength, Pilates builds control, swimming builds fitness without strain on the joints, and dance is the part people look forward to.</p>
        <p>Most of her clients are adults who do not think of themselves as sporty. Classes are small, every exercise has an easier version, and nobody is shouted at.</p>
      </div>
    </div>
    <div class="sticker rounded-3xl border-2 border-ink bg-pilates-soft p-7">
      <h2 class="text-2xl font-bold">Qualifications (sample)</h2>
      <ul class="mt-4 space-y-3">
        ${[
          "Certified personal trainer",
          "Mat and reformer Pilates instructor",
          "Adult swim instructor and lifeguard",
          "Dance fitness instructor",
          "First aid and CPR",
        ].map((q, i) => html`<li class="flex items-center gap-3">${dot(disciplines[i % 4] as Discipline)}${q}</li>`)}
      </ul>
    </div>
  </section>
  <section class="${`${container} grid gap-6 md:grid-cols-4`}">
    ${disciplines.map(
      (d) => html`<a href="${d.path}" class="${`wiggle sticker block overflow-hidden rounded-3xl border-2 border-ink ${colorClasses[d.color].bg}`}">
        ${illustration(d, "aspect-square w-full object-cover")}
        <span class="block border-t-2 border-ink bg-cream px-4 py-2 font-display text-lg font-bold">${d.name}</span></a>`,
    )}
  </section>`;
  return {
    path: "/about",
    title: `About Ada, personal trainer | ${site.name}`,
    description: "Ada teaches dance, weight lifting, swimming and Pilates in Chicago. Her background, her approach and her qualifications.",
    body,
    markdown: md.about(),
    jsonLd: [ld.person(), ld.breadcrumbs("About Ada", "/about")],
  };
}

function book(): Page {
  const body = html`
  <section class="hero-gradient border-b-2 border-ink">
    <div class="${`${container} py-16`}">
      <h1 class="text-5xl font-extrabold sm:text-7xl">Book a session</h1>
      <p class="mt-4 max-w-2xl text-xl font-medium">New clients start with the Starter month (${money(packages[0]?.price ?? 0)}). Returning clients can book any class, pack or package.</p>
    </div>
  </section>
  <section class="${`${container} grid gap-10 py-16 lg:grid-cols-2`}">
    <div class="sticker rounded-3xl border-2 border-ink bg-white p-7">
      <h2 class="text-3xl font-extrabold">How booking works</h2>
      <ol class="mt-5 list-decimal space-y-3 pl-6 text-lg">
        <li>Choose a class, pack or package on the <a class="font-bold underline" href="/prices">prices page</a>.</li>
        <li>Pick a time. Group classes run mornings and evenings on weekdays and Saturday mornings.</li>
        <li>Pay online. Packs and packages start on the day of your first session.</li>
        <li>You get the studio or pool address and what to bring by email.</li>
      </ol>
    </div>
    <div class="sticker rounded-3xl border-2 border-ink bg-sun p-7" id="demo">
      <h2 class="text-3xl font-extrabold">Booking is not live</h2>
      <p class="mt-4 text-lg">${site.demoNote} A real version would link to a booking tool here.</p>
    </div>
  </section>
  <section class="${container}">
    <h2 class="text-4xl font-extrabold">Questions</h2>
    <div class="mt-8">${faqList()}</div>
  </section>`;
  return {
    path: "/book",
    title: `Book a session | ${site.name}`,
    description: "How to book dance, weight lifting, swimming and Pilates sessions with Ada, the cancellation policy and common questions.",
    body,
    markdown: md.book(),
    jsonLd: [ld.faq(), ld.breadcrumbs("Book a session", "/book")],
  };
}

export function notFound(): Page {
  return {
    path: "/404",
    title: `Page not found | ${site.name}`,
    description: "This page does not exist.",
    body: html`<section class="${`${container} py-24 text-center`}">
      <h1 class="text-6xl font-extrabold">Page not found</h1>
      <p class="mt-4 text-lg">Try one of these instead.</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">${disciplines.map((d) => button(d.path, d.name, "light"))} ${button("/prices", "Prices")}</div>
    </section>`,
    markdown: "# Page not found\n\nSee /llms.txt for every page on this site.\n",
    jsonLd: [],
  };
}

export function allPages(): Page[] {
  return [home(), ...disciplines.map(disciplinePage), prices(), about(), book()];
}
