import { bundle } from "./bundle";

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
.play .window{height:360px}
.play .last{margin:0;color:var(--color-text-secondary)}`;

await bundle({ name: "play", title: "Playground", entry: new URL("play.tsx", import.meta.url).pathname, css });
