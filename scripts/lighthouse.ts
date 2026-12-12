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
await Bun.sleep(live ? 0 : 500);

const chromePath = process.env.CHROME_PATH ?? chromium.executablePath();
await mkdir("lighthouse", { recursive: true });

let failed = false;
try {
  for (const page of allPages()) {
    const name = page.path === "/" ? "home" : page.path.slice(1);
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
    const scores = Object.entries(TARGETS).map(([key, target]) => {
      const score = Math.round(report.categories[key].score * 100);
      if (score < target) failed = true;
      return `${key} ${score}${score < target ? ` (target ${target})` : ""}`;
    });
    console.log(`${page.path.padEnd(16)} ${scores.join("  ")}`);
  }
} finally {
  server?.kill();
}

if (failed) {
  console.error("\nSome scores are below target. Open the JSON reports in lighthouse/ for details.");
  process.exit(1);
}
