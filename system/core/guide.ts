import type { ControlSize } from "./control";
import type { Gap } from "./layout";
import type { Color, Radius, Weight } from "./tokens";
import type { Writing } from "./writing";

/** What each choice is for, in words. The guide for a reader is drawn from this and from the values themselves, so the two cannot drift apart. */
export const meaning = {
  color: {
    frame: "The page itself, behind everything.",
    surface: "A panel on the page: a card, a menu, a dialog.",
    well: "What is sunk in: a field, a switch that is off. Also the shadow under a float.",
    raised: "What stands up to be pressed or dragged: a button, a grip, the chosen segment.",
    ink: "The one bright thing: the main button, the line of a value, what is on.",
    onInk: "Text and icons on ink.",
    text: "What is read.",
    textSecondary: "What names or explains: captions, descriptions, what is not chosen.",
    textMuted: "The quietest text that is still readable: a hint under a field.",
    border: "A line between parts, and the empty part of a track.",
    sound: "A level that is safe, and a thing that went well.",
    hot: "A level that is close to too loud, and a warning.",
    danger: "Too loud, wrong, or not to be undone.",
  },
  weight: {
    regular: "Text that is read.",
    medium: "Names, values and everything on a control.",
    semibold: "Titles and big figures.",
  },
  writing: {
    display: "One big figure that a card is about.",
    title: "The name of a dialog or a page.",
    heading: "The name of a part: a card, a popover, a toast.",
    body: "What there is to read.",
    quiet: "Body text that only explains.",
    caption: "The name of a value or a control.",
    value: "A value that is read: small and bright.",
    note: "Small print under something.",
  },
  gap: {
    xs: "Between the parts of one thing, like an icon and its name.",
    sm: "Between things that act together, like the buttons of a row.",
    md: "Between things that stand on their own, like fields or knobs.",
    lg: "Between groups of them.",
  },
  radius: {
    sm: "A small box inside something: a tab, a checkbox, a typed value.",
    md: "A field.",
    lg: "A panel: a card, a menu, a dialog.",
    full: "What is pressed or slid: a button, a segmented control, a switch, a track.",
  },
  control: {
    sm: "In a toolbar or the head of a card.",
    md: "The usual size.",
    lg: "The one thing a page is about, and what a finger presses.",
  },
} as const satisfies {
  color: Record<Color, string>;
  weight: Record<Weight, string>;
  writing: Record<Writing, string>;
  gap: Record<Gap, string>;
  radius: Record<Radius, string>;
  control: Record<ControlSize, string>;
};
