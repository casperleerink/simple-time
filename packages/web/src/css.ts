import { button, type Color, color, focus, focusOf, font, icons, radius, size, space, state, text, weight } from "@system/core";

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const ref = (group: string, name: string | number) => `var(--${group}-${kebab(String(name))})`;
const declare = (group: string, values: Record<string, string | number>, unit = "") =>
  Object.entries(values)
    .map(([name, value]) => `--${group}-${kebab(name)}:${value}${unit};`)
    .join("");

const tokens = `:root{${declare("color", color)}${space.map((points) => `--space-${points}:${points}px;`).join("")}${declare("radius", radius, "px")}--font:"${font.family}",${font.fallback}}`;

const icon = `[data-part="icon"]{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:${icons.stroke};stroke-linecap:round;stroke-linejoin:round}`;

/** Keyboard focus, the same on every control. */
const focused = (control: string, look: { fill?: Color; text: Color }) => {
  const { color: tone, lineAlpha, ringAlpha, gap } = focusOf(look);
  const at = (alpha: number) => `color-mix(in srgb,${ref("color", tone)} ${alpha * 100}%,transparent)`;
  return `${control}:focus-visible{outline:${focus.line}px solid ${at(lineAlpha)};outline-offset:${gap}px;box-shadow:0 0 0 ${gap + focus.line + focus.ring}px ${at(ringAlpha)}}`;
};

const B = `[data-slot="button"][data-variant]`;
const live = `:not([data-disabled],[data-pending])`;
const layer = (alpha: number) => `color-mix(in srgb,currentColor ${alpha * 100}%,transparent)`;

const buttons = [
  `${B}{display:inline-flex;flex:none;align-items:center;justify-content:center;margin:0;border:0;border-radius:${ref("radius", button.radius)};background-image:linear-gradient(var(--state,transparent),var(--state,transparent));font-family:var(--font);font-weight:${weight[button.weight]};font-variant-numeric:tabular-nums;white-space:nowrap;text-decoration:none;cursor:default;user-select:none;-webkit-font-smoothing:antialiased}`,
  `${B}:hover${live}{--state:${layer(state.hover)}}`,
  `${B}:active${live}{--state:${layer(state.pressed)}}`,
  `${B}[data-disabled]{opacity:${state.disabled}}`,
  ...Object.entries(button.sizes).flatMap(([name, s]) => {
    const [at, height, glyph] = [`${B}[data-size="${name}"]`, size.control[s.height], size.icon[s.icon]];
    return [
      `${at}{height:${height}px;padding:0 ${s.padX}px;gap:${s.gap}px;font-size:${text[s.text].size}px;line-height:${text[s.text].line}px}`,
      `${at}[data-icon-only]{width:${height}px;padding:0}`,
      `${at} [data-part="label"]{padding:0 ${s.labelPad}px}`,
      `${at} [data-part="icon"]{width:${glyph}px;height:${glyph}px}`,
    ];
  }),
  ...Object.entries(button.variants).flatMap(([name, look]) => {
    const at = `${B}[data-variant="${name}"]`;
    return [`${at}{background-color:${"fill" in look ? ref("color", look.fill) : "transparent"};color:${ref("color", look.text)}}`, focused(at, look)];
  }),
];

/** The whole system as one stylesheet: the tokens of the core, and each component drawn from its contract. */
export const systemCss = [tokens, icon, ...buttons].join("\n");
