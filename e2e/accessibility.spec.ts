import { expect, test } from "@playwright/test";

/* Playwright's own `test`, not the shared fixture, like the privacy page spec:
   the page is plain text, so nothing here needs the cookie choice pre-set. */

test("accessibility statement is available in English and Italian", async ({
  page,
}) => {
  await page.goto("/accessibility");
  await expect(
    page.getByRole("heading", { level: 1, name: "Accessibility statement" }),
  ).toBeVisible();
  await expect(page.getByText("WCAG) 2.2 at Level AA")).toBeVisible();

  await page.goto("/it/accessibility");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Dichiarazione di accessibilità",
    }),
  ).toBeVisible();
});

test("the footer links to the accessibility statement", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Accessibility statement" })
    .first()
    .click();

  await expect(page).toHaveURL(/\/accessibility$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Accessibility statement" }),
  ).toBeVisible();
});

test("the Italian pages declare the Italian language", async ({ page }) => {
  await page.goto("/it/accessibility");

  await expect(page.locator("html")).toHaveAttribute("lang", "it");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  for (const { link, path } of [
    { link: "Accessibility statement", path: /\/accessibility$/ },
    { link: "Privacy policy", path: /\/privacy$/ },
  ]) {
    test(`${link} opens from the More sheet at the top of the page`, async ({
      page,
    }) => {
      await page.goto("/");
      await page.evaluate(() => window.scrollTo(0, 600));
      await page.getByRole("button", { name: "More" }).click();
      await page
        .getByRole("dialog", { name: "Explore" })
        .getByRole("link", { name: link })
        .click();

      await expect(page).toHaveURL(path);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });
  }
});
