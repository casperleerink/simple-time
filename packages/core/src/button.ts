import type { Look } from "./control";
import type { Weight } from "./tokens";

export const button = {
  weight: "medium",
  variants: {
    primary: { fill: "ink", text: "onInk" },
    secondary: { fill: "raised", text: "text" },
    ghost: { text: "text" },
    danger: { text: "danger" },
  },
} as const satisfies { weight: Weight; variants: Record<string, Look> };

export type ButtonVariant = keyof typeof button.variants;
