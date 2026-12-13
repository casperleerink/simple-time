import { expect, test } from "bun:test";
import { button, type Color, color, contrast, field, grounds, type Look, meter, motion, over, segmented, state } from "../../system/core";
import { systemCss } from "../../system/web/css";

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
    for (const role of ["text", "textSecondary", "textMuted", field.error.color] as const) expect([role, ground, contrast(color[role], color[ground]) >= READABLE]).toEqual([role, ground, true]);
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

/** What a transition may change: only what a browser can draw again without laying the page out. */
const cheap = ["opacity", "scale", "rotate", "translate", "clip-path", "background-color"];
/** The two things that change their real size: a part that folds open, and a toast that takes the height of the one in front of it. */
const sized = ['[data-slot="collapsible-panel"]', '[data-slot="toast"]'];

test("only what is cheap to draw moves, but for the height of a part that folds open and of a toast", () => {
  const moved = [...systemCss.matchAll(/([^{}]+)\{[^{}]*?transition(?:-property)?:([^;}]+)/g)].flatMap(([, selector = "", value = ""]) =>
    value
      .split(/,(?![^(]*\))/)
      .map((part) => part.trim().split(/\s+/)[0] ?? "")
      .filter((property) => property !== "none")
      .map((property) => ({ selector: selector.trim(), property })),
  );
  expect(moved.length).toBeGreaterThan(10);
  expect(moved.filter(({ selector, property }) => !cheap.includes(property) && !(property === "height" && sized.includes(selector)))).toEqual([]);
  expect(/transition:all|ease-in[;} ]/.test(systemCss)).toBe(false);
});

test("nothing takes longer than a toast, and only a dialog and a toast take longer than a float", () => {
  const { press, float, dialog, toast, slide } = motion;
  for (const time of [press.ms, float.enter, float.exit, slide]) expect(time).toBeLessThanOrEqual(200);
  for (const time of [dialog.enter, dialog.exit, toast]) expect(time).toBeLessThanOrEqual(500);
  expect(float.exit).toBeLessThan(float.enter);
  expect(dialog.exit).toBeLessThan(dialog.enter);
});
