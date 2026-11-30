import { style } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.siteBadge;

// The store's artwork at its own size, never restyled; the link is at least a touch target high (WCAG 2.5.8).
export const root = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: t.hit,
  borderRadius: t.radius,
  selectors: { "&:focus-visible": { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing, outlineOffset: t.focusOffset } },
});

export const image = style({ display: "block", maxWidth: "100%", height: "auto" });
