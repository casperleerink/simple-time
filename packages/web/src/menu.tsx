import { type IconName, type MenuSize, menu, panel } from "@system/core";
import {
  Menu as Behavior,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Icon } from "./icon";

type Row = { label: string; disabled?: boolean };

export type MenuEntry =
  | (Row & { type?: undefined; icon?: IconName; shortcut?: string; danger?: boolean; onSelect: () => void })
  | (Row & { type: "checkbox"; checked: boolean; onCheckedChange: (checked: boolean) => void })
  | (Row & { type: "submenu"; icon?: IconName; items: readonly MenuEntry[] })
  | { type: "group"; label: string; items: readonly MenuEntry[] }
  | { type: "separator" };

type Shown = { items: readonly MenuEntry[]; size: MenuSize };

/** Whether any row starts with an icon or a check, so that the other rows leave room for one. */
const led = (items: readonly MenuEntry[]): boolean =>
  items.some((entry) => (entry.type === "group" ? led(entry.items) : entry.type === "checkbox" || (entry.type !== "separator" && entry.icon !== undefined)));

const rows = ({ items, size }: Shown, inset: boolean): ReactNode =>
  items.map((entry, index) => {
    // biome-ignore lint/suspicious/noArrayIndexKey: the rows of a menu are told apart by where they are
    const key = index;
    const room = inset ? "" : undefined;
    const name = "label" in entry && <span data-part="label">{entry.label}</span>;
    switch (entry.type) {
      case "separator":
        return <MenuSeparator key={key} />;
      case "group":
        return (
          <MenuGroup key={key}>
            <MenuGroupLabel data-inset={room}>{entry.label}</MenuGroupLabel>
            {rows({ items: entry.items, size }, inset)}
          </MenuGroup>
        );
      case "submenu":
        return (
          <MenuSub key={key}>
            <MenuSubTrigger disabled={entry.disabled} data-inset={entry.icon ? undefined : room}>
              {entry.icon && <Icon name={entry.icon} />}
              {name}
              <Icon name="right" />
            </MenuSubTrigger>
            <MenuSubContent data-size={size} sideOffset={menu.pad + panel.float.gap}>
              {rows({ items: entry.items, size }, led(entry.items))}
            </MenuSubContent>
          </MenuSub>
        );
      case "checkbox":
        return (
          <MenuCheckboxItem key={key} value={String(key)} checked={entry.checked} onCheckedChange={entry.onCheckedChange} disabled={entry.disabled}>
            <MenuItemIndicator keepMounted>
              <Icon name="check" />
            </MenuItemIndicator>
            {name}
          </MenuCheckboxItem>
        );
      default:
        return (
          <MenuItem key={key} onSelect={entry.onSelect} shortcut={entry.shortcut} disabled={entry.disabled} destructive={entry.danger} data-inset={entry.icon ? undefined : room}>
            {entry.icon && <Icon name={entry.icon} />}
            {name}
          </MenuItem>
        );
    }
  });

type Opened = Pick<ComponentProps<typeof Behavior>, "open" | "defaultOpen" | "onOpenChange"> & Pick<ComponentProps<typeof MenuContent>, "side" | "align">;

export type MenuProps = Opened & Partial<Shown> & Pick<Shown, "items"> & { trigger: ReactElement };

export const Menu = ({ trigger, items, size = "md", side, align = "start", ...rest }: MenuProps) => (
  <Behavior {...rest}>
    <MenuTrigger render={trigger} />
    <MenuContent data-size={size} side={side} align={align} sideOffset={panel.float.gap}>
      {rows({ items, size }, led(items))}
    </MenuContent>
  </Behavior>
);

export type ContextMenuProps = Partial<Shown> & Pick<Shown, "items"> & { children: ReactNode };

/** The menu of what the pointer is on: it opens there on a right click or a long press. */
export const ContextMenu = ({ items, size = "md", children }: ContextMenuProps) => (
  <Behavior>
    <MenuContextTrigger>{children}</MenuContextTrigger>
    <MenuContent data-size={size}>{rows({ items, size }, led(items))}</MenuContent>
  </Behavior>
);
