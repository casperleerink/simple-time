import { read } from "@system/core";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Fader, Knob, Meter } from "../src";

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
  const [last, setLast] = useState("Nothing saved yet");
  const signal = useSignal();
  const channel = signal.map((value) => value + level);
  const output = channel.map((value) => value + gain);
  const [channelPeaks, outputPeaks] = [usePeaks(channel), usePeaks(output)];
  const saved = (name: string, unit: Parameters<typeof read>[0]) => (value: number) => setLast(`Saved ${name}: ${read(unit, value)}`);

  return (
    <main className="play">
      <section>
        <h2>Knobs</h2>
        <div className="row">
          <Knob label="Cutoff" unit="hertz" min={20} max={20000} defaultValue={1200} onValueCommit={saved("Cutoff", "hertz")} />
          <Knob label="Gain" unit="decibel" min={-24} max={24} step={0.5} origin={0} defaultValue={0} value={gain} onValueChange={setGain} onValueCommit={saved("Gain", "decibel")} />
          <Knob label="Attack" unit="time" min={1} max={5000} defaultValue={40} onValueCommit={saved("Attack", "time")} />
          <Knob label="Mix" unit="percent" min={0} max={100} defaultValue={100} onValueCommit={saved("Mix", "percent")} />
          <Knob label="Voices" min={1} max={8} defaultValue={4} onValueCommit={saved("Voices", "plain")} />
          <Knob size="lg" label="Drive" unit="percent" min={0} max={100} defaultValue={35} onValueCommit={saved("Drive", "percent")} />
          <Knob label="Locked" unit="percent" min={0} max={100} defaultValue={60} disabled />
        </div>
      </section>
      <section>
        <h2>Faders and meters</h2>
        <div className="row top">
          <Fader size="lg" label="Level" unit="decibel" min={-60} max={6} step={0.1} defaultValue={-6} value={level} onValueChange={setLevel} onValueCommit={saved("Level", "decibel")} levels={channel} peaks={channelPeaks} />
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
      </section>
      <p className="last">{last}</p>
    </main>
  );
};

createRoot(document.getElementById("root") as HTMLElement).render(<App />);
