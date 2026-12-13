import type { Page } from "@playwright/test";
import { box, expect, inkLeft, last, rested, test } from "./play";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const menus = (page: Page) => page.locator('[data-slot="menu-content"][data-open]');
const row = (page: Page, name: string) => page.getByRole("menuitem", { name, exact: true });
const check = (page: Page, name: string) => page.getByRole("menuitemcheckbox", { name, exact: true });
const names = (page: Page) => menus(page).first().locator('[data-part="label"]');
const lit = (page: Page) => page.locator('[data-slot="menu-content"] [data-highlighted] [data-part="label"]');

type Box = Awaited<ReturnType<typeof box>>;
const right = (thing: Box) => thing.x + thing.width;
const bottom = (thing: Box) => thing.y + thing.height;

/** They all start, or all end, at the same place. */
const expectInLine = (places: readonly number[]) => {
  for (const place of places) expect(place).toBeCloseTo(places[0] ?? Number.NaN, 0);
};

const openByKey = async (page: Page, name = "Track") => {
  await button(page, name).press("Enter");
  await expect(menus(page)).toBeVisible();
};

test("it hangs under its trigger, their edges in line on the side it was told to hang from", async ({ page }) => {
  await button(page, "Clip").click();
  const [clip, fromStart] = [await box(button(page, "Clip")), await rested(menus(page))];
  expect(fromStart.x).toBeCloseTo(clip.x, 0);
  expect(fromStart.y).toBeGreaterThanOrEqual(bottom(clip));
  await page.keyboard.press("Escape");
  await expect(menus(page)).toHaveCount(0);
  await button(page, "Track").click();
  const [track, fromEnd] = [await box(button(page, "Track")), await rested(menus(page))];
  expect(right(fromEnd)).toBeCloseTo(right(track), 0);
  expect(fromEnd.y).toBeGreaterThanOrEqual(bottom(track));
});

test("a row is as tall as the button that opened its menu, when both are the same size", async ({ page }) => {
  for (const name of ["Track", "Clip"]) {
    await openByKey(page, name);
    await rested(menus(page));
    expect((await box(row(page, "Rename"))).height).toBe((await box(button(page, name))).height);
    await page.keyboard.press("Escape");
    await expect(menus(page)).toHaveCount(0);
  }
});

test("every name starts in one line, whether its row has a check or not", async ({ page }) => {
  await openByKey(page);
  await rested(menus(page));
  await expect(names(page)).toHaveCount(7);
  expectInLine(await Promise.all((await names(page).all()).map(inkLeft)));
});

test("a shortcut is quieter than the name of its row, but in a row of danger it has the colour of the name", async ({ page }) => {
  await openByKey(page);
  await rested(menus(page));
  const colours = async (name: string) => {
    const colour = (part: string) =>
      row(page, name)
        .locator(part)
        .evaluate((node) => getComputedStyle(node).color);
    return { name: await colour('[data-part="label"]'), shortcut: await colour('[data-slot="menu-shortcut"]') };
  };
  const [plain, danger] = [await colours("Duplicate"), await colours("Delete")];
  expect(plain.shortcut).not.toBe(plain.name);
  expect(danger.shortcut).toBe(danger.name);
  expect(danger.name).not.toBe(plain.name);
});

test("shortcuts end in one line, clear of the names before them", async ({ page }) => {
  await openByKey(page);
  const shortcuts = menus(page).locator('[data-slot="menu-shortcut"]');
  await expect(shortcuts).toHaveCount(3);
  await rested(menus(page));
  expectInLine((await Promise.all((await shortcuts.all()).map(box))).map(right));
  const longest = row(page, "Duplicate");
  expect(right(await box(longest.locator('[data-part="label"]')))).toBeLessThan((await box(longest.locator('[data-slot="menu-shortcut"]'))).x);
});

test("a submenu opens beside its row and level with it, never over the menu, on the side that has room", async ({ page }) => {
  for (const name of ["Clip", "Track"]) {
    await button(page, name).click();
    await row(page, "Insert").hover();
    const [menu, sub] = [await rested(menus(page).first()), await rested(menus(page).nth(1))];
    expect(sub.x >= right(menu) || right(sub) <= menu.x).toBe(true);
    expect((await box(row(page, "Filter"))).y).toBeCloseTo((await box(row(page, "Insert"))).y, 0);
    await expect(menus(page).nth(1)).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(menus(page)).toHaveCount(0);
  }
});

test("a press on a row of a submenu runs it, closes every menu and gives the keyboard back to the trigger", async ({ page }) => {
  await button(page, "Track").click();
  await row(page, "Insert").hover();
  await row(page, "Reverb").click();
  await expect(menus(page)).toHaveCount(0);
  await expect(last(page)).toHaveText("Chose Insert reverb");
  await expect(button(page, "Track")).toBeFocused();
});

test("Enter on the trigger lights the first row, and arrow keys, End and typing move the keyboard from row to row", async ({ page }) => {
  await openByKey(page);
  await expect(lit(page)).toHaveText(["Rename"]);
  await expect(row(page, "Rename")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Duplicate"]);
  await page.keyboard.press("End");
  await expect(lit(page)).toHaveText(["Delete"]);
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Rename"]);
  await page.keyboard.type("i");
  await expect(lit(page)).toHaveText(["Insert"]);
  await expect(row(page, "Insert")).toBeFocused();
});

test("ArrowRight opens a submenu on its first row, and ArrowLeft goes back to the row it came from", async ({ page }) => {
  await openByKey(page);
  await page.keyboard.type("i");
  await page.keyboard.press("ArrowRight");
  await expect(menus(page)).toHaveCount(2);
  await expect(row(page, "Filter")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(menus(page)).toHaveCount(1);
  await expect(row(page, "Insert")).toBeFocused();
});

test("a row with a check changes what it stands for and leaves the menu open", async ({ page }) => {
  const snap = page.locator('[role="switch"]').first();
  await expect(snap).toHaveAttribute("aria-checked", "true");
  await openByKey(page);
  await page.keyboard.type("s");
  await expect(lit(page)).toHaveText(["Snap to grid"]);
  await page.keyboard.press("Enter");
  await expect(check(page, "Snap to grid")).toHaveAttribute("aria-checked", "false");
  await expect(menus(page)).toBeVisible();
  await expect(snap).toHaveAttribute("aria-checked", "false");
});

test("a row that is off does not run, by a press or by Enter", async ({ page }) => {
  await openByKey(page);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(lit(page)).toHaveText(["Freeze"]);
  await page.keyboard.press("Enter");
  await row(page, "Freeze").click({ force: true });
  await expect(menus(page)).toBeVisible();
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("Escape closes it and gives the keyboard back to the trigger", async ({ page }) => {
  await openByKey(page);
  await page.keyboard.press("Escape");
  await expect(menus(page)).toHaveCount(0);
  await expect(button(page, "Track")).toBeFocused();
  await expect(last(page)).toHaveText("Nothing done yet");
});

test("Tab closes it and moves the keyboard on to what comes after the trigger", async ({ page }) => {
  await openByKey(page);
  await page.keyboard.press("Tab");
  await expect(menus(page)).toHaveCount(0);
  await expect(button(page, "More")).toBeFocused();
});

test("a press outside closes it, and so does a second press on the trigger", async ({ page }) => {
  await button(page, "Track").click();
  await expect(menus(page)).toBeVisible();
  await page.mouse.click(20, 800);
  await expect(menus(page)).toHaveCount(0);
  await button(page, "Track").click();
  await expect(menus(page)).toBeVisible();
  await button(page, "Track").click();
  await expect(menus(page)).toHaveCount(0);
});

test("opened by the keyboard it is there at once, opened by the pointer it moves in", async ({ page }) => {
  await openByKey(page);
  await expect(menus(page)).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Escape");
  await expect(menus(page)).toHaveCount(0);
  await button(page, "Track").click();
  await expect(menus(page)).not.toHaveCSS("transition-duration", "0s");
});

test("pressed many times fast, it ends where the last press says", async ({ page }) => {
  const track = button(page, "Track");
  for (let press = 0; press < 5; press++) await track.click();
  await expect(track).toHaveAttribute("aria-expanded", "true");
  await expect(menus(page)).toHaveCount(1);
  await expect(menus(page)).toHaveCSS("opacity", "1");
  await track.click();
  await expect(track).toHaveAttribute("aria-expanded", "false");
  await expect(menus(page)).toHaveCount(0);
});

test("a press on something else while it closes is not lost", async ({ page }) => {
  await button(page, "Track").click();
  await expect(menus(page)).toBeVisible();
  await button(page, "Track").click();
  await button(page, "Filter").click();
  await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible();
});

test("a right press on a thing opens its menu at the pointer, with no row under it, and a row acts on that thing", async ({ page }) => {
  const gain = page.getByRole("slider", { name: "Gain" });
  await gain.press("ArrowUp");
  await expect(gain).not.toHaveAttribute("aria-valuenow", "0");
  const knob = await box(gain);
  const pointer = { x: knob.x + knob.width / 2, y: knob.y + knob.height / 2 };
  await page.mouse.click(pointer.x, pointer.y, { button: "right" });
  const [menu, first] = [await rested(menus(page)), await box(row(page, "Reset"))];
  expect(menu.x).toBeCloseTo(pointer.x, 0);
  expect(first.y).toBeGreaterThan(pointer.y);
  expect(menu.y).toBeLessThan(pointer.y + first.height);
  await row(page, "Reset").click();
  await expect(menus(page)).toHaveCount(0);
  await expect(gain).toHaveAttribute("aria-valuenow", "0");
});
