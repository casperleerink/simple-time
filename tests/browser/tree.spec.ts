import type { Page } from "@playwright/test";
import { expect, inkLeft, last, said, test } from "./play";

const tree = (page: Page) => page.getByRole("tree", { name: "Library" });
const row = (page: Page, name: string) => tree(page).getByRole("treeitem", { name, exact: true });
/** The name of a row: where a press on the row goes. */
const name = (page: Page, of: string) => tree(page).getByText(of, { exact: true });
const chosen = (page: Page) => tree(page).getByRole("treeitem", { selected: true });
const arrow = (page: Page, of: string) => row(page, of).locator('[data-slot="tree-indicator"]').first();
test("Tab lands on the chosen row, and the next Tab leaves the tree", async ({ page }) => {
  await page.getByRole("list", { name: "Recent projects" }).getByRole("button", { name: "Glass Harbour" }).focus();
  await page.keyboard.press("Tab");
  await expect(row(page, "Upright")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(tree(page).locator(":focus")).toHaveCount(0);
});

test("the keys down and up choose the row they reach, and pass over what a closed row holds", async ({ page }) => {
  await row(page, "Upright").focus();
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "Grand")).toBeFocused();
  await expect(chosen(page)).toHaveAccessibleName("Grand");
  await expect(last(page)).toHaveText("Chose grand");
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "Prepared")).toBeFocused();
  await expect(row(page, "Bolts")).toBeHidden();
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "Effects")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(row(page, "Prepared")).toBeFocused();
});

test("ArrowRight opens a row that holds rows and then goes to the first of them, ArrowLeft goes back to the row that holds them and then closes it", async ({ page }) => {
  await row(page, "Prepared").focus();
  await page.keyboard.press("ArrowRight");
  await expect(row(page, "Prepared")).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "Bolts")).toBeVisible();
  await expect(row(page, "Prepared")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(row(page, "Bolts")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "Prepared")).toBeFocused();
  await expect(row(page, "Bolts")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "Prepared")).toHaveAttribute("aria-expanded", "false");
  await expect(row(page, "Bolts")).toBeHidden();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "Pianos")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "Pianos")).toHaveAttribute("aria-expanded", "false");
  await expect(row(page, "Upright")).toBeHidden();
});

test("Enter opens or closes a row that holds rows, and opens what a row without rows stands for", async ({ page }) => {
  await row(page, "Prepared").focus();
  await page.keyboard.press("Enter");
  await expect(row(page, "Prepared")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Enter");
  await expect(row(page, "Prepared")).toHaveAttribute("aria-expanded", "false");
  await expect(said(page)).toHaveCount(0);
  await row(page, "Upright").focus();
  await page.keyboard.press("Enter");
  await expect(said(page)).toHaveText(["Loaded upright"]);
});

test("typing a letter goes to the next row that starts with it", async ({ page }) => {
  await row(page, "Upright").focus();
  await page.keyboard.type("e");
  await expect(row(page, "Effects")).toBeFocused();
});

test("a press on a row that holds rows chooses it and opens it, and a second press closes it", async ({ page }) => {
  await name(page, "Effects").click();
  await expect(row(page, "Effects")).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "Wow")).toBeVisible();
  await expect(chosen(page)).toHaveAccessibleName("Effects");
  await name(page, "Effects").click();
  await expect(row(page, "Effects")).toHaveAttribute("aria-expanded", "false");
  await expect(row(page, "Wow")).toBeHidden();
});

test("a press chooses a row without rows, and a press twice opens what it stands for", async ({ page }) => {
  await name(page, "Grand").click();
  await expect(chosen(page)).toHaveAccessibleName("Grand");
  await expect(last(page)).toHaveText("Chose grand");
  await name(page, "Prepared").dblclick();
  await name(page, "Grand").dblclick();
  await expect(said(page)).toHaveText(["Loaded grand"]);
});

test("the arrow of a row points down while the row is open, and to the side while it is closed", async ({ page }) => {
  await expect(arrow(page, "Pianos")).toHaveCSS("rotate", "90deg");
  await expect(arrow(page, "Effects")).toHaveCSS("rotate", "none");
  await name(page, "Effects").click();
  await expect(arrow(page, "Effects")).toHaveCSS("rotate", "90deg");
});

test("the arrow turns when a row is pressed, and is turned at once when the keyboard opens the row", async ({ page }) => {
  await name(page, "Effects").click();
  await expect(arrow(page, "Effects")).not.toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("ArrowLeft");
  await expect(arrow(page, "Effects")).toHaveCSS("transition-duration", "0s");
  await expect(arrow(page, "Effects")).toHaveCSS("rotate", "none");
});

test("what a row holds stands further in by the same step at every level, and names at one level start in one line, with an arrow or without", async ({ page }) => {
  await name(page, "Prepared").click();
  await expect(row(page, "Bolts")).toBeVisible();
  const left = (of: string) => inkLeft(name(page, of));
  const step = (await left("Upright")) - (await left("Pianos"));
  expect(step).toBeGreaterThan(0);
  expect((await left("Bolts")) - (await left("Prepared"))).toBeCloseTo(step, 0);
  expect(await left("Grand")).toBeCloseTo(await left("Upright"), 0);
  expect(await left("Prepared")).toBeCloseTo(await left("Upright"), 0);
  expect(await left("Effects")).toBeCloseTo(await left("Pianos"), 0);
});
