import { style } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.helpLightbox;
const focus = { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing } as const;

// Full screen; the native dialog keeps focus inside and closes on Escape.
export const root = style({
  width: t.viewportWidth, height: t.viewportHeight, maxWidth: t.viewportWidth, maxHeight: t.viewportHeight, margin: 0, padding: t.padding, border: "none",
  backgroundColor: t.background, color: t.text,
  selectors: { "&[open]": { display: "flex", flexDirection: "column", gap: t.gap }, "&::backdrop": { backgroundColor: t.scrim } },
});
export const bar = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: t.gap });
export const button = style({
  font: "inherit", cursor: "pointer", color: t.text, backgroundColor: t.buttonBackground, padding: t.buttonPadding, borderRadius: t.buttonRadius,
  borderStyle: "solid", borderWidth: t.borderWidth, borderColor: t.border,
  selectors: { "&:focus-visible": focus, "&[disabled]": { opacity: t.disabledOpacity, cursor: "default" } },
  "@media": { "(hover: hover)": { selectors: { "&:hover:not([disabled])": { backgroundColor: t.buttonHover } } } },
});
export const count = style({ flexGrow: 1, color: t.muted, textAlign: "center" });
export const figure = style({ flexGrow: 1, minHeight: 0, margin: 0, display: "flex", flexDirection: "column", gap: t.gap });
// Fitted to the window, or at actual size with its own scroll.
export const frame = style({
  flexGrow: 1, minHeight: 0, overflow: "auto", display: "flex", alignItems: "center", justifyContent: "center",
  selectors: { '&[data-actual="true"]': { alignItems: "flex-start", justifyContent: "flex-start" } },
});
export const image = style({
  maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", objectFit: "contain",
  selectors: { '[data-actual="true"] > &': { maxWidth: "none", maxHeight: "none" } },
});
export const caption = style({ display: "flex", flexDirection: "column", gap: t.gap, textAlign: "center" });
export const alt = style({ color: t.muted });
