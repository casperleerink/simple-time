import type { ControlSize, IconName } from "@system/core";
import { SegmentedControl as Behavior, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import type { ComponentProps } from "react";
import { Icon } from "./icon";

export type SegmentedControlProps<Value extends string> = Omit<
  ComponentProps<typeof Behavior<Value>>,
  "className" | "style" | "children" | "aria-label" | "value" | "defaultValue"
> & {
  label: string;
  value?: NoInfer<Value> | null;
  defaultValue?: NoInfer<Value> | null;
  options: readonly { value: Value; label: string; icon?: IconName; disabled?: boolean }[];
  size?: ControlSize;
};

export const SegmentedControl = <Value extends string>({ label, options, size = "md", ...rest }: SegmentedControlProps<Value>) => (
  <Behavior aria-label={label} data-size={size} {...rest}>
    {options.map((option) => (
      <SegmentedControlItem key={option.value} value={option.value} disabled={option.disabled}>
        {option.icon && <Icon name={option.icon} />}
        <span data-part="label">{option.label}</span>
      </SegmentedControlItem>
    ))}
  </Behavior>
);
