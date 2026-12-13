import { mkdir, writeFile } from "node:fs/promises";
import { type Color, type ControlSize, color, contrast, control, dialog, font, type Gap, gaps, grounds, meaning, over, panel, popover, type Radius, radius, space, type Text as Size, text, type Weight, type Writing, weight, writing } from "../system/core";
import type { CSSProperties, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, Card, systemCss, Text } from "../system/web";
import { families, keys, leads, pads, points, readable, tracked } from "./foundations";

const samples = {
  display: "120 BPM",
  title: "Export track",
  heading: "Compressor",
  body: "Writes the track to one audio file.",
  quiet: "Evens out loud and quiet parts.",
  caption: "Threshold",
  value: "−18.0 dB",
  note: "One buffer at 48 kHz",
} as const satisfies Record<Writing, string>;

const guideCss = `
.guide{display:grid;gap:var(--space-16);padding:var(--space-16);border-radius:var(--radius-lg);background:var(--color-frame);color:var(--color-text);font:400 14px/20px var(--font);-webkit-font-smoothing:antialiased}
.guide .swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--space-16)}
.guide .swatch{display:grid;gap:var(--space-4);align-content:start}
.guide .chip{height:56px;margin-bottom:var(--space-4);border-radius:var(--radius-md);box-shadow:inset 0 0 0 1px var(--color-border)}
.guide .family{display:grid;gap:var(--space-8)}
.guide .rows{display:grid;gap:var(--space-16)}
.guide .row{display:grid;grid-template-columns:120px minmax(0,1fr);gap:var(--space-16);align-items:center}
.guide .row.wide{grid-template-columns:120px 96px minmax(0,1fr)}
.guide .meta{display:grid;gap:var(--space-2)}
.guide .sample{margin:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-family:var(--font);color:var(--color-text)}
.guide .weights{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:var(--space-16)}
.guide .steps{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--space-16)}
.guide .step{display:grid;justify-items:center;gap:var(--space-6);min-width:24px}
.guide .block{background:var(--color-raised);border-radius:2px}
.guide .apart{display:flex}
.guide .apart .block{width:32px;height:24px;border-radius:var(--radius-sm)}
.guide .inset{display:inline-block;border-radius:var(--radius-md);background:var(--color-well);box-shadow:inset 0 0 0 1px var(--color-border)}
.guide .inset .block{width:40px;height:16px}
.guide .corner{width:72px;height:48px;background:var(--color-raised)}`;

const Meta = ({ name, detail }: { name: string; detail?: string }) => (
  <div className="meta">
    <Text kind="value">{name}</Text>
    {detail && <Text kind="note">{detail}</Text>}
  </div>
);

const Line = ({ name, detail, shown, use }: { name: string; detail?: string; shown?: ReactNode; use: ReactNode }) => (
  <div className={shown ? "row wide" : "row"}>
    <Meta name={name} detail={detail} />
    {shown}
    {use}
  </div>
);

const page = (
  <main className="guide">
    <Card title="Colour" description={leads.colour}>
      {keys(families).map((family) => (
        <div key={family} className="family">
          <Text kind="caption">{family}</Text>
          <div className="swatches">
            {families[family].map((name) => (
              <div key={name} className="swatch">
                <div className="chip" style={{ background: color[name] }} />
                <Meta name={name} detail={color[name]} />
                <Text kind="note">{meaning.color[name]}</Text>
                {family === "Text" && <Text kind="note">{`Contrast ${readable(name)}`}</Text>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </Card>

    <Card title="Font" description={leads.font}>
      <p className="sample" style={{ fontSize: text["6xl"].size, lineHeight: `${text["6xl"].line}px`, letterSpacing: `${text["6xl"].tracking}em`, fontWeight: weight.semibold }}>
        {font.family}
      </p>
      <div className="weights">
        {keys(weight).map((name) => (
          <div key={name} className="meta">
            <p className="sample" style={{ fontSize: text["2xl"].size, lineHeight: `${text["2xl"].line}px`, fontWeight: weight[name], fontVariantNumeric: "tabular-nums" }}>
              Aa 0123456789
            </p>
            <Meta name={`${name} ${weight[name]}`} detail={meaning.weight[name]} />
          </div>
        ))}
      </div>
    </Card>

    <Card title="Text sizes" description={leads.sizes}>
      <div className="rows">
        {keys(text).map((name) => (
          <Line
            key={name}
            name={name}
            detail={[`${text[name].size} / ${text[name].line}`, tracked(name)].filter(Boolean).join(", ")}
            use={
              <p className="sample" style={{ fontSize: text[name].size, lineHeight: `${text[name].line}px`, letterSpacing: `${text[name].tracking}em` }}>
                Hammer and string
              </p>
            }
          />
        ))}
      </div>
    </Card>

    <Card title="Text styles" description={leads.styles}>
      <div className="rows">
        {keys(writing).map((kind) => (
          <Line
            key={kind}
            name={kind}
            detail={`${writing[kind].text}, ${writing[kind].weight}, ${writing[kind].color}`}
            use={
              <div className="meta">
                <Text kind={kind}>{samples[kind]}</Text>
                <Text kind="note">{meaning.writing[kind]}</Text>
              </div>
            }
          />
        ))}
      </div>
    </Card>

    <Card title="Space" description={leads.space}>
      <div className="steps">
        {space.map((value) => (
          <div key={value} className="step">
            <div className="block" style={{ width: Math.max(value, 1), height: Math.max(value, 1) }} />
            <Text kind="value">{value}</Text>
          </div>
        ))}
      </div>
      <Text kind="caption">{leads.gaps}</Text>
      <div className="rows">
        {keys(gaps).map((name) => (
          <Line
            key={name}
            name={name}
            detail={String(gaps[name])}
            shown={
              <div className="apart" style={{ gap: gaps[name] }}>
                <div className="block" />
                <div className="block" />
              </div>
            }
            use={<Text kind="note">{meaning.gap[name]}</Text>}
          />
        ))}
      </div>
      <Text kind="caption">{leads.pads}</Text>
      <div className="rows">
        {keys(pads).map((name) => (
          <Line
            key={name}
            name={name}
            detail={String(pads[name])}
            shown={
              <div>
                <div className="inset" style={{ padding: pads[name] } as CSSProperties}>
                  <div className="block" />
                </div>
              </div>
            }
            use={<span />}
          />
        ))}
      </div>
    </Card>

    <Card title="Corners" description={leads.radius}>
      <div className="rows">
        {keys(radius).map((name) => (
          <Line key={name} name={name} detail={points(radius[name])} shown={<div className="corner" style={{ borderRadius: radius[name] }} />} use={<Text kind="note">{meaning.radius[name]}</Text>} />
        ))}
      </div>
    </Card>

    <Card title="Controls" description={leads.controls}>
      <div className="rows">
        {keys(control.sizes).map((name) => (
          <Line
            key={name}
            name={name}
            detail={`${control.sizes[name].height} high, ${control.sizes[name].text} text`}
            shown={
              <div>
                <Button size={name}>Button</Button>
              </div>
            }
            use={<Text kind="note">{meaning.control[name]}</Text>}
          />
        ))}
      </div>
    </Card>
  </main>
);

const layerCss = await Bun.file(new URL(import.meta.resolve("@ui-sdk/core/layer.css"))).text();

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Foundations</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${font.family.replaceAll(" ", "+")}:wght@400;500;600&display=swap" rel="stylesheet">
<style>${layerCss}${systemCss}${guideCss}</style>
</head>
<body>
${renderToStaticMarkup(page)}
</body>
</html>
`;

const out = new URL("../dist/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL("guide.html", out), html);
