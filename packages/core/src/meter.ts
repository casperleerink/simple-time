import type { Color } from "./tokens";
import type { Range } from "./value";

/**
 * How loud a sound is, in decibels: one bar for each channel. This is the one place the system uses colour for anything but danger.
 * A level takes the colour of the highest zone it reaches into. `peak` is the line that holds the loudest moment.
 */
export const meter = {
  bar: 4,
  gap: 2,
  peak: 2,
  range: { min: -60, max: 6, step: 0.1 },
  track: "border",
  zones: [
    { from: -60, color: "sound" },
    { from: -12, color: "hot" },
    { from: 0, color: "danger" },
  ],
} as const satisfies {
  bar: number;
  gap: number;
  peak: number;
  range: Range;
  track: Color;
  zones: readonly { from: number; color: Color }[];
};
