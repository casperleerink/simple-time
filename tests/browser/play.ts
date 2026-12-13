import { test as base, expect, type Locator, type Page } from "@playwright/test";

/** A test that starts on a page of the site, and fails if the page reported an error while it ran. */
const on = (file: string) =>
  base.extend({
    page: async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto(new URL(`../../dist/${file}`, import.meta.url).href);
      await page.evaluate(() => document.fonts.ready);
      await use(page);
      expect(errors).toEqual([]);
    },
  });

/** A test on the playground, where every component can be used. */
export const test = on("play.html");

/** A test on the page that shows every example. */
export const exampleTest = on("examples.html");

export { expect };

/** Waits until a thing has stopped moving, so that it can be measured: a float grows as it opens. */
export const settled = (thing: Locator) => thing.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)));

/** Where the letters of a thing start, not the box they are in. */
export const inkLeft = (words: Locator) =>
  words.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().x;
  });

/** Where typed text starts in an input. */
export const typedLeft = (input: Locator) => input.evaluate((element) => element.getBoundingClientRect().x + Number.parseFloat(getComputedStyle(element).paddingLeft));

export const box = async (thing: Locator) => {
  const found = await thing.boundingBox();
  if (!found) throw new Error("It is not on the page");
  return found;
};

/** The part of the system the keyboard is on. */
export const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("data-slot") ?? document.activeElement?.tagName);

/** What the playground says was done last. */
export const last = (page: Page) => page.locator(".last");

/** Stops the clock of the page: what takes time waits until the test lets time pass with `page.clock.runFor`. */
export const stopClock = async (page: Page) => {
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 60_000);
};
