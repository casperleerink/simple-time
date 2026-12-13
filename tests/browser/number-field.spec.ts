import type { Page } from "@playwright/test";
import { field } from "../../system/core";
import { box, expect, last, test, typedLeft } from "./play";

const card = (page: Page) => page.locator('[data-part="card"]', { hasText: "Numbers" }).first();
const number = (page: Page, name: string) => card(page).getByLabel(name, { exact: true });
const boxOf = (page: Page, name: string) => page.locator('[data-slot="field"]', { has: page.getByLabel(name, { exact: true }) }).locator('[data-slot="number-input-group"],[data-slot="input-group"]');
const step = (page: Page, name: string, way: "Increase" | "Decrease") => boxOf(page, name).getByRole("button", { name: way });

/** Drags the name of a field sideways, by `points`. */
const scrub = async (page: Page, field: string, points: number) => {
  const name = card(page).locator('[data-slot="number-input-scrub-area"]', { hasText: field });
  await name.scrollIntoViewIfNeeded();
  const { x, y, height } = await box(name);
  await page.mouse.move(x + 4, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + 4 + points, y + height / 2, { steps: 10 });
  await page.mouse.up();
  return name;
};

test("what is typed is kept between the least and the most once typing is done", async ({ page }) => {
  await number(page, "Tempo").fill("999");
  await expect(last(page)).toHaveText("Nothing done yet");
  await number(page, "Tempo").press("Enter");
  await expect(number(page, "Tempo")).toHaveValue("300");
  await expect(last(page)).toHaveText("Saved Tempo: 300");
});

test("an arrow key and a button each move it one step, and a button that cannot go further is off", async ({ page }) => {
  await number(page, "Attack").press("ArrowUp");
  await expect(number(page, "Attack")).toHaveValue("13");
  await step(page, "Attack", "Increase").click();
  await expect(number(page, "Attack")).toHaveValue("13.5");
  await expect(last(page)).toHaveText("Saved Attack: 13.5");
  await expect(step(page, "Attack", "Decrease")).toBeEnabled();
  await number(page, "Attack").press("Home");
  await expect(number(page, "Attack")).toHaveValue("0");
  await expect(step(page, "Attack", "Decrease")).toBeDisabled();
});

test("a drag on its name moves it one step for every few points, and a press on its name goes to the box", async ({ page }) => {
  const steps = 10;
  const name = await scrub(page, "Tempo", steps * field.number.scrub);
  await expect(number(page, "Tempo")).toHaveValue(String(120 + steps));
  await expect(last(page)).toHaveText(`Saved Tempo: ${120 + steps}`);
  await name.click();
  await expect(number(page, "Tempo")).toBeFocused();
});

test("its name and its box stand in line with those of a text field beside it, and its number starts where typed text starts", async ({ page }) => {
  await page.getByRole("button", { name: "Advanced" }).click();
  const [tail, file] = [page.getByLabel("Tail", { exact: true }), page.getByLabel("File name", { exact: true })];
  await expect(file).toBeVisible();
  const names = await Promise.all(["Tail", "File name"].map((name) => box(page.locator('[data-slot="field-label"]', { hasText: name }))));
  expect(names[0]?.y).toBeCloseTo(names[1]?.y ?? Number.NaN, 0);
  const [numbers, words] = [await box(boxOf(page, "Tail")), await box(boxOf(page, "File name"))];
  expect(numbers.y).toBeCloseTo(words.y, 0);
  expect(numbers.height).toBe(words.height);
  expect((await typedLeft(tail)) - numbers.x).toBeCloseTo((await typedLeft(file)) - words.x, 0);
});

test("a field that is off takes no typing, no steps and no drag", async ({ page }) => {
  await expect(number(page, "Voices")).toBeDisabled();
  await expect(step(page, "Voices", "Increase")).toBeDisabled();
  await scrub(page, "Voices", 40);
  await expect(number(page, "Voices")).toHaveValue("4");
});
