import type { Page } from "@playwright/test";
import { box, expect, focused, inkLeft, last, rested, test, typedLeft } from "./play";

const field = (page: Page) => page.getByRole("combobox", { name: "Plugin", exact: true });
const frame = (page: Page) => page.locator('[data-part="combobox-box"]');
const arrow = (page: Page) => frame(page).locator('[data-slot="combobox-trigger"]');
const list = (page: Page) => page.locator('[data-slot="combobox-content"][data-open]');
const option = (page: Page, name: string) => list(page).getByRole("option", { name, exact: true });
const names = (page: Page) => page.locator('[data-slot="combobox-item"]:visible [data-part="label"]');
const lit = (page: Page) => page.locator('[data-slot="combobox-item"][data-highlighted] [data-part="label"]');
const every = ["Compressor", "Limiter", "Noise gate", "Equaliser", "Filter", "Reverb", "Delay", "Chorus", "Tape saturation with a long name"];

const type = async (page: Page, text: string) => {
  await field(page).click();
  await page.keyboard.type(text);
};

const choose = async (page: Page, typed: string, name: string) => {
  await type(page, typed);
  await expect(lit(page)).toHaveText([name]);
  await page.keyboard.press("Enter");
  await expect(field(page)).toHaveValue(name);
};

test("closed, its box is the box of the select beside it: as large, the arrow in the same place", async ({ page }) => {
  const select = page.getByRole("combobox", { name: "Wave", exact: true });
  const [own, other] = [await box(frame(page)), await box(select)];
  expect(own.width).toBeCloseTo(other.width, 0);
  expect(own.height).toBe(other.height);
  const [ownArrow, otherArrow] = [await box(arrow(page).locator('[data-part="icon"]')), await box(select.locator('> [data-part="icon"]'))];
  expect(own.x + own.width - ownArrow.x).toBeCloseTo(other.x + other.width - otherArrow.x, 0);
  expect(ownArrow.y - own.y).toBeCloseTo(otherArrow.y - other.y, 0);
});

test("a press on the box opens every option under it and leaves the keyboard in the box", async ({ page }) => {
  await field(page).click();
  await expect(names(page)).toHaveText(every);
  const [own, under] = [await box(frame(page)), await rested(list(page))];
  expect(under.y).toBeGreaterThanOrEqual(own.y + own.height);
  expect(await focused(page)).toBe("combobox-input");
});

test("the rows are as wide as the box, and their names stand under what is typed", async ({ page }) => {
  await field(page).click();
  await rested(list(page));
  expect((await box(option(page, "Compressor"))).width).toBeCloseTo((await box(frame(page))).width, 0);
  const typed = await typedLeft(field(page));
  for (const name of await names(page).all()) expect(await inkLeft(name)).toBeCloseTo(typed, 0);
});

test("typing leaves what matches, the first match lit, and keywords match too", async ({ page }) => {
  await type(page, "dyn");
  await expect(names(page)).toHaveText(["Compressor", "Limiter", "Noise gate"]);
  await expect(lit(page)).toHaveText(["Compressor"]);
});

test("no key is lost on a slow machine: what is typed shows, and deleting it brings every option back", async ({ page }) => {
  const machine = await page.context().newCDPSession(page);
  await machine.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await field(page).click();
  for (let round = 0; round < 3; round++) {
    await page.keyboard.type("dyn");
    await expect(field(page)).toHaveValue("dyn");
    for (let key = 0; key < 3; key++) await page.keyboard.press("Backspace");
    await expect(field(page)).toHaveValue("");
    await expect(names(page)).toHaveText(every);
  }
});

test("arrow keys move the lit row around the ends while the keyboard stays in the box, and Enter chooses it", async ({ page }) => {
  await type(page, "re");
  await expect(names(page)).toHaveText(["Compressor", "Reverb"]);
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Reverb"]);
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Compressor"]);
  await page.keyboard.press("ArrowUp");
  await expect(lit(page)).toHaveText(["Reverb"]);
  expect(await focused(page)).toBe("combobox-input");
  await page.keyboard.press("Enter");
  await expect(list(page)).toHaveCount(0);
  await expect(field(page)).toHaveValue("Reverb");
  await expect(last(page)).toHaveText("Chose reverb");
  expect(await focused(page)).toBe("combobox-input");
});

test("when nothing matches it says so where the name of a row would be, and Enter chooses nothing", async ({ page }) => {
  await type(page, "zzz");
  const empty = page.locator('[data-slot="combobox-empty"]');
  await expect(empty).toHaveText("No results");
  await expect(names(page)).toHaveCount(0);
  await rested(list(page));
  expect(await inkLeft(empty)).toBeCloseTo(await typedLeft(field(page)), 0);
  await page.keyboard.press("Enter");
  await expect(list(page)).toBeVisible();
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("what was typed and not chosen does not stay: Escape, Tab and a press outside put back what is chosen", async ({ page }) => {
  await type(page, "zzz");
  await page.keyboard.press("Escape");
  await expect(list(page)).toHaveCount(0);
  await expect(field(page)).toHaveValue("");
  await choose(page, "rev", "Reverb");
  const leave = [() => page.keyboard.press("Escape"), () => page.keyboard.press("Tab"), () => page.mouse.click(20, 800)];
  for (const way of leave) {
    await type(page, "zzz");
    await expect(field(page)).toHaveValue("Reverbzzz");
    await way();
    await expect(list(page)).toHaveCount(0);
    await expect(field(page)).toHaveValue("Reverb");
  }
  await expect(last(page)).toHaveText("Chose reverb");
});

test("opened again it shows every option, with the chosen one lit and checked, and no other", async ({ page }) => {
  await choose(page, "rev", "Reverb");
  await page.keyboard.press("ArrowDown");
  await expect(names(page)).toHaveText(every);
  await expect(lit(page)).toHaveText(["Reverb"]);
  await expect(list(page).locator('[aria-selected="true"]')).toHaveText(["Reverb"]);
  await expect(list(page).locator('[data-slot="combobox-item-indicator"]:visible')).toHaveCount(1);
  await expect(option(page, "Reverb").locator('[data-slot="combobox-item-indicator"]')).toBeVisible();
});

test("a press on an option chooses it, tells the app, closes the list and leaves the keyboard in the box", async ({ page }) => {
  await field(page).click();
  await option(page, "Limiter").click();
  await expect(list(page)).toHaveCount(0);
  await expect(field(page)).toHaveValue("Limiter");
  await expect(last(page)).toHaveText("Chose limiter");
  expect(await focused(page)).toBe("combobox-input");
});

test("an option that is off cannot be chosen, and arrow keys pass it by", async ({ page }) => {
  await field(page).press("ArrowDown");
  await expect(lit(page)).toHaveText(["Compressor"]);
  await page.keyboard.press("ArrowUp");
  await expect(lit(page)).toHaveText(["Tape saturation with a long name"]);
  await page.keyboard.press("ArrowUp");
  await expect(lit(page)).toHaveText(["Delay"]);
  await option(page, "Chorus").click({ force: true });
  await expect(list(page)).toBeVisible();
  await expect(field(page)).toHaveValue("");
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("its arrow opens and closes the list with the keyboard left in the box, and Tab does not stop on the arrow", async ({ page }) => {
  await arrow(page).click();
  await expect(names(page)).toHaveText(every);
  expect(await focused(page)).toBe("combobox-input");
  await arrow(page).click();
  await expect(list(page)).toHaveCount(0);
  expect(await focused(page)).toBe("combobox-input");
  await page.keyboard.press("Tab");
  await expect(frame(page).locator(":focus")).toHaveCount(0);
});

test("a press on its label puts the keyboard in the box", async ({ page }) => {
  await page.locator('[data-slot="field-label"]', { hasText: "Plugin" }).click();
  await expect(field(page)).toBeFocused();
});

test("in a narrow window a name too long for the box is cut off, and the box stays as wide as the box beside it", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 860 });
  const rest = await box(frame(page));
  await field(page).click();
  await option(page, "Tape saturation with a long name").click();
  await expect(field(page)).toHaveValue("Tape saturation with a long name");
  expect(await field(page).evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await box(frame(page))).toEqual(rest);
  expect(rest.width).toBeCloseTo((await box(page.getByRole("combobox", { name: "Wave", exact: true }))).width, 0);
});
