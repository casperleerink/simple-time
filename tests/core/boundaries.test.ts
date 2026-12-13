import { expect, test } from "bun:test";
import { Glob } from "bun";
import manifest from "../../package.json";

const system = new URL("../../system/", import.meta.url).pathname;

const imports = async (folder: string) => {
  const found: { file: string; from: string }[] = [];
  for (const file of new Glob("*.{ts,tsx}").scanSync(`${system}${folder}`))
    for (const match of (await Bun.file(`${system}${folder}/${file}`).text()).matchAll(/^(?:import|export)\b[^"]*from\s*"([^"]+)"/gm)) found.push({ file: `${folder}/${file}`, from: match[1] ?? "" });
  return found;
};

test("the core takes from nothing but itself, so every implementation can be built on it", async () => {
  expect((await imports("core")).filter(({ from }) => !from.startsWith("./"))).toEqual([]);
});

test("the web takes only from the system and from what the project installs with it, so the system folder can be copied whole", async () => {
  const installed = Object.keys(manifest.dependencies);
  const inside = (from: string) => from.startsWith("./") || from === "../core";
  const allowed = (from: string) => installed.some((name) => from === name || from.startsWith(`${name}/`));
  expect((await imports("web")).filter(({ from }) => !inside(from) && !allowed(from))).toEqual([]);
});
