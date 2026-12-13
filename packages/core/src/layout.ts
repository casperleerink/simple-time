import type { Space } from "./tokens";

/**
 * How far apart things stand that an app lays out itself, in points.
 * `xs` is between the parts of one thing, like an icon and its name. `sm` is between things that act together, like the buttons of a row.
 * `md` is between things that stand on their own, like fields or knobs. `lg` is between groups of them.
 */
export const gaps = { xs: 4, sm: 8, md: 16, lg: 24 } as const satisfies Record<string, Space>;

export type Gap = keyof typeof gaps;
