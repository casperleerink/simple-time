import { mkdir, writeFile } from "node:fs/promises";
import { type ButtonSize, type ButtonVariant, button, font } from "@system/core";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, IconButton, systemCss } from "../src";

const STATES = ["rest", "hover", "pressed", "focus", "disabled"] as const;
const variants = Object.keys(button.variants) as ButtonVariant[];
const sizes = Object.keys(button.sizes) as ButtonSize[];

/** The stylesheet with each pointer and focus state also reachable by an attribute, so every state shows at once. */
const previewCss = systemCss
  .replaceAll(":hover", ':is(:hover,[data-preview="hover"])')
  .replaceAll(":active", ':is(:active,[data-preview="pressed"])')
  .replaceAll(":focus-visible", ':is(:focus-visible,[data-preview="focus"])');

const galleryCss = `
.gallery{display:grid;gap:var(--space-32);padding:var(--space-16);overflow-x:auto;border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 12px/16px var(--font);-webkit-font-smoothing:antialiased}
.gallery section{display:grid;grid-template-columns:64px repeat(4,max-content);align-items:center;gap:var(--space-8) var(--space-24)}
.gallery h2{margin:0;font-size:14px;line-height:20px;font-weight:600;text-transform:capitalize}
.gallery .head,.gallery .state{color:var(--color-text-muted)}
.gallery .state{text-transform:capitalize}
.gallery .set{display:flex;align-items:center;gap:var(--space-8)}`;

const Matrix = ({ variant }: { variant: ButtonVariant }) => (
  <section>
    <h2>{variant}</h2>
    {["Label", "Icon only", "Leading icon", "Trailing icon"].map((name) => (
      <span key={name} className="head">
        {name}
      </span>
    ))}
    {STATES.map((state) => {
      const shown = { variant, disabled: state === "disabled", "data-preview": state };
      return [
        <span key={state} className="state">
          {state}
        </span>,
        <div key="label" className="set">
          {sizes.map((size) => (
            <Button key={size} size={size} {...shown}>
              Save
            </Button>
          ))}
        </div>,
        <div key="icon" className="set">
          {sizes.map((size) => (
            <IconButton key={size} size={size} icon="power" label="Bypass" {...shown} />
          ))}
        </div>,
        <div key="leading" className="set">
          {sizes.map((size) => (
            <Button key={size} size={size} leading="plus" {...shown}>
              Add
            </Button>
          ))}
        </div>,
        <div key="trailing" className="set">
          {sizes.map((size) => (
            <Button key={size} size={size} trailing="down" {...shown}>
              Filter
            </Button>
          ))}
        </div>,
      ];
    })}
  </section>
);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gallery</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${font.family.replaceAll(" ", "+")}:wght@400;500;600&display=swap" rel="stylesheet">
<style>${previewCss}${galleryCss}</style>
</head>
<body>
${renderToStaticMarkup(
  <main className="gallery">
    {variants.map((variant) => (
      <Matrix key={variant} variant={variant} />
    ))}
  </main>,
)}
</body>
</html>
`;

const out = new URL("../dist/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL("gallery.html", out), html);
