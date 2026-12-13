import {
  type Color,
  type ControlSize,
  color,
  contrast,
  control,
  dialog,
  font,
  type Gap,
  gaps,
  grounds,
  meaning,
  over,
  panel,
  popover,
  type Radius,
  radius,
  type Text as Size,
  space,
  text,
  type Weight,
  type Writing,
  weight,
  writing,
} from "../system/core";

export const keys = <Key extends string>(of: Record<Key, unknown>) => Object.keys(of) as Key[];

export const families = {
  Grounds: ["frame", "surface", "well", "raised"],
  Ink: ["ink", "onInk"],
  Text: ["text", "textSecondary", "textMuted"],
  Lines: ["border"],
  Signals: ["sound", "hot", "danger"],
} as const satisfies Record<string, readonly Color[]>;

export const left = keys(color).filter((name) => !Object.values(families).some((family) => (family as readonly Color[]).includes(name)));
if (left.length) throw new Error(`The guide shows no family for: ${left.join(", ")}`);

export const pads = { Popover: popover.pad, Card: panel.card.pad, Dialog: dialog.pad };

export const leads = {
  colour: "Dark grounds, one bright ink, and colour only where it says something: how loud a sound is, and danger.",
  font: `One family, ${font.family}, in three weights. Figures all take the same width, so a value does not shake while it changes.`,
  sizes: "The sizes text can have, as size over line height. A product writes in the named styles below, not in a size.",
  styles: "Every text is one of these, or one of these in another colour.",
  space: "Every distance is one of these, in points.",
  gaps: "How far apart things stand.",
  pads: "How far a panel keeps what it holds from its edge.",
  radius: "What is pressed is a pill. A box is rounder the larger it is.",
  controls: "Every control comes in these heights.",
};

/** How well a colour reads on each ground, as its WCAG contrast. */
export const readable = (name: Color) => grounds.map((ground) => `${contrast(over(color[name], color[ground]), color[ground]).toFixed(1)} on ${ground}`).join(", ");
export const users = (size: Size) => keys(writing).filter((kind) => writing[kind].text === size);
export const tracked = (size: Size) => (text[size].tracking ? `${text[size].tracking * 100}%` : "");
export const points = (value: number) => (value === radius.full ? "pill" : String(value));

const table = (heads: string[], rows: (string | number)[][]) => [`| ${heads.join(" | ")} |`, `|${heads.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");

export const markdown = `# Foundations

## Colour

${leads.colour}

${table(
  ["Name", "Value", "Family", "For"],
  keys(families).flatMap((family) => families[family].map((name: Color) => [`\`${name}\``, color[name], family, meaning.color[name]])),
)}

Contrast of text: ${families.Text.map((name) => `\`${name}\` ${readable(name)}`).join("; ")}.

## Font

${leads.font}

Family: \`${font.family}\`, then \`${font.fallback}\`.

${table(
  ["Weight", "Value", "For"],
  keys(weight).map((name: Weight) => [`\`${name}\``, weight[name], meaning.weight[name]]),
)}

## Text sizes

${leads.sizes}

${table(
  ["Name", "Size", "Line", "Letter spacing", "Styles that use it"],
  keys(text).map((name: Size) => [`\`${name}\``, text[name].size, text[name].line, tracked(name) || "0", users(name).join(", ") || "none"]),
)}

## Text styles

${leads.styles}

${table(
  ["Style", "Size", "Weight", "Colour", "For"],
  keys(writing).map((kind: Writing) => [`\`${kind}\``, writing[kind].text, writing[kind].weight, writing[kind].color, meaning.writing[kind]]),
)}

## Space

${leads.space} ${space.join(", ")}.

${leads.gaps}

${table(
  ["Gap", "Points", "For"],
  keys(gaps).map((name: Gap) => [`\`${name}\``, gaps[name], meaning.gap[name]]),
)}

${leads.pads}

${table(
  ["Panel", "Points"],
  keys(pads).map((name) => [name, pads[name]]),
)}

## Corners

${leads.radius}

${table(
  ["Name", "Points", "For"],
  keys(radius).map((name: Radius) => [`\`${name}\``, points(radius[name]), meaning.radius[name]]),
)}

## Controls

${leads.controls}

${table(
  ["Size", "Height", "Text", "Icon", "For"],
  keys(control.sizes).map((name: ControlSize) => [`\`${name}\``, control.sizes[name].height, control.sizes[name].text, control.sizes[name].icon, meaning.control[name]]),
)}
`;
