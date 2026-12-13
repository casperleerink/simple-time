import type { Locator, Page } from "@playwright/test";
import { motion } from "../../system/core";
import { box, expect, test } from "./play";

const toggle = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const mark = (page: Page, role: "switch" | "checkbox" | "radio", name: string) => page.getByRole(role, { name, exact: true });
/** The name that stands beside a mark. */
const nameOf = (page: Page, of: Locator) => page.locator('[data-part="choice"]', { has: of }).locator('[data-part="label"]');
const thumbOf = (of: Locator) => of.locator('[data-slot="switch-thumb"]');
const grid = (page: Page) => page.getByRole("radiogroup", { name: "Grid" });

/** How far the thumb of a switch is from the end of its track: the start when off, the end when on. */
const inset = async (of: Locator, end: "start" | "end") => {
  const [track, thumb] = [await box(of), await box(thumbOf(of))];
  return end === "start" ? thumb.x - track.x : track.x + track.width - thumb.x - thumb.width;
};

/** The colours a control shows, which is where the pointer resting on it shows. */
const look = (control: Locator) =>
  control.evaluate((element) => {
    const { backgroundImage, backgroundColor, color } = getComputedStyle(element);
    return { backgroundImage, backgroundColor, color };
  });

/** A point above what is drawn of a control, but still inside a fingertip laid on its middle. */
const besideIt = async (control: Locator) => {
  await control.scrollIntoViewIfNeeded();
  const drawn = await box(control);
  expect(drawn.height).toBeLessThan(motion.finger);
  return { x: drawn.x + drawn.width / 2, y: drawn.y + drawn.height / 2 - motion.finger / 2 + 1 };
};

const buttonAt = (page: Page, point: { x: number; y: number }) => page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("button")?.textContent ?? null, point);

test("a press turns a toggle on, and Space and Enter turn it off and on again", async ({ page }) => {
  const mute = toggle(page, "Mute");
  await expect(mute).toHaveAttribute("aria-pressed", "false");
  await mute.click();
  await expect(mute).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(mute).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Enter");
  await expect(mute).toHaveAttribute("aria-pressed", "true");
});

test("held down a toggle gives way, and it turns on and comes back when let go", async ({ page }) => {
  const mute = toggle(page, "Mute");
  await mute.scrollIntoViewIfNeeded();
  const rest = await box(mute);
  await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await box(mute)).width).toBeLessThan(rest.width);
  await expect(mute).toHaveAttribute("aria-pressed", "false");
  await page.mouse.up();
  await expect(mute).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => box(mute)).toEqual(rest);
});

test("the pointer resting on a toggle shows on it", async ({ page }) => {
  const solo = toggle(page, "Solo");
  const rest = await look(solo);
  await solo.hover();
  await expect.poll(() => look(solo)).not.toEqual(rest);
});

test("to a mouse a small toggle is only as large as it is drawn", async ({ page }) => {
  const solo = toggle(page, "Solo");
  const point = await besideIt(solo);
  expect(await buttonAt(page, point)).toBeNull();
  await page.mouse.click(point.x, point.y);
  await expect(solo).toHaveAttribute("aria-pressed", "false");
});

test("a press on the name of a switch turns it, and what shares its state follows", async ({ page }) => {
  const snap = mark(page, "switch", "Snap to grid");
  await expect(snap).toHaveAttribute("aria-checked", "true");
  await nameOf(page, snap).click();
  await expect(snap).toHaveAttribute("aria-checked", "false");
  await expect(mark(page, "checkbox", "Snap to grid")).toHaveAttribute("aria-checked", "false");
});

test("the thumb of a switch rests as far from the end it is at when on as when off, and a press takes it there", async ({ page }) => {
  const [on, off] = [mark(page, "switch", "Snap to grid"), mark(page, "switch", "Follow playhead")];
  const rest = await inset(off, "start");
  expect(rest).toBeGreaterThan(0);
  expect(await inset(on, "end")).toBeCloseTo(rest, 1);
  await off.click();
  await expect(off).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => inset(off, "end")).toBeCloseTo(rest, 1);
});

test("the pointer slides the thumb of a switch, the keyboard moves it at once", async ({ page }) => {
  const [byPointer, byKey] = [mark(page, "switch", "Follow playhead"), mark(page, "switch", "Snap to grid")];
  await byPointer.click();
  await expect(thumbOf(byPointer)).not.toHaveCSS("transition-duration", "0s");
  await byKey.press("Space");
  await expect(byKey).toHaveAttribute("aria-checked", "false");
  await expect(thumbOf(byKey)).toHaveCSS("transition-duration", "0s");
});

test("pressed many times fast, a switch ends where the last press says", async ({ page }) => {
  const follow = mark(page, "switch", "Follow playhead");
  const rest = await inset(follow, "start");
  for (let press = 0; press < 5; press++) await nameOf(page, follow).click();
  await expect(follow).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => inset(follow, "end")).toBeCloseTo(rest, 1);
});

test("a press on the name of a checkbox unchecks it, Space checks it, and the check shows only when it is checked", async ({ page }) => {
  const count = mark(page, "checkbox", "Count in");
  const drawn = count.locator('[data-part="icon"]');
  await expect(drawn).toBeVisible();
  await nameOf(page, count).click();
  await expect(count).toHaveAttribute("aria-checked", "false");
  await expect(drawn).toBeHidden();
  await expect(count).toBeFocused();
  await page.keyboard.press("Space");
  await expect(count).toHaveAttribute("aria-checked", "true");
  await expect(drawn).toBeVisible();
});

test("a checkbox that is off does not change, and the keyboard passes it by", async ({ page }) => {
  const locked = mark(page, "checkbox", "Locked");
  await nameOf(page, locked).click({ force: true });
  await expect(locked).toHaveAttribute("aria-checked", "false");
  await mark(page, "checkbox", "Count in").focus();
  await page.keyboard.press("Tab");
  await expect(grid(page).locator(":focus")).toHaveCount(1);
});

test("every mark is level with its name and the same distance from it", async ({ page }) => {
  const gaps: number[] = [];
  for (const of of [mark(page, "switch", "Snap to grid"), mark(page, "checkbox", "Snap to grid"), mark(page, "radio", "1/8")]) {
    const [drawn, name] = [await box(of), await box(nameOf(page, of))];
    expect(drawn.y + drawn.height / 2).toBeCloseTo(name.y + name.height / 2, 0);
    gaps.push(name.x - drawn.x - drawn.width);
  }
  expect(gaps[0]).toBeGreaterThan(0);
  expect(gaps).toEqual([gaps[0], gaps[0], gaps[0]]);
});

test("a press on the name of a radio chooses it, and no other stays chosen", async ({ page }) => {
  await nameOf(page, mark(page, "radio", "1/4")).click();
  await expect(grid(page).locator('[aria-checked="true"]')).toHaveCount(1);
  await expect(mark(page, "radio", "1/4")).toBeChecked();
});

test("arrow keys move the choice of a radio group and the keyboard with it, around the ends", async ({ page }) => {
  await mark(page, "radio", "1/8").focus();
  await page.keyboard.press("ArrowDown");
  await expect(mark(page, "radio", "1/16")).toBeChecked();
  await expect(mark(page, "radio", "1/16")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(mark(page, "radio", "1/4")).toBeChecked();
  await expect(mark(page, "radio", "1/4")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(mark(page, "radio", "1/16")).toBeChecked();
  await expect(grid(page).locator('[aria-checked="true"]')).toHaveCount(1);
});

test("a radio group is one stop for Tab, and the stop is the chosen radio", async ({ page }) => {
  await mark(page, "checkbox", "Count in").focus();
  await page.keyboard.press("Tab");
  await expect(mark(page, "radio", "1/8")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(grid(page).locator(":focus")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(mark(page, "radio", "1/16")).toBeFocused();
});

test.describe("to a finger", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("a small toggle is as large as a fingertip, so a tap beside what is drawn still presses it", async ({ page }) => {
    const solo = toggle(page, "Solo");
    const point = await besideIt(solo);
    expect(await buttonAt(page, point)).toBe("Solo");
    await page.touchscreen.tap(point.x, point.y);
    await expect(solo).toHaveAttribute("aria-pressed", "true");
  });

  test("a tap leaves nothing on a toggle, though the browser says the finger still rests there", async ({ page }) => {
    const solo = toggle(page, "Solo");
    await solo.scrollIntoViewIfNeeded();
    const rest = await look(solo);
    await solo.tap();
    await solo.tap();
    await expect(solo).toHaveAttribute("aria-pressed", "false");
    expect(await solo.evaluate((element) => element.matches(":hover"))).toBe(true);
    await expect.poll(() => look(solo)).toEqual(rest);
  });
});
