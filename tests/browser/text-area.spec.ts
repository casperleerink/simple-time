import type { Page } from "@playwright/test";
import { control, field, text } from "../../system/core";
import { box, expect, last, test, typedLeft } from "./play";

const notes = (page: Page) => page.getByLabel("Notes", { exact: true });
const size = control.sizes[field.area.size];
/** How high it is with so many lines in it. */
const high = (lines: number) => lines * text[size.text].line + size.height - text[size.text].line;
const written = (lines: number) => Array.from({ length: lines }, (_, line) => `Line ${line + 1}`).join("\n");

test("it is as high as its rows, grows with what is typed, and scrolls once it is as high as it goes", async ({ page }) => {
  expect((await box(notes(page))).height).toBe(high(field.area.rows));
  await notes(page).fill(written(field.area.rows + 2));
  expect((await box(notes(page))).height).toBe(high(field.area.rows + 2));
  await notes(page).fill(written(field.area.most + 6));
  expect((await box(notes(page))).height).toBe(high(field.area.most));
  expect(await notes(page).evaluate((area) => area.scrollHeight - area.clientHeight)).toBeGreaterThan(0);
  await notes(page).fill("");
  expect((await box(notes(page))).height).toBe(high(field.area.rows));
});

test("what is typed starts as far inside its box as in a text field, and its first line stands where the line of a text field does", async ({ page }) => {
  const input = page.getByLabel("Name", { exact: true }).first();
  const [area, group] = [await box(notes(page)), await box(page.locator('[data-slot="input-group"]', { has: input }).first())];
  expect((await typedLeft(notes(page))) - area.x).toBeCloseTo((await typedLeft(input)) - group.x, 0);
  const top = await notes(page).evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));
  expect(top).toBe((group.height - text[size.text].line) / 2);
});

test("a press on its name puts the keyboard in it, Enter starts a new line, and leaving it keeps what was typed", async ({ page }) => {
  await page.locator('[data-slot="field-label"]', { hasText: "Notes" }).click();
  await expect(notes(page)).toBeFocused();
  await page.keyboard.type("Piano");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Strings");
  await expect(notes(page)).toHaveValue("Piano\nStrings");
  await page.keyboard.press("Tab");
  await expect(last(page)).toHaveText("Saved notes: 2 lines");
});
