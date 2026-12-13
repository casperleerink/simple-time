import type { MenuSize } from "./menu";

/**
 * A field whose box opens a list instead of taking text. The box is the box of a text field; the list is the rows of a menu.
 * The list hangs so that the names in its rows stand exactly under the name in the box.
 */
export const select = { rows: "md" } as const satisfies { rows: MenuSize };
