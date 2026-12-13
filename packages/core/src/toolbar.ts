import type { ButtonVariant } from "./button";
import type { ToggleVariant } from "./choice";
import type { Color, Space } from "./tokens";

/**
 * A row of controls that the keyboard enters once and then walks with the arrow keys.
 * Its controls share one size and are drawn in `variant` unless they are given their own, so the row stays quiet.
 * `gap` is between two controls. A separator stands `separator.gap` further off each, and ends `separator.inset` short of them. Sizes in points.
 */
export const toolbar = {
  variant: "ghost",
  gap: 2,
  separator: { color: "border", gap: 4, inset: 4 },
} as const satisfies { variant: ButtonVariant & ToggleVariant; gap: Space; separator: { color: Color; gap: Space; inset: Space } };
