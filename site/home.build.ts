import { focus, motion, text, weight } from "../system/core";
import { bundle } from "./bundle";

const sized = (name: keyof typeof text) => `font-size:${text[name].size}px;line-height:${text[name].line}px;letter-spacing:${text[name].tracking}em`;

const css = `
.home{display:grid;gap:var(--space-32);max-width:880px;margin:0 auto;padding:var(--space-32) var(--space-16);color:var(--color-text);font:400 14px/20px var(--font);-webkit-font-smoothing:antialiased}
.home header,.home section{display:grid;gap:var(--space-12)}
.home h1{margin:0;${sized("5xl")};font-weight:${weight.semibold}}
.home .lead{margin:0;max-width:560px;color:var(--color-text-secondary);${sized("lg")}}
.home h2{margin:0;color:var(--color-text-secondary);${sized("xs")};font-weight:${weight.medium}}
.home .doors{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:var(--space-16)}
.home .door{display:grid;align-content:start;gap:var(--space-4);padding:var(--space-16);border-radius:var(--radius-lg);background-color:var(--color-surface);text-decoration:none;transition:background-color ${motion.press.ms}ms}
.home :is(.door,footer a):focus-visible{outline:${focus.line}px solid var(--color-ink);outline-offset:${focus.gap}px}
.home footer{display:flex;flex-wrap:wrap;gap:var(--space-16)}
.home footer a{color:var(--color-text-secondary);text-decoration:none;${sized("xs")};font-weight:${weight.medium}}
@media (hover:hover) and (pointer:fine){.home .door:hover{background-color:var(--color-raised)}.home footer a:hover{color:var(--color-text)}}`;

await bundle({ name: "index", title: "Simple Time", entry: new URL("home.tsx", import.meta.url).pathname, css });
