import type { Page } from "@playwright/test";
import { focus } from "../../system/core";
import { box, expect, inkLeft, last, settled, test } from "./play";

const card = (page: Page) => page.locator('[data-part="card"]', { hasText: "Busy and empty" }).first();
const name = (page: Page) => page.getByRole("button", { name: "Advanced" });
const part = (page: Page) => page.locator('[data-slot="collapsible"]', { has: name(page) });
const held = (page: Page) => part(page).locator('[data-slot="collapsible-panel"]');
const file = (page: Page) => page.getByLabel("File name", { exact: true });

type Box = Awaited<ReturnType<typeof box>>;
const right = (thing: Box) => thing.x + thing.width;

test("a press on its name shows what it holds, and a second press hides that again", async ({ page }) => {
  await expect(file(page)).toHaveCount(0);
  await name(page).click();
  await expect(file(page)).toBeVisible();
  await expect(name(page)).toHaveAttribute("aria-expanded", "true");
  await expect(last(page)).toHaveText("Opened Advanced");
  await name(page).click();
  await expect(file(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Closed Advanced");
});

test("its name starts where the name of the card starts, and its arrow ends where what it holds ends", async ({ page }) => {
  await name(page).click();
  await settled(held(page));
  expect(await inkLeft(name(page).locator('[data-part="label"]'))).toBeCloseTo(await inkLeft(card(page).locator('[data-part="card-title"]')), 0);
  const [arrow, field] = [await box(name(page).locator('[data-part="icon"]')), await box(page.locator('[data-slot="input-group"]', { has: file(page) }))];
  expect(right(arrow)).toBeCloseTo(right(field), 0);
});

test("the pointer has it come at the height it takes, the keyboard has it there at once", async ({ page }) => {
  await name(page).click();
  await expect(held(page)).not.toHaveCSS("transition-duration", "0s");
  await name(page).click();
  await expect(file(page)).toHaveCount(0);
  await name(page).press("Enter");
  await expect(held(page)).toHaveCSS("transition-duration", "0s");
  await expect(file(page)).toBeVisible();
});

test("what it holds has room for the ring of keyboard focus, so the ring is never cut off", async ({ page }) => {
  await name(page).click();
  await settled(held(page));
  const reach = focus.gap + focus.line + focus.ring;
  const [cut, tail, button] = [await box(held(page)), await box(part(page).locator('[data-slot="number-input-group"]')), await box(name(page))];
  expect(tail.x).toBeCloseTo(button.x, 0);
  expect(tail.x - cut.x).toBeGreaterThanOrEqual(reach);
  expect(cut.y + cut.height - (tail.y + tail.height)).toBeGreaterThanOrEqual(reach);
  expect(right(cut) - right(await box(page.locator('[data-slot="input-group"]', { has: file(page) })))).toBeGreaterThanOrEqual(reach);
});
