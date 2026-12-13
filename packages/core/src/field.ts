import type { ControlSize, Look } from "./control";
import type { Color, Radius, Space, Weight } from "./tokens";
import { type Words, writing } from "./writing";

export const field = {
  gap: 6,
  minWidth: 160,
  label: writing.caption,
  description: { ...writing.note, color: "textMuted" },
  error: { ...writing.note, color: "danger" },
  input: {
    sizes: ["md", "lg"],
    radius: "md",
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
  minWidth: number;
  label: Words;
  description: Words;
  error: Words;
  input: { sizes: readonly ControlSize[]; radius: Radius; weight: Weight; placeholder: Color; icon: Color; looks: Record<"valid" | "invalid", Look> };
};

export type FieldSize = (typeof field.input.sizes)[number];
