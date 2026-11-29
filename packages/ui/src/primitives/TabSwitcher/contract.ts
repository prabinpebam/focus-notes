import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "TabSwitcher",
  tier: "primitive",
  requiresId: true,
  description: "The opened files on the window's left edge (owner, 29 November; D-439): the document minimap's rail mirrored, one mark per opened file, the open note's current. Hover or Enter opens a card of the Opened files rows in panel order (a row opens its file); Ctrl+Tab opens the same card in the same panel order with the next file highlighted, the app moving the highlight and opening it as Ctrl is released. The card's pin docks the Files panel; the rail hides while it's docked, with fewer than two files, or without room beside the text.",
  props: {
    label: { kind: "message", required: true },
    items: { kind: "list", of: "treeItems", required: true, description: "Ctrl+Tab's list, in panel order like the rail; `current` marks the open note, `activeId` the highlighted one." },
    activeId: { kind: "text" },
    keyboard: { kind: "boolean", default: false, description: "Ctrl+Tab is held: the card shows `items`." },
    rail: { kind: "list", of: "treeItems", description: "The opened files in panel order, the open note current: the marks and the hover card." },
    railShown: { kind: "boolean", default: false, description: "Two or more opened files, and Files not docked." },
    pinLabel: { kind: "message", description: "The card's pin, on its Opened files title row, which docks the Files panel: Dock Files." },
    closeLabel: { kind: "message", description: "A row's ×, the Opened files tab's own: its tooltip and the start of its name, Close." },
    tabMenu: { kind: "list", of: "menuSections", description: "A row's right-click: the Files row menu of the same file; Close tab follows it." },
    tabMenuLabel: { kind: "text" },
    tabMenuFor: { kind: "text", description: "The file the row menu is for: another row's menu shows only Close tab." },
    closeTabLabel: { kind: "message" },
  },
  events: { choose: { payload: { id: "text" } }, open: { payload: { id: "text" } }, activeChange: { payload: { id: "text" } }, dismiss: {}, pin: {}, close: { payload: { id: "text" } }, tabMenu: { payload: { id: "text" } }, tabMenuAction: { payload: { id: "text" } } },
  slots: {},
  states: ["rest", "open", "active", "truncated", "siteMarked", "hover", "menuOpen", "noRoom", "hidden"],
  tokens: "cmp.tabSwitcher.*",
  a11y: { pattern: "rail button (aria-expanded) and a listbox with aria-activedescendant", name: "label" },
  uncovered: { hover: GAP.hover, menuOpen: GAP.open, noRoom: "Measured against the note's text in the running window." },
  fixtures: [
    { name: "the rail, four opened files", covers: ["rest"], props: { label: { t: "tabs.switcher.label" }, items: { get: "vm.gallery.openedFilesNone" }, rail: { get: "vm.gallery.openedFilesRail" }, railShown: true, pinLabel: { t: "files.pin" } } },
    { name: "Ctrl+Tab, the second highlighted", covers: ["open", "active", "truncated", "siteMarked"], props: { label: { t: "tabs.switcher.label" }, items: { get: "vm.gallery.openedFilesSwitch" }, activeId: { get: "vm.gallery.openedFilesSwitchActive" }, keyboard: true, rail: { get: "vm.gallery.openedFilesRail" }, railShown: true, pinLabel: { t: "files.pin" } } },
    { name: "one file: nothing", covers: ["hidden"], props: { label: { t: "tabs.switcher.label" }, items: { get: "vm.gallery.openedFilesNone" }, rail: { get: "vm.gallery.openedFilesNone" } } },
  ],
});