import { expect, test, type Page } from "@playwright/test";

async function openPlayground(page: Page, route = "/playground") {
  await page.goto(route);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function expectContainedHero(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(page.viewportSize()!.width + 1);

  // The shell clips overflow, so document width alone misses overflowing grid
  // children. Check descendants and text ranges against their actual parents.
  const overflow = await page.locator(".hero-shell").evaluate((shell) => {
    const failures: string[] = [];
    for (const element of [shell, ...shell.querySelectorAll("*")]) {
      const bounds = element.getBoundingClientRect();
      if (element.scrollWidth > element.clientWidth + 1) {
        failures.push(`${element.tagName}: scroll width`);
      }
      if (element !== shell) {
        const parentElement = element.parentElement!;
        const parent = parentElement.getBoundingClientRect();
        const style = getComputedStyle(parentElement);
        const contentLeft = parent.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth);
        const contentRight = parent.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        if (bounds.left < contentLeft - 1 || bounds.right > contentRight + 1 ||
            bounds.top < parent.top - 1 || bounds.bottom > parent.bottom + 1) {
          failures.push(`${element.tagName}: outside parent`);
        }
      }
      for (const node of element.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.left < bounds.left - 1 || rect.right > bounds.right + 1) {
            failures.push(`${element.tagName}: clipped text`);
          }
        }
      }
    }
    return failures;
  });
  expect(overflow).toEqual([]);
}

for (const width of [375, 320]) {
  test(`hero and menu remain usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await openPlayground(page);
    await expectContainedHero(page);

    const header = page.locator("header");
    const desktopAction = header.getByRole("link", { name: "Try superplane now", includeHidden: true }).first();
    await expect(desktopAction).toBeHidden();
    const menu = header.getByRole("button", { name: "Open menu" });
    const menuBounds = await menu.boundingBox();
    expect(menuBounds!.x + menuBounds!.width).toBeLessThanOrEqual(width);
    await menu.click();
    await expect(header.getByRole("link", { name: "Try superplane now", includeHidden: true }).last()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await header.getByRole("button", { name: "Close menu" }).click();

    const hero = page.getByRole("region");
    const workflows = hero.getByRole("link", { name: "Explore workflows" });
    const docs = hero.getByRole("link", { name: "Read the docs" });
    const primaryBounds = (await workflows.boundingBox())!;
    const secondaryBounds = (await docs.boundingBox())!;
    expect(secondaryBounds.y).toBeGreaterThanOrEqual(primaryBounds.y + primaryBounds.height);
    for (const row of await hero.getByRole("listitem").all()) {
      const text = (await row.locator(":scope > div").boundingBox())!;
      const status = (await row.locator(":scope > span").boundingBox())!;
      expect(status.y).toBeGreaterThanOrEqual(text.y + text.height);
    }
    await workflows.focus();
    await expect(workflows).toBeFocused();
    await docs.focus();
    await expect(docs).toBeFocused();
    await expect(docs).toHaveAttribute("href", "https://docs.superplane.com/");
    await expect(docs).toHaveAttribute("target", "_blank");
    await expect(docs).toHaveAttribute("rel", "noopener noreferrer");
    // Context routing also intercepts the new tab's initial request.
    await page.context().route("https://docs.superplane.com/**", (route) => route.fulfill({ body: "Docs" }));
    const popupPromise = page.waitForEvent("popup");
    await docs.click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL("https://docs.superplane.com/");
    await popup.close();
    await workflows.click();
    await expect(page).toHaveURL("/workflows");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Run platform workflows");

    if (width === 320) {
      await openPlayground(page, "/playgrounds");
      await expectContainedHero(page);
    }
  });
}

test("desktop retains the two-column hero and action row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPlayground(page);
  await expectContainedHero(page);
  const columns = page.locator(".hero-shell > div");
  const left = (await columns.nth(0).boundingBox())!;
  const right = (await columns.nth(1).boundingBox())!;
  expect(Math.abs(left.y - right.y)).toBeLessThanOrEqual(1);
  expect(right.x).toBeGreaterThanOrEqual(left.x + left.width - 1);
  const hero = page.getByRole("region");
  const primary = (await hero.getByRole("link", { name: "Explore workflows" }).boundingBox())!;
  const secondary = (await hero.getByRole("link", { name: "Read the docs" }).boundingBox())!;
  expect(Math.abs(primary.y - secondary.y)).toBeLessThanOrEqual(1);
  expect(secondary.x).toBeGreaterThan(primary.x + primary.width);
  await expect(page.locator("h1")).toHaveCSS("font-size", "86.4px");
  await expect(page.locator("header").getByRole("link", { name: "Try superplane now" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
  for (const row of await hero.getByRole("listitem").all()) {
    const text = (await row.locator("p").first().boundingBox())!;
    const status = (await row.locator(":scope > span").boundingBox())!;
    expect(Math.abs(text.y - status.y)).toBeLessThanOrEqual(1);
    expect(status.x).toBeGreaterThan(text.x + text.width);
  }

  await page.setViewportSize({ width: 768, height: 1000 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const headerActions = page.locator("header").getByRole("link", { name: "Try superplane now", includeHidden: true });
  await expect(headerActions.first()).toBeVisible();
  await expect(headerActions.last()).toBeHidden();
});
