import { install } from "../../scripts/published";
import { expect, said, homeTest as test } from "./play";

test("its button copies the command that adds the system to a project, and says that it did", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await expect(page.getByLabel("Add it to a project")).toHaveValue(install);
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(said(page)).toHaveText("Copied the command");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(install);
});
