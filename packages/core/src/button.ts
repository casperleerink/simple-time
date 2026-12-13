import type { Color, ControlSize, IconSize, Radius, Space, Text, Weight } from "./tokens";

type ButtonSpec = {
  radius: Radius;
  weight: Weight;
  /** `padX` is from the edge to an icon or to the label's own padding, `labelPad`. So an icon sits closer to the edge than text does. */
  sizes: Record<string, { height: ControlSize; padX: Space; gap: Space; labelPad: Space; text: Text; icon: IconSize }>;
  variants: Record<string, { fill?: Color; text: Color }>;
};

export const button = {
  radius: "full",
  weight: "medium",
  sizes: {
    sm: { height: "sm", padX: 6, gap: 2, labelPad: 2, text: "label", icon: "sm" },
    md: { height: "md", padX: 10, gap: 4, labelPad: 2, text: "body", icon: "md" },
    lg: { height: "lg", padX: 14, gap: 6, labelPad: 2, text: "body", icon: "md" },
  },
  variants: {
    primary: { fill: "ink", text: "onInk" },
    secondary: { fill: "raised", text: "text" },
    ghost: { text: "text" },
    danger: { text: "danger" },
  },
} as const satisfies ButtonSpec;

export type ButtonSize = keyof typeof button.sizes;
export type ButtonVariant = keyof typeof button.variants;
