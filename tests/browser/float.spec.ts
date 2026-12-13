import type { Page } from "@playwright/test";
import { box, expect, rested, test } from "./play";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const tip = (page: Page) => page.locator('[data-slot="tooltip-content"][data-open]');
const popover = (page: Page) => page.locator('[data-slot="popover-content"][data-open]');
const menus = (page: Page) => page.locator('[data-slot="menu-content"][data-open]');

type Box = Awaited<ReturnType<typeof box>>;
const right = (thing: Box) => thing.x + thing.width;
const bottom = (thing: Box) => thing.y + thing.height;
const middle = (thing: Box) => thing.x + thing.width / 2;
const overlap = (a: Box, b: Box) => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);

test("the pointer resting on an icon button names it, beside the button and centred on it", async ({ page }) => {
  const more = button(page, "More");
  await more.hover();
  await expect(tip(page)).toHaveText("More");
  const [named, name] = [await box(more), await rested(tip(page))];
  expect(middle(name)).toBeCloseTo(middle(named), 0);
  expect(overlap(name, named)).toBe(false);
  await expect(tip(page)).toBeInViewport({ ratio: 1 });
});

test("a tooltip says the shortcut after the name", async ({ page }) => {
  await button(page, "Play").hover();
  await expect(tip(page)).toContainText("Play");
  await expect(tip(page).locator('[data-slot="tooltip-shortcut"]')).toContainText("Space");
});

test("a button that is off still says its name", async ({ page }) => {
  await expect(button(page, "Redo")).toBeDisabled();
  await button(page, "Redo").hover({ force: true });
  await expect(tip(page)).toContainText("Redo");
});

test("the tooltip goes when the pointer leaves", async ({ page }) => {
  await button(page, "More").hover();
  await expect(tip(page)).toBeVisible();
  await page.mouse.move(20, 800);
  await expect(tip(page)).toHaveCount(0);
});

test("the keyboard landing on an icon button names it too, and Escape puts the name away without moving the keyboard", async ({ page }) => {
  await button(page, "Track").focus();
  await page.keyboard.press("Tab");
  await expect(button(page, "More")).toBeFocused();
  await expect(tip(page)).toHaveText("More");
  await page.keyboard.press("Escape");
  await expect(tip(page)).toHaveCount(0);
  await expect(button(page, "More")).toBeFocused();
});

test("the name comes softly under the pointer, and is there at once when the keyboard lands on the button", async ({ page }) => {
  await button(page, "More").hover();
  await expect(tip(page)).not.toHaveCSS("transition-duration", "0s");
  await page.mouse.move(20, 800);
  await expect(tip(page)).toHaveCount(0);
  await button(page, "Track").focus();
  await page.keyboard.press("Tab");
  await expect(tip(page)).toHaveCSS("transition-duration", "0s");
});

test("a press on the button puts its tooltip away and does what the button does", async ({ page }) => {
  await button(page, "More").hover();
  await expect(tip(page)).toBeVisible();
  await button(page, "More").click();
  await expect(menus(page)).toBeVisible();
  await expect(tip(page)).toHaveCount(0);
});

test("a popover hangs under its trigger, in line with the side it was told to hang from, or else centred", async ({ page }) => {
  await button(page, "Filter").click();
  const [filter, fromEnd] = [await box(button(page, "Filter")), await rested(popover(page))];
  expect(right(fromEnd)).toBeCloseTo(right(filter), 0);
  expect(fromEnd.y).toBeGreaterThanOrEqual(bottom(filter));
  await page.keyboard.press("Escape");
  await expect(popover(page)).toHaveCount(0);
  await button(page, "Swing").click();
  const [swing, centred] = [await box(button(page, "Swing")), await rested(popover(page))];
  expect(Math.abs(middle(centred) - middle(swing))).toBeLessThanOrEqual(1);
  expect(centred.y).toBeGreaterThanOrEqual(bottom(swing));
});

test("a popover is named by its title, and opening it puts the keyboard on its first control", async ({ page }) => {
  await button(page, "Filter").click();
  await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible();
  await expect(popover(page).getByRole("slider", { name: "Cutoff" })).toBeFocused();
});

test("Escape closes a popover and gives the keyboard back to its trigger", async ({ page }) => {
  await button(page, "Filter").click();
  await expect(popover(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popover(page)).toHaveCount(0);
  await expect(button(page, "Filter")).toBeFocused();
});

test("Tab past the last control of a popover closes it and moves on to what comes after its trigger", async ({ page }) => {
  await button(page, "Swing").click();
  await expect(popover(page).getByRole("slider", { name: "Amount" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(popover(page)).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Mixer" })).toBeFocused();
});

test("a press outside closes a popover, and so does a second press on its trigger", async ({ page }) => {
  await button(page, "Filter").click();
  await expect(popover(page)).toBeVisible();
  await page.mouse.click(20, 800);
  await expect(popover(page)).toHaveCount(0);
  await button(page, "Filter").click();
  await expect(popover(page)).toBeVisible();
  await button(page, "Filter").click();
  await expect(popover(page)).toHaveCount(0);
});

test("opening a menu closes the popover that was open, so only one float shows", async ({ page }) => {
  await button(page, "Filter").click();
  await expect(popover(page)).toBeVisible();
  await button(page, "Track").click();
  await expect(menus(page)).toBeVisible();
  await expect(popover(page)).toHaveCount(0);
});
