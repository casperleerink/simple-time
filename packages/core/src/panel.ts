import type { ControlSize, Look, Words } from "./control";
import type { Gap } from "./layout";
import { type Color, type Ground, type Radius, radius, type Space } from "./tokens";

/** The name at the top of a panel. */
export const heading = { text: "body", weight: "medium", color: "text" } as const satisfies Words;

/** A panel is itself a ground, so what is readable on the page is readable on it. */
type Fill = Look & { fill: Ground };

/** The buttons that answer a panel stand in a row at its end, `gap` apart, the main one last. */
export const actions = { gap: 8 } as const satisfies { gap: Space };

/**
 * A panel is a surface with one corner. A card lies on the frame.
 * A card has a head, with its name and what acts on the whole card, then what it holds, then the buttons that answer it.
 * The head is `gap` above what the card holds, and never lower than a small control, so the names of cards side by side stand in line.
 * What a card holds stands `body` apart. A divider between two parts of it runs from edge to edge.
 * A float hangs over the page, `gap` away from what opened it, so it also has a line around it and a shadow under it.
 */
export const panel = {
  radius: "lg",
  card: {
    look: { fill: "surface", text: "text" },
    pad: 16,
    gap: 12,
    body: "md",
    head: "sm",
    title: heading,
    description: { text: "label", weight: "regular", color: "textSecondary" },
    divider: "border",
  },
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
  },
} as const satisfies {
  radius: Radius;
  card: { look: Fill; pad: Space; gap: Space; body: Gap; head: ControlSize; title: Words; description: Words; divider: Color };
  float: { look: Fill & { edge: Color }; gap: Space; shadow: { color: Color; layers: readonly { y: number; blur: number; alpha: number }[] } };
};

/** The corner of what sits `pad` inside a panel, so that the two corners share one centre. */
export const within = (pad: Space) => Math.max(0, radius[panel.radius] - pad);
