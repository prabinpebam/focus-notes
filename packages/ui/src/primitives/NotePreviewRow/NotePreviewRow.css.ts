import { style } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";
import { controlMetrics } from "../control.css.ts";

const t = tokens.cmp.notePreviewRow;

// The whole row is one button (hit): its ::after covers the row, so a press anywhere opens the note; the menu sits above it.
export const hit = style({
  ...controlMetrics, display: "block", minWidth: 0, maxWidth: "100%", padding: 0, border: "none", background: "none",
  color: "inherit", font: "inherit", textAlign: "start", cursor: "default", outline: "none",
  selectors: { "&::after": { content: '""', position: "absolute", inset: 0, zIndex: t.hitLayer, borderRadius: "inherit" } },
});

export const base = style({
  position: "relative", isolation: "isolate", display: "flex", alignItems: "flex-start", gap: t.gap, minWidth: 0,
  paddingBlock: t.paddingBlock, paddingInline: t.paddingInline, borderRadius: t.radius,
  fontFamily: t.font, lineHeight: t.lineHeight, color: t.titleColor,
  transitionProperty: "background-color", transitionDuration: t.duration, transitionTimingFunction: t.easing,
  selectors: {
    [`&:has(${hit}:focus-visible)`]: { outlineStyle: "solid", outlineColor: t.focusRing, outlineWidth: t.focusWidth, outlineOffset: t.focusOffset },
    [`&:has(${hit}:active)`]: { backgroundColor: t.pressed },
  },
  "@media": { "(hover: hover)": { selectors: { "&:hover": { backgroundColor: t.hover } } } },
});

export const text = style({ display: "flex", flexDirection: "column", gap: t.textGap, flexGrow: 1, minWidth: 0 });
const oneLine = { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;
export const title = style({ ...oneLine, display: "block", fontSize: t.title, fontWeight: t.titleWeight, color: t.titleColor });
export const excerpt = style({
  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere",
  fontSize: t.excerpt, color: t.excerptColor,
  selectors: { "&[data-muted]": { color: t.mutedColor } },
});
// Two excerpt lines tall while the excerpt is on its way, so the words swap in without a shift.
export const excerptSlot = style({ display: "flex", flexDirection: "column", justifyContent: "space-around", minHeight: "2lh", fontSize: t.excerpt });
export const meta = style({ ...oneLine, display: "block", fontSize: t.meta, color: t.mutedColor });

// The menu: only while the row is hovered, focused or its menu is open (visual noise: transient affordances).
export const menu = style({
  position: "relative", zIndex: t.controlLayer, display: "flex", flexShrink: 0, opacity: 0,
  transitionProperty: "opacity", transitionDuration: t.duration, transitionTimingFunction: t.easing,
  selectors: {
    [`${base}:focus-within &, &:has([aria-expanded="true"])`]: { opacity: t.visible },
  },
  "@media": {
    "(hover: hover)": { selectors: { [`${base}:hover &`]: { opacity: t.visible } } },
    "(hover: none)": { opacity: t.visible },
  },
});

export const preview = style({ display: "flex", flexDirection: "column", gap: t.previewGap, maxInlineSize: t.previewWidth, fontFamily: t.font, lineHeight: t.lineHeight });
export const previewTitle = style({ fontSize: t.title, fontWeight: t.titleWeight, color: t.titleColor, overflowWrap: "anywhere" });
export const previewText = style({
  fontSize: t.excerpt, color: t.excerptColor, whiteSpace: "pre-line", overflowWrap: "anywhere",
  selectors: { "&[data-muted]": { color: t.mutedColor } },
});
