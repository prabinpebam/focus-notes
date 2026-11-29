import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Button as AriaButton, Popover } from "react-aria-components";
import { tokens } from "@focus-notes/tokens";
import { Icon } from "../Icon/Icon.tsx";
import { IconButton } from "../IconButton/IconButton.tsx";
import { Tooltip } from "../Tooltip/Tooltip.tsx";
import { CommandMenu } from "../MenuButton/MenuButton.tsx";
import * as menuStyles from "../MenuButton/MenuButton.css.ts";
import { anchor as anchorStyle, anchorX, anchorY } from "../FileTree/FileTree.css.ts";
import { useWindowBoundary } from "../../layouts/AppRoot/in-window.tsx";
import { FileGlyph, SiteMarksName } from "../FileTree/SiteMarks.tsx";
import type { MenuSection, TreeItem } from "../../data.ts";
import * as row from "../OpenedFiles/OpenedFiles.css.ts";
import * as s from "./TabSwitcher.css.ts";

const t = tokens.cmp.tabSwitcher;

export interface TabSwitcherProps {
  /** The rail's and the list's name: "Opened files". */
  label: string;
  /** Ctrl+Tab's list, most recently used first; `current` marks the highlighted one. */
  items: TreeItem[];
  activeId?: string;
  /** Ctrl+Tab is held: the card shows `items` and the app moves the highlight. */
  keyboard?: boolean;
  /** The opened files in panel order, the open note `current`: the rail's marks and the hover card. */
  rail?: TreeItem[];
  /** Two or more opened files, and Files not docked. */
  railShown?: boolean;
  /** The pin's name: "Pin Files". */
  pinLabel?: string;
  /** The × on a row, as on the Opened files tabs: its tooltip and the start of its name ("Close"). */
  closeLabel?: string;
  /** A row's right-click: the Files row menu of the same file (built once, for the selection), then Close tab. */
  tabMenu?: MenuSection[];
  tabMenuLabel?: string;
  tabMenuFor?: string;
  closeTabLabel?: string;
  id: string;
  onChoose?: (p: { id: string }) => void;
  onOpen?: (p: { id: string }) => void;
  onActiveChange?: (p: { id: string }) => void;
  onDismiss?: () => void;
  onPin?: () => void;
  onClose?: (p: { id: string }) => void;
  onTabMenu?: (p: { id: string }) => void;
  onTabMenuAction?: (p: { id: string }) => void;
}

const CLOSE_TAB = "openedFiles.closeTab";

type Open = null | "hover" | "click";
const varName = (ref: string) => ref.slice(4, -1);
const ms = (el: Element, ref: string) => {
  const v = getComputedStyle(el).getPropertyValue(varName(ref)).trim();
  return v.endsWith("ms") ? parseFloat(v) : v.endsWith("s") ? parseFloat(v) * 1000 : 0;
};

/**
 * The opened files on the window's left edge (owner, 29 November; D-439): the document minimap's rail,
 * mirrored, one mark per opened file, the open note's mark current. Hovering it (or Enter on it) opens a
 * card of the files in panel order, the Opened files rows; a row opens its file. Ctrl+Tab opens the same
 * card, most recently used first: the app moves the highlight on each Tab and opens it as Ctrl is
 * released. The card's pin docks the Files panel, and the rail goes while it's docked.
 * @tier primitive
 * @a11y The rail is a button named like the list, aria-expanded; the card's list is a listbox that keeps
 * focus, its highlighted option named by aria-activedescendant.
 */
export function TabSwitcher({ label, items, activeId = "", keyboard = false, rail = [], railShown = false, pinLabel = "", closeLabel = "", tabMenu = [], tabMenuLabel = "", tabMenuFor = "", closeTabLabel = "", id, onChoose, onOpen, onActiveChange, onDismiss, onPin, onClose, onTabMenu, onTabMenuAction }: TabSwitcherProps) {
  const boundary = useWindowBoundary();
  const [menuAt, setMenuAt] = useState<{ id: string; x: number; y: number } | null>(null);
  const menuAnchor = useRef<HTMLElement | null>(null);
  const menuOpen = useRef(false);
  const base = useId();
  const [open, setOpenState] = useState<Open>(null);
  const [localActive, setLocalActive] = useState("");
  const [room, setRoom] = useState(true);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLButtonElement | null>(null);
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const edgeRef = useRef<HTMLSpanElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);
  const openRef = useRef<Open>(null);
  const timers = useRef<{ open?: ReturnType<typeof setTimeout>; close?: ReturnType<typeof setTimeout> }>({});
  const setOpen = (next: Open) => {
    openRef.current = next;
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
    setOpenState(next);
    if (next) setLocalActive(rail.find((r) => r.current)?.id ?? rail[0]?.id ?? "");
  };
  useEffect(() => () => { clearTimeout(timers.current.open); clearTimeout(timers.current.close); }, []);
  // Ctrl released (or cancelled): a card the pointer had open goes with it.
  const wasKeyboard = useRef(keyboard);
  useEffect(() => {
    if (wasKeyboard.current && !keyboard && openRef.current) setOpen(null);
    wasKeyboard.current = keyboard;
  });
  // The rail sits beside the text, never on it: with no room between the window's edge and the text, it hides (as the minimap's does).
  useEffect(() => {
    const measure = () => {
      const text = document.querySelector("[data-editor-scroller] [contenteditable]");
      const r = railRef.current;
      if (!text || !r) return setRoom(true);
      const clearance = probeRef.current?.getBoundingClientRect().width ?? 0;
      setRoom(r.getBoundingClientRect().right + clearance <= text.getBoundingClientRect().left);
    };
    measure();
    const text = document.querySelector("[data-editor-scroller] [contenteditable]");
    const ro = new ResizeObserver(measure);
    if (text) ro.observe(text);
    addEventListener("resize", measure);
    return () => { ro.disconnect(); removeEventListener("resize", measure); };
  }, [railShown, rail.length]);

  const showRail = railShown && room;
  const cardShown = keyboard || (Boolean(open) && rail.length >= 2);
  const shown = keyboard ? items : rail;
  const active = keyboard ? activeId : localActive;
  const activeIndex = shown.findIndex((i) => i.id === active);
  const optionId = (i: number) => `${base}-o${i}`;

  // Keyboard and click: focus to the list. Hover: the caret stays in the note.
  useEffect(() => {
    if (keyboard || open === "click") list.current?.focus({ preventScroll: true });
  }, [keyboard, open]);
  useLayoutEffect(() => {
    if (activeIndex >= 0) list.current?.querySelector(`[id="${CSS.escape(optionId(activeIndex))}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps
  // Esc closes a hover card too, without moving the pointer (WCAG 1.4.13).
  useEffect(() => {
    if (open !== "hover" || keyboard) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("[data-dialog-modal], [data-floating-child]")) return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, keyboard]); // eslint-disable-line react-hooks/exhaustive-deps

  const delay = (which: "open" | "close") => (rootRef.current ? ms(rootRef.current, which === "open" ? t.openDelay : t.closeDelay) : 0);
  const pointerIn = (e: ReactPointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(timers.current.close);
    if (openRef.current || keyboard) return;
    clearTimeout(timers.current.open);
    timers.current.open = setTimeout(() => { if (!openRef.current) setOpen("hover"); }, delay("open"));
  };
  const pointerOut = (e: ReactPointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(timers.current.open);
    if (openRef.current !== "hover") return;
    clearTimeout(timers.current.close);
    timers.current.close = setTimeout(() => {
      if (!menuOpen.current && !cardRef.current?.contains(document.activeElement)) setOpen(null);
    }, delay("close"));
  };
  // A press never takes focus from the note: typing carries on where it was.
  const keepFocus = (e: ReactPointerEvent) => { if (e.button === 0) e.preventDefault(); };
  const close = () => {
    const inside = Boolean(cardRef.current?.contains(document.activeElement));
    setOpen(null);
    if (inside) railRef.current?.focus();
  };
  const choose = (itemId: string) => {
    if (keyboard) return onChoose?.({ id: itemId });
    setOpen(null);
    onOpen?.({ id: itemId });
  };
  const keyDown = (e: KeyboardEvent) => {
    if (((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") && activeIndex >= 0) {
      e.preventDefault();
      const el = list.current?.querySelector<HTMLElement>(`[id="${CSS.escape(optionId(activeIndex))}"]`);
      return openMenu(shown[activeIndex]!.id, 0, el?.offsetHeight ?? 0);
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      return keyboard ? onDismiss?.() : close();
    }
    const n = shown.length;
    if (!n) return;
    const at = Math.max(0, activeIndex);
    const to = e.key === "ArrowDown" ? (at + 1) % n : e.key === "ArrowUp" ? (at - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to >= 0) {
      e.preventDefault();
      if (keyboard) onActiveChange?.({ id: shown[to]!.id });
      else setLocalActive(shown[to]!.id);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      choose(shown[activeIndex]!.id);
    }
  };
  // Right-click on a row (or Shift+F10 / the Menu key on the highlighted one): its Files menu, then Close tab, as on the Opened files tabs.
  const openMenu = (itemId: string, x: number, y: number) => {
    if (!onClose) return;
    onTabMenu?.({ id: itemId });
    menuOpen.current = true;
    setMenuAt({ id: itemId, x, y });
  };
  const rowMenu = (e: MouseEvent, itemId: string) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    openMenu(itemId, e.button === 2 ? e.clientX - r.left : 0, e.button === 2 ? e.clientY - r.top : r.height);
  };
  const menuClosed = () => {
    menuOpen.current = false;
    setMenuAt(null);
    requestAnimationFrame(() => { if (cardRef.current && (keyboard || openRef.current === "click")) list.current?.focus({ preventScroll: true }); });
  };
  const menuItem = menuAt ? shown.find((i) => i.id === menuAt.id) : undefined;
  const sections: MenuSection[] = menuItem ? [...(tabMenuFor === menuItem.id ? tabMenu : []), { id: "openedTab", items: [{ id: CLOSE_TAB, label: closeTabLabel }] }] : [];
  const pin = () => {
    setOpen(null);
    onPin?.();
  };

  if (!railShown && !keyboard) return null;
  return (
    <div ref={rootRef} id={id} className={s.root} data-tab-switcher="">
      <span ref={probeRef} className={s.probe} aria-hidden="true" />
      <span ref={edgeRef} className={s.edgeProbe} aria-hidden="true" />
      {railShown ? (
        <button
          ref={railRef} type="button" className={s.rail} aria-label={label} aria-expanded={cardShown}
          data-no-room={showRail ? undefined : ""} tabIndex={showRail && !cardShown ? 0 : -1}
          onPointerEnter={pointerIn} onPointerLeave={pointerOut} onPointerDown={keepFocus}
          onClick={(e) => (openRef.current ? close() : setOpen(e.detail === 0 ? "click" : "hover"))}
        >
          {rail.map((r) => <span key={r.id} aria-hidden="true" className={s.bar} data-current={r.current ? "" : undefined} />)}
        </button>
      ) : null}
      {cardShown ? (
        <div ref={cardRef} className={s.card} data-surface="popover" onPointerEnter={pointerIn} onPointerLeave={pointerOut}>
          {/* The card's title row, the pin at its end (as the minimap's card): never on a file's row. */}
          <div className={s.head}>
            <span className={row.headerLabel} id={`${base}-title`}>{label}</span>
            {onPin && pinLabel ? <IconButton icon="pin" label={pinLabel} tone="muted" onPress={pin} /> : null}
          </div>
          <ul ref={list} className={`${row.list} ${row.steadyWeight} ${s.list}`} role="listbox" aria-labelledby={`${base}-title`} tabIndex={-1}
            aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined} onKeyDown={keyDown}>
            {shown.map((item, i) => {
              const nameId = `${base}-n${i}`;
              const marksId = `${base}-m${i}`;
              const closeId = `${base}-c${i}`;
              const marked = Boolean(item.siteLabel && (item.shared || item.published));
              const highlighted = keyboard ? i === activeIndex : item.current || (open === "click" && i === activeIndex);
              const pointed = menuAt?.id === item.id;
              return (
                <li key={item.id} id={optionId(i)} role="option" aria-selected={i === activeIndex} className={row.tab}
                  data-current={highlighted ? "" : undefined} data-active={(keyboard || open === "click") && i === activeIndex ? "" : undefined}
                  data-menu-open={pointed ? "" : undefined}
                  aria-labelledby={marked ? `${nameId} ${marksId}` : nameId}
                  ref={(el) => { if (el && pointed && menuAt && !menuAt.x) menuAnchor.current = el; }}
                  onPointerDown={keepFocus} onClick={() => choose(item.id)} onContextMenu={(e) => rowMenu(e, item.id)}>
                  <span className={row.activate}>
                    <FileGlyph item={item} className={row.icon}><Icon name="document" size="s" /></FileGlyph>
                    <span className={row.name} id={nameId} dir="auto" title={item.title || item.label}>{item.label}</span>
                    {marked ? <SiteMarksName item={item} nameId={marksId} /> : null}
                  </span>
                  {onClose && closeLabel ? (
                    // The Opened files tab's own ×: shown on hover and on the highlighted row, its place always kept.
                    <span className={s.closeSlot} onClick={(e) => e.stopPropagation()}>
                      <Tooltip label={closeLabel}>
                        <AriaButton className={row.close} id={closeId} excludeFromTabOrder aria-labelledby={`${closeId} ${nameId}`} aria-label={closeLabel}
                          onPress={() => onClose({ id: item.id })}>
                          <Icon name="dismiss" size="s" />
                        </AriaButton>
                      </Tooltip>
                    </span>
                  ) : null}
                  {pointed && menuAt && menuAt.x ? (
                    <span className={anchorStyle} aria-hidden="true" ref={(el) => {
                      if (!el) return;
                      el.style.setProperty(anchorX.slice(4, -1), `${menuAt.x}px`);
                      el.style.setProperty(anchorY.slice(4, -1), `${menuAt.y}px`);
                      menuAnchor.current = el;
                    }} />
                  ) : null}
                </li>
              );
            })}
          </ul>
          {menuAt && menuItem ? (
            // Beside the pointer, centred on it: the menu has the window's whole height and shifts up or down to fit inside its edge (flipping left when there's no room), so it's never clamped to the room below or above the row.
            <Popover triggerRef={menuAnchor} isOpen onOpenChange={(o) => { if (!o) menuClosed(); }}
              placement="end" offset={4} className={menuStyles.popover} {...boundary}
              containerPadding={(boundary.containerPadding ?? 0) + (edgeRef.current?.getBoundingClientRect().width ?? 0)}
              data-surface="popover" aria-label={tabMenuFor === menuItem.id && tabMenuLabel ? tabMenuLabel : menuItem.label} data-floating-child="">
              <CommandMenu label={tabMenuFor === menuItem.id && tabMenuLabel ? tabMenuLabel : menuItem.label} sections={sections} autoFocus
                onAction={({ id: command }) => {
                  const tab = menuAt.id;
                  menuClosed();
                  if (command === CLOSE_TAB) onClose?.({ id: tab }); else onTabMenuAction?.({ id: command });
                }} />
            </Popover>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
