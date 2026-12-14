/** Where the system is published, and how a project takes it from there. */
export const repository = "casperleerink/simple-time";
export const install = `npx skills add ${repository}`;

/** The skills a project gets, each with what it says of itself: an agent reads that to decide whether to open the skill. Its first sentence says what the skill holds. */
export const published = {
  "simple-time-foundations":
    "The colours, font, text styles, spacing, corners and control sizes of the Simple Time design system, and what each one is for. Use before choosing a colour, a text size or a distance for anything that carries the Simple Time brand: a screen, a page, a picture.",
  "simple-time-components":
    "The components of the Simple Time design system (buttons, knobs, faders, meters, fields, menus, dialogs, lists and more), which one to use for what, and their source and examples. Use when building or changing any screen of a product that carries the Simple Time brand.",
} as const;

export type Skill = keyof typeof published;
