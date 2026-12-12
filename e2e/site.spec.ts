import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = ["/", "/dance", "/weight-lifting", "/swimming", "/pilates", "/prices", "/about", "/book"];

for (const path of paths) {
  test(`${path} loads with no errors and no accessibility violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("a visitor can go from the home page to a package on the prices page", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByText("Menu", { exact: true }).click();
  }
  await page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).getByRole("link", { name: "Prices" }).click();
  await expect(page).toHaveURL(/\/prices$/);
  await page.getByRole("link", { name: "Mixed packages" }).click();
  await expect(page.locator("#all-four")).toBeInViewport();
  await expect(page.locator("#all-four")).toContainText("You save $33");
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("AI files are served as text", async ({ request }) => {
  const md = await request.get("/prices.md");
  expect(md.headers()["content-type"]).toContain("text/markdown");
  expect(await md.text()).toContain("# Prices");
  const json = await (await request.get("/pricing.json")).json();
  expect(json.packages.length).toBeGreaterThan(0);
});
