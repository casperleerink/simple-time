import { caption, type Look, type Words } from "./control";
import type { Color, Radius, Space } from "./tokens";

/**
 * A dial that is dragged up and down, with its name and its value under it.
 * The dial is drawn on a square `grid`: a `track` that opens at the bottom, an arc on it from `origin` to the value, and a pointer on the disc.
 * `travel` is how far a drag goes from the lowest value to the highest, the same for every knob.
 */
export const knob = {
  grid: 48,
  sweep: 270,
  disc: 14,
  arc: { radius: 20, stroke: 2.5 },
  pointer: { from: 6, to: 10, stroke: 2 },
  travel: 200,
  gap: 4,
  sizes: {
    md: { dial: 40, width: 64 },
    lg: { dial: 56, width: 80 },
  },
  look: { fill: "raised", text: "ink" },
  track: "border",
  label: caption,
  value: { text: "label", weight: "medium", color: "text", radius: "sm" },
} as const satisfies {
  grid: number;
  sweep: number;
  disc: number;
  arc: { radius: number; stroke: number };
  pointer: { from: number; to: number; stroke: number };
  travel: number;
  gap: Space;
  sizes: Record<string, { dial: number; width: number }>;
  look: Look;
  track: Color;
  label: Words;
  value: Words & { radius: Radius };
};

export type KnobSize = keyof typeof knob.sizes;
