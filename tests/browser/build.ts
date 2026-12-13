import { execFileSync } from "node:child_process";

/** The pages the tests open are built from the source as it is now. */
export default () => {
  for (const script of ["site/play.build.ts", "site/examples.build.ts"]) execFileSync("bun", [script], { stdio: "inherit" });
};
