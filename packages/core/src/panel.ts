import type { Look, Words } from "./control";
import { type Color, type Ground, type Radius, radius, type Space } from "./tokens";

/** The name at the top of a panel. */
export const heading = { text: "body", weight: "medium", color: "text" } as const satisfies Words;

/** A panel is itself a ground, so what is readable on the page is readable on it. */
type Fill = Look & { fill: Ground };

/**
 * A panel is a surface with one corner. A card lies on the frame.
 * A float hangs over the page, `gap` away from what opened it, so it also has a line around it and a shadow under it.
 */
export const panel = {
  radius: "lg",
  card: { look: { fill: "surface", text: "text" }, pad: 16, gap: 12, title: heading },
  float: {
    look: { fill: "surface", text: "text", edge: "ink" },
    gap: 4,
    shadow: {
      color: "well",
      layers: [
        { y: 2, blur: 6, alpha: 0.4 },
        { y: 12, blur: 32, alpha: 0.5 },
      ],
    },
    motion: { ms: 120, scale: 0.96 },
  },
} as const satisfies {
  radius: Radius;
  card: { look: Fill; pad: Space; gap: Space; title: Words };
  float: { look: Fill & { edge: Color }; gap: Space; shadow: { color: Color; layers: readonly { y: number; blur: number; alpha: number }[] }; motion: { ms: number; scale: number } };
};

/** The corner of what sits `pad` inside a panel, so that the two corners share one centre. */
export const within = (pad: Space) => Math.max(0, radius[panel.radius] - pad);
