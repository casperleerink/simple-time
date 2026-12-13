import { execFileSync } from "node:child_process";

/** The playground the tests open is built from the source as it is now. */
export default () => {
  execFileSync("bun", ["site/play.build.ts"], { stdio: "inherit" });
};
