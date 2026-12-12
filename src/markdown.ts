// Markdown copies of every page, for AI assistants and anything that reads text rather than HTML.
// Built from the same content as the HTML, so prices always match.

import {
  type Bundle,
  type Discipline,
  classes,
  disciplines,
  faqs,
  packages,
  packs,
  site,
  unlimited,
} from "./content.ts";
import { classById, dropInValue, groupClasses, money, perSession, saving, savingPercent, unlimitedBreakEven } from "./pricing.ts";

const header = (title: string, path: string) =>
  `# ${title}\n\n> ${site.demoNote}\n\nURL: ${site.url}${path}\nUpdated: ${site.updated}\n\n`;

function classTable(list = classes): string {
  const rows = list.map(
    (c) => `| ${c.name} | ${c.format} | ${c.minutes} min | ${c.maxPeople === 1 ? "1" : c.maxPeople} | ${money(c.price)} |`,
  );
  return ["| Class | Format | Length | Max people | Drop-in price |", "|---|---|---|---|---|", ...rows].join("\n");
}

export function bundle(b: Bundle): string {
  const items = b.items.map((i) => `${i.count} × ${classById(i.classId).name}`).join(", ");
  return `### ${b.name}${b.badge ? ` (${b.badge})` : ""}\n\n- Price: ${money(b.price)} (${b.valid})\n- Includes: ${items}\n- Worth ${money(dropInValue(b))} at drop-in prices; saves ${money(saving(b))} (${savingPercent(b)}%); ${money(perSession(b))} per session\n- Good if: ${b.forWho}\n`;
}

function unlimitedText(): string {
  return `### ${unlimited.name}\n\n- Price: ${money(unlimited.price)} per month\n- Includes: every group class (${groupClasses().map((c) => c.name).join(", ")}); not small groups or one-to-one sessions\n- Cheaper than drop-in from the ${unlimitedBreakEven()}th group class in a month\n- Good if: ${unlimited.forWho}\n`;
}

function faqText(): string {
  return faqs.map((f) => `### ${f.q}\n\n${f.a}\n`).join("\n");
}

export function home(): string {
  return (
    header(`${site.name}: personal trainer in ${site.city}`, "/") +
    `${site.description}\n\n## Disciplines\n\n` +
    disciplines
      .map((d) => `- [${d.name}](${site.url}${d.path}): ${d.summary} From ${money(Math.min(...classes.filter((c) => c.discipline === d.id).map((c) => c.price)))}.`)
      .join("\n") +
    `\n\n## Packages that mix disciplines\n\n${packages.map(bundle).join("\n")}\nFull price list: ${site.url}/prices\n\n## How to start\n\n1. Book a Starter month: one assessment and five classes across three disciplines.\n2. Meet Ada one-to-one for the assessment.\n3. After a month, choose a package, a class pack or the unlimited membership.\n\n## Questions\n\n${faqText()}`
  );
}

export function discipline(d: Discipline): string {
  const touches = (b: Bundle) => b.items.some((i) => classById(i.classId).discipline === d.id);
  const own = classes.filter((c) => c.discipline === d.id);
  return (
    header(`${d.name} classes with Ada`, d.path) +
    `${d.summary}\n\n${d.body.join("\n\n")}\n\n## Good for\n\n${d.goodFor.map((x) => `- ${x}`).join("\n")}\n\n## What to bring\n\n${d.bring.map((x) => `- ${x}`).join("\n")}\n\n## Classes and drop-in prices\n\n${classTable(own)}\n\n${own.map((c) => `- **${c.name}**: ${c.description}`).join("\n")}\n\n## Class packs\n\n${packs.filter(touches).map(bundle).join("\n") || "None.\n"}\n## Packages that include ${d.name.toLowerCase()}\n\n${packages.filter(touches).map(bundle).join("\n")}`
  );
}

export function prices(): string {
  return (
    header("Prices", "/prices") +
    `All prices are in US dollars and are samples. Savings are the drop-in price of every session in a bundle minus its price; percentages are rounded down. The same data as JSON: ${site.url}/pricing.json\n\n## Drop-in classes\n\n` +
    disciplines.map((d) => `### ${d.name}\n\n${classTable(classes.filter((c) => c.discipline === d.id))}\n`).join("\n") +
    `\n## Class packs\n\n${packs.map(bundle).join("\n")}\n## Mixed packages\n\n${packages.map(bundle).join("\n")}\n## Unlimited\n\n${unlimitedText()}`
  );
}

export function about(): string {
  return (
    header("About Ada", "/about") +
    "Ada grew up dancing, swam for her school team and found weight lifting and Pilates in her twenties, when a back injury stopped her dancing for a year.\n\nShe teaches all four because they fit together: lifting builds strength, Pilates builds control, swimming builds fitness without strain on the joints, and dance is the part people look forward to.\n\nMost of her clients are adults who do not think of themselves as sporty. Classes are small and every exercise has an easier version.\n\n## Qualifications (sample)\n\n- Certified personal trainer\n- Mat and reformer Pilates instructor\n- Adult swim instructor and lifeguard\n- Dance fitness instructor\n- First aid and CPR\n"
  );
}

export function book(): string {
  return (
    header("Book a session", "/book") +
    `New clients start with the Starter month (${money(packages[0]?.price ?? 0)}).\n\n## How booking works\n\n1. Choose a class, pack or package on the prices page: ${site.url}/prices\n2. Pick a time. Group classes run mornings and evenings on weekdays and Saturday mornings.\n3. Pay online. Packs and packages start on the day of your first session.\n4. You get the studio or pool address and what to bring by email.\n\nBooking is not live on this demo site.\n\n## Questions\n\n${faqText()}`
  );
}
