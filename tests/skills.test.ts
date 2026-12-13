import { expect, test } from "bun:test";
import { type Component, components } from "../system/core";
import { examplesOf, skills } from "../scripts/skills";

test("the skills in the repository are the ones the source gives now", async () => {
  for (const [path, text] of Object.entries(skills())) expect(await Bun.file(new URL(`../${path}`, import.meta.url)).text(), `${path} is stale: run bun run skills`).toBe(text);
});

test("every component is used in an example", () => {
  const bare = (Object.keys(components) as Component[]).filter((name) => examplesOf(name).length === 0);
  expect(bare).toEqual([]);
});
