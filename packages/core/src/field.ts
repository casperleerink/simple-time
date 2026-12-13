import type { ControlSize, Look } from "./control";
import type { Color, Radius, Space, Text, Weight } from "./tokens";

type Line = { text: Text; weight: Weight; color: Color };

export const field = {
  gap: 6,
  label: { text: "label", weight: "medium", color: "text" },
  description: { text: "label", weight: "regular", color: "textSecondary" },
  error: { text: "label", weight: "regular", color: "danger" },
  input: {
    radius: { sm: "sm", md: "md", lg: "md" },
    weight: "regular",
    placeholder: "textMuted",
    icon: "textSecondary",
    looks: {
      valid: { fill: "well", text: "text", edge: "ink" },
      invalid: { fill: "well", text: "text", edge: "danger" },
    },
  },
} as const satisfies {
  gap: Space;
  label: Line;
  description: Line;
  error: Line;
  input: { radius: Record<ControlSize, Radius>; weight: Weight; placeholder: Color; icon: Color; looks: Record<"valid" | "invalid", Look> };
};
