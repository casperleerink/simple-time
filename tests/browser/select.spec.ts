import type { Locator, Page } from "@playwright/test";
import { box, expect, inkLeft, last, rested, test } from "./play";

const select = (page: Page, name: string) => page.getByRole("combobox", { name, exact: true });
const list = (page: Page) => page.locator('[data-slot="select-content"][data-open]');
const option = (page: Page, name: string) => page.getByRole("option", { name, exact: true });
const names = (page: Page) => list(page).locator('[data-part="label"]');
const lit = (page: Page) => page.locator('[data-slot="select-item"][data-highlighted] [data-part="label"]');
const chosen = (of: Locator) => of.locator('[data-slot="select-value"]');

const openByKey = async (page: Page, name: string) => {
  await select(page, name).press("Enter");
  await expect(list(page)).toBeVisible();
};

test("the list hangs under the box, its rows as wide as the box and their names exactly under the name in the box", async ({ page }) => {
  const wave = select(page, "Wave");
  await wave.click();
  const [field, under] = [await box(wave), await rested(list(page))];
  expect(under.y).toBeGreaterThanOrEqual(field.y + field.height);
  expect((await box(option(page, "Sine"))).width).toBeCloseTo(field.width, 0);
  await expect(names(page)).toHaveCount(4);
  const start = await inkLeft(chosen(wave));
  for (const name of await names(page).all()) expect(await inkLeft(name)).toBeCloseTo(start, 0);
});

test("the box says its placeholder until an option is chosen, then the option with its icon, each over its place in the list", async ({ page }) => {
  const insert = select(page, "Insert");
  await expect(chosen(insert)).toHaveText("Nothing");
  await expect(insert.locator('[data-slot="select-value-icon"]')).toHaveCount(0);
  await insert.click();
  await rested(list(page));
  const without = await inkLeft(chosen(insert));
  for (const name of await names(page).all()) expect(await inkLeft(name)).toBeCloseTo(without, 0);
  await option(page, "Filter").click();
  await expect(chosen(insert)).toHaveText("Filter");
  await insert.click();
  await rested(list(page));
  const start = await inkLeft(chosen(insert));
  for (const name of await names(page).all()) expect(await inkLeft(name)).toBeCloseTo(start, 0);
  const icon = await box(insert.locator('[data-slot="select-value-icon"] [data-part="icon"]'));
  expect((await box(option(page, "Reverb").locator('[data-slot="select-item-icon"] [data-part="icon"]'))).x).toBeCloseTo(icon.x, 0);
});

test("it opens with the chosen option lit and checked, and no other", async ({ page }) => {
  await openByKey(page, "Wave");
  await expect(lit(page)).toHaveText(["Saw"]);
  await expect(list(page).locator('[aria-selected="true"]')).toHaveText(["Saw"]);
  await expect(list(page).locator('[data-slot="select-item-indicator"]:visible')).toHaveCount(1);
  await expect(option(page, "Saw").locator('[data-slot="select-item-indicator"]')).toBeVisible();
});

test("a press on an option chooses it, tells the app, closes the list and leaves the keyboard on the box", async ({ page }) => {
  const wave = select(page, "Wave");
  await wave.click();
  await option(page, "Noise").click();
  await expect(list(page)).toHaveCount(0);
  await expect(chosen(wave)).toHaveText("Noise");
  await expect(last(page)).toHaveText("Chose noise");
  await expect(wave).toBeFocused();
});

test("an option that is off cannot be chosen, and arrow keys pass it by", async ({ page }) => {
  const wave = select(page, "Wave");
  await openByKey(page, "Wave");
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Noise"]);
  await option(page, "Square").click({ force: true });
  await expect(list(page)).toBeVisible();
  await expect(chosen(wave)).toHaveText("Saw");
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("arrow keys, Home and typing move the lit option, and Enter chooses it", async ({ page }) => {
  const wave = select(page, "Wave");
  await openByKey(page, "Wave");
  await page.keyboard.press("Home");
  await expect(lit(page)).toHaveText(["Sine"]);
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Saw"]);
  await page.keyboard.type("no");
  await expect(lit(page)).toHaveText(["Noise"]);
  await page.keyboard.press("Enter");
  await expect(list(page)).toHaveCount(0);
  await expect(chosen(wave)).toHaveText("Noise");
  await expect(last(page)).toHaveText("Chose noise");
  await expect(wave).toBeFocused();
});

test("ArrowDown opens a closed box on what is chosen, and Escape closes it with nothing chosen and the keyboard on the box", async ({ page }) => {
  const wave = select(page, "Wave");
  await wave.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Saw"]);
  await page.keyboard.press("ArrowUp");
  await expect(lit(page)).toHaveText(["Sine"]);
  await page.keyboard.press("Escape");
  await expect(list(page)).toHaveCount(0);
  await expect(chosen(wave)).toHaveText("Saw");
  await expect(last(page)).toHaveText("Nothing done yet");
  await expect(wave).toBeFocused();
});

test("typing on a closed box chooses the option that starts so, without opening the list", async ({ page }) => {
  const wave = select(page, "Wave");
  await wave.press("n");
  await expect(chosen(wave)).toHaveText("Noise");
  await expect(last(page)).toHaveText("Chose noise");
  await expect(list(page)).toHaveCount(0);
});

test("a press outside closes the list with nothing chosen", async ({ page }) => {
  const wave = select(page, "Wave");
  await wave.click();
  await expect(list(page)).toBeVisible();
  await page.mouse.click(20, 800);
  await expect(list(page)).toHaveCount(0);
  await expect(chosen(wave)).toHaveText("Saw");
});

test("in a narrow window a name too long for the box is cut off before the arrow, and the box stays as wide as the box beside it", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 860 });
  const insert = select(page, "Insert");
  const rest = await box(insert);
  await insert.click();
  await option(page, "Noise gate with a long name").click();
  const name = chosen(insert);
  await expect(name).toHaveText("Noise gate with a long name");
  expect(await name.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await box(insert)).toEqual(rest);
  expect(rest.width).toBeCloseTo((await box(select(page, "Wave"))).width, 0);
  const [cut, arrow] = [await box(name), await box(insert.locator('> [data-part="icon"]'))];
  expect(cut.x + cut.width).toBeLessThanOrEqual(arrow.x);
});
