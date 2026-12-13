import { type KnobSize, knob } from "@system/core";
import { createNumberInputController, NumberInput, NumberInputControl, NumberInputScrubArea } from "@ui-sdk/react/number-input";
import { type ComponentProps, useRef, useState } from "react";

const { grid, sweep, arc, pointer, disc } = knob;
const centre = grid / 2;

const point = (radius: number, turn: number) => {
  const angle = ((90 + (360 - sweep) / 2 + sweep * turn) * Math.PI) / 180;
  return `${(centre + radius * Math.cos(angle)).toFixed(2)} ${(centre + radius * Math.sin(angle)).toFixed(2)}`;
};

const sweepOf = (from: number, to: number) => {
  const [low, high] = [Math.min(from, to), Math.max(from, to)];
  return `M${point(arc.radius, low)} A${arc.radius} ${arc.radius} 0 ${sweep * (high - low) > 180 ? 1 : 0} 1 ${point(arc.radius, high)}`;
};

const Dial = ({ turn, origin }: { turn: number; origin: number }) => (
  <svg data-part="dial" viewBox={`0 0 ${grid} ${grid}`} aria-hidden="true">
    <circle data-part="disc" cx={centre} cy={centre} r={disc} />
    <path data-part="track" d={sweepOf(0, 1)} />
    <path data-part="arc" d={sweepOf(origin, turn)} />
    <path data-part="pointer" d={`M${point(pointer.from, turn)} L${point(pointer.to, turn)}`} />
  </svg>
);

const plain = (value: number) => value.toLocaleString("en", { maximumFractionDigits: 2 });

export type KnobProps = Pick<ComponentProps<typeof NumberInput>, "largeStep" | "smallStep" | "disabled" | "readOnly" | "name" | "form"> & {
  label: string;
  min: number;
  max: number;
  step?: number;
  /** The value it starts at, and returns to on a double click. */
  defaultValue: number;
  value?: number;
  /** Where the arc starts. The lowest value, unless the knob turns both ways from a centre. */
  origin?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  /** How the value reads under the dial. Typing takes the plain number. */
  format?: (value: number) => string;
  size?: KnobSize;
};

export const Knob = ({
  label,
  min,
  max,
  step = 1,
  defaultValue,
  origin = min,
  onValueChange,
  onValueCommit,
  format = plain,
  size = "md",
  ...rest
}: KnobProps) => {
  const [controller] = useState(createNumberInputController);
  const last = useRef(rest.value ?? defaultValue);
  const turn = (value: number) => (Math.min(Math.max(value, min), max) - min) / (max - min);
  const reset = () => controller.setValue(defaultValue);

  return (
    <NumberInput
      data-knob={size}
      controller={controller}
      min={min}
      max={max}
      step={step}
      defaultValue={defaultValue}
      onValueChange={(value) => value !== null && onValueChange?.(value)}
      onValueCommit={(value) => (value === null ? controller.setValue(last.current) : onValueCommit?.(value))}
      {...rest}
    >
      {(state) => {
        last.current = state.value ?? last.current;
        return (
          <>
            <NumberInputScrubArea orientation="vertical" pixelsPerStep={(knob.travel * step) / (max - min)} onDoubleClick={reset}>
              <Dial turn={turn(last.current)} origin={turn(origin)} />
            </NumberInputScrubArea>
            <span data-part="caption">{label}</span>
            <span data-part="value">
              <span data-part="readout" aria-hidden="true">
                {format(last.current)}
              </span>
              <NumberInputControl aria-label={label} />
            </span>
          </>
        );
      }}
    </NumberInput>
  );
};
