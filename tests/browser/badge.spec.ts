import type { Page } from "@playwright/test";
import { badge } from "../../system/core";
import { box, expect, test } from "./play";

const said = (page: Page, word: string) => page.locator('[data-part="badge"]', { hasText: word });
const dot = (page: Page, word: string) => said(page, word).locator('[data-part="badge-dot"]');
const drawn = (page: Page, word: string) => dot(page, word).evaluate((element) => getComputedStyle(element).backgroundColor);

test("a count alone is a circle, and a word is a pill of the same height", async ({ page }) => {
  const [count, word] = [await box(said(page, "0")), await box(said(page, "Beta"))];
  expect([count.width, count.height]).toEqual([badge.height, badge.height]);
  expect(word.height).toBe(badge.height);
  expect(word.width).toBeGreaterThan(word.height);
});

test("in the head of a card it stands on the line of the name, and ends where what the card holds ends", async ({ page }) => {
  const card = page.locator('[data-part="card"]', { has: page.getByRole("menubar", { name: "Sound Tools" }) });
  const [count, name, held] = [
    await box(card.locator('[data-part="card-action"] [data-part="badge"]')),
    await box(card.locator('[data-part="card-title"]')),
    await box(card.locator('[data-slot="textarea"]')),
  ];
  expect(count.x + count.width).toBeCloseTo(held.x + held.width, 0);
  expect(count.y + count.height / 2).toBeCloseTo(name.y + name.height / 2, 0);
});

test("only a badge with a tone has a dot, and each tone has its own colour", async ({ page }) => {
  await expect(dot(page, "Beta")).toHaveCount(0);
  const colours = [await drawn(page, "Saved"), await drawn(page, "Clipping"), await drawn(page, "Offline")];
  expect(new Set(colours).size).toBe(3);
  expect(colours).not.toContain("rgba(0, 0, 0, 0)");
});
