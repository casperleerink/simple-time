import { mkdir, writeFile } from "node:fs/promises";
import { font } from "../system/core";

const out = new URL("../dist/", import.meta.url);

/** Writes one page that runs in a browser on its own: the script at `entry` bundled into it. The styles of the system come with its `System`. */
export const bundle = async ({ name, title, entry, css }: { name: string; title: string; entry: string; css: string }) => {
  const built = await Bun.build({ entrypoints: [entry], target: "browser", format: "iife", minify: true, define: { "process.env.NODE_ENV": JSON.stringify("production") } });
  const script = (await built.outputs[0]?.text())?.replaceAll("</script", "<\\/script");
  if (!built.success || !script) throw new AggregateError(built.logs, `${title} did not build`);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=${font.family.replaceAll(" ", "+")}:wght@400;500;600&display=swap" rel="stylesheet">
<style>${await Bun.file(new URL(import.meta.resolve("@ui-sdk/core/layer.css"))).text()}${css}</style>
</head>
<body>
<div id="root"></div>
<script>${script}</script>
</body>
</html>
`;
  await mkdir(out, { recursive: true });
  await writeFile(new URL(`${name}.html`, out), html);
};
