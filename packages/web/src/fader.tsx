import { fader, type Orientation } from "@system/core";
import { Bars, type Levels } from "./meter";
import { ValueControl, type ValueProps } from "./value-control";

/** A fader in decibels can show the sound behind its grip, in place of the rail. */
export type FaderProps = ValueProps & { orientation?: Orientation } & (Partial<Record<keyof Levels, undefined>> | ({ unit: "decibel" } & Levels));

/** Upright it has the length of its size; across it fills the width it is given. */
export const Fader = ({ orientation = "vertical", levels, peaks, ...props }: FaderProps) => {
  const travel = (handle: HTMLElement) => (orientation === "vertical" ? handle.offsetHeight : handle.offsetWidth) - fader.grip.length;
  const draw = () => (
    <>
      {levels ? (
        <Bars levels={levels} peaks={peaks} kind="level" range={{ min: props.min, max: props.max, step: props.step ?? 1 }} orientation={orientation} />
      ) : (
        <>
          <span data-part="rail" />
          <span data-part="fill" />
        </>
      )}
      <span data-part="grip" />
    </>
  );
  return <ValueControl control="fader" orientation={orientation} pinned travel={travel} draw={draw} {...props} />;
};
