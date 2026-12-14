import { execFileSync } from "node:child_process";
import { pages } from "../../site/pages";

/** The pages the tests open. A test on a page that is not here does not type-check. */
export const opened = ["play", "examples", "home"] as const satisfies readonly (keyof typeof pages)[];

/** The pages the tests open are built from the source as it is now. */
export default () => {
  for (const name of opened) execFileSync("bun", [`site/${pages[name]().script}`], { stdio: "inherit" });
};
