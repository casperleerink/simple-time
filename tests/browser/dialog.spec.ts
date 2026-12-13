import type { Page } from "@playwright/test";
import { toast as rules } from "../../system/core";
import { box, expect, last, said, sides, stopClock, test } from "./play";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const dialog = (page: Page) => page.getByRole("dialog", { name: "Export track" });
const question = (page: Page) => page.getByRole("alertdialog", { name: "Delete this track?" });
const toasts = (page: Page) => page.locator('[data-slot="toast"]');
const open = async (page: Page) => {
  await button(page, "Export…").click();
  await expect(dialog(page)).toBeVisible();
};

const ask = async (page: Page) => {
  await button(page, "Delete track…").click();
  await expect(question(page)).toBeVisible();
};

const windowSize = (page: Page) => page.evaluate(() => ({ width: innerWidth, height: innerHeight }));

/**
 * Presses the buttons that make toasts, with the clock of the page stopped, and lets half the time of a toast pass.
 * So the toasts have come in, and stay until the test lets the rest of their time pass.
 */
const make = async (page: Page, ...names: string[]) => {
  await stopClock(page);
  for (const name of names) await button(page, name).click();
  await page.clock.runFor(rules.duration / 2);
};

const three = async (page: Page) => {
  await make(page, "Toast", "Failed toast", "Warning toast");
  await expect(said(page)).toHaveText(["Input is clipping", "Export failed", "Saved"]);
};

/** Where every toast is, the newest first. */
const stack = (page: Page) =>
  toasts(page).evaluateAll((all) =>
    all.map((toast) => {
      const { top, bottom, width, left } = toast.getBoundingClientRect();
      return { top, bottom, width, middle: left + width / 2 };
    }),
  );

/** Each toast with the one that came after it. */
const pairs = <Toast>(all: readonly Toast[]) =>
  all.flatMap((newer, index) => {
    const older = all[index + 1];
    return older ? [{ older, newer }] : [];
  });

test("its trigger opens it in the middle of the window, over a page that is dimmed from edge to edge, with the keyboard on its first field", async ({ page }) => {
  await open(page);
  await expect(dialog(page).getByRole("textbox", { name: "Name" })).toBeFocused();
  const window = await windowSize(page);
  expect(await box(page.locator('[data-slot="dialog-backdrop"]'))).toEqual({ x: 0, y: 0, ...window });
  await expect(async () => {
    const { middle } = await sides(dialog(page));
    expect(middle.x).toBeCloseTo(window.width / 2, 0);
    expect(middle.y).toBeCloseTo(window.height / 2, 0);
  }).toPass();
});

test("opened by the pointer it grows into place, opened by the keyboard it is there at once", async ({ page }) => {
  await button(page, "Export…").click();
  await expect(dialog(page)).not.toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await button(page, "Export…").press("Enter");
  await expect(dialog(page)).toHaveCSS("transition-duration", "0s");
  await expect(page.locator('[data-slot="dialog-backdrop"]')).toHaveCSS("transition-duration", "0s");
});

test("a toast that answers a key still slides in, because it is news", async ({ page }) => {
  await button(page, "Delete track…").press("Enter");
  await question(page).getByRole("button", { name: "Delete" }).press("Enter");
  await expect(toasts(page).first()).not.toHaveCSS("transition-duration", "0s");
});

test("Tab goes round inside it: its fields, then its answers, and its close button last", async ({ page }) => {
  await open(page);
  const inside = dialog(page);
  const name = inside.getByRole("textbox", { name: "Name" });
  const close = inside.getByRole("button", { name: "Close" });
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  const round = [
    name,
    inside.getByRole("combobox", { name: "Format" }),
    inside.getByRole("switch", { name: "Include effects" }),
    inside.getByRole("button", { name: "Cancel" }),
    inside.getByRole("button", { name: "Export" }),
    close,
    name,
  ];
  for (const stop of round) {
    await page.keyboard.press("Tab");
    await expect(stop).toBeFocused();
  }
});

test("its close button stands level with its title, and its icon and its answers end where its fields end, the main one last", async ({ page }) => {
  await open(page);
  const inside = dialog(page);
  await expect(async () => {
    const title = await sides(inside.getByRole("heading", { name: "Export track" }));
    const close = await sides(inside.getByRole("button", { name: "Close" }));
    expect(close.middle.y).toBeCloseTo(title.middle.y, 0);
    expect(close.left).toBeGreaterThanOrEqual(title.right);
    const field = await sides(inside.locator('[data-slot="input-group"]'));
    const cancel = await sides(inside.getByRole("button", { name: "Cancel" }));
    const main = await sides(inside.getByRole("button", { name: "Export" }));
    expect(main.right).toBeCloseTo(field.right, 0);
    expect((await sides(inside.getByRole("button", { name: "Close" }).locator('[data-part="icon"]'))).right).toBeCloseTo(field.right, 0);
    expect(cancel.right).toBeLessThan(main.left);
    expect(cancel.top).toBeCloseTo(main.top, 0);
  }).toPass();
});

test("in a small window it keeps the same room from every edge, and its answers stay in view", async ({ page }) => {
  await page.setViewportSize({ width: 380, height: 300 });
  await open(page);
  const window = await windowSize(page);
  await expect(async () => {
    const { left, top, right, bottom } = await sides(dialog(page));
    expect(left).toBeGreaterThan(0);
    expect(window.width - right).toBeCloseTo(left, 0);
    expect(top).toBeCloseTo(left, 0);
    expect(window.height - bottom).toBeCloseTo(left, 0);
  }).toPass();
  await expect(dialog(page).getByRole("button", { name: "Export" })).toBeInViewport({ ratio: 1 });
});

test("a select in it opens over it, and choosing from it leaves the dialog open", async ({ page }) => {
  await open(page);
  const format = dialog(page).getByRole("combobox", { name: "Format" });
  await format.click();
  await page.getByRole("option", { name: "MP3" }).click();
  await expect(format).toHaveText("MP3");
  await expect(format).toBeFocused();
  await expect(dialog(page)).toBeVisible();
});

test("Escape closes an open select first, and only then the dialog", async ({ page }) => {
  await open(page);
  const format = dialog(page).getByRole("combobox", { name: "Format" });
  const options = page.getByRole("listbox", { name: "Format" });
  await format.click();
  await expect(options).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(options).toBeHidden();
  await expect(format).toBeFocused();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
});

test("an answer that takes time holds it open and shows that it is busy, then it closes, a toast says what happened, and the keyboard is back on its trigger", async ({ page }) => {
  await open(page);
  const answer = dialog(page).getByRole("button", { name: "Export" });
  await stopClock(page);
  await answer.click();
  await expect(answer).toHaveAttribute("aria-busy", "true");
  await expect(dialog(page)).toBeVisible();
  await expect(said(page)).toHaveCount(0);
  await page.clock.resume();
  await expect(dialog(page)).toHaveCount(0);
  await expect(said(page)).toHaveText(["Track exported"]);
  await expect(button(page, "Export…")).toBeFocused();
});

test("Escape, Cancel and the close button close it, do nothing, and give the keyboard back to its trigger", async ({ page }) => {
  const ways = [() => page.keyboard.press("Escape"), () => dialog(page).getByRole("button", { name: "Cancel" }).click(), () => dialog(page).getByRole("button", { name: "Close" }).click()];
  for (const leave of ways) {
    await open(page);
    await leave();
    await expect(dialog(page)).toHaveCount(0);
    await expect(button(page, "Export…")).toBeFocused();
  }
  await expect(toasts(page)).toHaveCount(0);
});

test("a press outside closes it, and does not press what is under it", async ({ page }) => {
  await open(page);
  const under = await sides(button(page, "Delete track…"));
  expect(under.left).toBeLessThan((await sides(dialog(page))).left);
  await page.mouse.click(under.left + 2, under.middle.y);
  await expect(dialog(page)).toHaveCount(0);
  await expect(question(page)).toHaveCount(0);
});

test("closing it while it still opens leaves the page free to use", async ({ page }) => {
  await button(page, "Export…").click();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await button(page, "Toast").click();
  await expect(said(page)).toHaveText(["Saved"]);
});

test("a question opens with the keyboard on the answer that changes nothing", async ({ page }) => {
  await ask(page);
  await expect(question(page).getByRole("button", { name: "Cancel" })).toBeFocused();
});

test("a press outside does not answer a question, and does not press what is under it", async ({ page }) => {
  await ask(page);
  const under = await sides(button(page, "Export…"));
  await page.mouse.click(under.middle.x, under.middle.y);
  await question(page).getByRole("button", { name: "Delete" }).click();
  await expect(said(page)).toHaveText(["Track deleted"]);
  await expect(dialog(page)).toHaveCount(0);
});

test("Escape and Cancel say no to a question: nothing is done, and the keyboard is back where it was", async ({ page }) => {
  for (const no of [() => page.keyboard.press("Escape"), () => question(page).getByRole("button", { name: "Cancel" }).click()]) {
    await ask(page);
    await no();
    await expect(question(page)).toHaveCount(0);
    await expect(button(page, "Delete track…")).toBeFocused();
  }
  await expect(toasts(page)).toHaveCount(0);
});

test("the yes to a question does what was asked, and the keyboard is back where it was", async ({ page }) => {
  await ask(page);
  await question(page).getByRole("button", { name: "Delete" }).click();
  await expect(question(page)).toHaveCount(0);
  await expect(said(page)).toHaveText(["Track deleted"]);
  await expect(button(page, "Delete track…")).toBeFocused();
});

test("a toast shows in the bottom corner of the window, as far from the side as from the bottom", async ({ page }) => {
  await make(page, "Toast");
  const window = await windowSize(page);
  await expect(async () => {
    const { right, bottom } = await sides(toasts(page));
    expect(window.width - right).toBeGreaterThan(0);
    expect(window.height - bottom).toBeCloseTo(window.width - right, 0);
  }).toPass();
});

test("a toast about how something went starts with a dot in the colour of its tone, and a plain one has none", async ({ page }) => {
  await three(page);
  const dot = (title: string) => toasts(page).filter({ hasText: title }).locator('[data-part="toast-dot"]');
  const colour = (title: string) => dot(title).evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect(dot("Saved")).toHaveCount(0);
  expect(await colour("Export failed")).not.toBe(await colour("Input is clipping"));
  for (const title of ["Export failed", "Input is clipping"]) {
    const words = await sides(toasts(page).filter({ hasText: title }).locator('[data-slot="toast-title"]'));
    expect((await sides(dot(title))).right).toBeLessThan(words.left);
  }
});

test("older toasts wait behind the newest, each one a little higher and a little narrower", async ({ page }) => {
  await three(page);
  await page.mouse.move(0, 0);
  await expect(async () => {
    for (const { older, newer } of pairs(await stack(page))) {
      expect(older.top).toBeLessThan(newer.top);
      expect(older.bottom).toBeLessThan(newer.bottom);
      expect(older.width).toBeLessThan(newer.width);
      expect(older.middle).toBeCloseTo(newer.middle, 0);
    }
  }).toPass();
});

test("with the pointer on them the toasts stand apart: all as wide, the same room between them, none over another", async ({ page }) => {
  await three(page);
  await toasts(page).first().hover();
  await expect(async () => {
    const rooms = pairs(await stack(page)).map(({ older, newer }) => {
      expect(older.width).toBeCloseTo(newer.width, 0);
      return newer.top - older.bottom;
    });
    for (const room of rooms) {
      expect(room).toBeGreaterThan(0);
      expect(room).toBeCloseTo(Math.max(...rooms), 0);
    }
  }).toPass();
});

test("the action of a toast runs, and takes its toast away", async ({ page }) => {
  await ask(page);
  await question(page).getByRole("button", { name: "Delete" }).click();
  await page.getByRole("region", { name: "Notifications" }).getByRole("button", { name: "Undo" }).click();
  await expect(last(page)).toHaveText("Chose Undo delete");
  await expect(toasts(page)).toHaveCount(0);
});

test("a toast stays for its time, and then goes by itself", async ({ page }) => {
  await make(page, "Toast");
  await expect(toasts(page)).toHaveCSS("opacity", "1");
  await page.clock.runFor(rules.duration);
  await expect(toasts(page)).toHaveCount(0);
});
