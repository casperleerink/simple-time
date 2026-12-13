import type { Locator, Page } from "@playwright/test";
import { box, expect, inkLeft, last, test } from "./play";

const presets = (page: Page) => page.getByRole("listbox", { name: "Presets" });
const preset = (page: Page, name: string) => presets(page).getByRole("option", { name });
const chosen = (page: Page) => presets(page).getByRole("option", { selected: true }).locator('[data-part="row-label"]');
/** The place the presets scroll in, and the bar its thumb moves in. */
const place = (page: Page) => page.getByRole("region", { name: "Presets" });
const bar = (page: Page) => page.locator('[data-slot="scroll-area"]', { has: presets(page) }).locator('[data-slot="scroll-area-scrollbar"]');
const recent = (page: Page) => page.getByRole("list", { name: "Recent projects" });
const project = (page: Page, name: string) => recent(page).getByRole("button", { name });
const said = (page: Page) => page.locator('[data-slot="toast-title"]');

const sides = async (thing: Locator) => {
  const { x, y, width, height } = await box(thing);
  return { left: x, top: y, right: x + width, bottom: y + height };
};

/** How much of a row is cut off by the place it scrolls in. */
const cut = async (row: Locator, within: Locator) => {
  const [inner, outer] = [await sides(row), await sides(within)];
  return Math.max(0, outer.top - inner.top) + Math.max(0, inner.bottom - outer.bottom);
};

test("Tab lands on the chosen row, and the next Tab leaves the list", async ({ page }) => {
  await preset(page, "Plate").click();
  await project(page, "Night Drive").focus();
  await page.keyboard.press("Shift+Tab");
  await expect(preset(page, "Plate")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(project(page, "Night Drive")).toBeFocused();
});

test("the arrow keys choose the row they reach", async ({ page }) => {
  await preset(page, "Felt").focus();
  await page.keyboard.press("ArrowDown");
  await expect(preset(page, "Hall")).toBeFocused();
  await expect(chosen(page)).toHaveText("Hall");
  await expect(last(page)).toHaveText("Chose hall");
  await page.keyboard.press("ArrowUp");
  await expect(chosen(page)).toHaveText("Felt");
});

test("typing a letter chooses the next row that starts with it", async ({ page }) => {
  await preset(page, "Felt").focus();
  await page.keyboard.type("t");
  await expect(preset(page, "Tape")).toBeFocused();
  await expect(chosen(page)).toHaveText("Tape");
});

test("a list that is too long scrolls in its place: End and Home choose the last row and the first, and bring them into view", async ({ page }) => {
  await preset(page, "Felt").focus();
  expect(await cut(preset(page, "Studio"), place(page))).toBeGreaterThan(0);
  await page.keyboard.press("End");
  await expect(chosen(page)).toHaveText("Studio");
  await expect.poll(() => cut(preset(page, "Studio"), place(page))).toBe(0);
  expect(await cut(preset(page, "Felt"), place(page))).toBeGreaterThan(0);
  await page.keyboard.press("Home");
  await expect(chosen(page)).toHaveText("Felt");
  await expect.poll(() => cut(preset(page, "Felt"), place(page))).toBe(0);
});

test("a press chooses a row, and Enter or a press twice opens it", async ({ page }) => {
  await preset(page, "Plate").click();
  await expect(chosen(page)).toHaveText("Plate");
  await expect(last(page)).toHaveText("Chose plate");
  await expect(said(page)).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(said(page)).toHaveText(["Loaded plate"]);
  await preset(page, "Room").dblclick();
  await expect(said(page).filter({ hasText: "Loaded room" })).toHaveCount(1);
  await expect(chosen(page)).toHaveText("Room");
});

test("the thumb has room of its own beside the rows, so it never lies over them", async ({ page }) => {
  const thumb = await sides(bar(page));
  expect(thumb.left).toBeGreaterThanOrEqual((await sides(preset(page, "Felt"))).right);
  expect(thumb.right).toBeLessThanOrEqual((await sides(place(page))).right);
});

test("the thumb shows while the pointer is over what scrolls, and goes when the pointer leaves", async ({ page }) => {
  await presets(page).scrollIntoViewIfNeeded();
  await expect(bar(page)).toHaveCSS("opacity", "0");
  await place(page).hover();
  await expect(bar(page)).toHaveCSS("opacity", "1");
  await page.mouse.move(0, 0);
  await expect(bar(page)).toHaveCSS("opacity", "0");
});

test("a press on a row of a list that is pressed does its thing, and so does Enter on the row that Tab reaches", async ({ page }) => {
  await project(page, "Night Drive").click();
  await expect(last(page)).toHaveText("Opened night");
  await page.keyboard.press("Tab");
  await expect(project(page, "Glass Harbour")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(last(page)).toHaveText("Opened glass");
});

test("a row that is off cannot be pressed, and Tab passes it by", async ({ page }) => {
  await project(page, "Glass Harbour").click();
  await expect(last(page)).toHaveText("Opened glass");
  await project(page, "Paper Moons").click({ force: true });
  await expect(last(page)).toHaveText("Opened glass");
  await project(page, "Glass Harbour").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("treeitem", { name: "Upright" })).toBeFocused();
});

test("what is said about a row starts under its name, and the facts at the ends of rows end in one line", async ({ page }) => {
  const rows = ["Night Drive", "Glass Harbour", "Paper Moons"].map((name) => project(page, name));
  const ends: number[] = [];
  for (const row of rows) {
    expect(await inkLeft(row.locator('[data-part="row-description"]'))).toBeCloseTo(await inkLeft(row.locator('[data-part="row-label"]')), 0);
    ends.push((await sides(row.locator('[data-part="row-meta"]'))).right);
  }
  for (const end of ends) expect(end).toBeCloseTo(Math.max(...ends), 0);
});

test("rows stand the same room apart and do not touch", async ({ page }) => {
  const [first, second, third] = [await sides(project(page, "Night Drive")), await sides(project(page, "Glass Harbour")), await sides(project(page, "Paper Moons"))];
  expect(second.top - first.bottom).toBeGreaterThan(0);
  expect(third.top - second.bottom).toBeCloseTo(second.top - first.bottom, 0);
});
