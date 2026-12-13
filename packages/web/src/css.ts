import {
  type Box,
  boxed,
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
  knob,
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
  type Words,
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
  `${at} [data-part="label"]{padding:0 ${s.labelPad}px}`,
  `${at} [data-part="icon"]{width:${s.icon}px;height:${s.icon}px}`,
];

const filled = (control: string, look: Look) =>
  `${control}{background-color:${look.fill ? ref("color", look.fill) : "transparent"};color:${ref("color", look.text)}}`;

const line = (tone: Color, alpha: number) => `inset 0 0 0 ${focus.line}px ${at(ref("color", tone), alpha)}`;

/**
 * The line around a control, and its keyboard focus: the line on its edge and the ring around it.
 * Each state weighs the same, so the later one wins: rest, then the pointer, then focus.
 */
const outlined = (control: string, look: Look, when: { hover?: string; focus?: string }) => {
  const { color: tone, lineAlpha, ringAlpha, gap } = focusOf(look);
  const ring = `0 0 0 ${gap + focus.line + focus.ring}px ${at(ref("color", tone), ringAlpha)}`;
  const edge = look.edge && { tone: look.edge, ...edgeOf(look.edge) };
  return [
    ...(edge ? [`${control}{box-shadow:${line(edge.tone, edge.rest)}}`] : []),
    ...(edge && when.hover ? [`${control}:where(${when.hover}){box-shadow:${line(edge.tone, edge.hover)}}`] : []),
    ...(when.focus
      ? [
          edge
            ? `${control}:where(${when.focus}){box-shadow:${line(tone, lineAlpha)},${ring}}`
            : `${control}:where(${when.focus}){outline:${focus.line}px solid ${at(ref("color", tone), lineAlpha)};outline-offset:${gap}px;box-shadow:${ring}}`,
        ]
      : []),
  ];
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
    return [filled(variant, look), ...outlined(variant, look, { focus: ":focus-visible" })];
  }),
];

const F = `[data-slot="field"]`;
const G = `[data-slot="input-group"]`;
const written = ({ text: size, weight: w, color: tone }: Words) => `${type(size, w)};color:${ref("color", tone)}`;
const words = (part: string, line: Words) => `${F} [data-slot="field-${part}"]{margin:0;${written(line)}}`;
const invalid = `${F}[data-invalid] ${G}`;
const typedIn = (group: string, look: Look) => [
  filled(group, look),
  ...outlined(group, look, { hover: ":hover:not([data-disabled])", focus: ":has(input:focus-visible)" }),
];

const fields = [
  `${F}{display:flex;flex-direction:column;gap:${field.gap}px}`,
  `${F}[data-disabled]{opacity:${state.disabled}}`,
  words("label", field.label),
  words("description", field.description),
  words("error", field.error),
  `${G}{box-sizing:border-box;display:flex;align-items:center;border-radius:${ref("radius", field.input.radius)};cursor:text}`,
  `${G} input{flex:1;min-width:0;height:100%;margin:0;border:0;outline:0;background:none;color:inherit;font:inherit}`,
  `${G} [data-part="icon"]{color:${ref("color", field.input.icon)}}`,
  `${G} input::placeholder{color:${ref("color", field.input.placeholder)};opacity:1}`,
  ...field.input.sizes.flatMap((size) => sized(`${G}[data-size="${size}"]`, boxed(size), field.input.weight)),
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
  ...outlined(S, segmented.track, {}),
  ...pressable(I, idle, segmented.radius),
  filled(I, { text: segmented.track.text }),
  `${I}:is(:hover,:active)${idle}{color:${ref("color", segmented.checked.text)}}`,
  filled(`${I}[data-checked]`, segmented.checked),
  ...outlined(I, segmented.checked, { focus: ":focus-visible" }),
  ...sizes.flatMap((size) => sized(`${S}[data-size="${size}"] ${I}`, nested(size, segmented.inset), segmented.weight)),
];

const K = `[data-slot="number-input"][data-knob]`;
const D = `${K} [data-part="turn"]`;
const V = `${K} [data-part="value"]`;
const over = (alpha: number) => `color-mix(in srgb,${ref("color", knob.look.text)} ${alpha * 100}%,${ref("color", knob.look.fill)})`;
const stroke = (tone: Color, width: number) => `fill:none;stroke:${ref("color", tone)};stroke-width:${width};stroke-linecap:round`;

const knobs = [
  `${K}{display:inline-flex;flex:none;flex-direction:column;align-items:center;gap:${knob.gap}px}`,
  `${K}[data-disabled]{opacity:${state.disabled}}`,
  ...Object.entries(knob.sizes).flatMap(([size, { dial, width }]) => [
    `${K}[data-knob="${size}"]{width:${width}px}`,
    `${K}[data-knob="${size}"] [data-part="turn"]{width:${dial}px;height:${dial}px}`,
  ]),
  `${D}{position:relative;display:block;border-radius:50%;outline:0;cursor:ns-resize;touch-action:none;user-select:none}`,
  `${K} [data-part="dial"]{position:absolute;inset:0;display:block}`,
  `${D} [data-part="disc"]{position:absolute;inset:${((knob.grid / 2 - knob.disc) / knob.grid) * 100}%;border-radius:50%}`,
  filled(`${D} [data-part="disc"]`, knob.look),
  `${D}:hover:not([aria-disabled="true"]) [data-part="disc"]{background-color:${over(state.hover)}}`,
  `${D}[data-dragging] [data-part="disc"]{background-color:${over(state.pressed)}}`,
  ...outlined(`${D} [data-part="disc"]`, knob.look, { focus: ":focus-visible *" }),
  `${K} [data-part="track"]{${stroke(knob.track, knob.arc.stroke)}}`,
  `${K} [data-part="arc"]{${stroke(knob.look.text, knob.arc.stroke)}}`,
  `${K} [data-part="pointer"]{${stroke(knob.look.text, knob.pointer.stroke)}}`,
  `${K} [data-part="caption"]{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${written(knob.label)}}`,
  `${V}{position:relative;align-self:stretch;border-radius:${ref("radius", knob.value.radius)};text-align:center;white-space:nowrap;cursor:text;${written(knob.value)}}`,
  `${V}:hover{background-color:${at("currentColor", state.hover)}}`,
  `${V} input{position:absolute;inset:0;box-sizing:border-box;width:100%;margin:0;padding:0;border:0;outline:0;background:none;color:inherit;font:inherit;text-align:inherit;opacity:0}`,
  `${V}:has(input:focus-visible) input{opacity:1}`,
  `${V}:has(input:focus-visible) [data-part="readout"]{visibility:hidden}`,
  ...outlined(V, { text: knob.value.color }, { focus: ":has(input:focus-visible)" }),
];

/** The whole system as one stylesheet: the tokens of the core, and each component drawn from its contract. */
export const systemCss = [tokens, icon, ...buttons, ...fields, ...segments, ...knobs].join("\n");
