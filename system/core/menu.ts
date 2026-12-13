import type { ControlSize, Look } from "./control";
import type { Color, Space, Weight } from "./tokens";
import { type Words, writing } from "./writing";

/**
 * A float that holds one row per action. A row is a boxed control `pad` inside the panel.
 * `trail` is the least space between the name of a row and what follows it: a shortcut, or the arrow to a submenu.
 * Those are quiet, in `shortcut.color`, until the row is under the pointer. Then they take the colour of the row.
 * In a row of `danger` they are never quiet: the whole row is in its colour.
 * `empty` is what a list of rows says when typing has left none of them.
 */
export const menu = {
  pad: 4,
  sizes: ["sm", "md"],
  weight: "regular",
  minWidth: 160,
  trail: 16,
  item: { text: "text" },
  danger: { text: "danger" },
  shortcut: writing.note,
  group: writing.caption,
  empty: writing.quiet,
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
  empty: Words;
  separator: Color;
};

export type MenuSize = (typeof menu.sizes)[number];
