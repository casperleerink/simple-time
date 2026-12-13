import { Checkbox as CheckboxBehavior, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Radio, RadioGroup as RadioGroupBehavior, RadioIndicator } from "@ui-sdk/react/radio";
import { Switch as SwitchBehavior, SwitchThumb } from "@ui-sdk/react/switch";
import { type ComponentProps, useId } from "react";
import { Icon } from "./icon";

type Held = "checked" | "defaultChecked" | "onCheckedChange" | "disabled" | "readOnly" | "required" | "name" | "value" | "form";

export type CheckboxProps = Pick<ComponentProps<typeof CheckboxBehavior>, Held> & { label: string };

export const Checkbox = ({ label, ...rest }: CheckboxProps) => (
  <label data-part="choice">
    <CheckboxBehavior {...rest}>
      <CheckboxIndicator>{(state) => <Icon name={state.indeterminate ? "minus" : "check"} />}</CheckboxIndicator>
    </CheckboxBehavior>
    <span data-part="label">{label}</span>
  </label>
);

export type SwitchProps = Pick<ComponentProps<typeof SwitchBehavior>, Held> & { label: string };

export const Switch = ({ label, ...rest }: SwitchProps) => (
  <label data-part="choice">
    <SwitchBehavior {...rest}>
      <SwitchThumb />
    </SwitchBehavior>
    <span data-part="label">{label}</span>
  </label>
);

export type RadioGroupProps<Value extends string> = Pick<ComponentProps<typeof RadioGroupBehavior<Value>>, "onValueChange" | "disabled" | "readOnly" | "required" | "name" | "form"> & {
  label: string;
  value?: NoInfer<Value> | null;
  defaultValue?: NoInfer<Value> | null;
  options: readonly { value: Value; label: string; disabled?: boolean }[];
};

export const RadioGroup = <Value extends string>({ label, options, ...rest }: RadioGroupProps<Value>) => {
  const caption = useId();
  return (
    <RadioGroupBehavior data-part="choices" aria-labelledby={caption} {...rest}>
      <span data-part="caption" id={caption}>
        {label}
      </span>
      {options.map((option) => (
        <label key={option.value} data-part="choice">
          <Radio value={option.value} disabled={option.disabled}>
            <RadioIndicator />
          </Radio>
          <span data-part="label">{option.label}</span>
        </label>
      ))}
    </RadioGroupBehavior>
  );
};
