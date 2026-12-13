import { type ControlSize, toolbar } from "@system/core";
import { Toolbar as Behavior, ToolbarSeparator as Line } from "@ui-sdk/react/toolbar";
import { type ComponentProps, createContext, type ReactNode, useContext } from "react";

const Bar = createContext<{ size: ControlSize; variant: typeof toolbar.variant } | null>(null);

/** The size and the look a control takes from the toolbar it stands in, if it stands in one. */
export const useToolbar = () => useContext(Bar);

export type ToolbarProps = Pick<ComponentProps<typeof Behavior>, "orientation"> & { label: string; size?: ControlSize; children: ReactNode };

export const Toolbar = ({ label, size = "md", children, ...rest }: ToolbarProps) => (
  <Behavior aria-label={label} data-size={size} {...rest}>
    <Bar value={{ size, variant: toolbar.variant }}>{children}</Bar>
  </Behavior>
);

export const ToolbarSeparator = () => <Line />;
