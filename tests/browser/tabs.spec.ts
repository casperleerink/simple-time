import type { Locator, Page } from "@playwright/test";
import { expect, last, sides, test } from "./play";

const views = (page: Page) => page.getByRole("tablist", { name: "Views" });
const settings = (page: Page) => page.getByRole("tablist", { name: "Settings" });
const tab = (page: Page, name: string) => page.getByRole("tab", { name });
const open = (tabs: Locator) => tabs.getByRole("tab", { selected: true });
const line = (tabs: Locator) => tabs.locator('[data-slot="tabs-indicator"]');

/** The edges of the line: the part of the indicator that shows. The indicator itself lies along the whole rule. A browser leaves out a side that is the same as the one across from it. */
const drawn = (tabs: Locator) =>
  line(tabs).evaluate((mark) => {
    const box = mark.getBoundingClientRect();
    const insets = /inset\((.*?)(?: round .*)?\)$/.exec(getComputedStyle(mark).clipPath)?.[1]?.match(/calc\([^)]*\)|\S+/g) ?? [];
    const points = (inset: string | undefined, whole: number) => {
      const [, share, rest] = /^calc\(([\d.]+)% - ([\d.]+)px\)$/.exec(inset ?? "") ?? [];
      return share === undefined ? Number.parseFloat(inset ?? "") : (Number(share) / 100) * whole - Number(rest);
    };
    const [top, right = top, bottom = top, left = right] = insets;
    return { left: box.left + points(left, box.width), right: box.right - points(right, box.width), top: box.top + points(top, box.height), bottom: box.bottom - points(bottom, box.height) };
  });
/** What the tabs show: the one panel that is there. */
const shown = (tabs: Locator) => tabs.locator("xpath=..").getByRole("tabpanel");

/** The line lies on the rule under the open tab of a row of tabs, as wide as the tab and clear of it. */
const under = (tabs: Locator) =>
  expect(async () => {
    const [mark, over, list] = [await drawn(tabs), await sides(open(tabs)), await sides(tabs)];
    expect(mark.left).toBeCloseTo(over.left, 0);
    expect(mark.right).toBeCloseTo(over.right, 0);
    expect(mark.bottom).toBeCloseTo(list.bottom, 0);
    expect(mark.top).toBeGreaterThanOrEqual(over.bottom);
  }).toPass();

/** The line lies on the rule beside the open tab of a column of tabs, as tall as the tab and clear of it. */
const beside = (tabs: Locator) =>
  expect(async () => {
    const [mark, over, list] = [await drawn(tabs), await sides(open(tabs)), await sides(tabs)];
    expect(mark.top).toBeCloseTo(over.top, 0);
    expect(mark.bottom).toBeCloseTo(over.bottom, 0);
    expect(mark.right).toBeCloseTo(list.right, 0);
    expect(mark.left).toBeGreaterThanOrEqual(over.right);
  }).toPass();

test("the line lies on the rule under the open tab, as wide as the tab and clear of it", async ({ page }) => {
  await expect(open(views(page))).toHaveText("Mixer");
  await under(views(page));
});

test("a press opens a tab: the line goes under it, and only what it shows is there", async ({ page }) => {
  await expect(shown(views(page)).getByRole("slider")).toHaveCount(2);
  await tab(page, "Editor").click();
  await expect(open(views(page))).toHaveText("Editor");
  await expect(last(page)).toHaveText("Opened editor");
  await under(views(page));
  await expect(shown(views(page))).toHaveCount(1);
  await expect(shown(views(page)).getByRole("textbox", { name: "Clip name" })).toBeVisible();
  await expect(shown(views(page)).getByRole("slider")).toHaveCount(0);
});

test("the line slides to a tab that is pressed, and jumps to a tab that the keyboard opens", async ({ page }) => {
  const mark = line(views(page));
  await tab(page, "Editor").click();
  await expect(mark).not.toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("ArrowRight");
  await expect(open(views(page))).toHaveText("Browser");
  await expect(mark).toHaveCSS("transition-duration", "0s");
});

test("the arrow keys open the tab they reach and go round, and a tab that is off is reached but not opened", async ({ page }) => {
  await tab(page, "Mixer").focus();
  for (const name of ["Editor", "Browser"]) {
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, name)).toBeFocused();
    await expect(open(views(page))).toHaveText(name);
  }
  await page.keyboard.press("ArrowRight");
  await expect(tab(page, "Score")).toBeFocused();
  await expect(open(views(page))).toHaveText("Browser");
  await page.keyboard.press("ArrowRight");
  await expect(tab(page, "Mixer")).toBeFocused();
  await expect(open(views(page))).toHaveText("Mixer");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(open(views(page))).toHaveText("Browser");
});

test("a press on a tab that is off opens nothing", async ({ page }) => {
  await tab(page, "Editor").click();
  await tab(page, "Score").click({ force: true });
  await expect(open(views(page))).toHaveText("Editor");
  await expect(last(page)).toHaveText("Opened editor");
});

test("Tab goes from the open tab to the first thing it shows, and Shift+Tab back to the open tab", async ({ page }) => {
  await tab(page, "Editor").click();
  await page.keyboard.press("Tab");
  await expect(shown(views(page)).getByRole("textbox", { name: "Clip name" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(tab(page, "Editor")).toBeFocused();
});

test("when what a tab shows holds nothing to focus, Tab stops on what is shown itself, with a line around it", async ({ page }) => {
  await tab(page, "Browser").click();
  const panel = shown(views(page));
  await expect(panel).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await expect(panel).toBeFocused();
  await expect(panel).not.toHaveCSS("outline-style", "none");
});

test("in a column of tabs the line lies beside the open tab, as tall as the tab, and goes with a press", async ({ page }) => {
  await beside(settings(page));
  await tab(page, "MIDI").click();
  await expect(open(settings(page))).toHaveText("MIDI");
  await beside(settings(page));
  await expect(shown(settings(page)).getByRole("checkbox", { name: "Send clock" })).toBeVisible();
});

test("in a column of tabs the keys up and down open the next tab and go round, and the keys across do nothing", async ({ page }) => {
  await tab(page, "Audio").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(open(settings(page))).toHaveText("MIDI");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(open(settings(page))).toHaveText("Audio");
  await page.keyboard.press("ArrowUp");
  await expect(open(settings(page))).toHaveText("Shortcuts");
  await expect(tab(page, "Shortcuts")).toBeFocused();
});
