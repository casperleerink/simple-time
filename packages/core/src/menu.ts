import { caption, type ControlSize, type Look, type Words } from "./control";
import type { Color, Space, Weight } from "./tokens";

/**
 * A float that holds one row per action. A row is a boxed control `pad` inside the panel.
 * `trail` is the least space between the name of a row and what follows it: a shortcut, or the arrow to a submenu.
 * Those are quiet, in `shortcut.color`, until the row is under the pointer. Then they take the colour of the row.
 */
export const menu = {
  pad: 4,
  sizes: ["sm", "md"],
  weight: "regular",
  minWidth: 160,
  trail: 16,
  item: { text: "text" },
  danger: { text: "danger" },
  shortcut: { text: "label", weight: "regular", color: "textSecondary" },
  group: caption,
  separator: "border",
} as const satisfies {
  pad: Space;
  sizes: readonly ControlSize[];
  weight: Weight;
  minWidth: number;
  trail: Space;
  item: Look;
  danger: Look;
  shortcut: Words;
  group: Words;
  separator: Color;
};

export type MenuSize = (typeof menu.sizes)[number];
