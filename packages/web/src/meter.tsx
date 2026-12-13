import { meter, type Orientation, positionOf, read, type ValueSize } from "@system/core";
import { Meter as Behavior } from "@ui-sdk/react/meter";
import type { CSSProperties } from "react";

const at = (level: number) => positionOf("decibel", level, meter.range);

export type MeterProps = {
  label: string;
  /** The level of each channel, in decibels. */
  levels: readonly number[];
  /** The loudest moment of each channel that is held, in decibels. */
  peaks?: readonly number[];
  size?: ValueSize;
  orientation?: Orientation;
};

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
  </Behavior>
);
