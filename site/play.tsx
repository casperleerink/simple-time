import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { read } from "../system/core";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Collapsible,
  Combobox,
  CommandPalette,
  ContextMenu,
  confirm,
  Dialog,
  EmptyState,
  Fader,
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
  Row,
  ScrollArea,
  SegmentedControl,
  Select,
  Spinner,
  Split,
  Switch,
  System,
  Tabs,
  Text,
  TextArea,
  TextField,
  Toggle,
  Toolbar,
  ToolbarSeparator,
  Tree,
  toast,
} from "../system/web";

const presets = ["Felt", "Hall", "Tape", "Plate", "Spring", "Room", "Chamber", "Cathedral", "Tunnel", "Studio"].map((name) => ({
  value: name.toLowerCase(),
  label: name,
  meta: name.length > 5 ? "Space" : "Tone",
}));

const projects = [
  { value: "night", label: "Night Drive", description: "124 BPM, 4/4", meta: "Today" },
  { value: "glass", label: "Glass Harbour", description: "92 BPM, 6/8", meta: "Yesterday" },
  { value: "paper", label: "Paper Moons", description: "140 BPM, 4/4", meta: "Thursday", disabled: true },
];

const library = [
  {
    value: "pianos",
    label: "Pianos",
    children: [
      { value: "upright", label: "Upright" },
      { value: "grand", label: "Grand" },
      { value: "prepared", label: "Prepared", children: [{ value: "bolts", label: "Bolts" }] },
    ],
  },
  { value: "effects", label: "Effects", children: [{ value: "wow", label: "Wow" }] },
] as const;

const plugins = [
  { value: "compressor", label: "Compressor", keywords: ["dynamics"] },
  { value: "limiter", label: "Limiter", keywords: ["dynamics"] },
  { value: "gate", label: "Noise gate", keywords: ["dynamics"] },
  { value: "equaliser", label: "Equaliser", keywords: ["eq", "tone"] },
  { value: "filter", label: "Filter", keywords: ["tone"] },
  { value: "reverb", label: "Reverb", keywords: ["space"] },
  { value: "delay", label: "Delay", keywords: ["echo", "space"] },
  { value: "chorus", label: "Chorus", disabled: true },
  { value: "tape", label: "Tape saturation with a long name", keywords: ["drive"] },
] as const;

const FLOOR = -60;

/** A made-up stereo signal in decibels, so the meters have something to show. */
const useSignal = () => {
  const [signal, setSignal] = useState<readonly [number, number]>([FLOOR, FLOOR]);
  useEffect(() => {
    let frame = requestAnimationFrame(function tick(now) {
      const beat = Math.exp(-((now / 1000) % 0.5) * 5);
      const wave = (rate: number) => 4 * Math.sin(now / rate) + 3 * Math.sin(now / (rate * 0.37));
      setSignal([-22 + 14 * beat + wave(900), -24 + 13 * beat + wave(1100)]);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return signal;
};

/** The loudest moment of each channel: held for a second, then falling. */
const usePeaks = (levels: readonly number[]) => {
  const held = useRef(levels.map(() => ({ level: FLOOR, at: 0 })));
  const now = performance.now();
  held.current = levels.map((level, channel) => {
    const peak = held.current[channel] ?? { level: FLOOR, at: 0 };
    const fallen = now - peak.at > 1000 ? peak.level - 0.4 : peak.level;
    return level >= fallen ? { level, at: now } : { level: fallen, at: peak.at };
  });
  return held.current.map((peak) => peak.level);
};

const App = () => {
  const [level, setLevel] = useState(-6);
  const [gain, setGain] = useState(0);
  const [snap, setSnap] = useState(true);
  const [follow, setFollow] = useState(false);
  const [mute, setMute] = useState(false);
  const [grid, setGrid] = useState<"4" | "8" | "16">("8");
  const [wave, setWave] = useState<"sine" | "saw" | "square" | "noise">("saw");
  const [tool, setTool] = useState<"pointer" | "pencil" | "scissors">("pointer");
  const [view, setView] = useState<"mixer" | "editor" | "browser" | "score">("mixer");
  const [last, setLast] = useState("Nothing done yet");
  const [exported, setExported] = useState<number>();
  const [takes, setTakes] = useState<readonly { value: string; label: string }[]>([]);
  const signal = useSignal();
  const channel = signal.map((value) => (mute ? FLOOR : value + level));
  const output = channel.map((value) => value + gain);
  const [channelPeaks, outputPeaks] = [usePeaks(channel), usePeaks(output)];
  const saved = (name: string, unit: Parameters<typeof read>[0]) => (value: number) => setLast(`Saved ${name}: ${read(unit, value)}`);
  const did = (what: string) => () => setLast(`Chose ${what}`);
  const set = (name: string) => (value: number | null) => setLast(`Saved ${name}: ${value ?? "nothing"}`);

  useEffect(() => {
    if (exported === undefined || exported >= 100) return;
    const next = setTimeout(() => setExported(exported + 20), 400);
    return () => clearTimeout(next);
  }, [exported]);

  const track: readonly MenuEntry[] = [
    { label: "Rename", shortcut: "mod+r", onSelect: did("Rename") },
    { label: "Duplicate", shortcut: "mod+d", onSelect: did("Duplicate") },
    { label: "Freeze", disabled: true, onSelect: did("Freeze") },
    {
      type: "submenu",
      label: "Insert",
      items: [
        { label: "Filter", icon: "filter", onSelect: did("Insert filter") },
        { label: "Reverb", icon: "reverb", onSelect: did("Insert reverb") },
      ],
    },
    { type: "separator" },
    { type: "checkbox", label: "Snap to grid", checked: snap, onCheckedChange: setSnap },
    { type: "checkbox", label: "Follow playhead", checked: follow, onCheckedChange: setFollow },
    { type: "separator" },
    { label: "Delete", danger: true, shortcut: "backspace", onSelect: did("Delete") },
  ];
  const learn: readonly MenuEntry[] = [
    { label: "Reset", onSelect: () => setGain(0) },
    { label: "Learn MIDI", onSelect: did("Learn MIDI") },
  ];

  return (
    <main className="play">
      <Card
        title="Knobs"
        action={
          <div className="row">
            <Popover
              title="Filter"
              align="end"
              trigger={
                <Button size="sm" variant="ghost" trailing="down">
                  Filter
                </Button>
              }
            >
              <div className="row">
                <Knob label="Cutoff" unit="hertz" min={20} max={20000} defaultValue={1200} onValueCommit={saved("Cutoff", "hertz")} />
                <Knob label="Mix" unit="percent" min={0} max={100} defaultValue={100} onValueCommit={saved("Mix", "percent")} />
              </div>
            </Popover>
            <Menu
              size="sm"
              align="end"
              trigger={
                <Button size="sm" variant="ghost" trailing="down">
                  Track
                </Button>
              }
              items={track}
            />
            <Menu align="end" trigger={<IconButton size="sm" variant="ghost" icon="more" label="More" />} items={track} />
          </div>
        }
      >
        <div className="row">
          <Knob label="Cutoff" unit="hertz" min={20} max={20000} defaultValue={1200} onValueCommit={saved("Cutoff", "hertz")} />
          <ContextMenu items={learn}>
            <Knob label="Gain" unit="decibel" min={-24} max={24} step={0.5} origin={0} defaultValue={0} value={gain} onValueChange={setGain} onValueCommit={saved("Gain", "decibel")} />
          </ContextMenu>
          <Knob label="Attack" unit="time" min={1} max={5000} defaultValue={40} onValueCommit={saved("Attack", "time")} />
          <Knob label="Mix" unit="percent" min={0} max={100} defaultValue={100} onValueCommit={saved("Mix", "percent")} />
          <Knob label="Voices" min={1} max={8} defaultValue={4} onValueCommit={saved("Voices", "plain")} />
          <Knob size="lg" label="Drive" unit="percent" min={0} max={100} defaultValue={35} onValueCommit={saved("Drive", "percent")} />
          <Knob label="Locked" unit="percent" min={0} max={100} defaultValue={60} disabled />
        </div>
      </Card>
      <Card title="Fields">
        <div className="fields">
          <TextField label="Name" defaultValue="Piano" />
          <Select
            label="Wave"
            value={wave}
            onValueChange={(value) => {
              setWave(value);
              setLast(`Chose ${value}`);
            }}
            options={[
              { value: "sine", label: "Sine" },
              { value: "saw", label: "Saw" },
              { value: "square", label: "Square", disabled: true },
              { value: "noise", label: "Noise" },
            ]}
          />
          <Select
            label="Insert"
            placeholder="Nothing"
            description="Runs before the fader."
            options={[
              { value: "filter", label: "Filter", icon: "filter" },
              { value: "reverb", label: "Reverb", icon: "reverb" },
              { value: "gate", label: "Noise gate with a long name" },
            ]}
          />
          <Combobox label="Plugin" placeholder="Search plugins" description="Type to narrow the list." options={plugins} onValueChange={(value) => setLast(`Chose ${value}`)} />
        </div>
      </Card>
      <Card
        title="Toolbar and tabs"
        action={
          <Toolbar label="Transport" size="sm">
            <IconButton icon="play" label="Play" shortcut="space" onClick={did("Play")} />
            <IconButton icon="stop" label="Stop" onClick={did("Stop")} />
            <IconButton icon="record" label="Record" shortcut="r" onClick={did("Record")} />
            <ToolbarSeparator />
            <IconToggle icon="loop" label="Loop" shortcut="l" />
          </Toolbar>
        }
      >
        <Row>
          <CommandPalette
            label="Search commands"
            trigger={<Button leading="search">Commands</Button>}
            commands={[
              { label: "New track", icon: "plus", shortcut: "mod+shift+t", onSelect: did("New track") },
              { label: "Save project", icon: "save", shortcut: "mod+s", keywords: ["write"], onSelect: did("Save project") },
              { label: "Export audio", onSelect: () => new Promise((done) => setTimeout(done, 600)).then(did("Export audio")) },
              { label: "Freeze track", disabled: true, onSelect: did("Freeze track") },
              {
                type: "group",
                label: "Insert",
                items: plugins.map((plugin) => ({ label: plugin.label, keywords: "keywords" in plugin ? plugin.keywords : undefined, onSelect: did(`Insert ${plugin.value}`) })),
              },
              {
                type: "group",
                label: "View",
                items: [
                  { label: "Show mixer", icon: "sliders", onSelect: () => setView("mixer") },
                  { label: "Show editor", icon: "pencil", onSelect: () => setView("editor") },
                ],
              },
            ]}
          />
        </Row>
        <Toolbar label="Edit">
          <IconButton icon="undo" label="Undo" shortcut="mod+z" onClick={did("Undo")} />
          <IconButton icon="redo" label="Redo" shortcut="mod+shift+z" disabled onClick={did("Redo")} />
          <ToolbarSeparator />
          <SegmentedControl
            label="Tool"
            value={tool}
            onValueChange={(value) => value && setTool(value)}
            options={[
              { value: "pointer", label: "Select", icon: "pointer" },
              { value: "pencil", label: "Draw", icon: "pencil" },
              { value: "scissors", label: "Split", icon: "scissors" },
            ]}
          />
          <ToolbarSeparator />
          <Toggle pressed={snap} onPressedChange={setSnap}>
            Snap
          </Toggle>
          <Menu trigger={<Button trailing="down">Clip</Button>} items={track} />
          <Popover title="Swing" trigger={<Button trailing="down">Swing</Button>}>
            <Knob label="Amount" unit="percent" min={0} max={100} defaultValue={50} />
          </Popover>
        </Toolbar>
        <Tabs
          label="Views"
          value={view}
          onValueChange={(value) => {
            setView(value);
            setLast(`Opened ${value}`);
          }}
          tabs={[
            {
              value: "mixer",
              label: "Mixer",
              icon: "sliders",
              content: (
                <div className="row">
                  <Knob label="Send" unit="percent" min={0} max={100} defaultValue={20} />
                  <Knob label="Pan" min={-100} max={100} origin={0} defaultValue={0} />
                </div>
              ),
            },
            {
              value: "editor",
              label: "Editor",
              icon: "pencil",
              content: (
                <div className="form">
                  <TextField label="Clip name" defaultValue="Verse" />
                  <Switch label="Quantise" defaultChecked />
                </div>
              ),
            },
            { value: "browser", label: "Browser", icon: "folder", content: "Sounds and presets show here. This panel holds nothing to focus, so the keyboard stops on the panel itself." },
            { value: "score", label: "Score", icon: "note", disabled: true, content: "Not there yet." },
          ]}
        />
        <Tabs
          label="Settings"
          size="sm"
          orientation="vertical"
          tabs={[
            {
              value: "audio",
              label: "Audio",
              content: (
                <Select
                  label="Output"
                  defaultValue="built-in"
                  options={[
                    { value: "built-in", label: "Built-in output" },
                    { value: "interface", label: "Audio interface" },
                  ]}
                />
              ),
            },
            { value: "midi", label: "MIDI", content: <Checkbox label="Send clock" defaultChecked /> },
            { value: "keys", label: "Shortcuts", content: "Shortcuts are listed here." },
          ]}
        />
      </Card>
      <Card title="Dialogs and toasts">
        <div className="row">
          <Dialog
            trigger={<Button>Export…</Button>}
            title="Export track"
            description="Writes the track to one audio file."
            actions={[
              { label: "Cancel" },
              {
                label: "Export",
                variant: "primary",
                onSelect: async () => {
                  await new Promise((done) => setTimeout(done, 800));
                  toast("Track exported", { tone: "success", description: "Piano.wav, 4.2 MB" });
                },
              },
            ]}
          >
            <div className="form">
              <TextField label="Name" defaultValue="Piano" />
              <Select
                label="Format"
                defaultValue="wav"
                options={[
                  { value: "wav", label: "WAV" },
                  { value: "flac", label: "FLAC" },
                  { value: "mp3", label: "MP3" },
                ]}
              />
              <Switch label="Include effects" defaultChecked />
            </div>
          </Dialog>
          <Button
            variant="danger"
            onClick={async () => {
              if (await confirm({ title: "Delete this track?", description: "Its clips and its sends go with it.", confirm: "Delete", danger: true }))
                toast("Track deleted", { action: { label: "Undo", onSelect: did("Undo delete") } });
            }}
          >
            Delete track…
          </Button>
          <Button onClick={() => toast("Saved")}>Toast</Button>
          <Button onClick={() => toast("Export failed", { tone: "error", description: "The disk is full." })}>Failed toast</Button>
          <Button onClick={() => toast("Input is clipping", { tone: "warning" })}>Warning toast</Button>
        </div>
      </Card>
      <Card title="On and off">
        <div className="row top wide">
          <div className="row">
            <Toggle pressed={mute} onPressedChange={setMute}>
              Mute
            </Toggle>
            <Toggle variant="ghost" size="sm">
              Solo
            </Toggle>
            <IconToggle icon="power" label="Bypass" shortcut="mod+b" />
          </div>
          <div className="stack">
            <Switch label="Snap to grid" checked={snap} onCheckedChange={setSnap} />
            <Switch label="Follow playhead" checked={follow} onCheckedChange={setFollow} />
          </div>
          <div className="stack">
            <Checkbox label="Snap to grid" checked={snap} onCheckedChange={(checked) => setSnap(checked === true)} />
            <Checkbox label="Count in" defaultChecked />
            <Checkbox label="Locked" disabled />
          </div>
          <RadioGroup
            label="Grid"
            value={grid}
            onValueChange={(value) => value && setGrid(value)}
            options={[
              { value: "4", label: "1/4" },
              { value: "8", label: "1/8" },
              { value: "16", label: "1/16" },
            ]}
          />
        </div>
      </Card>
      <Card title="Lists" description="Choose a preset, and press Enter or press twice to load it.">
        <Row equal align="start">
          <ScrollArea label="Presets" size="sm">
            <List label="Presets" rows={presets} defaultValue="felt" onValueChange={(value) => setLast(`Chose ${value}`)} onOpen={(value) => toast(`Loaded ${value}`)} />
          </ScrollArea>
          <List label="Recent projects" rows={projects} onPress={(value) => setLast(`Opened ${value}`)} />
          <Tree label="Library" nodes={library} defaultExpanded={["pianos"]} defaultValue="upright" onValueChange={(value) => setLast(`Chose ${value}`)} onOpen={(value) => toast(`Loaded ${value}`)} />
        </Row>
      </Card>
      <Card title="Faders and meters" action={<IconButton size="sm" variant="ghost" icon="power" label="Bypass" shortcut="mod+b" />}>
        <div className="row top">
          <Fader
            size="lg"
            label="Level"
            unit="decibel"
            min={-60}
            max={6}
            step={0.1}
            defaultValue={-6}
            value={level}
            onValueChange={setLevel}
            onValueCommit={saved("Level", "decibel")}
            levels={channel}
            peaks={channelPeaks}
          />
          <Fader size="lg" label="Send" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-18} onValueCommit={saved("Send", "decibel")} />
          <Fader label="Pan" min={-100} max={100} origin={0} defaultValue={0} onValueCommit={saved("Pan", "plain")} />
          <div className="out">
            <Meter size="lg" label="Output" levels={output} peaks={outputPeaks} />
            <span>Output</span>
          </div>
          <div className="across">
            <Fader orientation="horizontal" label="Width" unit="percent" min={0} max={200} defaultValue={100} onValueCommit={saved("Width", "percent")} />
            <Fader orientation="horizontal" label="Balance" min={-100} max={100} origin={0} defaultValue={-25} onValueCommit={saved("Balance", "plain")} />
            <Meter orientation="horizontal" label="Output" levels={output} peaks={outputPeaks} />
          </div>
        </div>
      </Card>
      <Card title="Numbers">
        <div className="fields">
          <NumberField label="Tempo" suffix="BPM" min={20} max={300} defaultValue={120} onValueCommit={set("Tempo")} />
          <NumberField label="Attack" suffix="ms" min={0} max={500} step={0.5} defaultValue={12.5} description="Steps by half a millisecond." onValueCommit={set("Attack")} />
          <NumberField size="lg" label="Bars" min={1} max={64} defaultValue={8} onValueCommit={set("Bars")} />
          <NumberField label="Offset" suffix="samples" defaultValue={null} error="Give an offset." onValueCommit={set("Offset")} />
          <NumberField label="Voices" min={1} max={8} defaultValue={4} disabled />
        </div>
      </Card>
      <Card title="Busy and empty">
        <Row align="start">
          <Progress label="Export" value={exported ?? 0} />
          <Progress label="Loading samples" />
          <Button onClick={() => setExported(0)}>Export</Button>
        </Row>
        {exported !== undefined && exported < 100 && (
          <Row gap="sm">
            <Spinner size="sm" label="Exporting" />
            <Text kind="note">Writing the file</Text>
          </Row>
        )}
        <Collapsible title="Advanced" onOpenChange={(open) => setLast(open ? "Opened Advanced" : "Closed Advanced")}>
          <Row equal align="start">
            <NumberField label="Tail" suffix="s" min={0} max={30} defaultValue={2} />
            <TextField label="File name" defaultValue="Night Drive" />
          </Row>
        </Collapsible>
        <Collapsible title="Takes" defaultOpen>
          {takes.length > 0 ? (
            <List label="Takes" rows={takes} onPress={(value) => setLast(`Opened ${value}`)} />
          ) : (
            <EmptyState
              icon="note"
              title="No takes yet"
              description="Record a take and it shows up here."
              action={<Button onClick={() => setTakes([{ value: "take-1", label: "Take 1" }])}>Record a take</Button>}
            />
          )}
        </Collapsible>
      </Card>
      <Card title="Notes" action={<Badge>{takes.length}</Badge>}>
        <Menubar
          label="Sound Tools"
          menus={[
            { label: "File", items: learn },
            { label: "Track", items: track },
            { label: "Help", disabled: true, items: learn },
          ]}
        />
        <TextArea label="Notes" placeholder="What is this take" description="Kept with the take." onBlur={(event) => setLast(`Saved notes: ${event.target.value.split("\n").length} lines`)} />
        <Row gap="sm">
          <Badge>Beta</Badge>
          <Badge tone="success">Saved</Badge>
          <Badge tone="warning">Clipping</Badge>
          <Badge tone="error">Offline</Badge>
        </Row>
      </Card>
      <div className="window">
        <Split
          onLayoutCommit={(layout) => setLast(`Sizes ${layout.map((size) => Math.round(size)).join(", ")}`)}
          panes={[
            {
              label: "browser",
              size: 25,
              min: 15,
              collapsible: true,
              content: (
                <Card title="Browser">
                  <List label="Sounds" rows={presets.slice(0, 4)} defaultValue="felt" />
                </Card>
              ),
            },
            {
              label: "editor",
              min: 30,
              content: (
                <Split
                  orientation="vertical"
                  panes={[
                    { label: "arrangement", min: 20, content: <Card title="Arrangement">Clips</Card> },
                    { label: "mixer", size: 40, min: 20, content: <Card title="Mixer">Channels</Card> },
                  ]}
                />
              ),
            },
            { label: "inspector", size: "200px", min: "160px", max: "320px", content: <Card title="Inspector">Settings</Card> },
          ]}
        />
      </div>
      <p className="last">{last}</p>
    </main>
  );
};

createRoot(document.getElementById("root") as HTMLElement).render(
  <System>
    <App />
  </System>,
);
