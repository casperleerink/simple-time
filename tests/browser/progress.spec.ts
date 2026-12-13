import type { Locator, Page } from "@playwright/test";
import { box, expect, sides, stopClock, test } from "./play";

const card = (page: Page) => page.locator('[data-part="card"]', { hasText: "Busy and empty" }).first();
const bar = (page: Page, name: string) => page.getByRole("progressbar", { name });
const spinner = (page: Page) => page.getByRole("status", { name: "Exporting" });
const fill = (progress: Locator) => progress.locator('[data-part="fill"]');
/** How much of the bar is filled, from its start. */
const filled = async (progress: Locator) => {
  const [lit, track] = [await box(fill(progress)), await box(progress.locator('[data-slot="progress-track"]'))];
  return (lit.x + lit.width - track.x) / track.width;
};

test("a bar fills as its task goes on and says how far it is, and a spinner is there only while the task runs", async ({ page }) => {
  await stopClock(page);
  await expect(spinner(page)).toHaveCount(0);
  expect(await filled(bar(page, "Export"))).toBe(0);
  await card(page).getByRole("button", { name: "Export", exact: true }).click();
  await expect(spinner(page)).toBeVisible();
  await page.clock.runFor(900);
  await expect(bar(page, "Export")).toHaveAttribute("aria-valuenow", "40");
  await expect(bar(page, "Export").locator('[data-part="value"]')).toHaveText("40%");
  await expect.poll(() => filled(bar(page, "Export"))).toBeCloseTo(0.4, 2);
  await page.clock.runFor(2000);
  await expect(bar(page, "Export")).toHaveAttribute("aria-valuenow", "100");
  await expect.poll(() => filled(bar(page, "Export"))).toBe(1);
  await expect(spinner(page)).toHaveCount(0);
});

test("a bar of a task nobody knows the length of gives no value, and a part of it runs along it", async ({ page }) => {
  const unknown = bar(page, "Loading samples");
  await expect(unknown).not.toHaveAttribute("aria-valuenow");
  await expect(unknown.locator('[data-part="value"]')).toHaveText("");
  expect((await box(fill(unknown))).width).toBeLessThan((await box(unknown.locator('[data-slot="progress-track"]'))).width);
  expect(await fill(unknown).evaluate((element) => element.getAnimations().map((animation) => animation.playState))).toEqual(["running"]);
});

test("with reduced motion nothing runs or turns: the bar is whole and so is the ring", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await stopClock(page);
  expect(await filled(bar(page, "Loading samples"))).toBe(1);
  await card(page).getByRole("button", { name: "Export", exact: true }).click();
  const ring = await spinner(page).evaluate((element) => {
    const style = getComputedStyle(element);
    return { lit: style.borderTopColor, rest: style.borderLeftColor, rotate: style.rotate };
  });
  expect(ring.lit).toBe(ring.rest);
  expect(ring.rotate).toBe("none");
});

test("an empty place says so in its middle, and its button puts something there", async ({ page }) => {
  const empty = card(page).locator('[data-part="empty"]');
  const [words, around] = [await sides(empty.locator('[data-part="empty-title"]')), await sides(card(page).locator('[data-part="card-body"]'))];
  expect(words.middle.x).toBeCloseTo(around.middle.x, 0);
  await empty.getByRole("button", { name: "Record a take" }).click();
  await expect(empty).toHaveCount(0);
  await expect(
    card(page)
      .getByRole("option", { name: "Take 1" })
      .or(card(page).getByRole("button", { name: "Take 1" })),
  ).toBeVisible();
});
