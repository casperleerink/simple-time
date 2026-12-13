import { caption, type Words } from "./control";
import { heading } from "./panel";

/**
 * The kinds of text an app writes itself.
 * `display` is one big figure. `heading` names a part. `body` is what there is to read, and `quiet` the same when it only explains.
 * `caption` names a value or a control, and `note` is small print under something.
 */
export const writing = {
  display: { text: "display", weight: "semibold", color: "text" },
  heading,
  body: { text: "body", weight: "regular", color: "text" },
  quiet: { text: "body", weight: "regular", color: "textSecondary" },
  caption,
  note: { text: "label", weight: "regular", color: "textSecondary" },
} as const satisfies Record<string, Words>;

export type Writing = keyof typeof writing;
