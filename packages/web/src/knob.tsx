import { type KnobSize, knob, move, moved, nudged, positionOf, read, type Unit, valueAt } from "@system/core";
import { createNumberInputController, NumberInput, NumberInputControl } from "@ui-sdk/react/number-input";
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

const { grid, sweep, arc, pointer } = knob;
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
  <>
    <span data-part="disc" />
    <svg data-part="dial" viewBox={`0 0 ${grid} ${grid}`} aria-hidden="true">
      <path data-part="track" d={sweepOf(0, 1)} />
      <path data-part="arc" d={sweepOf(origin, turn)} />
      <path data-part="pointer" d={`M${point(pointer.from, turn)} L${point(pointer.to, turn)}`} />
    </svg>
  </>
);

export type KnobProps = Pick<ComponentProps<typeof NumberInput>, "disabled" | "readOnly" | "name" | "form"> & {
  label: string;
  min: number;
  max: number;
  step?: number;
  /** The value it starts at, and returns to on a double click. */
  defaultValue: number;
  value?: number;
  /** What the value measures: how it reads under the dial, and how it is spread over the turn. Typing takes the plain number. */
  unit?: Unit;
  /** Where the arc starts. The lowest value, unless the knob turns both ways from a centre. */
  origin?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  size?: KnobSize;
};

const keys: Record<string, number> = {
  ArrowUp: move.key,
  ArrowRight: move.key,
  ArrowDown: -move.key,
  ArrowLeft: -move.key,
  PageUp: move.page,
  PageDown: -move.page,
  Home: -1,
  End: 1,
};

export const Knob = ({
  label,
  min,
  max,
  step = 1,
  defaultValue,
  unit = "plain",
  origin = min,
  onValueChange,
  onValueCommit,
  size = "md",
  ...rest
}: KnobProps) => {
  const [controller] = useState(createNumberInputController);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ position: number; y: number; from: number; to: number } | null>(null);
  const last = useRef(rest.value ?? defaultValue);
  const input = useRef<HTMLInputElement>(null);
  const dial = useRef<HTMLSpanElement>(null);
  const range = { min, max, step };
  const still = rest.disabled || rest.readOnly;

  const set = (value: number, commit: boolean) => {
    if (controller.setValue(value) && commit) onValueCommit?.(value);
  };

  const stop = (event: { currentTarget: HTMLElement; pointerId?: number }, cancelled = false) => {
    if (!drag.current) return;
    const { from, to } = drag.current;
    if (cancelled) set(from, false);
    else if (to !== from) onValueCommit?.(to);
    if (event.pointerId !== undefined) event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current = null;
    setDragging(false);
  };

  const press = (event: PointerEvent<HTMLElement>) => {
    if (still || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { position: positionOf(unit, last.current, range), y: event.clientY, from: last.current, to: last.current };
    setDragging(true);
  };

  const turnBy = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    drag.current.position = moved(drag.current.position, (drag.current.y - event.clientY) / knob.travel, event);
    drag.current.y = event.clientY;
    drag.current.to = valueAt(unit, drag.current.position, range);
    set(drag.current.to, false);
  };

  const key = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") return stop(event, true);
    if (event.key === "Enter") {
      input.current?.focus();
      return input.current?.select();
    }
    const share = keys[event.key];
    if (still || share === undefined) return;
    event.preventDefault();
    set(nudged(unit, last.current, range, share, event), true);
  };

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
            <span
              ref={dial}
              data-part="turn"
              data-dragging={dragging ? "" : undefined}
              role="slider"
              tabIndex={rest.disabled ? -1 : 0}
              aria-label={label}
              aria-orientation="vertical"
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={last.current}
              aria-valuetext={read(unit, last.current)}
              aria-disabled={rest.disabled}
              aria-readonly={rest.readOnly}
              onPointerDown={press}
              onPointerMove={turnBy}
              onPointerUp={(event) => stop(event)}
              onPointerCancel={(event) => stop(event)}
              onDoubleClick={() => still || set(defaultValue, true)}
              onKeyDown={key}
            >
              <Dial turn={positionOf(unit, last.current, range)} origin={positionOf(unit, origin, range)} />
            </span>
            <span data-part="caption">{label}</span>
            <span data-part="value">
              <span data-part="readout" aria-hidden="true">
                {read(unit, last.current)}
              </span>
              <NumberInputControl
                ref={input}
                tabIndex={-1}
                aria-label={label}
                onKeyDown={(event) => (event.key === "Enter" || event.key === "Escape") && dial.current?.focus()}
              />
            </span>
          </>
        );
      }}
    </NumberInput>
  );
};
