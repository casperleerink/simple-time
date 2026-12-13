import { mkdir, rm, writeFile } from "node:fs/promises";
import { build, pages } from "./pages";

const dist = new URL("../dist/", import.meta.url);

/** The site as files: every page under the links to the others, and nothing else. */
const built = await Promise.all(Object.values(pages).map(async (page) => ({ ...page(), ...(await build(page())) })));
const failed = built.filter((page) => !page.ok);
if (failed.length > 0) throw new Error(failed.map((page) => `${page.script} did not build`).join("\n"));
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await Promise.all(built.map((page) => writeFile(new URL(page.file, dist), page.html)));
