import type { Page } from "@playwright/test";
import { box, expect, focused, inkLeft, last, settled, stopClock, test, typedLeft } from "./play";

const palette = (page: Page) => page.locator('[data-part="palette"][data-open]');
const field = (page: Page) => page.locator('[data-slot="command-input"]');
const names = (page: Page) => page.locator('[data-slot="command-item"]:visible [data-part="label"]');
const row = (page: Page, name: string) => page.locator('[data-slot="command-item"]', { hasText: name });
const lit = (page: Page) => page.locator('[data-slot="command-item"][data-highlighted] [data-part="label"]');

const open = async (page: Page) => {
  await page.keyboard.press("Control+k");
  await expect(palette(page)).toBeVisible();
  await settled(palette(page));
};

test("its shortcut opens it from anywhere, with the keyboard in the field and the first command lit", async ({ page }) => {
  await open(page);
  expect(await focused(page)).toBe("command-input");
  await expect(page.getByRole("dialog", { name: "Search commands" })).toBeVisible();
  await expect(lit(page)).toHaveText(["New track"]);
});

test("its shortcut has it there at once, its trigger has it grow into place", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await expect(palette(page)).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Escape");
  await expect(palette(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Commands" }).click();
  await expect(palette(page)).not.toHaveCSS("transition-duration", "0s");
});

test("the names of rows stand under what is typed, and the icons of rows under the icon of the field", async ({ page }) => {
  await open(page);
  const typed = await typedLeft(field(page));
  expect(await inkLeft(row(page, "New track").locator('[data-part="label"]'))).toBeCloseTo(typed, 0);
  expect(await inkLeft(row(page, "Export audio").locator('[data-part="label"]'))).toBeCloseTo(typed, 0);
  expect(await inkLeft(page.locator('[data-slot="command-group-label"]').first())).toBeCloseTo(typed, 0);
  const icon = await box(page.locator('[data-part="palette-field"] [data-part="icon"]'));
  expect((await box(row(page, "New track").locator('[data-part="icon"]'))).x).toBeCloseTo(icon.x, 0);
});

test("the field stays where it is while the list gets shorter", async ({ page }) => {
  await open(page);
  const before = await box(field(page));
  await page.keyboard.type("sa");
  await expect(names(page)).toHaveCount(5);
  expect(await box(field(page))).toEqual(before);
});

test("typing leaves what matches, the best match first and lit, and keywords match too", async ({ page }) => {
  await open(page);
  await page.keyboard.type("sa");
  await expect(names(page).first()).toHaveText("Save project");
  await expect(lit(page)).toHaveText(["Save project"]);
  await field(page).fill("dynamics");
  await expect(names(page)).toHaveText(["Compressor", "Limiter", "Noise gate"]);
});

test("when nothing matches it says so, where the name of a row would be", async ({ page }) => {
  await open(page);
  await page.keyboard.type("qqq");
  const empty = page.locator('[data-slot="command-empty"]');
  await expect(empty).toBeVisible();
  await expect(names(page)).toHaveCount(0);
  expect(await inkLeft(empty)).toBeCloseTo(await typedLeft(field(page)), 0);
});

test("arrow keys keep the keyboard in the field and bring the lit row into view", async ({ page }) => {
  await open(page);
  for (let step = 0; step < 12; step++) await page.keyboard.press("ArrowDown");
  expect(await focused(page)).toBe("command-input");
  await expect(page.locator('[data-slot="command-item"][data-highlighted]')).toBeInViewport({ ratio: 1 });
  const list = await box(page.locator('[data-slot="command-list"]'));
  const shown = await box(page.locator('[data-slot="command-item"][data-highlighted]'));
  expect(shown.y).toBeGreaterThanOrEqual(list.y);
  expect(shown.y + shown.height).toBeLessThanOrEqual(list.y + list.height);
});

test("Enter runs the lit command and closes", async ({ page }) => {
  await open(page);
  await page.keyboard.type("save");
  await page.keyboard.press("Enter");
  await expect(palette(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Chose Save project");
});

test("its trigger opens it, a press runs a command, and the keyboard goes back to the trigger", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Commands" });
  await trigger.click();
  await row(page, "Save project").click();
  await expect(palette(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Chose Save project");
  await expect(trigger).toBeFocused();
});

test("a command that is off does not run", async ({ page }) => {
  await open(page);
  await row(page, "Freeze track").click({ force: true });
  await expect(palette(page)).toBeVisible();
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("a command that takes time holds the palette open until it is done", async ({ page }) => {
  await open(page);
  await page.keyboard.type("export");
  await stopClock(page);
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-slot="command-item"][data-pending]')).toHaveCount(1);
  await expect(palette(page)).toBeVisible();
  await page.clock.resume();
  await expect(palette(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Chose Export audio");
});

test("Escape first clears what was typed, then closes, and so does a press outside", async ({ page }) => {
  await open(page);
  await page.keyboard.type("zz");
  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeVisible();
  await expect(field(page)).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(palette(page)).toHaveCount(0);
  await open(page);
  await page.mouse.click(20, 800);
  await expect(palette(page)).toHaveCount(0);
});
