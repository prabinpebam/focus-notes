import { style } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.helpNav;
const focus = { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing, outlineOffset: 0 } as const;

export const root = style({ display: "block" });
export const sections = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: t.sectionGap });
export const section = style({});
// The section's name opens and closes it; its marker is the browser's, so it reads as a disclosure.
export const summary = style({
  cursor: "pointer", fontWeight: t.strongWeight, color: t.text, borderRadius: t.radius,
  paddingBlock: t.itemPaddingBlock, paddingInline: t.itemPaddingInline,
  selectors: { "&:focus-visible": focus },
  "@media": { "(hover: hover)": { selectors: { "&:hover": { backgroundColor: t.hover } } } },
});
export const items = style({ listStyle: "none", margin: 0, paddingInlineStart: t.indent, paddingInlineEnd: 0, paddingBlock: t.gap, display: "flex", flexDirection: "column", gap: t.gap });
// The current article is a fill, never a stripe on one side.
export const link = style({
  display: "block", color: t.muted, textDecoration: "none", borderRadius: t.radius,
  paddingBlock: t.itemPaddingBlock, paddingInline: t.itemPaddingInline,
  selectors: {
    "&:focus-visible": focus,
    '&[aria-current="page"]': { backgroundColor: t.current, color: t.currentText },
  },
  "@media": { "(hover: hover)": { selectors: { '&:hover:not([aria-current="page"])': { backgroundColor: t.hover, color: t.text } } } },
});
