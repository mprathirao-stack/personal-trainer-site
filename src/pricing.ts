// The arithmetic behind every "you save" figure on the site. Savings are never typed in by hand:
// they are the drop-in price of everything in a bundle minus the bundle's price.

import { type Bundle, type ClassType, classes, unlimited } from "./content.ts";

export function classById(id: string): ClassType {
  const found = classes.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown class id: ${id}`);
  return found;
}

export function sessionCount(bundle: Bundle): number {
  return bundle.items.reduce((sum, item) => sum + item.count, 0);
}

/** What the sessions in a bundle would cost at drop-in prices. */
export function dropInValue(bundle: Bundle): number {
  return bundle.items.reduce((sum, item) => sum + classById(item.classId).price * item.count, 0);
}

export function saving(bundle: Bundle): number {
  return dropInValue(bundle) - bundle.price;
}

/** Saving as a whole percentage of the drop-in value, rounded down so it never overstates. */
export function savingPercent(bundle: Bundle): number {
  return Math.floor((saving(bundle) / dropInValue(bundle)) * 100);
}

/** Average price of one session in the bundle, to the cent. */
export function perSession(bundle: Bundle): number {
  return Math.round((bundle.price / sessionCount(bundle)) * 100) / 100;
}

export const groupClasses = (): ClassType[] => classes.filter((c) => c.format === "Group class");

/**
 * How many group classes a month make the unlimited membership cheaper than paying drop-in,
 * counting at the cheapest group class price (the most cautious answer).
 */
export function unlimitedBreakEven(): number {
  const cheapest = Math.min(...groupClasses().map((c) => c.price));
  return Math.floor(unlimited.price / cheapest) + 1;
}

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
