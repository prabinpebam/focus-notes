import { globalStyle, style, styleVariants } from "@vanilla-extract/css";
import { tokens } from "@focus-notes/tokens";

const t = tokens.cmp.helpSearch;
export const root = style({ position: "relative", width: "100%" });
// m: the header's field. l: the home's, the column's full width (D-443).
export const size = styleVariants({ m: { maxWidth: t.fieldWidth }, l: {} });
export const field = style({
  width: "100%", font: "inherit", color: "inherit", backgroundColor: t.fieldBackground,
  borderStyle: "solid", borderWidth: t.borderWidth, borderColor: t.fieldBorder, borderRadius: t.radius, padding: t.padding,
  selectors: { "&:focus-visible": { outlineStyle: "solid", outlineWidth: t.focusWidth, outlineColor: t.focusRing } },
});
globalStyle(`${size.l} ${field}`, { padding: t.largePadding, fontSize: t.largeSize });
export const results = style({
  position: "absolute", insetInlineEnd: 0, insetBlockStart: "100%", zIndex: t.resultsLayer, width: t.resultsWidth, maxWidth: `calc(${t.viewportWidth} - ${t.resultsInset})`, maxHeight: t.resultsMaxHeight, overflowY: "auto",
  listStyle: "none", margin: 0, padding: t.resultsPadding, backgroundColor: t.resultsBackground, borderRadius: t.resultsRadius,
  borderStyle: "solid", borderWidth: t.borderWidth, borderColor: t.fieldBorder,
});
globalStyle(`${size.l} ${results}`, { insetInlineStart: 0, width: "100%", maxWidth: "none" });
globalStyle(`${results} [role="option"]`, { display: "flex", flexDirection: "column", gap: t.itemGap, padding: t.itemPadding, borderRadius: t.radius, cursor: "pointer" });
globalStyle(`${results} [role="option"][aria-selected="true"]`, { backgroundColor: t.active, color: t.activeText });
globalStyle(`${results} [data-part="where"], ${results} [data-part="snippet"]`, { color: t.muted, fontSize: "smaller" });
globalStyle(`${results} [role="option"][aria-selected="true"] [data-part]`, { color: "inherit" });
globalStyle(`${results} mark`, { backgroundColor: t.match, color: "inherit" });
export const status = style({ position: "absolute", width: t.edge, height: t.edge, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", margin: 0 });
