export const color = {
  frame: "#121317",
  surface: "#1B1D23",
  well: "#0E0F12",
  raised: "#2A2D35",
  ink: "#F4F5F7",
  onInk: "#121317",
  text: "#E9EBEF",
  textSecondary: "#989CA8",
  textMuted: "#838793",
  fill: "#FFFFFF0D",
  border: "#FFFFFF17",
  sound: "#7EE0A0",
  hot: "#F3D27A",
  danger: "#F7657A",
} as const;

export const font = { family: "Instrument Sans", fallback: "system-ui, sans-serif" } as const;

export const text = {
  label: { size: 12, line: 16 },
  body: { size: 14, line: 20 },
  title: { size: 16, line: 22 },
  display: { size: 24, line: 32 },
} as const;

export const weight = { regular: 400, medium: 500, semibold: 600 } as const;

export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32 } as const;

export const radius = { sm: 6, md: 10, lg: 14, full: 999 } as const;

export const size = {
  control: { sm: 24, md: 32, lg: 40 },
  icon: { sm: 14, md: 16 },
} as const;

/** What text and controls sit on. */
export const grounds = ["frame", "surface"] as const satisfies readonly Color[];

/**
 * Keyboard focus on any control: a line on its edge and a soft ring around it, in the control's own colour.
 * The line is as faint as it can be and still reach `contrast` against every ground. Sizes in points.
 */
export const focus = { line: 1, ring: 3, gap: 2, contrast: 3.5, ringAlpha: 0.05 } as const;

/** How much of its own text colour a control lays over its fill, and how far it fades when disabled. */
export const state = { hover: 0.08, pressed: 0.14, disabled: 0.4 } as const;

export type Color = keyof typeof color;
export type Text = keyof typeof text;
export type Weight = keyof typeof weight;
export type Space = keyof typeof space;
export type Radius = keyof typeof radius;
export type ControlSize = keyof typeof size.control;
export type IconSize = keyof typeof size.icon;
