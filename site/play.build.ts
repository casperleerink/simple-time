import { mkdir, writeFile } from "node:fs/promises";
import { font } from "../system/core";
import { systemCss } from "../system/web";

const built = await Bun.build({ entrypoints: [new URL("play.tsx", import.meta.url).pathname], target: "browser", format: "iife", minify: true, define: { "process.env.NODE_ENV": JSON.stringify("production") } });
const script = (await built.outputs[0]?.text())?.replaceAll("</script", "<\\/script");
if (!built.success || !script) throw new AggregateError(built.logs, "The playground did not build");

const css = `
.play{display:grid;gap:var(--space-16);padding:var(--space-16);border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 12px/16px var(--font);-webkit-font-smoothing:antialiased}
.play .row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--space-16)}
.play header .row{gap:var(--space-4)}
.play .top{align-items:flex-start}
.play .wide{gap:var(--space-32)}
.play .fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:var(--space-16)}
.play .stack{display:grid;gap:var(--space-6)}
.play .form{display:grid;gap:var(--space-16)}
.play .out{display:grid;justify-items:center;gap:var(--space-4);padding-top:6px;color:var(--color-text-secondary);font:500 12px/16px var(--font)}
.play .across{display:grid;gap:var(--space-16);flex:1;min-width:200px;align-self:center}
.play .last{margin:0;color:var(--color-text-secondary)}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Playground</title>
<link href="https://fonts.googleapis.com/css2?family=${font.family.replaceAll(" ", "+")}:wght@400;500;600&display=swap" rel="stylesheet">
<style>${await Bun.file(new URL(import.meta.resolve("@ui-sdk/core/layer.css"))).text()}${systemCss}${css}</style>
</head>
<body>
<div id="root"></div>
<script>${script}</script>
</body>
</html>
`;

const out = new URL("../dist/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL("play.html", out), html);
