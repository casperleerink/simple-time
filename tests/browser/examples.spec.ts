import { expect, exampleTest as test } from "./play";

test("every example draws something, and none reports an error", async ({ page }) => {
  const examples = page.locator("[data-example]");
  await expect(examples).not.toHaveCount(0);
  for (const example of await examples.all()) await expect(example.locator(":scope > :not(h2)").first()).toBeVisible();
});

test("the export example keeps its dialog open until the name is free or the question is answered with yes", async ({ page }) => {
  await page.getByRole("button", { name: "Export…" }).click();
  const dialog = page.getByRole("dialog", { name: "Export track" });
  await dialog.getByRole("button", { name: "Export" }).click();
  const question = page.getByRole("alertdialog");
  await question.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Export" }).click();
  await question.getByRole("button", { name: "Replace" }).click();
  await expect(dialog).toHaveCount(0);
});
