import { type IconName, icons } from "@system/core";

export const Icon = ({ name }: { name: IconName }) => (
  <svg
    data-slot="icon"
    viewBox={`0 0 ${icons.grid} ${icons.grid}`}
    aria-hidden="true"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: the shapes are the core's own constants
    dangerouslySetInnerHTML={{ __html: icons.shapes[name] }}
  />
);
