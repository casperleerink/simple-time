import type { Gap, Writing } from "@system/core";
import type { ReactNode } from "react";

type Laid = { gap?: Gap; children: ReactNode };

export type StackProps = Laid & { align?: "stretch" | "start" | "center" | "end" };

/** Things one under another. */
export const Stack = ({ gap = "md", align = "stretch", children }: StackProps) => (
  <div data-part="stack" data-gap={gap} data-align={align}>
    {children}
  </div>
);

export type RowProps = Laid & {
  align?: "start" | "center" | "end";
  justify?: "start" | "end" | "between";
  /** Each thing in the row takes an equal share of its width. */
  fill?: boolean;
};

/** Things side by side. They go on to a next line when the row is too narrow for them. */
export const Row = ({ gap = "md", align = "center", justify = "start", fill, children }: RowProps) => (
  <div data-part="row" data-gap={gap} data-align={align} data-justify={justify} data-fill={fill ? "" : undefined}>
    {children}
  </div>
);

/** A line between two parts: across a stack or a card, and upright in a row. */
export const Divider = () => <hr data-part="divider" />;

export type TextProps = { kind?: Writing; children: string | number | readonly (string | number)[] };

export const Text = ({ kind = "body", children }: TextProps) => (
  <p data-part="text" data-kind={kind}>
    {children}
  </p>
);
