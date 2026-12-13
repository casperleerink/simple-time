import { fader, type Orientation } from "@system/core";
import { ValueControl, type ValueProps } from "./value-control";

const rail = () => (
  <>
    <span data-part="rail" />
    <span data-part="fill" />
    <span data-part="grip" />
  </>
);

export type FaderProps = ValueProps & { orientation?: Orientation };

/** Upright it has the length of its size; across it fills the width it is given. */
export const Fader = ({ orientation = "vertical", ...props }: FaderProps) => {
  const travel = (handle: HTMLElement) => (orientation === "vertical" ? handle.offsetHeight : handle.offsetWidth) - fader.grip.length;
  return <ValueControl control="fader" orientation={orientation} pinned travel={travel} draw={rail} {...props} />;
};
