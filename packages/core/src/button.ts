import type { Color, ControlSize, IconSize, Radius, Space, Text, Weight } from "./tokens";

type ButtonSpec = {
  radius: Radius;
  weight: Weight;
  sizes: Record<string, { height: ControlSize; padX: Space; gap: Space; text: Text; icon: IconSize }>;
  variants: Record<string, { fill?: Color; text: Color }>;
};

export const button = {
  radius: "full",
  weight: "medium",
  sizes: {
    sm: { height: "sm", padX: 2, gap: 1, text: "label", icon: "sm" },
    md: { height: "md", padX: 3, gap: 2, text: "body", icon: "md" },
    lg: { height: "lg", padX: 4, gap: 2, text: "body", icon: "md" },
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
