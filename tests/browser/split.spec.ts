import type { Locator, Page } from "@playwright/test";
import { split } from "../../system/core";
import { box, expect, last, sides, test } from "./play";

const handle = (page: Page, part: string) => page.getByRole("separator", { name: `Resize ${part}` });
const pane = (page: Page, title: string) => page.locator('.window [data-slot="resizable-panel"]', { has: page.locator(`:scope > [data-part="card"] > [data-part="card-head"]:has-text("${title}")`) });
const line = (thing: Locator) => thing.evaluate((element) => getComputedStyle(element, "::after").opacity);

const drag = async (page: Page, thing: Locator, by: { x?: number; y?: number }) => {
  const { middle } = await sides(thing);
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x + (by.x ?? 0), middle.y + (by.y ?? 0), { steps: 8 });
};

test.beforeEach(async ({ page }) => {
  await page.locator(".window").scrollIntoViewIfNeeded();
});

test("a drag on the gap between two parts moves it as far as the pointer goes, and tells the sizes when it is let go", async ({ page }) => {
  const [browser, editor] = [await box(pane(page, "Browser")), await box(pane(page, "Arrangement"))];
  await drag(page, handle(page, "browser"), { x: 60 });
  expect((await box(pane(page, "Browser"))).width).toBeCloseTo(browser.width + 60, 0);
  expect((await box(pane(page, "Arrangement"))).width).toBeCloseTo(editor.width - 60, 0);
  await expect(last(page)).toHaveText("Nothing done yet");
  await page.mouse.up();
  await expect(last(page)).toHaveText(/^Sizes \d+, \d+, \d+$/);
});

test("parts one over another are dragged up and down", async ({ page }) => {
  const mixer = await box(pane(page, "Mixer"));
  await drag(page, handle(page, "arrangement"), { y: -40 });
  await page.mouse.up();
  expect((await box(pane(page, "Mixer"))).height).toBeCloseTo(mixer.height + 40, 0);
});

test("an arrow key moves the gap one step, and with Shift a large one", async ({ page }) => {
  const gap = handle(page, "browser");
  const start = Number(await gap.getAttribute("aria-valuenow"));
  await gap.press("ArrowRight");
  await expect(gap).toHaveAttribute("aria-valuenow", String(start + split.step));
  await gap.press("Shift+ArrowLeft");
  await expect(gap).toHaveAttribute("aria-valuenow", String(start + split.step - split.largeStep));
});

test("Enter folds away a part that can fold, and Enter brings it back as wide as it was", async ({ page }) => {
  const gap = handle(page, "browser");
  const { width } = await box(pane(page, "Browser"));
  await gap.press("Enter");
  await expect(pane(page, "Browser")).toHaveAttribute("data-collapsed");
  expect((await box(pane(page, "Browser"))).width).toBe(0);
  await gap.press("Enter");
  await expect(pane(page, "Browser")).not.toHaveAttribute("data-collapsed");
  expect((await box(pane(page, "Browser"))).width).toBeCloseTo(width, 0);
});

test("a part stays between its least and its most size, however far the gap is dragged", async ({ page }) => {
  await drag(page, handle(page, "editor"), { x: -400 });
  await page.mouse.up();
  expect((await box(pane(page, "Inspector"))).width).toBeCloseTo(320, 0);
  await drag(page, handle(page, "editor"), { x: 400 });
  await page.mouse.up();
  expect((await box(pane(page, "Inspector"))).width).toBeCloseTo(160, 0);
});

test("the line on a gap shows under the pointer and under keyboard focus, and at no other time", async ({ page }) => {
  const gap = handle(page, "browser");
  expect(await line(gap)).toBe("0");
  await gap.hover();
  await expect.poll(() => line(gap)).toBe("1");
  await page.mouse.move(20, 20);
  await expect.poll(() => line(gap)).toBe("0");
  await gap.press("ArrowRight");
  expect(await line(gap)).toBe("1");
});
