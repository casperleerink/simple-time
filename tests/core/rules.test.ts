import { expect, test } from "bun:test";
import { button, type Color, color, contrast, field, grounds, type Look, meter, over, segmented, state } from "../../system/core";

const READABLE = 4.5;

const looks: Record<string, Look> = {
  ...button.variants,
  ...field.input.looks,
  placeholder: { ...field.input.looks.valid, text: field.input.placeholder },
  "segmented track": segmented.track,
  "segmented checked": segmented.checked,
};

test("every text colour is readable on every ground", () => {
  for (const ground of grounds)
    for (const role of ["text", "textSecondary", "textMuted", field.error.color] as const)
      expect([role, ground, contrast(color[role], color[ground]) >= READABLE]).toEqual([role, ground, true]);
});

test("every control is readable on every ground, at rest, hovered and pressed", () => {
  for (const ground of grounds)
    for (const [name, look] of Object.entries(looks)) {
      const rest = look.fill ? over(color[look.fill], color[ground]) : color[ground];
      for (const layer of [0, state.hover, state.pressed]) {
        const fill = over(color[look.text], rest, layer);
        expect([name, ground, layer, contrast(color[look.text], fill) >= READABLE]).toEqual([name, ground, layer, true]);
      }
    }
});

test("every level colour stands out from the bar it fills, on every ground", () => {
  for (const ground of grounds)
    for (const zone of Object.values(meter.kinds).flatMap<{ color: Color }>((kind) => kind.zones)) {
      const track = over(color[meter.track], color[ground]);
      expect([zone.color, ground, contrast(color[zone.color], track) >= 3]).toEqual([zone.color, ground, true]);
    }
});
