import { useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

/** The element that owns a row's tip: a tree row, or an Opened files tab. */
const HOST = '[role="treeitem"], [data-tab-id]';
/** Parts of a row with a tooltip of their own: the site badges, the pin, the ⋯ and Close. */
const OWN_TIP = '[data-site-marks], [data-row-more], button:not([data-tab-id])';

/**
 * vq-files-label: which row shows its hover text (the label's other half), and why. The native `title`
 * never shows: Windows draws no native tooltip over the transparent custom-frame window. So the tip is the
 * in-page DescriptionTooltip, after its pause on pointer hover and at once on keyboard focus; a press or
 * Escape hides it until the pointer leaves.
 */
export function useRowTip() {
  const [hoverId, setHoverId] = useState("");
  const [focusId, setFocusId] = useState("");
  const pressed = useRef("");
  const anchor = useRef<HTMLElement | null>(null);
  const id = hoverId || focusId;
  const props = (rowId: string) => ({
    onPointerMove: (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.buttons || pressed.current === rowId) return;
      const own = (e.target as Element).closest?.(OWN_TIP);
      setHoverId(own ? "" : rowId);
    },
    onPointerLeave: () => {
      if (pressed.current === rowId) pressed.current = "";
      setHoverId((h) => (h === rowId ? "" : h));
    },
    onPointerDown: () => {
      pressed.current = rowId;
      setHoverId("");
    },
    onFocus: (e: FocusEvent) => {
      const t = e.target as Element;
      setFocusId(t.matches(HOST) && t.matches(":focus-visible") ? rowId : "");
    },
    onBlur: (e: FocusEvent) => {
      if ((e.target as Element).matches(HOST)) setFocusId((f) => (f === rowId ? "" : f));
    },
    onKeyDownCapture: (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      pressed.current = rowId;
      setHoverId("");
      setFocusId("");
    },
  });
  return { id, hovered: Boolean(id) && hoverId === id, focused: Boolean(id) && focusId === id, anchor, props, hide: () => { setHoverId(""); setFocusId(""); } };
}
