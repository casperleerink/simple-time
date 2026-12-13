import { type ControlSize, toolbar } from "@system/core";
import { createContext, type ReactNode, useContext } from "react";

type Bar = { size: ControlSize; variant: typeof toolbar.variant; stops: boolean };

const Within = createContext<Bar | null>(null);

/**
 * A bar is a toolbar or the head of a card. The controls in it take its size and its quiet look, unless they are given their own.
 * In a toolbar they are also its `stops`: what the arrow keys walk.
 */
export const useBar = () => useContext(Within);

export const Bar = ({ size, stops, children }: { size: ControlSize; stops: boolean; children: ReactNode }) => (
  <Within value={{ size, variant: toolbar.variant, stops }}>{children}</Within>
);
