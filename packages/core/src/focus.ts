import { luminance, over } from "./contrast";
import { type Color, color, focus } from "./tokens";

/** How far the focus line stands off a control with this fill. Right beside a bright fill the line does not show. */
export const focusGap = (fill?: Color) => (fill && luminance(over(color[fill], color.frame)) > 0.5 ? focus.gap : 0);
