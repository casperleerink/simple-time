import type { ReactNode } from "react";
import { systemCss } from "./css";
import { Overlays } from "./toast";

/** The root of an app, once: it brings the styles of the system, and shows the toasts and questions that are asked from anywhere. */
export const System = ({ children }: { children: ReactNode }) => (
  <>
    {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a stylesheet must not be escaped, and this one is made by the system itself */}
    <style dangerouslySetInnerHTML={{ __html: systemCss }} />
    {children}
    <Overlays />
  </>
);
