import { globalStyle, style } from "@vanilla-extract/css";
import { close as rowClose } from "../OpenedFiles/OpenedFiles.css.ts";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.tabSwitcher;

/** Covers the window so the rail and card place against its left edge; only they take the pointer. */
export const root = style({
  position: "fixed", inset: 0, pointerEvents: "none", zIndex: t.layer,
  // The card shown (Ctrl+Tab or hover) floats above a docked Files panel; at rest the rail stays a note control.
  selectors: { "&[data-card-shown]": { zIndex: t.layerOpen } },
});

/** Resolves the rail's clearance from the text to pixels; never seen. */
export const probe = style({ position: "absolute", insetInlineStart: 0, top: 0, width: t.clearance, height: 0, visibility: "hidden", pointerEvents: "none" });

const left = `calc(${t.edgeInset} + ${t.railInset})`;

/** The minimap's rail, mirrored: the marks hang from the window's left edge, centred top to bottom. */
export const rail = style({
  position: "absolute", insetInlineStart: left, top: "50%", transform: "translateY(-50%)",
  width: t.railWidth, display: "flex", flexDirection: "column", alignItems: "flex-start",
  margin: 0, padding: 0, paddingInlineStart: t.barInset,
  borderStyle: "none", borderRadius: t.rowRadius, backgroundColor: t.transparent,
  pointerEvents: "auto", cursor: "pointer", outline: "none",
  selectors: {
    "&:focus-visible": { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing },
    "&[data-no-room]": { visibility: "hidden" },
  },
});

/** One opened file: the minimap's top-level heading bar; the open note's is longer and darker (not by colour alone). */
export const bar = style({
  flexShrink: 0, height: t.pitch, width: t.barLength, display: "flex", alignItems: "center",
  selectors: {
    "&::before": { content: '""', display: "block", height: t.barThickness, width: "100%", borderRadius: t.radius, backgroundColor: t.barRest, forcedColorAdjust: "none" },
    "&[data-current]": { width: t.barCurrentLength },
    "&[data-current]::before": { backgroundColor: t.barCurrent },
  },
});

/** The minimap's card, on the left: frosted, centred on the rail, kept between the top band and the bottom edge. */
export const card = style({
  position: "absolute", insetInlineStart: left, top: "50%", transform: "translateY(-50%)",
  display: "flex", flexDirection: "column", boxSizing: "border-box",
  minWidth: t.cardMinWidth, maxWidth: t.cardMaxWidth, maxHeight: `calc(100% - 2 * max(${t.edgeTop}, ${t.edgeBottom}))`,
  backgroundColor: `color-mix(in srgb, ${t.cardBackground} calc(${t.cardOpacity} * 100%), transparent)`,
  backdropFilter: `blur(${t.cardBlur})`,
  borderStyle: "solid", borderWidth: t.cardBorderWidth, borderColor: t.cardBorder, borderRadius: t.cardRadius, boxShadow: t.cardShadow,
  pointerEvents: "auto",
  selectors: {
    ':root[data-transparency="reduced"] &, :root[data-compositing="software"] &': { backdropFilter: "none", backgroundColor: t.cardBackground },
  },
});

/** The list scrolls inside the card's one inset; the highlighted row is the focus sign, the list draws none. */
export const list = style({ padding: t.cardPadding, overflowY: "auto", overscrollBehavior: "contain", minHeight: 0, outline: "none" });

/** The card's title row: Opened files, with the pin at its end; its words line up with the rows' names. */
export const head = style({
  display: "flex", alignItems: "center", justifyContent: "space-between", gap: t.cardPadding,
  minHeight: t.pinSize, paddingBlockStart: t.cardPadding,
  paddingInlineStart: `calc(${t.cardPadding} + ${t.rowInset})`, paddingInlineEnd: t.cardPadding,
});
/** The row's × in its kept place, as on the Opened files tabs; its click never opens the row. */
export const closeSlot = style({ display: "inline-flex", flexShrink: 0 });
// Shown on the highlighted row too (Ctrl+Tab, or arrows after Enter on the rail), not only under the pointer.
globalStyle(`${list} > [data-active] ${rowClose}, ${list} > [data-menu-open] ${rowClose}`, { visibility: "visible" });
/** Resolves the row menu's edge margin to pixels; never seen. */
export const edgeProbe = style({ position: "absolute", insetInlineStart: 0, top: 0, width: t.menuEdge, height: 0, visibility: "hidden", pointerEvents: "none" });

// The highlight (Ctrl+Tab, or arrows after Enter on the rail) is a ring on the row, so the open note keeps its own fill and outline.
globalStyle(`${list} > [data-active]`, { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing, outlineOffset: `calc(-1 * ${t.focusWidth})` });
