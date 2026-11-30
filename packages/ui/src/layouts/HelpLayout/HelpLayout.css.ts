import { style } from "@vanilla-extract/css";
import { breakpoints, tokens } from "@focus-notes/tokens";

const t = tokens.cmp.helpLayout;
const p = tokens.cmp.sitePage;
const wide = `(min-width: ${breakpoints.wide}px)`;
const narrow = `(max-width: ${breakpoints.wide - 1}px)`;
const compact = `(max-width: ${breakpoints.medium - 1}px)`;

export const noPrint = style({ "@media": { print: { display: "none" } } });
export const header = style({ "@media": { print: { display: "none" } }, borderBlockEndStyle: "solid", borderBlockEndWidth: t.borderWidth, borderBlockEndColor: t.border });
export const bar = style({
  display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: p.navGap, rowGap: p.navGap,
  paddingBlock: p.headerBlock, paddingInline: t.gutter,
  "@media": { [compact]: { paddingInline: t.gutterCompact } },
});
export const links = style({ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: p.navGap });
export const search = style({ flexGrow: 1, display: "flex", justifyContent: "flex-end" });

// Three zones on wide windows: navigation, the article, On this page; each side scrolls on its own.
export const frame = style({
  display: "grid", gridTemplateColumns: "1fr", columnGap: t.gap, alignItems: "start",
  paddingInline: t.gutter,
  "@media": {
    [wide]: { gridTemplateColumns: `${t.navWidth} minmax(0, ${t.measure}) ${t.tocWidth}`, justifyContent: "center" },
    [compact]: { paddingInline: t.gutterCompact },
  },
});
const sticky = {
  position: "sticky", insetBlockStart: 0, maxHeight: "100vh", overflowY: "auto", paddingBlock: t.top, paddingInline: t.sideInset,
  scrollbarWidth: "thin", scrollbarColor: `${t.scrollbar} transparent`,
} as const;
export const side = style({ ...sticky, display: "none", "@media": { [wide]: { display: "block" }, print: { display: "none" } } });
export const toc = style({ ...sticky, display: "none", "@media": { [wide]: { display: "block" }, print: { display: "none" } } });
export const column = style({ minWidth: 0, paddingBlockStart: t.top, paddingBlockEnd: t.bottom, display: "flex", flexDirection: "column", gap: p.gap });
export const main = style({ display: "flex", flexDirection: "column", gap: p.gap, outline: "none", maxWidth: t.measure, width: "100%", marginInline: "auto" });

// Below the wide breakpoint, the navigation is behind a menu button.
export const drawer = style({ display: "none", "@media": { [narrow]: { display: "block" }, print: { display: "none" } } });
export const menu = style({
  display: "inline-flex", cursor: "pointer", fontWeight: 600, padding: t.menuPadding, borderRadius: t.menuRadius, backgroundColor: t.drawerBackground,
  selectors: { "&:hover": { backgroundColor: t.menuHover }, "&:focus-visible": { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing } },
});
export const drawerBody = style({ marginBlockStart: p.gap, padding: t.drawerPadding, backgroundColor: t.drawerBackground, borderRadius: t.drawerRadius });
