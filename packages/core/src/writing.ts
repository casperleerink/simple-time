import { caption, type Words } from "./control";
import { heading } from "./panel";
import type { Space } from "./tokens";
import { valueControl } from "./value-control";

/**
 * The kinds of text an app writes itself.
 * `display` is one big figure. `heading` names a part. `body` is what there is to read, and `quiet` the same when it only explains.
 * `caption` names a value or a control, and `note` is small print under something.
 */
export const writing = {
  display: { text: "display", weight: "semibold", color: "text" },
  heading,
  body: { text: "body", weight: "regular", color: "text" },
  quiet: { text: "body", weight: "regular", color: "textSecondary" },
  caption,
  note: { text: "label", weight: "regular", color: "textSecondary" },
} as const satisfies Record<string, Words>;

export type Writing = keyof typeof writing;

/**
 * A value that is only shown, under its name. Small, it is written like the name and the value of a knob, so it can stand among controls.
 * Large, the figure is what the card is about, and a note can stand under it.
 */
export const readout = {
  gap: valueControl.gap,
  label: caption,
  note: writing.note,
  sizes: { md: valueControl.value, lg: writing.display },
} as const satisfies { gap: Space; label: Words; note: Words; sizes: Record<string, Words> };

export type ReadoutSize = keyof typeof readout.sizes;
