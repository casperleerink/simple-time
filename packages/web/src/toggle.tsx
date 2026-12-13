import type { ControlSize, IconName, ToggleVariant } from "@system/core";
import { Toggle as Behavior } from "@ui-sdk/react/toggle";
import type { ComponentProps } from "react";
import { Icon } from "./icon";
import { Tooltip } from "./tooltip";

type Shared = Pick<ComponentProps<typeof Behavior>, "defaultPressed" | "onPressedChange" | "disabled"> & {
  pressed?: boolean;
  variant?: ToggleVariant;
  size?: ControlSize;
};

export type ToggleProps = Shared & { leading?: IconName; children: string };

export const Toggle = ({ variant = "secondary", size = "md", leading, children, ...rest }: ToggleProps) => (
  <Behavior data-variant={variant} data-size={size} {...rest}>
    {leading && <Icon name={leading} />}
    <span data-part="label">{children}</span>
  </Behavior>
);

export type IconToggleProps = Shared & { icon: IconName; label: string; shortcut?: string };

export const IconToggle = ({ variant = "secondary", size = "md", icon, label, shortcut, ...rest }: IconToggleProps) => (
  <Tooltip label={label} shortcut={shortcut}>
    <Behavior data-variant={variant} data-size={size} data-icon-only="" aria-label={label} {...rest}>
      <Icon name={icon} />
    </Behavior>
  </Tooltip>
);
