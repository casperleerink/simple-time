import { mkdir, writeFile } from "node:fs/promises";
import { Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type ButtonVariant, button, type ControlSize, command, control, dialog, field, font, tabs as tabRules, type ValueSize, valueControl } from "../system/core";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Collapsible,
  Combobox,
  CommandPalette,
  Dialog,
  Divider,
  EmptyState,
  Fader,
  Group,
  IconButton,
  IconToggle,
  Knob,
  List,
  Menu,
  Menubar,
  type MenuEntry,
  Meter,
  NumberField,
  Popover,
  Progress,
  RadioGroup,
  Readout,
  Row,
  ScrollArea,
  SegmentedControl,
  Select,
  Spinner,
  Split,
  Switch,
  systemCss,
  Tabs,
  TextArea,
  TextField,
  Toggle,
  Toolbar,
  ToolbarSeparator,
  Tooltip,
  Tree,
} from "../system/web";

const sizes = Object.keys(control.sizes) as ControlSize[];
const variants = Object.keys(button.variants) as ButtonVariant[];

/** The stylesheet with each pointer and focus state also shown inside `data-preview`, so every state is on the page at once. Of a segmented control it shows one item in that state. */
const item = `:is([data-slot="segmented-control-item"],[data-slot="tabs-tab"])`;
const previewCss = systemCss
  .replaceAll("@media (hover:hover) and (pointer:fine)", "@media all")
  .replaceAll(":hover", `:is(:hover,[data-preview~="hover"] :not(${item}:not(:last-of-type)))`)
  .replaceAll(":active", `:is(:active,[data-preview~="pressed"] :not(${item}:not(:last-of-type)))`)
  .replaceAll("[data-highlighted]", `:is([data-highlighted],[data-preview] :nth-child(2 of [data-slot="menu-item"],[data-slot="select-item"],[data-slot="combobox-item"],[data-slot="command-item"]))`)
  .replaceAll(`[data-modality="keyboard"]`, `:is([data-modality="keyboard"],[data-preview~="focus"] *)`)
  .replaceAll(
    ":focus-visible",
    `:is(:focus-visible,[data-preview~="focus"] :not(${item}:is([data-unchecked],[role="tab"]:not([data-selected])),[data-slot="tabs-panel"],[data-control] input),[data-preview~="typing"] input)`,
  );

const galleryCss = `
.gallery{display:grid;gap:var(--space-32);padding:var(--space-16);overflow-x:auto;border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 12px/16px var(--font);-webkit-font-smoothing:antialiased}
.gallery>section{display:grid;align-items:center;justify-items:start;gap:var(--space-12) var(--space-24)}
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
.gallery .faders [data-orientation="vertical"][data-slot="meter"]{margin-top:6px}
.gallery .floats{grid-template-columns:64px repeat(2,max-content);align-items:start;gap:var(--space-24) var(--space-32)}
.gallery .floats .set{flex-direction:column;align-items:flex-start;gap:var(--space-4)}
.gallery .floats .ground{padding:var(--space-16);border-radius:var(--radius-lg);background:var(--color-surface)}
.gallery .choices{grid-template-columns:64px repeat(3,max-content);align-items:start;gap:var(--space-16) var(--space-32)}
.gallery .choices .set{flex-direction:column;align-items:flex-start;gap:var(--space-6)}
.gallery .tabs{grid-template-columns:64px repeat(2,max-content);align-items:start;gap:var(--space-24) var(--space-32)}
.gallery .tabs .set{display:block;min-width:220px}
.gallery .bars{grid-template-columns:64px repeat(3,max-content);gap:var(--space-16) var(--space-32)}
.gallery .dialogs{grid-template-columns:64px max-content}
.gallery .dialogs .set{flex-direction:column;align-items:flex-start;gap:var(--space-8)}
.gallery [data-slot="dialog-backdrop"]{display:none}
.gallery [data-slot="dialog-content"]{position:relative;margin:0;width:${dialog.width}px}
.gallery [data-slot="dialog-content"][data-part="palette"]{width:${command.width}px}
.gallery .cards{grid-template-columns:64px 320px;align-items:start;justify-items:stretch}
.gallery .cards .set{display:block}
.gallery .lists{grid-template-columns:64px repeat(2,280px);align-items:start;justify-items:stretch}
.gallery .lists .set{display:block}
.gallery .split{height:160px}`;

type Shown = { state: string; preview?: string; cells: ReactNode[] };

const Matrix = ({
  title,
  layout,
  heads,
  rows,
}: {
  title: string;
  layout: "buttons" | "segments" | "fields" | "knobs" | "faders" | "floats" | "cards" | "choices" | "dialogs" | "tabs" | "bars" | "lists";
  heads: string[];
  rows: Shown[];
}) => (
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

const pressed = [{ state: "Rest" }, { state: "Hover", preview: "hover" }, { state: "Pressed", preview: "pressed" }, { state: "Focus", preview: "focus" }, { state: "Disabled", disabled: true }];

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

const segments: Shown[] = [
  ...pressed.map(({ state, preview, disabled }) => ({
    state,
    preview,
    cells: sizes.map((size) => <SegmentedControl key={size} label="Band" size={size} options={bands} defaultValue="low" disabled={disabled} />),
  })),
  { state: "Icons", cells: sizes.map((size) => <SegmentedControl key={size} label="Effect" size={size} options={effects} defaultValue="filter" />) },
];

const fields: Shown[] = [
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

const counted = (state: string, shown: { preview?: string; disabled?: boolean; error?: string; value?: number | null; description?: string }): Shown => ({
  state,
  preview: shown.preview,
  cells: field.input.sizes.map((size) => (
    <NumberField
      key={size}
      size={size}
      label="Tempo"
      suffix="BPM"
      min={20}
      max={300}
      defaultValue={shown.value === undefined ? 120 : shown.value}
      disabled={shown.disabled}
      error={shown.error}
      description={shown.description}
    />
  )),
});

const numbers: Shown[] = [
  counted("Rest", { description: "Beats a minute." }),
  counted("Hover", { preview: "hover" }),
  counted("Focus", { preview: "focus" }),
  counted("Empty", { value: null }),
  counted("At its least", { value: 20 }),
  counted("Invalid", { value: null, error: "Give a tempo." }),
  counted("Disabled", { disabled: true }),
];

const note = "Piano and strings.\nThe second verse is a bar early.";

const noted = (state: string, shown: { preview?: string; disabled?: boolean; error?: string; description?: string; text?: string }): Shown => ({
  state,
  preview: shown.preview,
  cells: [
    <TextArea key="empty" label="Notes" placeholder="What is this take" disabled={shown.disabled} error={shown.error} description={shown.description} />,
    <TextArea key="written" label="Notes" defaultValue={shown.text ?? note} disabled={shown.disabled} error={shown.error} description={shown.description} />,
  ],
});

const areas: Shown[] = [
  noted("Rest", { description: "Kept with the take." }),
  noted("Hover", { preview: "hover" }),
  noted("Focus", { preview: "focus" }),
  noted("Invalid", { error: "Say which take this is." }),
  noted("Disabled", { disabled: true }),
  noted("More than fits", { text: Array.from({ length: 12 }, (_, line) => `Take ${line + 1} is a bar early.`).join("\n") }),
];

const dials = (size: ValueSize, disabled?: boolean) => [
  <Knob key="cutoff" size={size} label="Cutoff" unit="hertz" min={20} max={20000} defaultValue={1200} disabled={disabled} />,
  <Knob key="gain" size={size} label="Gain" unit="decibel" min={-24} max={24} step={0.5} defaultValue={6} origin={0} disabled={disabled} />,
  <Knob key="mix" size={size} label="Mix" unit="percent" min={0} max={100} defaultValue={100} disabled={disabled} />,
];

const knobSizes = Object.keys(valueControl.sizes) as ValueSize[];
const knobs: Shown[] = [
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
  <Meter key="loud" size={size} label="Input" levels={disabled ? [-60] : [2]} peaks={disabled ? undefined : [4]} />,
  <Meter key="less" size={size} kind="reduction" label="Gain reduction" levels={disabled ? [0] : [-9]} peaks={disabled ? undefined : [-14]} />,
];

const across = (disabled?: boolean) => (
  <div className="stack">
    <Fader orientation="horizontal" label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-12} disabled={disabled} />
    <Fader orientation="horizontal" label="Pan" min={-100} max={100} defaultValue={30} origin={0} disabled={disabled} />
    <Fader orientation="horizontal" label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-20} levels={[-9, -15]} peaks={[-3, -8]} disabled={disabled} />
    <Meter orientation="horizontal" label="Output" levels={disabled ? [-60, -60] : [-9, -15]} peaks={disabled ? undefined : [-3, -8]} />
    <Meter orientation="horizontal" kind="reduction" label="Gain reduction" levels={disabled ? [0] : [-9]} peaks={disabled ? undefined : [-14]} />
    <Meter orientation="horizontal" kind="share" label="Load" levels={disabled ? [0] : [38]} />
  </div>
);

const faders: Shown[] = [
  { state: "Rest", cells: knobSizes.map((size) => strip(size)) },
  { state: "Hover", preview: "hover", cells: knobSizes.map((size) => strip(size)) },
  { state: "Focus", preview: "focus", cells: knobSizes.map((size) => strip(size)) },
  { state: "Disabled", cells: knobSizes.map((size) => strip(size, true)) },
  { state: "Across", cells: [across()] },
];

const nothing = () => {};
const track: readonly MenuEntry[] = [
  { label: "Rename", shortcut: "mod+r", onSelect: nothing },
  { label: "Duplicate", shortcut: "mod+d", onSelect: nothing },
  { label: "Freeze", disabled: true, onSelect: nothing },
  { type: "submenu", label: "Send to", items: [{ label: "Reverb", onSelect: nothing }] },
  { type: "separator" },
  { label: "Delete", danger: true, shortcut: "backspace", onSelect: nothing },
];
const view: readonly MenuEntry[] = [
  {
    type: "group",
    label: "Insert",
    items: [
      { label: "Filter", icon: "filter", onSelect: nothing },
      { label: "Reverb", icon: "reverb", onSelect: nothing },
      { label: "Empty slot", onSelect: nothing },
    ],
  },
  { type: "separator" },
  { type: "checkbox", label: "Snap to grid", checked: true, onCheckedChange: nothing },
  { type: "checkbox", label: "Follow playhead", checked: false, onCheckedChange: nothing },
];

const opened = (size: "sm" | "md") => [
  <Menu
    key="track"
    size={size}
    defaultOpen
    trigger={
      <Button size={size} trailing="down">
        Track
      </Button>
    }
    items={track}
  />,
  <Menu
    key="view"
    size={size}
    defaultOpen
    trigger={
      <Button size={size} trailing="down">
        View
      </Button>
    }
    items={view}
  />,
];

const menus: Shown[] = [
  { state: "md, hover", preview: "", cells: opened("md") },
  { state: "md, keyboard", preview: "focus", cells: opened("md") },
  { state: "sm, hover", preview: "", cells: opened("sm") },
];

const app = [
  { label: "File", items: track },
  { label: "View", items: view },
  { label: "Help", disabled: true, items: track },
];

const menubars: Shown[] = [
  { state: "Rest", cells: [<Menubar key="rest" label="Sound Tools" menus={app} />] },
  { state: "Hover", preview: "hover", cells: [<Menubar key="hover" label="Sound Tools" menus={app} />] },
  { state: "Focus", preview: "focus", cells: [<Menubar key="focus" label="Sound Tools" menus={app} />] },
];

const badges: Shown[] = [
  {
    state: "Word",
    cells: [
      <Row key="words">
        <Badge>Beta</Badge>
        <Badge>Muted</Badge>
        <Badge>48 kHz</Badge>
      </Row>,
    ],
  },
  {
    state: "Count",
    cells: [
      <Row key="counts">
        <Badge>{3}</Badge>
        <Badge>{12}</Badge>
        <Badge>{128}</Badge>
      </Row>,
    ],
  },
  {
    state: "Tone",
    cells: [
      <Row key="tones">
        <Badge tone="success">Saved</Badge>
        <Badge tone="warning">Clipping</Badge>
        <Badge tone="error">Offline</Badge>
      </Row>,
    ],
  },
];

const floats: Shown[] = [
  {
    state: "On the frame",
    cells: [
      <Tooltip key="tip" defaultOpen label="Bypass" shortcut="mod+b">
        <Button variant="ghost">Tooltip</Button>
      </Tooltip>,
      <Popover key="pop" defaultOpen title="Filter" trigger={<Button trailing="down">Popover</Button>}>
        <Row gap="sm">{dials("md").slice(0, 2)}</Row>
      </Popover>,
    ],
  },
  {
    state: "On a card",
    cells: [
      <div key="tip" className="ground set">
        <Tooltip defaultOpen label="Bypass" shortcut="mod+b">
          <Button variant="ghost">Tooltip</Button>
        </Tooltip>
      </div>,
      <div key="pop" className="ground set">
        <Popover defaultOpen title="Filter" trigger={<Button trailing="down">Popover</Button>}>
          <Row gap="sm">{dials("md").slice(0, 2)}</Row>
        </Popover>
      </div>,
    ],
  },
];

const bypass = <IconButton size="sm" variant="ghost" icon="power" label="Bypass" />;

const cards: Shown[] = [
  {
    state: "Plain",
    cells: [
      <Card key="plain">
        <Row>{dials("md")}</Row>
      </Card>,
    ],
  },
  {
    state: "Title",
    cells: [
      <Card key="title" title="Filter">
        <Row>{dials("md")}</Row>
      </Card>,
    ],
  },
  {
    state: "Action",
    cells: [
      <Card key="action" title="Filter" action={bypass}>
        <Row>{dials("md")}</Row>
      </Card>,
    ],
  },
  {
    state: "Described",
    cells: [
      <Card key="described" title="Filter" description="Cuts what is above the cutoff." action={bypass}>
        <Row>{dials("md")}</Row>
      </Card>,
    ],
  },
  {
    state: "Divided",
    cells: [
      <Card key="divided" title="Filter" action={bypass}>
        <Row>{dials("md")}</Row>
        <Divider />
        <Switch label="Follow the keyboard" defaultChecked />
      </Card>,
    ],
  },
  {
    state: "Answered",
    cells: [
      <Card
        key="answered"
        title="Output"
        description="Where the sound goes."
        footer={[
          <Button key="revert">Revert</Button>,
          <Button key="apply" variant="primary">
            Apply
          </Button>,
        ]}
      >
        <Select label="Device" options={[{ value: "built-in", label: "Built-in output" }]} defaultValue="built-in" />
        <Switch label="Keep running in the background" description="Sound goes on while you are in another app." />
      </Card>,
    ],
  },
  {
    state: "Grouped",
    cells: [
      <Card key="grouped" title="Voice" action={bypass}>
        <Group title="Filter">
          <Row>{dials("md")}</Row>
        </Group>
        <Divider />
        <Group title="Output">
          <Row align="start">
            <SegmentedControl label="Mode" options={bands} defaultValue="low" size="sm" />
            <Readout label="Reduction" value={-9} unit="decibel" />
          </Row>
        </Group>
      </Card>,
    ],
  },
  {
    state: "Figure",
    cells: [
      <Card key="figure">
        <Readout size="lg" label="Tempo" value={120} note="Beats a minute" />
      </Card>,
    ],
  },
  {
    state: "Measured",
    cells: [
      <Card key="measured">
        <Readout size="lg" label="Load" value={38} unit="percent" note="Peak 61%" />
        <Meter orientation="horizontal" kind="share" label="Load" levels={[38]} peaks={[61]} />
      </Card>,
    ],
  },
];

const folded = (state: string, shown: { preview?: string; open?: boolean; disabled?: boolean }): Shown => ({
  state,
  preview: shown.preview,
  cells: [
    <Card key="folded" title="Export">
      <Collapsible title="Advanced" defaultOpen={shown.open} disabled={shown.disabled}>
        <TextField label="File name" defaultValue="Night Drive" />
      </Collapsible>
    </Card>,
  ],
});

const collapsibles: Shown[] = [
  folded("Closed", {}),
  folded("Open", { open: true }),
  folded("Hover", { preview: "hover" }),
  folded("Focus", { preview: "focus" }),
  folded("Disabled", { disabled: true }),
];

const busy: Shown[] = [
  { state: "Begun", cells: [<Progress key="begun" label="Export" value={0} />] },
  { state: "Under way", cells: [<Progress key="half" label="Export" value={40} />] },
  { state: "Done", cells: [<Progress key="done" label="Export" value={100} />] },
  { state: "Unknown", cells: [<Progress key="unknown" label="Loading samples" />] },
  {
    state: "Spinner",
    cells: [
      <Row key="spinners">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Spinner key={size} size={size} label="Loading" />
        ))}
      </Row>,
    ],
  },
];

const empties: Shown[] = [
  {
    state: "Words",
    cells: [
      <Card key="words" title="Takes">
        <EmptyState title="No takes yet" description="Record a take and it shows up here." />
      </Card>,
    ],
  },
  {
    state: "Icon and action",
    cells: [
      <Card key="action" title="Takes">
        <EmptyState icon="note" title="No takes yet" description="Record a take and it shows up here." action={<Button>Record a take</Button>} />
      </Card>,
    ],
  },
];

const parted = (state: string, shown: { preview?: string; orientation?: "vertical" }): Shown => ({
  state,
  preview: shown.preview,
  cells: [
    <div key="split" className="split">
      <Split
        orientation={shown.orientation}
        panes={[
          { label: "browser", size: 40, content: <Card title="Browser">Sounds</Card> },
          { label: "editor", content: <Card title="Editor">Clips</Card> },
        ]}
      />
    </div>,
  ],
});

const splits: Shown[] = [parted("Rest", {}), parted("Focus", { preview: "focus" }), parted("Upright", { orientation: "vertical" })];

const toggles: Shown[] = pressed.map(({ state, preview, disabled }) => ({
  state,
  preview,
  cells: [
    sizes.map((size) => (
      <Toggle key={size} size={size} disabled={disabled}>
        Mute
      </Toggle>
    )),
    sizes.map((size) => (
      <Toggle key={size} size={size} disabled={disabled} defaultPressed>
        Mute
      </Toggle>
    )),
    [<IconToggle key="off" icon="power" label="Bypass" disabled={disabled} />, <IconToggle key="on" icon="power" label="Bypass" disabled={disabled} defaultPressed />],
    [<IconToggle key="off" variant="ghost" icon="power" label="Bypass" disabled={disabled} />, <IconToggle key="on" variant="ghost" icon="power" label="Bypass" disabled={disabled} defaultPressed />],
  ],
}));

const grid = [
  { value: "4", label: "1/4" },
  { value: "8", label: "1/8" },
] as const;

const choices: Shown[] = pressed
  .filter(({ state }) => state !== "Pressed")
  .map(({ state, preview, disabled }) => ({
    state,
    preview,
    cells: [
      [
        <Checkbox key="off" label="Snap to grid" disabled={disabled} />,
        <Checkbox key="on" label="Snap to grid" disabled={disabled} defaultChecked />,
        <Checkbox key="mixed" label="All tracks" disabled={disabled} checked="indeterminate" />,
      ],
      [<Switch key="off" label="Loop" disabled={disabled} />, <Switch key="on" label="Loop" disabled={disabled} defaultChecked />],
      <RadioGroup key="radio" label="Grid" options={grid} defaultValue="4" disabled={disabled} />,
    ],
  }));

const waves = [
  { value: "sine", label: "Sine" },
  { value: "saw", label: "Saw" },
  { value: "square", label: "Square", disabled: true },
  { value: "noise", label: "Noise" },
] as const;

const inserts = [
  { value: "filter", label: "Filter", icon: "filter" },
  { value: "reverb", label: "Reverb", icon: "reverb" },
  { value: "none", label: "Nothing" },
] as const;

const picker = (shown: { preview?: string; disabled?: boolean; error?: string; empty?: boolean }) =>
  field.input.sizes.map((size) => (
    <Select key={size} size={size} label="Wave" placeholder="Choose a wave" options={waves} defaultValue={shown.empty ? undefined : "saw"} disabled={shown.disabled} error={shown.error} />
  ));

const selects: Shown[] = [
  { state: "Empty", cells: picker({ empty: true }) },
  { state: "Rest", cells: picker({}) },
  { state: "Hover", preview: "hover", cells: picker({}) },
  { state: "Focus", preview: "focus", cells: picker({}) },
  { state: "Invalid", cells: picker({ error: "This wave needs a newer version." }) },
  { state: "Disabled", cells: picker({ disabled: true }) },
  {
    state: "Open",
    preview: "",
    cells: [<Select key="open" label="Wave" options={waves} defaultValue="saw" defaultOpen />, <Select key="icons" label="Insert" options={inserts} defaultValue="filter" defaultOpen />],
  },
];

const searched = (shown: { disabled?: boolean; error?: string; empty?: boolean }) =>
  field.input.sizes.map((size) => (
    <Combobox key={size} size={size} label="Wave" placeholder="Search waves" options={waves} defaultValue={shown.empty ? undefined : "saw"} disabled={shown.disabled} error={shown.error} />
  ));

const comboboxes: Shown[] = [
  { state: "Empty", cells: searched({ empty: true }) },
  { state: "Rest", cells: searched({}) },
  { state: "Hover", preview: "hover", cells: searched({}) },
  { state: "Typing", preview: "typing", cells: searched({}) },
  { state: "Invalid", cells: searched({ error: "This wave needs a newer version." }) },
  { state: "Disabled", cells: searched({ disabled: true }) },
  { state: "Open", preview: "", cells: [<Combobox key="open" label="Wave" options={waves} defaultValue="saw" defaultOpen />] },
];

const palettes: Shown[] = [
  {
    state: "Open",
    preview: "",
    cells: [
      <CommandPalette
        key="open"
        defaultOpen
        label="Search commands"
        commands={[
          { label: "New track", icon: "plus", shortcut: "mod+shift+t", onSelect: nothing },
          { label: "Save project", icon: "save", shortcut: "mod+s", onSelect: nothing },
          { label: "Export audio", onSelect: nothing },
          { label: "Freeze track", disabled: true, onSelect: nothing },
          {
            type: "group",
            label: "Insert",
            items: [
              { label: "Filter", icon: "filter", onSelect: nothing },
              { label: "Reverb", icon: "reverb", onSelect: nothing },
              { label: "Noise gate", onSelect: nothing },
            ],
          },
        ]}
      />,
    ],
  },
];

const views = (disabled?: boolean) =>
  [
    { value: "mixer", label: "Mixer", content: "Faders and meters" },
    { value: "editor", label: "Editor", content: "Notes and clips" },
    { value: "browser", label: "Browser", disabled, content: "Sounds and presets" },
  ] as const;

const pictured = [
  { value: "mixer", label: "Mixer", icon: "sliders", content: "Faders and meters" },
  { value: "editor", label: "Editor", icon: "pencil", content: "Notes and clips" },
  { value: "browser", label: "Browser", icon: "folder", content: "Sounds and presets" },
] as const;

const tabbed: Shown[] = [
  ...pressed.map(({ state, preview, disabled }) => ({
    state,
    preview,
    cells: tabRules.sizes.map((size) => <Tabs key={size} label="Views" size={size} tabs={views(disabled)} defaultValue="mixer" />),
  })),
  { state: "Icons", cells: tabRules.sizes.map((size) => <Tabs key={size} label="Views" size={size} tabs={pictured} defaultValue="editor" />) },
  { state: "Vertical", cells: tabRules.sizes.map((size) => <Tabs key={size} label="Views" size={size} orientation="vertical" tabs={pictured} defaultValue="editor" />) },
];

const tools = [
  { value: "pointer", label: "Select", icon: "pointer" },
  { value: "pencil", label: "Draw", icon: "pencil" },
  { value: "scissors", label: "Split", icon: "scissors" },
] as const;

const bar = (size: ControlSize, disabled?: boolean) => (
  <Toolbar key={size} label="Edit" size={size}>
    <IconButton icon="undo" label="Undo" disabled={disabled} />
    <IconButton icon="redo" label="Redo" disabled />
    <ToolbarSeparator />
    <IconToggle icon="loop" label="Loop" defaultPressed disabled={disabled} />
    <Toggle disabled={disabled}>Snap</Toggle>
    <ToolbarSeparator />
    <Menu
      trigger={
        <Button trailing="down" disabled={disabled}>
          Track
        </Button>
      }
      items={[{ label: "Rename", onSelect: () => {} }]}
    />
  </Toolbar>
);

const bars: Shown[] = [
  ...pressed.map(({ state, preview, disabled }) => ({ state, preview, cells: sizes.map((size) => bar(size, disabled)) })),
  {
    state: "Segments",
    cells: sizes.map((size) => (
      <Toolbar key={size} label="Tools" size={size}>
        <SegmentedControl label="Tool" options={tools} defaultValue="pointer" />
        <ToolbarSeparator />
        <IconButton icon="play" label="Play" />
        <IconButton icon="stop" label="Stop" />
        <IconButton icon="record" label="Record" />
      </Toolbar>
    )),
  },
  {
    state: "Vertical",
    cells: sizes.map((size) => (
      <Toolbar key={size} label="Tools" size={size} orientation="vertical">
        <IconToggle icon="pointer" label="Select" defaultPressed />
        <IconToggle icon="pencil" label="Draw" />
        <IconToggle icon="scissors" label="Split" />
        <ToolbarSeparator />
        <IconButton icon="undo" label="Undo" />
      </Toolbar>
    )),
  },
];

const dialogs: Shown[] = [
  {
    state: "Open",
    cells: [
      <Dialog
        key="export"
        defaultOpen
        trigger={<Button>Export</Button>}
        title="Export track"
        description="Writes the track to one audio file."
        actions={[{ label: "Cancel" }, { label: "Export", variant: "primary" }]}
      >
        <div className="stack" style={{ width: "auto" }}>
          <TextField label="Name" defaultValue="Piano" />
          <Select label="Format" options={[{ value: "wav", label: "WAV" }]} defaultValue="wav" />
        </div>
      </Dialog>,
    ],
  },
  {
    state: "Short",
    cells: [<Dialog key="ask" defaultOpen title="Delete this track?" description="Its clips and its sends go with it." actions={[{ label: "Cancel" }, { label: "Delete", variant: "danger" }]} />],
  },
];

const layerCss = await Bun.file(new URL(import.meta.resolve("@ui-sdk/core/layer.css"))).text();

const presets = [
  { value: "felt", label: "Felt upright", description: "Soft and close", meta: "Piano", icon: "note" },
  { value: "hall", label: "Concert grand in a large hall", description: "Wide, with a long tail", meta: "Piano", icon: "note" },
  { value: "tape", label: "Worn tape", description: "Wow, flutter and hiss", meta: "Effect", icon: "sliders" },
  { value: "plate", label: "Bright plate", meta: "Effect", icon: "reverb", disabled: true },
] as const;

const projects = [
  { value: "night", label: "Night Drive", meta: "Today" },
  { value: "glass", label: "Glass Harbour", meta: "Yesterday" },
  { value: "paper", label: "Paper Moons", meta: "Thursday" },
] as const;

const tracks = Array.from({ length: 12 }, (_, index) => ({ value: `track-${index + 1}`, label: `Track ${index + 1}` }));

const listed = (state: string, preview?: string): Shown => ({
  state,
  preview,
  cells: [<List key="choose" label="Presets" rows={presets} defaultValue="hall" />, <List key="press" label="Recent projects" rows={projects} onPress={nothing} />],
});

const lists: Shown[] = [
  listed("Rest"),
  listed("Hover", "hover"),
  listed("Focus", "focus"),
  {
    state: "In a card",
    cells: [
      <Card key="card" title="Presets" description="Double press to load one.">
        <List label="Presets" rows={presets} defaultValue="felt" />
      </Card>,
      <Card key="scroll" title="Tracks">
        <ScrollArea label="Tracks" size="sm">
          <List label="Tracks" rows={tracks} defaultValue="track-2" />
        </ScrollArea>
      </Card>,
    ],
  },
];

const library = [
  {
    value: "pianos",
    label: "Pianos",
    children: [
      { value: "felt", label: "Felt upright", meta: "Soft" },
      { value: "hall", label: "Concert grand in a large hall", meta: "Wide" },
      { value: "prepared", label: "Prepared", children: [{ value: "bolts", label: "Bolts and rubber" }] },
    ],
  },
  { value: "effects", label: "Effects", children: [{ value: "tape", label: "Worn tape" }] },
  { value: "empty", label: "Untitled", disabled: true },
] as const;

const branched = (state: string, preview?: string): Shown => ({
  state,
  preview,
  cells: [
    <Tree key="tree" label="Library" nodes={library} defaultExpanded={["pianos"]} defaultValue="hall" />,
    <Card key="card" title="Library">
      <Tree label="Library" nodes={library} defaultExpanded={["pianos", "prepared"]} defaultValue="bolts" />
    </Card>,
  ],
});

const trees: Shown[] = [branched("Rest"), branched("Hover", "hover"), branched("Focus", "focus")];

const sections = {
  button: variants.map((variant) => <Matrix key={variant} title={`Button, ${variant}`} layout="buttons" heads={["Label", "Icon only", "Leading icon", "Trailing icon"]} rows={buttons(variant)} />),
  segmented: <Matrix title="Segmented control" layout="segments" heads={sizes} rows={segments} />,
  knob: <Matrix title="Knob" layout="knobs" heads={knobSizes} rows={knobs} />,
  fader: <Matrix title="Fader and meter" layout="faders" heads={knobSizes} rows={faders} />,
  toggle: <Matrix title="Toggle" layout="buttons" heads={["Off", "On", "Icon only", "Ghost"]} rows={toggles} />,
  choice: <Matrix title="Checkbox, switch and radio" layout="choices" heads={["Checkbox", "Switch", "Radio group"]} rows={choices} />,
  tabs: <Matrix title="Tabs" layout="tabs" heads={[...tabRules.sizes]} rows={tabbed} />,
  toolbar: <Matrix title="Toolbar" layout="bars" heads={sizes} rows={bars} />,
  dialog: <Matrix title="Dialog" layout="dialogs" heads={[""]} rows={dialogs} />,
  card: <Matrix title="Card" layout="cards" heads={[""]} rows={cards} />,
  tree: <Matrix title="Tree" layout="lists" heads={["On the page", "In a card"]} rows={trees} />,
  list: <Matrix title="List and scroll area" layout="lists" heads={["One is chosen", "Each is pressed"]} rows={lists} />,
  menu: <Matrix title="Menu" layout="floats" heads={["Actions", "Icons, groups and checks"]} rows={menus} />,
  menubar: <Matrix title="Menubar" layout="cards" heads={[""]} rows={menubars} />,
  float: <Matrix title="Tooltip and popover" layout="floats" heads={["Tooltip", "Popover"]} rows={floats} />,
  select: <Matrix title="Select" layout="fields" heads={[...field.input.sizes]} rows={selects} />,
  combobox: <Matrix title="Combobox" layout="fields" heads={[...field.input.sizes]} rows={comboboxes} />,
  command: <Matrix title="Command palette" layout="dialogs" heads={[""]} rows={palettes} />,
  field: <Matrix title="Text field" layout="fields" heads={[...field.input.sizes]} rows={fields} />,
  area: <Matrix title="Text area" layout="fields" heads={["Empty", "Written"]} rows={areas} />,
  number: <Matrix title="Number field" layout="fields" heads={[...field.input.sizes]} rows={numbers} />,
  collapsible: <Matrix title="Collapsible" layout="cards" heads={[""]} rows={collapsibles} />,
  split: <Matrix title="Split" layout="cards" heads={[""]} rows={splits} />,
  progress: <Matrix title="Progress and spinner" layout="cards" heads={[""]} rows={busy} />,
  empty: <Matrix title="Empty state" layout="cards" heads={[""]} rows={empties} />,
  badge: <Matrix title="Badge" layout="cards" heads={[""]} rows={badges} />,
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
${renderToStaticMarkup(<main className="gallery">{Object.entries(sections).map(([name, section]) => (only === undefined || only === name) && <Fragment key={name}>{section}</Fragment>)}</main>)}
</body>
</html>
`;

const out = new URL("../dist/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL(only ? `gallery-${only}.html` : "gallery.html", out), html);
