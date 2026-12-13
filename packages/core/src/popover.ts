import type { Words } from "./control";
import { heading } from "./panel";
import type { Space } from "./tokens";

/** A float that holds controls of its own. */
export const popover = { pad: 12, gap: 12, maxWidth: 320, title: heading } as const satisfies { pad: Space; gap: Space; maxWidth: number; title: Words };
