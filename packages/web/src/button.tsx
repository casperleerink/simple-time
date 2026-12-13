import type { ButtonVariant, ControlSize, IconName } from "@system/core";
import { Button as Behavior } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";
import { Icon } from "./icon";

type Shared = Omit<ComponentProps<typeof Behavior>, "className" | "style" | "children"> & {
  variant?: ButtonVariant;
  size?: ControlSize;
};

export type ButtonProps = Shared & { leading?: IconName; trailing?: IconName; children: string };

export const Button = ({ variant = "secondary", size = "md", leading, trailing, children, ...rest }: ButtonProps) => (
  <Behavior data-variant={variant} data-size={size} {...rest}>
    {leading && <Icon name={leading} />}
    <span data-part="label">{children}</span>
    {trailing && <Icon name={trailing} />}
  </Behavior>
);

export type IconButtonProps = Shared & { icon: IconName; label: string };

export const IconButton = ({ variant = "secondary", size = "md", icon, label, ...rest }: IconButtonProps) => (
  <Behavior data-variant={variant} data-size={size} data-icon-only="" aria-label={label} {...rest}>
    <Icon name={icon} />
  </Behavior>
);
