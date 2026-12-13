import {
  type Box,
  button,
  type Color,
  type ControlSize,
  color,
  control,
  edgeOf,
  field,
  focus,
  focusOf,
  font,
  icons,
  type Look,
  nested,
  type Radius,
  radius,
  segmented,
  space,
  state,
  type Text,
  text,
  type Weight,
  weight,
} from "@system/core";

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const ref = (group: string, name: string | number) => `var(--${group}-${kebab(String(name))})`;
const declare = (group: string, values: Record<string, string | number>, unit = "") =>
  Object.entries(values)
    .map(([name, value]) => `--${group}-${kebab(name)}:${value}${unit};`)
    .join("");
const at = (tone: string, alpha: number) => `color-mix(in srgb,${tone} ${Math.round(alpha * 1000) / 10}%,transparent)`;
const sizes = Object.keys(control.sizes) as ControlSize[];

const tokens = `:root{${declare("color", color)}${space.map((points) => `--space-${points}:${points}px;`).join("")}${declare("radius", radius, "px")}--font:"${font.family}",${font.fallback}}`;

const icon = `[data-part="icon"]{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:${icons.stroke};stroke-linecap:round;stroke-linejoin:round}`;

const type = (name: Text, w: Weight) =>
  `font-family:var(--font);font-size:${text[name].size}px;line-height:${text[name].line}px;font-weight:${weight[w]};font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased`;

/** The box of a control: its height, the distance from its edge to an icon, and the padding text carries itself. */
const sized = (at: string, s: Box, w: Weight) => [
  `${at}{height:${s.height}px;padding:0 ${s.padX}px;gap:${s.gap}px;${type(s.text, w)}}`,
  ...(s.labelPad ? [`${at} [data-part="label"]{padding:0 ${s.labelPad}px}`] : []),
  `${at} [data-part="icon"]{width:${s.icon}px;height:${s.icon}px}`,
];

const filled = (control: string, look: Look) =>
  `${control}{background-color:${look.fill ? ref("color", look.fill) : "transparent"};color:${ref("color", look.text)}}`;

const line = (tone: Color, alpha: number) => `inset 0 0 0 ${focus.line}px ${at(ref("color", tone), alpha)}`;

/** The line around a control: quiet at rest, stronger under the pointer. */
const edged = (control: string, tone: Color, hovered?: string) => [
  `${control}{box-shadow:${line(tone, edgeOf(tone).rest)}}`,
  ...(hovered ? [`${hovered}{box-shadow:${line(tone, edgeOf(tone).hover)}}`] : []),
];

/** Keyboard focus, the same on every control: the line on its edge, and the ring around it. */
const focused = (focusedControl: string, look: Look) => {
  const { color: tone, lineAlpha, ringAlpha, gap } = focusOf(look);
  const ring = `0 0 0 ${gap + focus.line + focus.ring}px ${at(ref("color", tone), ringAlpha)}`;
  return look.edge
    ? `${focusedControl}{box-shadow:${line(tone, lineAlpha)},${ring}}`
    : `${focusedControl}{outline:${focus.line}px solid ${at(ref("color", tone), lineAlpha)};outline-offset:${gap}px;box-shadow:${ring}}`;
};

/** A control that is pressed: it lays some of its own text colour over its fill while hovered and held. */
const pressable = (control: string, live: string, corner: Radius) => [
  `${control}{box-sizing:border-box;display:inline-flex;flex:none;align-items:center;justify-content:center;margin:0;border:0;border-radius:${ref("radius", corner)};background-image:linear-gradient(var(--state,transparent),var(--state,transparent));white-space:nowrap;text-decoration:none;cursor:default;user-select:none}`,
  `${control}:hover${live}{--state:${at("currentColor", state.hover)}}`,
  `${control}:active${live}{--state:${at("currentColor", state.pressed)}}`,
];

const B = `[data-slot="button"][data-variant]`;

const buttons = [
  ...pressable(B, `:not([data-disabled],[data-pending])`, button.radius),
  `${B}[data-disabled]{opacity:${state.disabled}}`,
  ...sizes.flatMap((size) => [
    ...sized(`${B}[data-size="${size}"]`, nested(size, 0), button.weight),
    `${B}[data-size="${size}"][data-icon-only]{width:${control.sizes[size].height}px;padding:0}`,
  ]),
  ...Object.entries(button.variants).flatMap(([name, look]) => {
    const variant = `${B}[data-variant="${name}"]`;
    return [filled(variant, look), focused(`${variant}:focus-visible`, look)];
  }),
];

const F = `[data-slot="field"]`;
const G = `[data-slot="input-group"]`;
const words = (part: string, { text: size, weight: w, color: tone }: { text: Text; weight: Weight; color: Color }) =>
  `${F} [data-slot="field-${part}"]{margin:0;${type(size, w)};color:${ref("color", tone)}}`;
const invalid = `${F}[data-invalid] ${G}`;
const typedIn = (group: string, look: Look & { edge: Color }) => [
  filled(group, look),
  ...edged(group, look.edge, `${group}:hover:not([data-disabled])`),
  focused(`${group}:has(input:focus-visible)`, look),
];

const fields = [
  `${F}{display:flex;flex-direction:column;gap:${field.gap}px}`,
  `${F}[data-disabled]{opacity:${state.disabled}}`,
  words("label", field.label),
  words("description", field.description),
  words("error", field.error),
  `${G}{box-sizing:border-box;display:flex;align-items:center;border-radius:${ref("radius", field.input.radius)};cursor:text}`,
  `${G} input{flex:1;min-width:0;height:100%;margin:0;padding:0;border:0;outline:0;background:none;color:inherit;font:inherit}`,
  `${G} [data-part="icon"]{color:${ref("color", field.input.icon)}}`,
  `${G} input::placeholder{color:${ref("color", field.input.placeholder)};opacity:1}`,
  ...field.input.sizes.flatMap((size) => sized(`${G}[data-size="${size}"]`, { ...control.sizes[size], gap: field.input.gap, labelPad: 0 }, field.input.weight)),
  ...typedIn(G, field.input.looks.valid),
  ...typedIn(invalid, field.input.looks.invalid),
];

const S = `[data-slot="segmented-control"]`;
const I = `[data-slot="segmented-control-item"]`;

const idle = `:not([data-disabled],[data-checked])`;

const segments = [
  `${S}{position:relative;display:inline-flex;flex:none;gap:${segmented.gap}px;padding:${segmented.inset}px;border-radius:${ref("radius", segmented.radius)}}`,
  `${S}[data-disabled]{opacity:${state.disabled}}`,
  filled(S, segmented.track),
  ...edged(S, segmented.track.edge),
  ...pressable(I, idle, segmented.radius),
  filled(I, { text: segmented.track.text }),
  `${I}:is(:hover,:active)${idle}{color:${ref("color", segmented.checked.text)}}`,
  filled(`${I}[data-checked]`, segmented.checked),
  focused(`${I}:focus-visible`, segmented.checked),
  ...sizes.flatMap((size) => sized(`${S}[data-size="${size}"] ${I}`, nested(size, segmented.inset), segmented.weight)),
];

/** The whole system as one stylesheet: the tokens of the core, and each component drawn from its contract. */
export const systemCss = [tokens, icon, ...buttons, ...fields, ...segments].join("\n");
