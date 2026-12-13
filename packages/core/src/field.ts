import type { ControlSize, Look } from "./control";
import type { Color, Radius, Space, Text, Weight } from "./tokens";

type Line = { text: Text; weight: Weight; color: Color };

export const field = {
  gap: 6,
  label: { text: "label", weight: "medium", color: "textSecondary" },
  description: { text: "label", weight: "regular", color: "textMuted" },
  error: { text: "label", weight: "regular", color: "danger" },
  input: {
    sizes: ["md", "lg"],
    radius: "md",
    gap: 8,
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
  input: { sizes: readonly ControlSize[]; radius: Radius; gap: Space; weight: Weight; placeholder: Color; icon: Color; looks: Record<"valid" | "invalid", Look> };
};

export type FieldSize = (typeof field.input.sizes)[number];
