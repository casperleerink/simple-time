import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import manifest from "../package.json";
import { markdown as foundations } from "../site/foundations";
import { type Component, components } from "../system/core";
import * as web from "../system/web";

const root = new URL("../", import.meta.url).pathname;

/** What an app is set up with, and not placed on a screen. */
const setup = ["System", "systemCss"] as const;

/** What the web makes each component of. Something exported that is in neither list does not type-check. */
export const made = {
  button: ["Button", "IconButton"],
  toggle: ["Toggle", "IconToggle"],
  segmentedControl: ["SegmentedControl"],
  knob: ["Knob"],
  fader: ["Fader"],
  meter: ["Meter"],
  readout: ["Readout", "read"],
  badge: ["Badge"],
  progress: ["Progress", "Spinner"],
  emptyState: ["EmptyState"],
  textField: ["TextField"],
  textArea: ["TextArea"],
  numberField: ["NumberField"],
  select: ["Select"],
  combobox: ["Combobox"],
  checkbox: ["Checkbox"],
  switch: ["Switch"],
  radioGroup: ["RadioGroup"],
  tabs: ["Tabs"],
  toolbar: ["Toolbar", "ToolbarSeparator"],
  card: ["Card", "Group"],
  collapsible: ["Collapsible"],
  split: ["Split"],
  layout: ["Stack", "Row", "Grow", "Divider"],
  text: ["Text"],
  list: ["List"],
  tree: ["Tree"],
  scrollArea: ["ScrollArea"],
  menu: ["Menu", "ContextMenu"],
  menubar: ["Menubar"],
  popover: ["Popover"],
  tooltip: ["Tooltip"],
  dialog: ["Dialog", "confirm"],
  toast: ["toast"],
  commandPalette: ["CommandPalette"],
} as const satisfies Record<Component, readonly (keyof typeof web)[]>;

type Listed = (typeof made)[Component][number] | (typeof setup)[number];
type Left = Exclude<keyof typeof web, Listed>;
export const everyExportIsListed: [Left] extends [never] ? true : Left = true;

const names = Object.keys(components) as Component[];
const words = (name: string) => name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`).replace(/^./, (letter) => letter.toUpperCase());
const table = (heads: string[], rows: string[][]) => [`| ${heads.join(" | ")} |`, `|${heads.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");
const code = (texts: readonly string[]) => texts.map((text) => `\`${text}\``).join(", ");

const files = (folder: string) =>
  readdirSync(`${root}${folder}`)
    .filter((file) => /\.tsx?$/.test(file))
    .sort()
    .map((file) => ({ path: `${folder}/${file}`, text: readFileSync(`${root}${folder}/${file}`, "utf8") }));

const core = files("system/core");
const source = files("system/web");
export const examples = files("examples/web");

/** The names a file takes from another, by the `import { … } from` that ends in `from`. */
const taken = (text: string, from: string) =>
  [...text.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*"([^"]+)"/g)]
    .filter((match) => match[2]?.endsWith(from))
    .flatMap((match) => (match[1] ?? "").split(","))
    .map((name) => name.replace(/^\s*type\s+/, "").trim())
    .filter(Boolean);

const exportedBy = (text: string, name: string) => new RegExp(`export (?:const|type|function) ${name}\\b`).test(text);
const sourceOf = (name: string) => source.find((file) => exportedBy(file.text, name));

const stem = (path: string) => path.replace(/^.*\/|\.tsx?$/g, "");

/** The core files whose rules a web file is built on: the one it is named after, and those it takes something from. */
const rulesOf = (file: { path: string; text: string }) => {
  const used = taken(file.text, "../core");
  return core.filter((rules) => stem(rules.path) !== "index" && (stem(file.path).startsWith(stem(rules.path)) || used.some((name) => exportedBy(rules.text, name)))).map((rules) => rules.path);
};

export const examplesOf = (component: Component) => examples.filter((example) => made[component].some((name) => taken(example.text, "system/web").includes(name))).map((example) => example.path);

const properties = (group: string) =>
  [...(web.systemCss.match(/:root\{([^}]*)\}/)?.[1] ?? "").matchAll(/(--[a-z0-9-]+):([^;]+)/g)]
    .filter((match) => match[1]?.startsWith(`--${group}`))
    .map((match) => [`\`${match[1]}\``, match[2] ?? ""]);

const drawn = "Drawn from the source by `bun run skills`. Change the source, not this file.";
/** The head of a skill. The description is quoted, so that a colon in it is not read as YAML. */
const front = (name: string, description: string) => `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n`;
const version = (name: keyof typeof manifest.dependencies) => `${name}@${manifest.dependencies[name]}`;

/** Every file of the skills, by its path in the repository. */
export const skills = (): Record<string, string> => ({
  "skills/simple-time-foundations/SKILL.md": `${front(
    "simple-time-foundations",
    "The colours, font, text styles, spacing, corners and control sizes of the Simple Time design system, and what each one is for. Use before choosing a colour, a text size or a distance for anything that carries the Simple Time brand: a screen, a page, a picture.",
  )}
# Foundations

${drawn}

These are all the values there are. A design takes one of them and never a value of its own. When none fits, the system gets a new value, with what it is for, in \`system/core\` (see the \`simple-time-components\` skill).

How the values are written on each platform:

- Web: \`references/web.md\`
${foundations.replace("# Foundations\n", "")}`,

  "skills/simple-time-foundations/references/web.md": `# Foundations on the web

${drawn}

Colours, distances and corners are custom properties on \`:root\`. The stylesheet of the system sets them.

${table(["Property", "Value"], [...properties("color"), ...properties("space"), ...properties("radius"), ...properties("font")])}

A text style is not a property. Words on their own are written with \`<Text kind="note">\`, and a control brings its own text. The size of a control is its \`size\` prop.
`,

  "skills/simple-time-components/SKILL.md": `${front(
    "simple-time-components",
    "The components of the Simple Time design system (buttons, knobs, faders, meters, fields, menus, dialogs, lists and more), which one to use for what, and their source and examples. Use when building or changing any screen of a product that carries the Simple Time brand.",
  )}
# Components

${drawn}

A screen is built from these components and from nothing else.

- Take a component for what the thing is to the person using it, by the table below, and not for how it looks.
- A component is not styled from outside. Its sizes, colours and distances are choices among the values it offers. The values themselves are in the \`simple-time-foundations\` skill.
- When a screen needs what the system does not have, the system gets it: first the value or the rule in \`system/core\`, then the component. A screen does not work around the system.
- \`system\` in this skill is the source of the system, and \`examples\` are whole screens built with it. A project copies \`system\` into its own source once, and from then on reads and changes its own copy.

${table(
  ["Component", "What it is for"],
  names.map((name) => [words(name), components[name]]),
)}

How the components are made and used on each platform:

- Web, with React: \`references/web.md\`
`,

  "skills/simple-time-components/references/web.md": `# Components on the web

${drawn}

The components are React 19 components on [UI SDK](https://github.com/vercel-labs/ui), which gives them their behaviour and their accessibility. \`system/core\` holds every value and rule and knows nothing of React. \`system/web\` draws one stylesheet from it and holds the components.

## Setting a project up

1. Copy the \`system\` folder of this skill into the source of the project. It is the project's own code from then on.
2. Add what it is built on: \`bun add ${version("@ui-sdk/core")} ${version("@ui-sdk/react")} react react-dom\`.
3. Import \`@ui-sdk/core/layer.css\` before any other style, and load the font ${"`Instrument Sans`"} in the weights 400, 500 and 600.
4. Put the app in one \`<System>\`, from \`system/web\`. It brings the styles and shows toasts and questions.

## Using a component

The props of a component are its types in its source file: they are the whole of what it can be told. It takes no \`className\` and no \`style\`. The rules it follows are the values and the comments in its core files.

${table(
  ["Component", "Exports", "Source", "Rules", "Examples"],
  names.map((name) => {
    const from = [...new Set(made[name].map((part) => sourceOf(part)).filter((file) => file !== undefined))];
    return [words(name), code(made[name]), code(from.map((file) => file.path)), code([...new Set(from.flatMap(rulesOf))]), code(examplesOf(name))];
  }),
)}
`,
});

if (import.meta.main)
  for (const [path, text] of Object.entries(skills())) {
    mkdirSync(dirname(`${root}${path}`), { recursive: true });
    writeFileSync(`${root}${path}`, text);
  }
