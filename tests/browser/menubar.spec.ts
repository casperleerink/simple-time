import type { Page } from "@playwright/test";
import { control, menubar, state } from "../../system/core";
import { box, expect, last, rested, test } from "./play";

const bar = (page: Page) => page.getByRole("menubar", { name: "Sound Tools" });
const name = (page: Page, label: string) => bar(page).getByRole("menuitem", { name: label, exact: true });
const menu = (page: Page) => page.getByRole("menu");
const row = (page: Page, label: string) => menu(page).getByRole("menuitem", { name: label });
const notes = (page: Page) => page.getByLabel("Notes", { exact: true });

/** Comes into the row with the Tab key, from the field after it. */
const enter = async (page: Page) => {
  await notes(page).focus();
  await page.keyboard.press("Shift+Tab");
};

test("a press on a name hangs its menu under it, from where the name starts, and a row in it does what it says", async ({ page }) => {
  await name(page, "File").click();
  const [from, hung] = [await box(name(page, "File")), await rested(menu(page))];
  expect(hung.x).toBeCloseTo(from.x, 0);
  expect(hung.y).toBeGreaterThan(from.y + from.height);
  await row(page, "Learn MIDI").click();
  await expect(menu(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Chose Learn MIDI");
  await expect(name(page, "File")).toBeFocused();
});

test("while a menu is open the pointer on another name opens that one instead, and on a disabled name it opens nothing", async ({ page }) => {
  await name(page, "Track").hover();
  await expect(menu(page)).toHaveCount(0);
  await name(page, "File").click();
  await expect(row(page, "Learn MIDI")).toBeVisible();
  await name(page, "Track").hover();
  await expect(row(page, "Rename")).toBeVisible();
  await expect(row(page, "Learn MIDI")).toHaveCount(0);
  await name(page, "Help").hover();
  await expect(menu(page)).toHaveCount(0);
});

test("the row is one stop for the Tab key, and the arrow keys walk every name, also one that opens nothing", async ({ page }) => {
  await enter(page);
  await expect(name(page, "File")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(name(page, "Track")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(name(page, "Help")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(menu(page)).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(name(page, "File")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(notes(page)).toBeFocused();
});

test("the arrow down opens a menu on its first row, and the arrow right goes on to the next menu", async ({ page }) => {
  await enter(page);
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "Reset")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(row(page, "Rename")).toBeFocused();
  await expect(row(page, "Reset")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(menu(page)).toHaveCount(0);
  await expect(name(page, "Track")).toBeFocused();
});

test("its names are the quiet small buttons of a toolbar, and one that opens nothing is faint", async ({ page }) => {
  expect((await box(name(page, "File"))).height).toBe(control.sizes[menubar.size].height);
  await expect(name(page, "File")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(name(page, "Help")).toHaveCSS("opacity", String(state.disabled));
});
