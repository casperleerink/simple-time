import type { Locator, Page } from "@playwright/test";
import { box, expect, last, test } from "./play";

const edit = (page: Page) => page.getByRole("toolbar", { name: "Edit" });
const transport = (page: Page) => page.getByRole("toolbar", { name: "Transport" });
const press = (page: Page, name: string) => edit(page).getByRole("button", { name, exact: true });
const tool = (page: Page, name: string) => edit(page).getByRole("radio", { name });

/** Every control of the edit toolbar, in the order it shows. */
const controls = (page: Page) => [
  press(page, "Undo"),
  press(page, "Redo"),
  tool(page, "Select"),
  tool(page, "Draw"),
  tool(page, "Split"),
  press(page, "Snap"),
  press(page, "Clip"),
  press(page, "Swing"),
];

const sides = async (thing: Locator) => {
  const { x, y, width, height } = await box(thing);
  return { left: x, top: y, right: x + width, bottom: y + height, height };
};

const fill = (thing: Locator) => thing.evaluate((element) => getComputedStyle(element).backgroundColor);

test("Tab stops on a toolbar once and then goes past it, and coming back the keyboard is on the control it left", async ({ page }) => {
  await page.getByRole("button", { name: "Commands" }).focus();
  await page.keyboard.press("Tab");
  await expect(press(page, "Undo")).toBeFocused();
  await page.keyboard.press("End");
  await expect(press(page, "Swing")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tab", { name: "Mixer" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(press(page, "Swing")).toBeFocused();
});

test("the arrow keys walk every control, also one that is off, and go round at both ends", async ({ page }) => {
  const all = controls(page);
  await press(page, "Undo").focus();
  for (const next of [...all.slice(1), ...all.slice(0, 1)]) {
    await page.keyboard.press("ArrowRight");
    await expect(next).toBeFocused();
  }
  await page.keyboard.press("ArrowLeft");
  await expect(press(page, "Swing")).toBeFocused();
});

test("Home and End go to the first control and to the last", async ({ page }) => {
  await press(page, "Snap").focus();
  await page.keyboard.press("Home");
  await expect(press(page, "Undo")).toBeFocused();
  await page.keyboard.press("End");
  await expect(press(page, "Swing")).toBeFocused();
});

test("walking through a segmented control chooses nothing, Enter chooses", async ({ page }) => {
  await press(page, "Redo").focus();
  for (const name of ["Select", "Draw"]) {
    await page.keyboard.press("ArrowRight");
    await expect(tool(page, name)).toBeFocused();
  }
  await expect(tool(page, "Select")).toBeChecked();
  await page.keyboard.press("Enter");
  await expect(tool(page, "Draw")).toBeChecked();
  await expect(tool(page, "Select")).not.toBeChecked();
});

test("a button that is off can be reached, but neither a key nor a press runs it", async ({ page }) => {
  await press(page, "Undo").focus();
  await page.keyboard.press("Enter");
  await expect(last(page)).toHaveText("Chose Undo");
  await page.keyboard.press("ArrowRight");
  await expect(press(page, "Redo")).toBeFocused();
  await page.keyboard.press("Enter");
  await press(page, "Redo").click({ force: true });
  await expect(last(page)).toHaveText("Chose Undo");
});

test("Space turns a toggle off and on, and the keyboard stays on it", async ({ page }) => {
  const snap = press(page, "Snap");
  await snap.focus();
  await expect(snap).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(snap).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Space");
  await expect(snap).toHaveAttribute("aria-pressed", "true");
  await expect(snap).toBeFocused();
});

test("ArrowDown opens the menu of a button, Escape closes it, and the walk goes on from that button", async ({ page }) => {
  await press(page, "Clip").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(press(page, "Clip")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(press(page, "Swing")).toBeFocused();
});

test("Enter opens the popover of a button with the keyboard in it, and Escape gives the keyboard back to the button", async ({ page }) => {
  await press(page, "Swing").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Swing" }).getByRole("slider", { name: "Amount" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Swing" })).toHaveCount(0);
  await expect(press(page, "Swing")).toBeFocused();
});

test("a press runs a button, and a row of the menu that a button opens", async ({ page }) => {
  await transport(page).getByRole("button", { name: "Play" }).click();
  await expect(last(page)).toHaveText("Chose Play");
  await press(page, "Clip").click();
  await page.getByRole("menuitem", { name: "Duplicate" }).click();
  await expect(last(page)).toHaveText("Chose Duplicate");
  await expect(press(page, "Clip")).toBeFocused();
});

test("under the pointer an icon button says its name and its shortcut", async ({ page }) => {
  await transport(page).getByRole("button", { name: "Play" }).hover();
  const tip = page.getByRole("tooltip");
  await expect(tip).toContainText("Play");
  await expect(tip).toContainText("Space");
});

test("its buttons are quiet: they look like a ghost button, not like a button on the page", async ({ page }) => {
  const ghost = await fill(page.getByRole("button", { name: "Filter" }));
  expect(ghost).not.toBe(await fill(page.getByRole("button", { name: "Commands" })));
  for (const name of ["Undo", "Redo", "Clip", "Swing"]) expect(await fill(press(page, name))).toBe(ghost);
});

test("the controls of a toolbar are all as high as each other, and smaller in a small toolbar", async ({ page }) => {
  const high = async (bar: Locator) => {
    const heights = await bar.locator(":scope > :is(button, [role=radiogroup])").evaluateAll((all) => all.map((control) => control.getBoundingClientRect().height));
    expect(new Set(heights).size).toBe(1);
    return Math.max(...heights);
  };
  expect(await high(transport(page))).toBeLessThan(await high(edit(page)));
});

test("its controls stand the same room apart and do not touch", async ({ page }) => {
  const at = (name: string) => sides(press(page, name));
  const room = (await at("Redo")).left - (await at("Undo")).right;
  expect(room).toBeGreaterThan(0);
  expect((await at("Clip")).left - (await at("Snap")).right).toBeCloseTo(room, 0);
  expect((await at("Swing")).left - (await at("Clip")).right).toBeCloseTo(room, 0);
});

test("a separator is as tall as an icon, and as far from the controls beside it as an icon is from the control before its own", async ({ page }) => {
  const stands = async (bar: Locator, names: { lead: string; icon: string; before: Locator; after: Locator }) => {
    const rod = await sides(bar.getByRole("separator").first());
    const lead = await sides(bar.getByRole("button", { name: names.lead }));
    const icon = await sides(bar.getByRole("button", { name: names.icon }).locator("svg"));
    const [before, after] = [await sides(names.before), await sides(names.after)];
    expect(rod.top).toBeCloseTo(icon.top, 0);
    expect(rod.bottom).toBeCloseTo(icon.bottom, 0);
    expect(rod.left - before.right).toBeCloseTo(icon.left - lead.right, 0);
    expect(after.left - rod.right).toBeCloseTo(icon.left - lead.right, 0);
  };
  await stands(edit(page), { lead: "Undo", icon: "Redo", before: press(page, "Redo"), after: edit(page).getByRole("radiogroup", { name: "Tool" }) });
  await stands(transport(page), { lead: "Play", icon: "Stop", before: transport(page).getByRole("button", { name: "Record" }), after: transport(page).getByRole("button", { name: "Loop" }) });
});
