import { box, expect, test } from "./play";

test("an icon button in the head of a card ends where what the card holds ends", async ({ page }) => {
  const card = page.locator('[data-part="card"]', { hasText: "Knobs" }).first();
  const body = await box(card.locator('[data-part="card-body"]'));
  const icon = await box(card.locator('[data-part="card-action"] [data-part="icon"]').last());
  expect(icon.x + icon.width).toBeCloseTo(body.x + body.width, 0);
});
