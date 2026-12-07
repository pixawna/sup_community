import { expect, test } from "@playwright/test";

for (const width of [320, 768, 1440]) {
  test(`footer navigation is accessible and usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const footer = page.locator("footer");
    const navigation = footer.getByRole("navigation", { name: "Footer" });
    await navigation.scrollIntoViewIfNeeded();
    await expect(navigation).toBeVisible();

    // Check actual link and text bounds so clipped labels cannot pass just
    // because their containing grid fits inside the viewport.
    const overflowingLinks = await footer.locator("a").evaluateAll((links) => {
      return links.filter((link) => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return [link.getBoundingClientRect(), ...range.getClientRects()].some(
          (bounds) => bounds.left < 0 || bounds.right > window.innerWidth,
        );
      }).map((link) => link.textContent);
    });
    expect(overflowingLinks).toEqual([]);

    const workflows = navigation.getByRole("link", { name: "Workflows", exact: true });
    await workflows.focus();
    await expect(workflows).toBeFocused();
    await workflows.click();
    await expect(page).toHaveURL("/workflows");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Run platform workflows");
    await expect(page.getByRole("navigation", { name: "Footer" })).toBeVisible();
  });
}
