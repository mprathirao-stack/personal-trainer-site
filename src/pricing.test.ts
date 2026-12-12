import { describe, expect, test } from "bun:test";

import { type Bundle, classes, disciplines, packages, packs } from "./content.ts";
import {
  classById,
  dropInValue,
  money,
  perSession,
  saving,
  savingPercent,
  sessionCount,
  unlimitedBreakEven,
} from "./pricing.ts";

const sample: Bundle = {
  id: "t",
  name: "Test",
  price: 100,
  valid: "per month",
  forWho: "",
  items: [
    { classId: "dance-cardio", count: 2 }, // 2 × 22
    { classId: "mat-pilates", count: 3 }, // 3 × 24
  ],
};

describe("bundle arithmetic", () => {
  test("drop-in value adds every session at its own price", () => {
    expect(dropInValue(sample)).toBe(116);
    expect(sessionCount(sample)).toBe(5);
  });

  test("saving and percentage come from the drop-in value", () => {
    expect(saving(sample)).toBe(16);
    expect(savingPercent(sample)).toBe(13); // 13.79 rounded down
  });

  test("per-session price keeps cents", () => {
    expect(perSession({ ...sample, price: 99 })).toBe(19.8);
  });

  test("an unknown class id fails loudly", () => {
    expect(() => classById("nope")).toThrow("Unknown class id");
  });

  test("money shows cents only when there are some", () => {
    expect(money(22)).toBe("$22");
    expect(money(19.8)).toBe("$19.80");
  });

  test("unlimited pays off from the 11th group class in a month", () => {
    expect(unlimitedBreakEven()).toBe(11); // 229 / 22 = 10.4, so the 11th class makes it cheaper
  });
});

describe("the price list itself", () => {
  const bundles = [...packs, ...packages];

  test("every bundle names real classes", () => {
    for (const b of bundles) for (const item of b.items) expect(() => classById(item.classId)).not.toThrow();
  });

  test("every bundle is cheaper than paying drop-in", () => {
    for (const b of bundles) expect(saving(b), b.name).toBeGreaterThan(0);
  });

  test("bigger commitments never cost more per session than a drop-in", () => {
    for (const b of packs) {
      const item = b.items[0];
      if (!item) throw new Error(`${b.name} is empty`);
      expect(perSession(b), b.name).toBeLessThan(classById(item.classId).price);
    }
  });

  test("mixed packages really mix: at least two disciplines each", () => {
    for (const p of packages) {
      const kinds = new Set(p.items.map((i) => classById(i.classId).discipline));
      expect(kinds.size, p.name).toBeGreaterThanOrEqual(2);
    }
  });

  test("every discipline has a one-to-one option and appears in a package", () => {
    for (const d of disciplines) {
      const own = classes.filter((c) => c.discipline === d.id);
      expect(own.some((c) => c.format === "One-to-one"), d.name).toBe(true);
      const inPackage = packages.some((p) => p.items.some((i) => classById(i.classId).discipline === d.id));
      expect(inPackage, d.name).toBe(true);
    }
  });

  test("ids are unique", () => {
    const ids = [...classes.map((c) => c.id), ...bundles.map((b) => b.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
