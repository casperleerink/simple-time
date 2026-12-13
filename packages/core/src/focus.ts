import { contrast, luminance, over } from "./contrast";
import { type Color, color, focus, grounds } from "./tokens";

const faintest = (tone: Color) => {
  for (let alpha = 0.05; alpha < 1; alpha += 0.05)
    if (grounds.every((ground) => contrast(over(color[tone], color[ground], alpha), color[ground]) >= focus.contrast))
      return Math.round(alpha * 100) / 100;
  return 1;
};

/**
 * How a control with this look shows keyboard focus. It focuses in its text colour. A control with a bright
 * fill focuses in that fill, and its line stands off the edge, where it would not show.
 */
export const focusOf = (look: { fill?: Color; text: Color }) => {
  const bright = look.fill !== undefined && luminance(over(color[look.fill], color.frame)) > 0.5 ? look.fill : undefined;
  const tone = bright ?? look.text;
  return { color: tone, lineAlpha: faintest(tone), ringAlpha: focus.ringAlpha, gap: bright ? focus.gap : 0 };
};
