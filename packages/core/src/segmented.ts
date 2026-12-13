import type { Look } from "./control";
import type { Space, Weight } from "./tokens";

/** A track that holds one item per choice. `track.text` is the colour of the choices that are not taken, until the pointer is on one. */
export const segmented = {
  weight: "medium",
  inset: 2,
  track: { fill: "well", text: "textSecondary", edge: "ink" },
  checked: { fill: "raised", text: "text" },
} as const satisfies { weight: Weight; inset: Space; track: Look; checked: Look };
