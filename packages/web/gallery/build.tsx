import { mkdir, writeFile } from "node:fs/promises";
import { type ButtonVariant, button, type ControlSize, control, field, font, type ValueSize, valueControl } from "@system/core";
import { Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, Fader, IconButton, Knob, Meter, SegmentedControl, systemCss, TextField } from "../src";

const sizes = Object.keys(control.sizes) as ControlSize[];
const variants = Object.keys(button.variants) as ButtonVariant[];

/** The stylesheet with each pointer and focus state also shown inside `data-preview`, so every state is on the page at once. Of a segmented control it shows one item in that state. */
const item = `[data-slot="segmented-control-item"]`;
const previewCss = systemCss
  .replaceAll(":hover", `:is(:hover,[data-preview~="hover"] :not(${item}:not(:last-of-type)))`)
  .replaceAll(":active", `:is(:active,[data-preview~="pressed"] :not(${item}:not(:last-of-type)))`)
  .replaceAll(":focus-visible", `:is(:focus-visible,[data-preview~="focus"] :not(${item}[data-unchecked],[data-control] input),[data-preview~="typing"] input)`);

const galleryCss = `
.gallery{display:grid;gap:var(--space-32);padding:var(--space-16);overflow-x:auto;border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 12px/16px var(--font);-webkit-font-smoothing:antialiased}
.gallery section{display:grid;align-items:center;justify-items:start;gap:var(--space-12) var(--space-24)}
.gallery .buttons{grid-template-columns:64px repeat(4,max-content)}
.gallery .segments{grid-template-columns:64px repeat(3,max-content)}
.gallery .knobs{grid-template-columns:64px repeat(2,max-content);gap:var(--space-16) var(--space-32)}
.gallery .fields{grid-template-columns:64px repeat(2,240px);align-items:start;justify-items:stretch}
.gallery .fields .set{display:block}
.gallery .fields .state{padding-top:30px}
.gallery h2{grid-column:1/-1;margin:0;font-size:14px;line-height:20px;font-weight:600}
.gallery .head,.gallery .state{color:var(--color-text-muted)}
.gallery .set{display:flex;align-items:center;gap:var(--space-8)}
.gallery .stack{display:grid;gap:var(--space-16);width:200px}
.gallery .faders{grid-template-columns:64px repeat(2,max-content);gap:var(--space-16) var(--space-32)}
.gallery .faders .set{align-items:flex-start;gap:var(--space-16)}
.gallery .faders [data-orientation="vertical"][data-slot="meter"]{margin-top:6px}`;

type Row = { state: string; preview?: string; cells: ReactNode[] };

const Matrix = ({ title, layout, heads, rows }: { title: string; layout: "buttons" | "segments" | "fields" | "knobs" | "faders"; heads: string[]; rows: Row[] }) => (
  <section className={layout}>
    <h2>{title}</h2>
    <span />
    {heads.map((head) => (
      <span key={head} className="head">
        {head}
      </span>
    ))}
    {rows.map((row) => [
      <span key={row.state} className="state">
        {row.state}
      </span>,
      ...row.cells.map((cell, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the cells of a row never move
        <div key={`${row.state}-${index}`} className="set" data-preview={row.preview}>
          {cell}
        </div>
      )),
    ])}
  </section>
);

const pressed = [
  { state: "Rest" },
  { state: "Hover", preview: "hover" },
  { state: "Pressed", preview: "pressed" },
  { state: "Focus", preview: "focus" },
  { state: "Disabled", disabled: true },
];

const buttons = (variant: ButtonVariant) =>
  pressed.map(({ state, preview, disabled }) => {
    const shown = { variant, disabled };
    return {
      state,
      preview,
      cells: [
        sizes.map((size) => (
          <Button key={size} size={size} {...shown}>
            Save
          </Button>
        )),
        sizes.map((size) => <IconButton key={size} size={size} icon="power" label="Bypass" {...shown} />),
        sizes.map((size) => (
          <Button key={size} size={size} leading="plus" {...shown}>
            Add
          </Button>
        )),
        sizes.map((size) => (
          <Button key={size} size={size} trailing="down" {...shown}>
            Filter
          </Button>
        )),
      ],
    };
  });

const bands = [
  { value: "low", label: "Low" },
  { value: "band", label: "Band" },
  { value: "high", label: "High" },
] as const;

const effects = [
  { value: "filter", label: "Filter", icon: "filter" },
  { value: "reverb", label: "Reverb", icon: "reverb" },
] as const;

const segments: Row[] = [
  ...pressed.map(({ state, preview, disabled }) => ({
    state,
    preview,
    cells: sizes.map((size) => <SegmentedControl key={size} label="Band" size={size} options={bands} defaultValue="low" disabled={disabled} />),
  })),
  { state: "Icons", cells: sizes.map((size) => <SegmentedControl key={size} label="Effect" size={size} options={effects} defaultValue="filter" />) },
];

const fields: Row[] = [
  { state: "Rest", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" placeholder="Untitled" description="Shown on the track." />) },
  { state: "Hover", preview: "hover", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" />) },
  { state: "Focus", preview: "focus", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" />) },
  { state: "Focus, hovered", preview: "focus hover", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" />) },
  { state: "Invalid", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" error="Another track has this name." />) },
  {
    state: "Invalid focus",
    preview: "focus",
    cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" error="Another track has this name." />),
  },
  { state: "Disabled", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Name" defaultValue="Piano" disabled />) },
  { state: "Icon", cells: field.input.sizes.map((size) => <TextField key={size} size={size} label="Tracks" leading="filter" placeholder="Filter tracks" />) },
];

const dials = (size: ValueSize, disabled?: boolean) => [
  <Knob key="cutoff" size={size} label="Cutoff" unit="hertz" min={20} max={20000} defaultValue={1200} disabled={disabled} />,
  <Knob key="gain" size={size} label="Gain" unit="decibel" min={-24} max={24} step={0.5} defaultValue={6} origin={0} disabled={disabled} />,
  <Knob key="mix" size={size} label="Mix" unit="percent" min={0} max={100} defaultValue={100} disabled={disabled} />,
];

const knobSizes = Object.keys(valueControl.sizes) as ValueSize[];
const knobs: Row[] = [
  { state: "Rest", cells: knobSizes.map((size) => dials(size)) },
  { state: "Hover", preview: "hover", cells: knobSizes.map((size) => dials(size)) },
  { state: "Focus", preview: "focus", cells: knobSizes.map((size) => dials(size)) },
  { state: "Typing", preview: "typing", cells: knobSizes.map((size) => dials(size)) },
  { state: "Disabled", cells: knobSizes.map((size) => dials(size, true)) },
];

const strip = (size: ValueSize, disabled?: boolean) => [
  <Fader key="level" size={size} label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-12} disabled={disabled} />,
  <Fader key="pan" size={size} label="Pan" min={-100} max={100} defaultValue={30} origin={0} disabled={disabled} />,
  <Fader key="behind" size={size} label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-20} levels={[-9, -15]} peaks={[-3, -8]} disabled={disabled} />,
  <Meter key="meter" size={size} label="Output" levels={disabled ? [-60, -60] : [-9, -15]} peaks={disabled ? undefined : [-3, -8]} />,
  <Meter key="loud" size={size} label="Input" levels={disabled ? [-60] : [2]} peaks={disabled ? undefined : [4]} />,
];

const across = (size: ValueSize, disabled?: boolean) => (
  <div key={size} className="stack">
    <Fader size={size} orientation="horizontal" label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-12} disabled={disabled} />
    <Fader size={size} orientation="horizontal" label="Pan" min={-100} max={100} defaultValue={30} origin={0} disabled={disabled} />
    <Fader size={size} orientation="horizontal" label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-20} levels={[-9, -15]} peaks={[-3, -8]} disabled={disabled} />
    <Meter size={size} orientation="horizontal" label="Output" levels={disabled ? [-60, -60] : [-9, -15]} peaks={disabled ? undefined : [-3, -8]} />
  </div>
);

const faders: Row[] = [
  { state: "Rest", cells: knobSizes.map((size) => strip(size)) },
  { state: "Hover", preview: "hover", cells: knobSizes.map((size) => strip(size)) },
  { state: "Focus", preview: "focus", cells: knobSizes.map((size) => strip(size)) },
  { state: "Disabled", cells: knobSizes.map((size) => strip(size, true)) },
  { state: "Across", cells: [across("md")] },
];

const layerCss = await Bun.file(new URL(import.meta.resolve("@ui-sdk/core/layer.css"))).text();

const sections = {
  button: variants.map((variant) => (
    <Matrix key={variant} title={`Button, ${variant}`} layout="buttons" heads={["Label", "Icon only", "Leading icon", "Trailing icon"]} rows={buttons(variant)} />
  )),
  segmented: <Matrix title="Segmented control" layout="segments" heads={sizes} rows={segments} />,
  knob: <Matrix title="Knob" layout="knobs" heads={knobSizes} rows={knobs} />,
  fader: <Matrix title="Fader and meter" layout="faders" heads={knobSizes} rows={faders} />,
  field: <Matrix title="Text field" layout="fields" heads={[...field.input.sizes]} rows={fields} />,
};

/** `bun run gallery knob` builds the page of one component. */
const only = process.argv[2] as keyof typeof sections | undefined;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gallery</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${font.family.replaceAll(" ", "+")}:wght@400;500;600&display=swap" rel="stylesheet">
<style>${layerCss}${previewCss}${galleryCss}</style>
</head>
<body>
${renderToStaticMarkup(
  <main className="gallery">
    {Object.entries(sections).map(([name, section]) => (only === undefined || only === name) && <Fragment key={name}>{section}</Fragment>)}
  </main>,
)}
</body>
</html>
`;

const out = new URL("../dist/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL(only ? `gallery-${only}.html` : "gallery.html", out), html);
