/** Shapes of view-model data that list props accept. Command items always come from the registry (DSY-12). */
export interface CommandItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  checked?: boolean;
  /** A check item over several things that disagree (images in a selection): a dash, and read as mixed. Choosing it sets them all on. */
  mixed?: boolean;
  disabled?: boolean;
  /** Why it's disabled, shown in its tooltip. */
  reason?: string;
  /** A submenu: this item opens these items instead of running a command. */
  items?: CommandItem[];
  /** A wait it started is showing its sign (PRF-08), and what it's doing. */
  busy?: boolean;
  busyLabel?: string;
  /** Immediate feedback on a persisted compact command. */
  commit?: "rest" | "pending" | "confirmed" | "failed";
  /** What it stands for is on its way (spelling suggestions): a shimmering placeholder beside its words, which say what's coming (D-208). */
  loading?: boolean;
}

/** A result in a ResultList (Spotlight, the slash menu, Move to, Find in all notes). */
export interface ResultItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  /**
   * A group's heading, not a result: the items after it, up to the next heading, are its group
   * (Spotlight's Top hit, Notes, Commands…; Find in all notes' note, with its path and count as the
   * description). The arrow keys pass over it.
   */
  header?: boolean;
  /** Where the label matched: [start, end) ranges in UTF-16 code units, marked as matches. */
  highlights?: readonly (readonly number[])[];
  /** The same for the description (a full-text snippet). */
  descriptionHighlights?: readonly (readonly number[])[];
  /** A current state or value at the end of the row ("On", "16 px"), read with it. */
  state?: string;
}

/** One block of a note's version in the conflict resolver (VersionPane), and whether the other version differs there. */
export interface VersionBlock {
  id: string;
  text: string;
  changed: boolean;
}

/** A row of the Files tree (FileTree): a root's section label, a folder, or a note. */
export interface TreeItem {
  id: string;
  kind: "section" | "folder" | "note";
  /** 1 for a section, then one more per folder (aria-level). */
  level: number;
  label: string;
  /** Said after the label and shown muted: "read-only", "public". */
  description?: string;
  /** The tooltip: what the label doesn't show (a note's file name, or its first words when named by file name). */
  title?: string;
  /** vq-files-label: a folder's notes at any depth, shown as a subtle pill at its row's end, with `countLabel`. */
  count?: number;
  /** The count in words ("4 notes"), read after the folder's name; the pill shows only with it. */
  countLabel?: string;
  /** Muted supplementary text, such as a file name that differs from the title. */
  detail?: string;
  /** The ID of the row it's in. */
  parent?: string;
  expanded?: boolean;
  hasChildren?: boolean;
  selected?: boolean;
  /** The open note. */
  current?: boolean;
  /** Shown in its new place, waiting for its write (the saving sign). */
  pending?: boolean;
  readOnly?: boolean;
  draggable?: boolean;
  /** Things can be dropped into it. */
  droppable?: boolean;
  /** Shows the inline name field instead of its label. */
  editing?: boolean;
  /** A section's control at its trailing end: an index into the tree's sectionEnd slot (D-191). */
  accessory?: number;
  pinned?: boolean;
  /** Enables the in-place pin action, named by the view model. */
  pinLabel?: string;
  pinCommit?: "rest" | "pending" | "confirmed" | "failed";
  /**
   * D-428: the row is being deleted (its link turned off or its page taken down first). Its own border carries the
   * pending arc, or the failed outline when a step stopped; hovering or focusing it shows the tree's `rowCard`.
   */
  deleting?: "pending" | "failed";
  /** D-431: shared by link or access code; shows a person badge on the file icon's bottom-right corner. */
  shared?: boolean;
  /** D-431: live on the project's website; shows a globe badge on the file icon's corner (above the person when both). */
  published?: boolean;
  /** D-431: the marks' name, read after the file's name: "Shared", "Published", "Shared and published". Left out where the row already says it (a public note's *public*, D-436); the badges then show with `siteDescription`. */
  siteLabel?: string;
  /** D-431: the marks in plain words, who can open the file and until when: the row's accessible description, and the badges' tooltip unless `siteTooltip` is set. */
  siteDescription?: string;
  /** A published page's live line for the badges' tooltip, on one line, its link cut in the middle when long (main, 27 November); the description keeps the whole link. */
  siteTooltip?: string;
  /** D-436: the published badge's live status: waiting for GitHub Pages, just confirmed live, or not live (its reason in `siteDescription`). */
  siteLive?: "pending" | "confirmed" | "failed";
}

/**
 * Key scopes (Keyboard shortcuts → Contexts decide): keys registered for a scope work only inside it.
 * `files` is the Files sheet, `filesTree` its tree, and `filesEdit` the tree's name field, which
 * stops the outer scopes so Delete and F2 edit the text there. `findAll` is the Find in all notes
 * sheet and `findAllField` its search field.
 */
export const KEY_SCOPES = ["none", "findBar", "findField", "replaceField", "pickerField", "formatToolbar", "linkEditor", "files", "filesTree", "filesEdit", "filesSection", "moveField", "firstRun", "repoField", "spotlightField", "findAll", "findAllField", "rewritePrompt", "newNoteField"] as const;
export type KeyScope = (typeof KEY_SCOPES)[number];

/** A theme in the theme manager's gallery (ThemeGallery). */
export interface ThemeTile {
  id: string;
  label: string;
  kind: "light" | "dark";
  /** "Light ✓" or "Dark ✓" when it fills that slot. */
  slot?: string;
  /** The contrast badge: AA or AAA. */
  badge: string;
  /** Said after the name: its kind and badge. */
  description?: string;
  /** The built-in theme whose styles its sample uses, when it isn't one (a custom theme's base). */
  sample?: string;
  /** A custom theme's own colors over its sample's (THM-04): color tokens and hex values. */
  colors?: ColorValue[];
  /** The group it's in ("Yours", "Focus Notes"): tiles of a group are next to each other, under its heading. */
  group?: string;
}

/** A color token's value for the root (AppRoot's themeColors): an edited copy of a theme. */
export interface ColorValue {
  id: string;
  value: string;
}

export interface ImageSource {
  id: string;
  value: string;
  pending: boolean;
  failed: boolean;
}

/** One place the scan for AI models asks (DD-RWR-12): an app on its local port, or a command-line tool. */
export interface ScanTarget {
  id: string;
  /** The app's name: Ollama, LM Studio. */
  label: string;
  /** Where it was asked: localhost:11434. */
  detail?: string;
  icon?: string;
  /** checking, found, none (not running), or error. */
  status: string;
  /** What it answered: 2 models, Not running. */
  result?: string;
}

/** One choice in a segmented control or filter. */
export interface Option {
  id: string;
  label: string;
  /** An icon-only segment in an actions group: the label becomes its accessible name and tooltip. */
  icon?: string;
}

/** An editor key binding from the command registry: a chord ("Mod+B") and the command it runs. */
export interface KeyBinding {
  id: string;
  chord: string;
}

export interface MenuSection {
  id: string;
  label?: string;
  items: CommandItem[];
}
