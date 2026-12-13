import { mkdir, writeFile } from "node:fs/promises";
import { Glob } from "bun";
import { bundle } from "./bundle";

const folder = new URL("../examples/web/", import.meta.url).pathname;
const names = [...new Glob("*.tsx").scanSync(folder)].map((file) => file.replace(".tsx", "")).sort();

/** Every example on one page, each under its file name. An example is a file in `examples/web` whose default export is a component. */
const entry = `import { createRoot } from "react-dom/client";
import { System } from "../system/web";
${names.map((name, index) => `import Example${index} from "../examples/web/${name}";`).join("\n")}

createRoot(document.getElementById("root")).render(
  <System>
  <main className="examples">
${names.map((name, index) => `    <section data-example="${name}"><h2>${name}.tsx</h2><Example${index} /></section>`).join("\n")}
  </main>
  </System>,
);
`;

const css = `
.examples{display:grid;gap:var(--space-32);padding:var(--space-16);border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 14px/20px var(--font);-webkit-font-smoothing:antialiased}
.examples>section{display:grid;gap:var(--space-12);justify-items:start}
.examples>section>:not(h2,button){width:100%;max-width:880px}
.examples h2{margin:0;color:var(--color-text-secondary);font:500 12px/16px var(--font)}`;

const dist = new URL("../dist/", import.meta.url);
await mkdir(dist, { recursive: true });
await writeFile(new URL("examples.entry.tsx", dist), entry);
await bundle({ name: "examples", title: "Examples", entry: new URL("examples.entry.tsx", dist).pathname, css });
