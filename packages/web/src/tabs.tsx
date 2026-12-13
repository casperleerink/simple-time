import type { IconName, TabsSize } from "@system/core";
import { Tabs as Behavior, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./icon";

export type TabsProps<Value extends string> = Pick<ComponentProps<typeof Behavior>, "orientation"> & {
  label: string;
  tabs: readonly { value: Value; label: string; icon?: IconName; disabled?: boolean; content: ReactNode }[];
  value?: NoInfer<Value>;
  defaultValue?: NoInfer<Value>;
  onValueChange?: (value: Value) => void;
  size?: TabsSize;
};

export const Tabs = <Value extends string>({ label, tabs, size = "md", onValueChange, ...rest }: TabsProps<Value>) => (
  <Behavior<Value> onValueChange={(value) => value !== null && onValueChange?.(value)} {...rest}>
    <TabsList aria-label={label} data-size={size}>
      {tabs.map((tab) => (
        <TabsTab key={tab.value} value={tab.value} disabled={tab.disabled}>
          {tab.icon && <Icon name={tab.icon} />}
          <span data-part="label">{tab.label}</span>
        </TabsTab>
      ))}
      <TabsIndicator />
    </TabsList>
    {tabs.map((tab) => (
      <TabsPanel key={tab.value} value={tab.value}>
        {tab.content}
      </TabsPanel>
    ))}
  </Behavior>
);
