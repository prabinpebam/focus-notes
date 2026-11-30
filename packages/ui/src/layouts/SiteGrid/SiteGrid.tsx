import { Children, Fragment, isValidElement, type ReactNode } from "react";
import * as s from "./SiteGrid.css.ts";

export interface SiteGridProps { children?: ReactNode }

// A repeat renders its items as one fragment; each item is still its own tile.
const tiles = (children: ReactNode): ReactNode[] => Children.toArray(children).flatMap((c) =>
  isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? tiles(c.props.children) : [c]);

/** Tiles in as many columns as fit, as a list (D-174). */
export function SiteGrid({ children }: SiteGridProps) {
  return <ul className={s.root}>{tiles(children).map((c, i) => <li key={isValidElement(c) && c.key != null ? c.key : i} className={s.item}>{c}</li>)}</ul>;
}