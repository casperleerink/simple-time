import type { ButtonVariant } from "./button";
import type { ToggleVariant } from "./choice";
import { boxed, type ControlSize } from "./control";
import type { Color, Space } from "./tokens";

/**
 * A row of controls that the keyboard enters once and then walks with the arrow keys.
 * Its controls share one size and are drawn in `variant` unless they are given their own, so the row stays quiet. `gap` is between two of them, in points.
 */
export const toolbar = {
  variant: "ghost",
  gap: 2,
  separator: "border",
} as const satisfies { variant: ButtonVariant & ToggleVariant; gap: Space; separator: Color };

/**
 * The room a separator keeps, in points: the room an icon has in its box.
 * The line ends that far short of the controls, so it is as tall as an icon. It stands that far off them, so it is as far from an icon as two icons are from each other.
 * A control that shows its box, like a segmented control, stands that far off a separator as well, so the line has the same room on both sides.
 */
export const clearance = (size: ControlSize) => boxed(size).padX;
