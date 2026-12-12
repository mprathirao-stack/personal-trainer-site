// Runs Google Lighthouse (mobile, the stricter setting) on every page of the built site and fails
// if any score drops below the targets. Reports go to lighthouse/ (git-ignored).
//
//   bun run build && bun run lighthouse          (needs Chrome; set CHROME_PATH if it isn't found)
//   bun run lighthouse https://trainer.mprathi.com   to score the live site instead

import { mkdir } from "node:fs/promises";

import { chromium } from "@playwright/test";

import { allPages } from "../src/pages.ts";

const TARGETS = { performance: 95, accessibility: 100, "best-practices": 100, seo: 100 } as const;

const live = process.argv[2];
const port = Number(process.env.LH_PORT ?? 4322);
const base = live ?? `http://localhost:${port}`;
const server = live ? null : Bun.spawn(["bun", "scripts/serve.ts", String(port)], { stdout: "ignore" });
// Wait until the local server answers before the first run.
for (let i = 0; !live && i < 50; i++) {
  const up = await fetch(`${base}/`).then((r) => r.ok).catch(() => false);
  if (up) break;
  await Bun.sleep(100);
}

const chromePath = process.env.CHROME_PATH ?? chromium.executablePath();
await mkdir("lighthouse", { recursive: true });

let failed = false;
try {
  for (const page of allPages()) {
    const name = page.path === "/" ? "home" : page.path.slice(1);
    // Performance scores are noisy on shared CI machines (a cold first run can lose 10+ points),
    // so a page gets up to three runs and keeps the best. A page that is really slow still fails.
    const scores: Record<string, number> = {};
    for (let attempt = 1; attempt <= 3; attempt++) {
      const run = Bun.spawnSync(
        [
          "bun", "x", "lighthouse", `${base}${page.path}`,
          "--quiet", "--output=json", `--output-path=lighthouse/${name}.json`,
          "--only-categories=performance,accessibility,best-practices,seo",
          "--chrome-flags=--headless=new --no-sandbox",
        ],
        { env: { ...process.env, CHROME_PATH: chromePath }, stderr: "pipe" },
      );
      if (run.exitCode !== 0) throw new Error(`Lighthouse failed on ${page.path}:\n${run.stderr.toString()}`);
      const report = await Bun.file(`lighthouse/${name}.json`).json();
      for (const key of Object.keys(TARGETS)) {
        scores[key] = Math.max(scores[key] ?? 0, Math.round(report.categories[key].score * 100));
      }
      if (Object.entries(TARGETS).every(([key, target]) => (scores[key] ?? 0) >= target)) break;
    }
    const line = Object.entries(TARGETS).map(([key, target]) => {
      const score = scores[key] ?? 0;
      if (score < target) failed = true;
      return `${key} ${score}${score < target ? ` (target ${target})` : ""}`;
    });
    console.log(`${page.path.padEnd(16)} ${line.join("  ")}`);
  }
} finally {
  server?.kill();
}

if (failed) {
  console.error("\nSome scores are below target. Open the JSON reports in lighthouse/ for details.");
  process.exit(1);
}
