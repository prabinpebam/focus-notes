import { useEffect, useRef, useState } from "react";
import { Popover } from "react-aria-components";
import { MenuButton } from "../MenuButton/MenuButton.tsx";
import { Skeleton } from "../Skeleton/Skeleton.tsx";
import { useWindowBoundary } from "../../layouts/AppRoot/in-window.tsx";
import type { MenuSection } from "../../data.ts";
import * as pop from "../PopoverPanel/PopoverPanel.css.ts";
import * as s from "./NotePreviewRow.css.ts";

export interface NotePreviewRowProps {
  title: string;
  /** The first lines of the note's text, clamped to two lines. */
  excerpt?: string;
  /** The excerpt is a note about the note ("Empty note"), not its words. */
  excerptMuted?: boolean;
  /** The excerpt is on its way: two shimmer lines hold its place. */
  excerptBusy?: boolean;
  meta?: string;
  /** The hover and focus preview's longer text; empty, no preview. */
  preview?: string;
  previewLabel?: string;
  menuLabel: string;
  sections: MenuSection[];
  /** The open action's accessible name, when the title alone doesn't say it. */
  label?: string;
  id?: string;
  onPress?: () => void;
  onAction?: (payload: { id: string }) => void;
}

/** Hover intent before the preview shows, as the editor's link hover does. */
const OPEN_DELAY_MS = 500;
const CLOSE_DELAY_MS = 150;

/**
 * A note shown by its words (D-440): the whole row opens it; its ⋯ menu shows on hover or focus, and
 * right-click opens the same menu; a larger preview shows beside the list on hover, or keyboard focus
 * after a short delay, in the popover panel's own frosted card.
 */
export function NotePreviewRow({ title, excerpt, excerptMuted = false, excerptBusy = false, meta, preview, previewLabel, menuLabel, sections, label, id, onPress, onAction }: NotePreviewRowProps) {
  const row = useRef<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [shown, setShown] = useState(false);
  const boundary = useWindowBoundary();
  const later = (open: boolean) => {
    clearTimeout(timer.current);
    if (!preview) return;
    timer.current = setTimeout(() => setShown(open), open ? OPEN_DELAY_MS : CLOSE_DELAY_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!shown) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setShown(false); };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [shown]);
  const menuOpen = () => {
    clearTimeout(timer.current);
    setShown(false);
    row.current?.querySelector<HTMLButtonElement>("[data-row-menu] button")?.click();
  };
  return (
    <div
      id={id} ref={row} className={s.base}
      onPointerEnter={(e) => { if (e.pointerType !== "touch") later(true); }}
      onPointerLeave={() => later(false)}
      onContextMenu={(e) => { e.preventDefault(); menuOpen(); }}
    >
      <span className={s.text}>
        <button
          type="button" className={s.hit} aria-label={label}
          onClick={() => { clearTimeout(timer.current); setShown(false); onPress?.(); }}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) later(true); }}
          onBlur={() => later(false)}
        >
          <span className={s.title} data-personal="">{title}</span>
        </button>
        {excerptBusy
          ? <span className={s.excerptSlot} aria-hidden="true"><Skeleton shape="text" width="full" /><Skeleton shape="text" width="long" /></span>
          : excerpt ? <span className={s.excerpt} data-muted={excerptMuted ? "" : undefined} data-personal={excerptMuted ? undefined : ""}>{excerpt}</span> : null}
        {meta ? <span className={s.meta}>{meta}</span> : null}
      </span>
      <span className={s.menu} data-row-menu="">
        <MenuButton icon="more" label={menuLabel} sections={sections} onAction={(p) => { setShown(false); onAction?.(p); }} />
      </span>
      {preview ? (
        <Popover
          triggerRef={row} isOpen={shown} onOpenChange={setShown} isNonModal placement="end top" offset={8} shouldFlip {...boundary}
          className={pop.popover} data-padding="normal" data-width="content" data-surface="popover" aria-label={previewLabel ?? title}
        >
          <div className={s.preview} role="note" aria-label={previewLabel ?? title}>
            <span className={s.previewTitle} data-personal="">{title}</span>
            <span className={s.previewText} data-muted={excerptMuted ? "" : undefined} data-personal={excerptMuted ? undefined : ""}>{preview}</span>
          </div>
        </Popover>
      ) : null}
    </div>
  );
}
