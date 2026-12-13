import { meter, type Orientation, positionOf, type Range, read, type ValueSize } from "@system/core";
import { Meter as Behavior } from "@ui-sdk/react/meter";
import type { CSSProperties } from "react";

export type Levels = {
  /** The level of each channel, in decibels. */
  levels: readonly number[];
  /** The loudest moment of each channel that is held, in decibels. */
  peaks?: readonly number[];
};

/** One bar for each channel, with the levels and the colour zones placed on `range`. */
export const Bars = ({ levels, peaks, range, orientation }: Levels & { range: Range; orientation: Orientation }) => {
  const at = (level: number) => positionOf("decibel", level, range);
  const zones = Object.fromEntries(meter.zones.map((zone, index) => [`--zone-${index}`, `${at(zone.from) * 100}%`]));
  return (
    <span data-part="bars" data-orientation={orientation} style={zones as CSSProperties}>
      {levels.map((level, channel) => {
        const peak = peaks?.[channel];
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a channel is its place in the list
          <span key={channel} data-part="bar" style={{ "--level": at(level), "--peak": peak === undefined ? undefined : at(peak) } as CSSProperties}>
            <span data-part="level" />
            {peak !== undefined && <span data-part="peak" />}
          </span>
        );
      })}
    </span>
  );
};

export type MeterProps = Levels & { label: string; size?: ValueSize; orientation?: Orientation };

export const Meter = ({ label, levels, peaks, size = "md", orientation = "vertical" }: MeterProps) => (
  <Behavior
    aria-label={label}
    data-size={size}
    data-orientation={orientation}
    min={meter.range.min}
    max={meter.range.max}
    value={Math.max(...levels)}
    format={(value) => read("decibel", value)}
  >
    <Bars levels={levels} peaks={peaks} range={meter.range} orientation={orientation} />
  </Behavior>
);
