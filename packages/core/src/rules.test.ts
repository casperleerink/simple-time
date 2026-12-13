import { expect, test } from "bun:test";
import { button, color, contrast, over, state } from "./index";

/** What text and controls can sit on. */
const GROUNDS = ["frame", "surface"] as const;
const READABLE = 4.5;
const VISIBLE = 3;

test("every text colour is readable on every ground", () => {
  for (const ground of GROUNDS)
    for (const role of ["text", "textSecondary", "textMuted"] as const)
      expect([role, ground, contrast(color[role], color[ground]) >= READABLE]).toEqual([role, ground, true]);
});

test("every button is readable on every ground, at rest, hovered and pressed", () => {
  for (const ground of GROUNDS)
    for (const [name, look] of Object.entries(button.variants)) {
      const rest = "fill" in look ? over(color[look.fill], color[ground]) : color[ground];
      for (const layer of [0, state.hover, state.pressed]) {
        const fill = over(color[look.text], rest, layer);
        expect([name, ground, layer, contrast(color[look.text], fill) >= READABLE]).toEqual([name, ground, layer, true]);
      }
    }
});

test("the focus line stands out from every ground", () => {
  for (const ground of GROUNDS)
    expect([ground, contrast(over(color.focusLine, color[ground]), color[ground]) >= VISIBLE]).toEqual([ground, true]);
});
