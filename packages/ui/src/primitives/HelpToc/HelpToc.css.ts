import { style } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.helpToc;
export const root = style({ display: "flex", flexDirection: "column", gap: t.gap });
export const title = style({ margin: 0, fontWeight: t.titleWeight });
export const list = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: t.gap });
export const sub = style({ paddingInlineStart: t.indent });
export const link = style({
  color: t.text, textDecoration: "none",
  selectors: { "&:focus-visible": { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing } },
  "@media": { "(hover: hover)": { selectors: { "&:hover": { color: t.hover, textDecoration: "underline" } } } },
});
