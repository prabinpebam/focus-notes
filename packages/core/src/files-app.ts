/**
 * The Files panel in the app (WP-2.4, IA-VIEW-FILES): opening and revealing, the selection, inline
 * names, and every operation shown at once, written after, and put back if refused (PRF-09).
 */
import type { AppState, ToastState } from "./app.ts";
import type { PlatformBridge, AppStateFile, WorkspaceOp, OpErrorCode, RecoveredDraft, NoteRewrite } from "./bridge.ts";
import { opErrorCode } from "./bridge.ts";
import type { CommandRegistry } from "./commands.ts";
import type { MessageCatalog } from "./messages.ts";
import type { Store } from "./store.ts";
import type { ViewModelRegistry } from "./view-models.ts";
import type { TaskTracker } from "./tasks.ts";
import { deletedIdOf, deletedPath, sourceOf } from "./notes.ts";
import { atOrUnder } from "./journal.ts";
import { blocksOf, groupByDay, type DeletedNote } from "./history.ts";
import { followImages, planLinkWrites, rewriteLinks, sameRootOf, type LinkWrite, type PathMove } from "./links.ts";
import {
  actedOn, ancestorsOf, copyTitle, destinations, importedNote, isRootRow, keepShowing, NO_SELECTION, rebase, rootRowId, rowMenu, select, selectAll, targetFolder, titleOfNode,
  topLevel, visibleRows, withoutNoteId, labelOfNode, hoverOfNode, type FileRow, type FilesLabel, type FilesSort, type Selection,
} from "./files.ts";
import { copyPublicLink, publicLinkReason } from "./public-link-app.ts";
import { publishPathOf, publishStatus } from "./publish-status.ts";
import { liveSharesOf, siteMarksOf } from "./share-details.ts";
import { LIVE_GITHUB, LIVE_RETRY } from "./publish-live.ts";
import { deleteCardView, deleteDoneKey, deletePhase, newDeleteJob, runDelete, type DeleteJob } from "./delete-takedown.ts";
import { siteTakedown, type SiteTakedown } from "./site-takedown.ts";
import {
  applyChanges, buildTree, dirOf, findNode, isWithin, joinPath, markPublished, planCreateFolder, planCreateNote, planDelete, planMove, planRename, planRenameFolder, planVisibility, retitle, rootOf, stemOf,
  visibilityOf, walk, type RefusalReason, type WorkspaceTree,
} from "./workspace.ts";

export interface FilesState {
  open: boolean;
  /** Docked (D-187, was pinned in D-161): flush to the window's left edge, the text beside it; opening a note, a click on the canvas, and Esc leave it open. */
  pinned: boolean;
  /** Whether the window has room to dock it beside the note's narrowest text (D-187); docked = pinned and fits. */
  fits: boolean;
  /** Its docked width in px, as the person resized it; undefined: the token's default (D-187). */
  width?: number;
  /** Open folders, by path, and collapsed root sections, by row ID. */
  expanded: readonly string[];
  collapsed: readonly string[];
  selection: Selection;
  filter: string;
  /** How the tree is sorted (FIL-11, D-175): by name, or by last change. */
  sort: FilesSort;
  /** What names a note in the tree, and what hovering shows (vq-files-label): first words or file name. */
  label: FilesLabel;
  pins: readonly string[];
  visits: readonly string[];
  /** Notes currently open as tabs in this window (D-410, FIL-20). */
  opened: readonly string[];
  /** Ctrl+Tab's switcher (owner, 29 November): the opened tabs most recently used first, and the highlighted one. */
  switcher: { open: boolean; order: readonly string[]; active: number };
  /** Bumped to move focus into the tree, to the focused row. */
  focusRequest: number;
  /** The inline name field: renaming a row, or naming a new folder in `parent`. */
  edit?: { kind: "rename" | "newFolder"; id: string; parent: string; value: string; error: string };
  /** Rows shown in their new place whose write hasn't finished: the saving sign (Files → Row states). */
  pending: readonly string[];
  /** Notes with text a crash left, not opened yet (QLT-06): their rows say unsaved until they open. */
  unsaved: readonly string[];
  /**
   * What asks first: deleting (Files → Deleting), and changing who can see notes (DD-FILES-08):
   * Make public or private keeps each item's folder path (`dest` unset); a drop or Move to… has one.
   */
  confirm?: { kind: "delete"; paths: string[]; notes: number; name: string; shared?: number; published?: number } | { kind: "visibility"; to: "public" | "private"; paths: string[]; dest?: string; name: string }
    | { kind: "discard"; id: string; name: string; chars: number };
  /** D-428: deletes whose link or page is coming down first; their rows stay, marked Deleting…, until done. */
  deleting?: readonly DeleteJob[];
  /** The deleting row whose card is showing (D-428). */
  deleteCard?: string;
  /**
   * Move to… (IA-CMP-MOVE). `restore` is a deleted note being restored to a chosen folder (FIL-10);
   * `save` is a Recovered draft being saved as a new note in one (QLT-06, D-221).
   */
  move: { open: boolean; query: string; activeId: string; paths: string[]; focus: number; restore?: string; save?: string };
  /** Recently deleted, in place of the tree (FIL-10). `notes` is undefined until it's first listed. */
  recent: { open: boolean; loading: boolean; failed?: boolean; notes?: readonly DeletedNote[]; focus: number };
  /**
   * Recovered, in place of the tree like Recently deleted (QLT-06, D-190, D-221): text a crash left
   * that couldn't go back in its note. `drafts` is undefined until first listed; `viewing` is the
   * draft open read-only (its text once read); `back` is the row that takes focus on the way back.
   */
  recovered: { open: boolean; loading: boolean; drafts?: readonly RecoveredDraft[]; viewing?: { id: string; text?: string }; back?: string };
  newNote: { open: boolean; query: string; activeId: string; expanded: readonly string[]; focus: number; busy: boolean; error: string };
}
export const FILES_CLOSED: FilesState = {
  open: false, pinned: false, fits: true, expanded: [], collapsed: [], selection: NO_SELECTION, filter: "", sort: "name", label: "words", pins: [], visits: [], opened: [], switcher: { open: false, order: [], active: 0 }, focusRequest: 0, pending: [], unsaved: [],
  move: { open: false, query: "", activeId: "", paths: [], focus: 0 },
  recent: { open: false, loading: false, focus: 0 },
  recovered: { open: false, loading: false },
  newNote: { open: false, query: "", activeId: "", expanded: [], focus: 0, busy: false, error: "" },
};

interface Ctx {
  store: Store<AppState>;
  commands: CommandRegistry<AppState>;
  viewModels: ViewModelRegistry<AppState>;
  catalog: MessageCatalog;
  bridge: PlatformBridge;
  toast: (message: string, opts?: { tone?: ToastState["tone"]; action?: { command: string; label: string; args?: Record<string, unknown> } }) => number;
  announce: (text: string) => void;
  load: (path: string) => Promise<void>;
  /** Runs after pending edits are written, with saves held until it finishes, so none lands in the old place. */
  exclusive: <T>(fn: () => Promise<T>) => Promise<T>;
  setNote: (patch: Partial<AppState["note"]>) => void;
  persistAppState: (patch: Partial<AppStateFile>) => Promise<void>;
  /** The open note was loaded again with this text (its title changed). */
  loaded: (path: string, markdown: string) => void;
  /** The app wrote this text to the open note's file itself (a move, its links): the next save expects it there (DEF-26). */
  sawOnDisk?: (path: string, text: string) => void;
  /** Whether a note's saves wait for a conflict choice (FIL-12, D-92). */
  holds?: (path: string) => boolean;
  /** The app moved the open note's file: what's known on disk, and a pending conflict, go with it (DEF-26). */
  moved?: (from: string, to: string) => void;
  /** The app moved notes or folders (any, open or not): text a crash left for them follows (QLT-06). */
  notesMoved?: (moves: readonly { from: string; to: string }[]) => void;
  describeItem: (id: string) => Record<string, unknown>;
  itemSchema: Record<string, unknown>;
  /** Runs an editor action: `edit.focus` puts the caret back in the note. */
  editorAction: (id: string) => void;
  /** The one task tracker (PRF-08): waits a person starts show their sign through it. */
  tracker?: Pick<TaskTracker, "run" | "section">;
  /** HTML as Markdown, for Import files (FIL-15); without it, Import files isn't offered. */
  htmlToMarkdown?: (html: string) => string;
  /** D-428: how a shared or published note comes down before it's deleted; defaults to the bridge's (swapped by D-429). */
  takedown?: SiteTakedown;
}

const REASONS: Record<RefusalReason | OpErrorCode, string> = {
  notFound: "files.reason.notFound", taken: "files.reason.taken", readOnly: "files.reason.readOnly", invalid: "files.reason.invalid",
  intoItself: "files.reason.intoItself", trash: "files.reason.trash", failed: "files.reason.failed", changed: "files.reason.changed",
  missingImage: "files.reason.missingImage", recovery: "files.reason.recovery",
};

export function registerFiles(ctx: Ctx) {
  const { store, commands, viewModels, catalog, bridge, toast, announce } = ctx;
  const ws = bridge.workspace;
  const files = () => store.state.ui.files;
  const tree = () => store.state.workspace.tree;
  const setFiles = (fn: (f: FilesState) => Partial<FilesState>) => store.update((s) => ({ ...s, ui: { ...s.ui, files: { ...s.ui.files, ...fn(s.ui.files) } } }));
  const setTree = (t: WorkspaceTree) => store.update((s) => (s.workspace.tree === t ? s : { ...s, workspace: { ...s.workspace, tree: t } }));
  const canWrite = (s: AppState) => Boolean(ws?.apply) && s.workspace.access === "write";
  const reason = (r: keyof typeof REASONS) => catalog.format(REASONS[r]);
  let deletedGeneration = 0;
  const takedown = ctx.takedown ?? siteTakedown(store, bridge);

  // ---- rows ----
  // Worked out only when the tree, the open folders, the filter, or the order change: never per keystroke (D-175).
  let rowsMemo: { tree: WorkspaceTree; expanded: readonly string[]; collapsed: readonly string[]; filter: string; sort: FilesSort; label: FilesLabel; rows: FileRow[] } | undefined;
  const rowsOf = (s: AppState): FileRow[] => {
    const f = s.ui.files;
    const t = s.workspace.tree;
    if (rowsMemo && rowsMemo.tree === t && rowsMemo.expanded === f.expanded && rowsMemo.collapsed === f.collapsed && rowsMemo.filter === f.filter && rowsMemo.sort === f.sort && rowsMemo.label === f.label) return rowsMemo.rows;
    const rows = visibleRows(t, { expanded: new Set(f.expanded), collapsed: new Set(f.collapsed) }, f.filter, f.sort, f.label);
    rowsMemo = { tree: t, expanded: f.expanded, collapsed: f.collapsed, filter: f.filter, sort: f.sort, label: f.label, rows };
    return rows;
  };
  const rowById = (id: string) => rowsOf(store.state).find((r) => r.id === id);
  const nameOf = (path: string) => {
    const found = findNode(tree(), path);
    return found ? titleOfNode(found.node) : path.split(/[\\/:]/).at(-1) ?? path;
  };
  /** One item by its name in quotes, or a count. */
  const whatOf = (paths: readonly string[]) => (paths.length === 1 ? catalog.format("files.quoted", { name: nameOf(paths[0]!) }) : catalog.format("files.items", { count: paths.length }));
  const folderLabel = (path: string) => {
    const root = rootOf(tree(), path);
    if (root && root.path === path) return rootLabel(root.id);
    return nameOf(path);
  };
  const rootLabel = (id: string) => catalog.format(`files.root.${id === "local" && bridge.platform !== "web" ? "folder" : id}`);
  let lastVisited = "";
  store.subscribe(() => {
    const path = store.state.note.path;
    if (!path || path === lastVisited || store.state.note.status !== "ready") return;
    lastVisited = path;
    // A deleted note opened read-only isn't an opened file or a recent one (D-440).
    if (deletedIdOf(path) !== undefined) return;
    const opened = files().opened.includes(path) ? files().opened : [...files().opened, path];
    if (!cacheEnabled || filteredRoots.some(root => atOrUnder(path, root))) {
      if (opened !== files().opened) setFiles(() => ({ opened }));
      return;
    }
    const visits = [path, ...files().visits.filter((p) => p !== path)].slice(0, 20);
    setFiles(() => ({ visits, opened }));
    void ctx.persistAppState({ filesRecent: visits.filter(p => sourceOf(p) !== "private") });
  });
  // The opened-files tabs are the project's session (D-420): saved as they change, so a close, a switch
  // or a crash keeps the latest. Only once entry has restored them, so an empty start never overwrites them.
  let sessionSaved: readonly string[] | undefined;
  // One save in flight, the latest queued behind it: every rename key changes a tab's path, and a write per key
  // would queue the main process's draft writes behind atomic state writes (QLT-06).
  let openedSaving = false, openedQueued: string[] | undefined;
  const saveOpened = async (kept: string[]): Promise<void> => {
    if (openedSaving) { openedQueued = kept; return; }
    openedSaving = true;
    try { await ctx.persistAppState({ filesOpened: kept }); } catch { console.error("Could not save the opened files."); }
    finally {
      openedSaving = false;
      const next = openedQueued;
      openedQueued = undefined;
      if (next) void saveOpened(next);
    }
  };
  store.subscribe(() => {
    const opened = files().opened;
    if (sessionSaved === undefined || opened === sessionSaved) return;
    sessionSaved = opened;
    if (!cacheEnabled) return;
    const kept = opened.filter(p => !filteredRoots.some(root => atOrUnder(p, root)));
    // Every tab, private ones too, goes to the OS-protected launch record; state.json keeps only notes known to be outside a private root.
    void bridge.projects?.rememberOpened?.([...kept])?.catch(() => console.error("Could not save the opened files."));
    const folder = store.state.workspace.folder?.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
    const unprotected = kept.filter(p => sourceOf(p) !== "private" && rootOf(tree(), p)?.id !== "private"
      && !(folder && atOrUnder(p.replace(/\\/g, "/").toLowerCase(), `${folder}/private`)));
    void saveOpened(unprotected);
  });

  // ---- opening, revealing, closing ----
  // Opened before the workspace was first listed: the current note is revealed once it is. Focus was
  // asked for when it opened; it isn't asked again, since the person may have moved on meanwhile (Tab
  // to Recently deleted), and a key meant there would land in the tree (DEF-20). The tree takes it
  // then only if focus is still where it was (FileTree).
  let revealWhenListed = false;
  store.subscribe(() => {
    if (!revealWhenListed || !tree().roots.length) return;
    revealWhenListed = false;
    if (files().open) reveal(undefined, false);
  });
  /** Opens the panel with a note or folder shown and selected: the open note unless one is given (Spotlight's quick actions). */
  const reveal = (target?: string, focus = true) => {
    if (!tree().roots.length) revealWhenListed = true;
    const path = target ?? store.state.note.path;
    const add = path && findNode(tree(), path) ? ancestorsOf(tree(), path) : [];
    setFiles((f) => ({
      // Revealed again once listed, what the person did meanwhile (a filter typed) stays. Opened
      // without focus (docking again, D-187), no earlier request is left for its tree to meet.
      open: true, ...(focus ? { filter: "", edit: undefined, focusRequest: f.focusRequest + 1 } : f.open ? {} : { focusRequest: 0 }),
      expanded: [...new Set([...f.expanded, ...add])],
      collapsed: f.collapsed.filter((c) => !path || c !== rootRowId(rootOf(tree(), path)?.id ?? "local")),
      selection: path && findNode(tree(), path) ? { selected: [path], anchor: path, focus: path } : f.selection,
    }));
    store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false } }));
    // The current note may be in a folder that only now shows; focus falls back to the first row.
    setFiles((f) => ({ selection: keepShowing(f.selection, rowsOf(store.state)) }));
  };
  const close = () => {
    deletedGeneration++;
    setFiles((f) => ({ open: false, edit: undefined, confirm: undefined, move: { ...f.move, open: false }, recent: { ...f.recent, open: false, loading: false }, recovered: { ...f.recovered, open: false, viewing: undefined } }));
  };
  /** Docked: pinned, with room beside the note (D-187). Undocked for room, it behaves as an unpinned panel. */
  const docked = () => files().pinned && files().fits;
  /** What would close an undocked panel (opening a note, a new note): docked, it stays (D-161, D-187). */
  const dismiss = () => { if (!docked()) close(); };
  /** Docked, Mod+O moves focus into the tree rather than closing it (D-161). */
  commands.register({
    id: "files.open", title: "command.files.open", icon: "open", enabled: () => Boolean(ws),
    run: () => (docked() && files().open ? setFiles((f) => ({ focusRequest: f.focusRequest + 1 })) : files().open ? close() : reveal()),
  });
  commands.register<{ path: string }>({
    id: "files.reveal", title: "command.files.reveal", shortcut: { default: "Mod+Shift+E" }, layer: "power", group: "files",
    enabled: () => Boolean(ws), run: ({ path }) => reveal(typeof path === "string" && path ? path : undefined),
  });
  // Sorting (FIL-11, D-175): by name or by last change, remembered per device.
  for (const order of ["name", "changed"] as const) {
    commands.register({
      id: `files.sort.${order}`, title: `command.files.sort.${order}`, group: "files",
      checked: (s) => s.ui.files.sort === order,
      run: async () => {
        setFiles(() => ({ sort: order }));
        await ctx.persistAppState({ filesSort: order === "changed" ? "changed" : undefined });
      },
    });
  }
  // What names a note in the tree (vq-files-label): its first words or its file name; hovering shows the other. Per device.
  commands.register<{ value: string }>({
    id: "files.setLabel", title: "command.files.setLabel", group: "files",
    run: async ({ value }) => {
      const label: FilesLabel = value === "name" ? "name" : "words";
      setFiles(() => ({ label }));
      await ctx.persistAppState({ filesLabel: label === "name" ? "name" : undefined });
    },
  });
  // Esc in the panel: docked, the caret goes back to the note and the panel stays (D-161).
  commands.register({ id: "files.close", title: "command.files.close", run: () => (docked() ? ctx.editorAction("edit.focus") : close()) });
  // Mod+O in the panel: back to the note when docked; closes it otherwise, as Mod+O always has.
  commands.register({
    id: "files.focusNote", title: "command.files.focusNote", shortcut: { default: "Mod+O", handledBy: "files" }, layer: "basic", group: "files",
    run: () => (docked() ? ctx.editorAction("edit.focus") : close()),
  });
  // ---- docking (D-161, D-187): kept on this device ----
  const setPinned = async (pinned: boolean) => {
    const previous = files().pinned;
    setFiles(() => ({ pinned }));
    try {
      await ctx.persistAppState({ filesPinned: pinned ? true : undefined });
    } catch (error) {
      setFiles(() => ({ pinned: previous }));
      throw error;
    }
  };
  commands.register<{ value: boolean }>({
    id: "files.setPinned", title: "command.files.togglePin",
    run: async ({ value }) => {
      if (typeof value !== "boolean") throw new Error("Invalid Files docking");
      await setPinned(value);
      if (value && !files().open) reveal();
    },
  });
  commands.register<{ value?: boolean }>({
    id: "files.togglePin", title: "command.files.togglePin", icon: "pin", shortcut: { default: "Mod+Alt+P" }, layer: "power", group: "files",
    enabled: (s) => Boolean(ws) && !s.commits.some((item) => item.target === "vm.files.pinned" && item.phase === "pending"), checked: () => files().pinned,
    run: ({ value }) => commands.run("commit.run", {
      target: "vm.files.pinned", command: "files.setPinned", value: typeof value === "boolean" ? value : !files().pinned,
      label: catalog.format("command.files.togglePin"),
    }),
  });
  // The repository and the account on GitHub, in the browser (D-189): only through the shell, as every web link.
  commands.register({
    id: "files.openRepo", title: "command.files.openRepo", icon: "github", group: "files",
    enabled: (s) => Boolean(bridge.openLink) && Boolean(s.workspace.repo),
    run: () => commands.run("github.open", { reference: store.state.workspace.repo }),
  });
  commands.register({
    id: "files.openProfile", title: "command.files.openProfile", icon: "github", group: "files",
    enabled: (s) => Boolean(bridge.openLink) && Boolean(s.account.login),
    run: () => commands.run("github.open", { reference: store.state.account.login }),
  });
  // Open local folder (D-188): where the notes are saved, in the system's file manager.
  commands.register({
    id: "files.revealFolder", title: "command.files.revealFolder", icon: "open", group: "files",
    enabled: (s) => Boolean(ws?.reveal) && Boolean(s.workspace.folder),
    run: async () => {
      try {
        await ws!.reveal!();
      } catch {
        toast(catalog.format("toast.revealFolderFailed"), { tone: "error" });
      }
    },
  });
  // The window narrowed past what Files, the docked contents and the note's narrowest text need: Files
  // undocks first, closing as an undocked panel does; with room again, it docks and opens on its own,
  // without taking the caret (D-187). The canvas measures the room and says so.
  commands.register<{ fits: boolean }>({
    id: "files.setFits", title: "files.resize",
    run: ({ fits }) => {
      const next = fits !== false;
      if (next === files().fits) return;
      setFiles(() => ({ fits: next }));
      if (!files().pinned || !ws) return;
      if (!next && files().open) close();
      else if (next && !files().open) reveal(undefined, false);
    },
  });
  // Resized by dragging its edge or with the arrow keys on it (D-187): kept on this device.
  commands.register<{ width: number }>({
    id: "files.setWidth", title: "files.resize",
    run: ({ width }) => {
      if (typeof width !== "number" || !Number.isFinite(width) || width <= 0) return;
      const w = Math.round(width);
      setFiles(() => ({ width: w }));
      void ctx.persistAppState({ filesWidth: w });
    },
  });

  // ---- the tree: focus, selection, folders ----
  commands.register<{ id: string; mode: string }>({
    id: "files.select", title: "command.files.select",
    run: ({ id, mode }) => {
      const m = mode === "toggle" || mode === "range" || mode === "focus" ? mode : "replace";
      setFiles((f) => ({ selection: select(f.selection, rowsOf(store.state), String(id), m) }));
    },
  });
  commands.register({
    id: "files.selectAll", title: "command.files.selectAll", shortcut: { default: "Mod+A", handledBy: "filesTree" }, layer: "basic", group: "files",
    run: () => setFiles((f) => ({ selection: selectAll(f.selection, rowsOf(store.state)) })),
  });
  commands.register({
    id: "files.clearSelection", title: "command.files.clearSelection", icon: "dismiss",
    run: () => setFiles((f) => ({ selection: { selected: f.selection.focus ? [f.selection.focus] : [], anchor: f.selection.focus, focus: f.selection.focus }, focusRequest: f.focusRequest + 1 })),
  });
  const setExpanded = (id: string, open: boolean) => setFiles((f) => isRootRow(id)
    ? { collapsed: open ? f.collapsed.filter((c) => c !== id) : [...new Set([...f.collapsed, id])] }
    : { expanded: open ? [...new Set([...f.expanded, id])] : f.expanded.filter((e) => e !== id) });
  commands.register<{ id: string; expanded: boolean }>({ id: "files.setExpanded", title: "command.files.setExpanded", run: ({ id, expanded }) => setExpanded(String(id), Boolean(expanded)) });
  commands.register<{ value: string }>({ id: "files.setFilter", title: "command.files.setFilter", run: ({ value }) => setFiles(() => ({ filter: typeof value === "string" ? value : "" })) });
  const activate = async (id: string) => {
    const row = rowById(id);
    if (!row) return;
    if (row.kind !== "note") return setExpanded(row.id, !row.expanded);
    // Opening a note closes the panel (DD-FILES-01), unless it's pinned (D-161).
    dismiss();
    if (!files().opened.includes(row.path)) setFiles((f) => ({ opened: [...f.opened, row.path] }));
    if (store.state.note.path !== row.path) await ctx.load(row.path);
  };
  commands.register<{ id: string }>({ id: "files.activate", title: "command.files.openItem", run: ({ id }) => activate(String(id)) });
  // Ctrl+Tab (owner, 29 November): a centred list of the opened tabs, most recently used first, the
  // previous one highlighted. Tab moves on while Ctrl is held; releasing Ctrl opens the highlighted tab.
  const tabShown = (s: AppState, path: string) => {
    const found = findNode(s.workspace.tree, path);
    if (found) return found.node.kind === "note";
    return s.workspace.tree.roots.length === 0 || path === s.note.path;
  };
  // Panel order, never recency (the owner, 29 November 14:03: "that spatial memory should be preserved").
  const switchOrder = (): string[] => {
    const s = store.state;
    return s.ui.files.opened.filter((p) => tabShown(s, p));
  };
  const switchStep = (step: 1 | -1) => {
    const sw = files().switcher;
    if (sw.open) {
      const n = sw.order.length;
      setFiles(() => ({ switcher: { ...sw, active: (sw.active + step + n) % n } }));
      return;
    }
    const order = switchOrder();
    if (order.length < 2) return;
    // The next file after the open one (Ctrl+Tab) or the one before it (Ctrl+Shift+Tab), wrapping.
    const at = Math.max(0, order.indexOf(store.state.note.path ?? ""));
    setFiles(() => ({ switcher: { open: true, order, active: (at + step + order.length) % order.length } }));
  };
  const switchClose = () => setFiles((f) => ({ switcher: { ...f.switcher, open: false } }));
  commands.register({
    id: "tabs.switchNext", title: "command.tabs.switchNext", group: "files", layer: "writer",
    shortcut: { default: "Ctrl+Tab", web: null, whenEnabled: true },
    enabled: (s) => s.ui.files.switcher.open || s.ui.files.opened.length > 1,
    run: () => switchStep(1),
  });
  commands.register({
    id: "tabs.switchPrevious", title: "command.tabs.switchPrevious", group: "files", layer: "writer",
    shortcut: { default: "Ctrl+Shift+Tab", web: null, whenEnabled: true },
    enabled: (s) => s.ui.files.switcher.open || s.ui.files.opened.length > 1,
    run: () => switchStep(-1),
  });
  commands.register<{ id: string }>({
    id: "tabs.switchSetActive", title: "command.tabs.switchNext",
    run: ({ id }) => {
      const sw = files().switcher;
      const i = sw.order.indexOf(String(id));
      if (sw.open && i >= 0 && i !== sw.active) setFiles(() => ({ switcher: { ...sw, active: i } }));
    },
  });
  commands.register({ id: "tabs.switchCancel", title: "command.tabs.switchCancel", run: switchClose });
  commands.register<{ id?: string }>({
    id: "tabs.switchCommit", title: "command.tabs.switchNext",
    run: async ({ id } = {}) => {
      const sw = files().switcher;
      if (!sw.open) return;
      const path = id ? String(id) : sw.order[sw.active];
      switchClose();
      if (!path || !files().opened.includes(path)) return;
      if (store.state.note.path !== path) await ctx.load(path);
      else ctx.editorAction("edit.focus");
    },
  });
  commands.register<{ id: string }>({
    id: "files.activateOpened", title: "command.files.openItem", group: "files",
    run: async ({ id }) => {
      const path = String(id);
      if (!path) return;
      dismiss();
      if (!files().opened.includes(path)) setFiles((f) => ({ opened: [...f.opened, path] }));
      if (store.state.note.path !== path) await ctx.load(path);
    },
  });
  commands.register<{ id: string }>({
    id: "files.closeOpened", title: "files.opened.close", group: "files",
    run: async ({ id }) => {
      const path = String(id);
      const current = files().opened;
      const idx = current.indexOf(path);
      if (idx < 0) return;
      const remaining = current.filter((p) => p !== path);
      if (store.state.note.path === path) {
        if (remaining.length > 0) {
          const next = remaining[Math.min(idx, remaining.length - 1)]!;
          await ctx.load(next);
          if (store.state.note.path !== next) return;
        } else {
          await ctx.exclusive(async () => {});
          if (store.state.note.saveState !== "saved" && store.state.note.path === path) return;
        }
      }
      setFiles((f) => ({ opened: f.opened.filter((p) => p !== path) }));
      // Closed from Ctrl+Tab's card: the cycle goes on without it.
      const sw = files().switcher;
      if (sw.open && sw.order.includes(path)) {
        const order = sw.order.filter((p) => p !== path);
        const removed = sw.order.indexOf(path);
        if (order.length < 2) setFiles(() => ({ switcher: { open: false, order: [], active: 0 } }));
        else setFiles(() => ({ switcher: { open: true, order, active: Math.min(removed < sw.active ? sw.active - 1 : sw.active, order.length - 1) } }));
      }
    },
  });
  commands.register({
    id: "files.closeAllOpened", title: "files.opened.closeAll", group: "files",
    enabled: (s) => s.ui.files.opened.length > 0,
    run: async () => {
      if (files().opened.length === 0) return;
      await ctx.exclusive(async () => {});
      if (store.state.note.path && store.state.note.saveState !== "saved") return;
      setFiles(() => ({ opened: [] }));
    },
  });
  commands.register<{ id: string }>({
    id: "files.selectShortcut", title: "command.files.select",
    run: ({ id }) => { if (!id.startsWith("root:")) reveal(id, false); },
  });
  // The opened-files card's right-click (D-439): the file becomes the selection, so its Files row menu is built for it, without opening the panel.
  commands.register<{ id: string }>({
    id: "files.selectForMenu", title: "command.files.select",
    run: ({ id }) => {
      const path = String(id);
      if (!findNode(tree(), path)) return;
      const add = ancestorsOf(tree(), path);
      setFiles((f) => ({ expanded: [...new Set([...f.expanded, ...add])], selection: { selected: [path], anchor: path, focus: path } }));
    },
  });
  commands.register<{ id: string }>({
    id: "files.activateShortcut", title: "command.files.openItem",
    run: async ({ id }) => {
      if (id.startsWith("root:")) return setExpanded(id, files().collapsed.includes(id));
      const found = findNode(tree(), id);
      if (!found) return;
      reveal(id, false);
      if (found.node.kind === "note") await activate(id);
    },
  });
  type PinIntent = { path: string; pinned: boolean };
  let cacheEnabled = true;
  let filteredRoots: readonly string[] = [];
  let pinEpoch = 0;
  void bridge.removedRoots?.().then(roots => { filteredRoots = roots; }).catch(error => console.error("Could not check removed project references:", error instanceof Error ? error.name : "Error"));
  void bridge.canCache?.().then(enabled => { cacheEnabled = enabled; }).catch(error => console.error("Could not check Files privacy state:", error instanceof Error ? error.name : "Error"));
  bridge.onPrivacyCleared?.(() => {
    cacheEnabled = false;
    pinEpoch++;
    setFiles(() => ({ pins: [], visits: [], opened: [] }));
  });
  bridge.onPrivacyResumed?.(() => { cacheEnabled = true; });
  bridge.onPrivacyFiltered?.(roots => {
    filteredRoots = roots;
    pinEpoch++;
    const keep = (path: string) => !roots.some(root => atOrUnder(path, root));
    setFiles(() => ({ pins: files().pins.filter(keep), visits: files().visits.filter(keep), opened: files().opened.filter(keep) }));
  });
  let pinWrites: Promise<void> = Promise.resolve();
  commands.register<{ value: PinIntent }>({
    id: "files.saveItemPin", title: "command.files.pinItem",
    run: async ({ value }) => {
      if (!value || typeof value.path !== "string" || typeof value.pinned !== "boolean" || !findNode(store.state.workspace.tree, value.path)) throw new Error("Invalid Files pin");
      const started = performance.now();
      const write = async () => {
        if (!cacheEnabled || filteredRoots.some(root => atOrUnder(value.path, root)) || await bridge.canCache?.() === false) throw new Error("Files pins were cleared. Open the project or sign in again.");
        const epoch = pinEpoch;
        const pins = value.pinned
          ? files().pins.includes(value.path) ? [...files().pins] : [...files().pins, value.path]
          : files().pins.filter(path => path !== value.path);
        await ctx.persistAppState({ filesPins: pins.filter(path => sourceOf(path) !== "private") });
        if (epoch === pinEpoch && cacheEnabled) setFiles(() => ({ pins }));
      };
      const result = pinWrites.then(write, write);
      pinWrites = result;
      try { await result; }
      finally { performance.measure("fn:files.pin", { start: started, duration: performance.now() - started }); }
    },
  });
  commands.register<{ id?: string; pinned?: boolean; value?: PinIntent }>({
    id: "files.pinItem", title: "command.files.pinItem", icon: "pin", group: "files",
    enabled: (s) => Boolean(s.ui.files.selection.focus) && !isRootRow(s.ui.files.selection.focus),
    checked: (s) => s.ui.files.pins.includes(s.ui.files.selection.focus),
    run: ({ id, pinned, value }) => {
      const path = value?.path ?? id ?? files().selection.focus;
      return commands.run("commit.run", {
        target: `vm.files.itemPin:${path}`, command: "files.saveItemPin",
        value: value ?? { path, pinned: pinned ?? !files().pins.includes(path) },
        label: catalog.format("command.files.pinItem"),
      });
    },
  });
  commands.register({
    id: "files.openItem", title: "command.files.openItem", shortcut: { macos: "Mod+Down", default: "Enter", handledBy: "filesTree" }, layer: "basic", group: "files",
    run: () => activate(files().selection.focus),
  });
  commands.register({
    id: "files.share", title: "command.note.share", icon: "share",
    enabled: (s) => Boolean(bridge.access) && Boolean(rowById(s.ui.files.selection.focus)) && !isRootRow(s.ui.files.selection.focus),
    disabledReason: "command.note.share.reason",
    run: async () => {
      const row = rowById(files().selection.focus);
      if (row) await commands.run("share.item.open", { path: row.path });
    },
  });
  // D-431: a shared file's own shares, from its menu; only shared files offer it.
  commands.register({
    id: "files.shareDetails", title: "command.note.shareDetails", icon: "share",
    enabled: (s) => { const row = rowById(s.ui.files.selection.focus); return Boolean(row) && liveSharesOf(s, row!.path).length > 0; },
    disabledReason: "command.note.shareDetails.reason",
    run: async () => {
      const row = rowById(files().selection.focus);
      if (row) await commands.run("share.details.open", { path: row.path });
    },
  });

  // ---- links that follow renames and moves (FIL-09, D-95) ----
  /**
   * The open note's text, for a batch that rewrites it: the editor's, which by now is what's saved.
   * Not saved (it changed outside and waits for a choice, or its save failed), a batch that would
   * rewrite it is refused: its links are never written from unsaved text, nor over the other version
   * (DEF-26).
   */
  const unsavedOpen = (): Error | undefined => {
    const n = store.state.note;
    return n.saveState === "saved" ? undefined : new Error(n.path && ctx.holds?.(n.path) ? "changed" : "failed");
  };
  const openText = (): Promise<string> => {
    const no = unsavedOpen();
    return no ? Promise.reject(no) : Promise.resolve(store.state.note.markdown);
  };
  /** A note's text for link updates. The open note's is the editor's (checked once planned: refusedIfOpen). */
  const readForLinks = (own?: { path: string; text: string }) => (p: string): Promise<string> =>
    own && p === own.path ? Promise.resolve(own.text) : p === store.state.note.path ? Promise.resolve(store.state.note.markdown) : bridge.readNote(p);
  /** Planned rewrites that include the open note while it isn't saved: the batch is refused. */
  const refusedIfOpen = (writes: readonly LinkWrite[]) => {
    const open = store.state.note.path;
    const no = open && writes.some((w) => w.from === open) ? unsavedOpen() : undefined;
    if (no) throw no;
  };
  /** Each rewrite carries the text it was made from: the shell writes nothing over a change since (DEF-26). */
  const writeOps = (writes: readonly LinkWrite[]): WorkspaceOp[] => writes.map((w) => ({ op: "write", path: w.path, text: w.text, before: w.before }));
  /** After the batch, the open note shows its new links, keeping anything typed while it was written. */
  const followLinks = (writes: readonly LinkWrite[], moves: readonly PathMove[], before: WorkspaceTree, shell: readonly NoteRewrite[] = []) => {
    const n = store.state.note;
    const own = shell.find((x) => x.path === n.path);
    const planned = writes.find((x) => x.path === n.path);
    // The shell's rewrite (images copied for the note's new root) is made from the planned one.
    const w = own ? { from: own.from, path: own.path, before: planned?.before ?? own.before, text: own.text } : planned;
    if (!w) return;
    const same = n.markdown === w.before;
    ctx.sawOnDisk?.(w.path, w.text);
    const linked = same ? w.text : rewriteLinks(n.markdown, w.from, w.path, moves, sameRootOf(before)).text;
    const text = same || !own ? linked : followImages(linked, planned?.text ?? own.before, own.text);
    ctx.setNote({ key: `${w.path}#links-${Date.now()}`, initialMarkdown: text, markdown: text, saveState: same ? "saved" : "unsaved" });
    ctx.loaded(w.path, text);
  };
  /** The toast says how many other notes changed (UC-FILE-07). */
  const withLinks = (done: string, writes: readonly LinkWrite[]) => (writes.length ? catalog.format("files.linksUpdated", { done, count: writes.length }) : done);

  // ---- Undo (DD-FB-01): the toast's action puts the change back ----
  const undos = new Map<number, () => Promise<void>>();
  let undoId = 0;
  const undoAction = (fn: () => Promise<void>) => {
    undos.set(++undoId, fn);
    // Toasts with Undo stay 10 s and at most two show; older ones can't be undone any more.
    for (const k of [...undos.keys()].slice(0, -4)) undos.delete(k);
    return { command: "files.undo", label: catalog.format("files.undo"), args: { n: undoId } };
  };
  commands.register<{ n: number }>({
    id: "files.undo", title: "command.files.undo",
    run: async ({ n }) => {
      const fn = undos.get(Number(n));
      undos.delete(Number(n));
      if (fn) await fn();
    },
  });

  // ---- showing changes at once (PRF-09) ----
  let queue: Promise<unknown> = Promise.resolve();
  const rescan = async () => {
    const scan = await ws?.scan().catch(() => undefined);
    if (scan) setTree(buildTree(scan));
  };
  /**
   * Shows `next` now, then writes the batch. Success changes nothing visible but the saving sign;
   * a refusal puts the tree and the selection back and says why (Desktop and Git → Changes shown before they're saved).
   */
  async function perform(next: WorkspaceTree, ops: WorkspaceOp[], o: {
    touched: string[]; moves?: { from: string; to: string }[]; deletes?: string[]; select?: string[]; done: string; failed: (why: string) => string; open?: string[];
    /** Puts it back: offered as the toast's Undo once the change is saved (DD-FB-01). */
    undo?: () => Promise<void>;
    /** Says nothing when it's saved: a step of a longer operation that has its own outcome (D-428). */
    quiet?: boolean;
  }): Promise<boolean> {
    const before = tree();
    const beforeFiles = files();
    const moves = o.moves ?? [];
    setTree(next);
    setFiles((f) => ({
      pending: [...f.pending, ...o.touched],
      expanded: [...new Set([...f.expanded.map((e) => rebase(e, moves)), ...(o.open ?? [])])],
      ...(moves.length ? { opened: [...new Set(f.opened.map((x) => rebase(x, moves)))] } : {}),
      selection: o.select?.length ? { selected: o.select, anchor: o.select[0]!, focus: o.select[0]! }
        : moves.length ? { selected: moves.map((m) => m.to), anchor: moves[0]!.to, focus: moves[0]!.to } : f.selection,
    }));
    setFiles((f) => ({ selection: keepShowing(f.selection, rowsOf(store.state)) }));
    const work = () => ctx.exclusive(async (): Promise<LinkWrite[]> => {
      // Links in other notes, and in the moved notes themselves, change in the same batch (FIL-09).
      const writes = await planLinkWrites(before, moves, readForLinks());
      refusedIfOpen(writes);
      const result = await ws!.apply!([...ops, ...writeOps(writes)]);
      if (moves.length) ctx.notesMoved?.(moves);
      // The open note follows a move; a deleted one is closed after.
      const p = store.state.note.path;
      if (p && moves.length) {
        const to = rebase(p, moves);
        if (to !== p) {
          ctx.moved?.(p, to);
          store.update((s) => ({ ...s, note: { ...s.note, path: to } }));
          if (sourceOf(to) !== "private") await ctx.persistAppState({ lastNotePath: to });
        }
      }
      followLinks(writes, moves, before, result?.rewrites);
      return writes;
    });
    const done = queue.catch(() => {}).then(() => moves.length && ctx.tracker
      ? ctx.tracker.run("files.move", "task.saving", work, undefined, "fn:files.move", "none") : work());
    queue = done;
    try {
      const writes = await done;
      setFiles((f) => ({ pending: f.pending.filter((x) => !o.touched.includes(x)) }));
      const p = store.state.note.path;
      if (p && o.deletes?.some((d) => p === d || p.startsWith(d + "/") || p.startsWith(d + "\\"))) {
        // Nothing of the deleted note may be written again.
        ctx.setNote({ path: undefined, saveState: "saved" });
        await ctx.load(await bridge.defaultNotePath());
      }
      if (!o.quiet) {
        toast(withLinks(o.done, writes), o.undo ? { action: undoAction(o.undo) } : {});
        announce(withLinks(o.done, writes));
      }
      // Recently deleted is listed again the next time it opens.
      if (o.deletes?.length) {
        const isDeleted = (x: string) => o.deletes!.some((d) => x === d || x.startsWith(d + "/") || x.startsWith(d + "\\"));
        setFiles((f) => ({ opened: f.opened.filter((x) => !isDeleted(x)), recent: { ...f.recent, notes: undefined } }));
      }
      return true;
    } catch (e) {
      // The screen as it is now: anything else that changed meanwhile is read again.
      const untouched = tree() === next;
      setTree(before);
      if (!untouched || opErrorCode(e) === "recovery") void rescan();
      setFiles((f) => ({
        pending: f.pending.filter((x) => !o.touched.includes(x)),
        ...(moves.length ? { opened: beforeFiles.opened } : {}),
        selection: keepShowing(beforeFiles.selection, rowsOf(store.state)),
        focusRequest: f.focusRequest + 1,
      }));
      toast(o.failed(reason(opErrorCode(e))), { tone: "error" });
      return false;
    }
  }
  const refused = (key: string, args: Record<string, unknown>, why: keyof typeof REASONS) => toast(catalog.format(key, { ...args, reason: reason(why) }), { tone: "error" });

  // ---- moving (FIL-03, FIL-08) ----
  function doMove(paths: string[], dest: string): void {
    if (!paths.length || !canWrite(store.state)) return;
    const what = whatOf(paths);
    const where = catalog.format("files.quoted", { name: folderLabel(dest) });
    const plan = planMove(tree(), paths, dest);
    if (plan.kind === "refused") return void refused("files.moveFailed", { what }, plan.reason);
    // Into the other section changes who can see it, so it asks first (DD-FILES-08).
    const to = rootOf(tree(), dest)?.id;
    if (plan.crossesVisibility && (to === "public" || to === "private")) {
      return setFiles(() => ({ confirm: { kind: "visibility", to, paths, dest, name: what } }));
    }
    if (!plan.moves.length) return;
    void perform(plan.tree, plan.moves.map((m) => ({ op: "move" as const, from: m.from, to: m.to })), {
      touched: plan.moves.map((m) => m.to), moves: plan.moves, open: dest === rootOf(tree(), dest)?.path ? [] : [dest],
      done: catalog.format("files.moved", { what, where }),
      failed: (why) => catalog.format("files.moveFailed", { what, reason: why }),
      undo: () => moveBack(plan.moves, what),
    });
  }
  /** Undo for a move: each item back to the folder it came from, as one batch that updates links again. */
  async function moveBack(moves: readonly { from: string; to: string }[], what: string): Promise<void> {
    let t = tree();
    const back: { from: string; to: string }[] = [];
    for (const m of moves) {
      const p = planMove(t, [m.to], dirOf(m.from));
      if (p.kind === "refused") return void refused("files.undoFailed", { what }, p.reason);
      t = p.tree;
      back.push(...p.moves);
    }
    await perform(t, back.map((m) => ({ op: "move" as const, from: m.from, to: m.to })), {
      touched: back.map((m) => m.to), moves: back, done: catalog.format("files.movedBack", { what }),
      failed: (why) => catalog.format("files.undoFailed", { what, reason: why }),
    });
  }
  commands.register<{ source: string; target: string }>({
    id: "files.drop", title: "command.files.moveTo",
    run: ({ source, target }) => {
      const row = rowById(String(target));
      if (!row || row.kind === "note") return;
      doMove(topLevel(actedOn(files().selection, String(source))), row.path);
    },
  });
  /** A path as the file system compares it (case-blind on Windows): a draft's path comes from the shell, not the tree. */
  const pathKey = (p: string) => { const s = p.replace(/\\/g, "/").replace(/\/+$/, ""); return bridge.platform === "windows" ? s.toLowerCase() : s; };
  const sectionOf = (t: WorkspaceTree, path: string) => rootOf(t, path) ?? t.roots.find((r) => pathKey(path).startsWith(pathKey(r.path) + "/"));
  const moveList = (s: AppState) => {
    const m = s.ui.files.move;
    const q = m.query.trim().toLocaleLowerCase();
    const from = sectionOf(s.workspace.tree, m.paths[0] ?? "");
    const all = destinations(s.workspace.tree, m.paths);
    // Restore to… stays in the note's own section: a restore never changes who can see it (FIL-10).
    // So does saving a Recovered draft, when its section can take it (D-221).
    const own = all.filter((d) => d.root.id === from?.id);
    return (m.restore || (m.save && own.length) ? own : all)
      .map((d) => {
        const label = d.depth === 0 ? rootLabel(d.root.id) : d.name;
        const where = d.depth === 0 ? "" : rootLabel(d.root.id) + " · " + dirOf(d.path).slice(d.root.path.length).replace(/^[\\/:]+/, "").replace(/\\/g, "/");
        // Into the other section changes who can see it: said here, and confirmed after (DD-FILES-08).
        const other = from && d.root.id !== from.id;
        const description = where.replace(/ · $/, "");
        const item: { id: string; label: string; description: string; icon: string; disabled?: boolean } = {
          id: d.path, label, description: other ? catalog.format("files.otherRoot", { where: description || label }) : description, icon: d.depth === 0 ? "open" : "folder",
        };
        return item;
      })
      .filter((d) => !q || d.label.toLocaleLowerCase().includes(q));
  };
  const firstEnabled = (s: AppState) => moveList(s).find((d) => !d.disabled)?.id ?? "";

  const setMove = (patch: Partial<FilesState["move"]>) => setFiles((f) => ({ move: { ...f.move, ...patch } }));
  commands.register({
    id: "files.moveTo", title: "command.files.moveTo", icon: "folder", shortcut: { default: "Mod+Shift+M", handledBy: "files" }, layer: "power", group: "files",
    enabled: canWrite,
    run: () => {
      const paths = topLevel(actedOn(files().selection, files().selection.focus).map((id) => rowById(id)?.path ?? id));
      if (!paths.length) return;
      if (paths.some((p) => rootOf(tree(), p)?.readOnly)) return void refused("files.moveFailed", { what: whatOf(paths) }, "readOnly");
      setMove({ open: true, query: "", paths, focus: files().move.focus + 1, activeId: "" });
      setMove({ activeId: firstEnabled(store.state) });
    },
  });
  commands.register<{ value: string }>({
    id: "move.setQuery", title: "command.move.setQuery",
    run: ({ value }) => { setMove({ query: typeof value === "string" ? value : "" }); setMove({ activeId: firstEnabled(store.state) }); },
  });
  const step = (dir: 1 | -1) => () => {
    const list = moveList(store.state).filter((d) => !d.disabled);
    if (!list.length) return;
    const i = list.findIndex((d) => d.id === files().move.activeId);
    setMove({ activeId: list[Math.min(list.length - 1, Math.max(0, (i < 0 ? 0 : i) + dir))]!.id });
  };
  commands.register({ id: "move.next", title: "command.move.next", shortcut: { default: "Down", handledBy: "moveField" }, layer: "power", group: "files", run: step(1) });
  commands.register({ id: "move.prev", title: "command.move.prev", shortcut: { default: "Up", handledBy: "moveField" }, layer: "power", group: "files", run: step(-1) });
  commands.register<{ id: string }>({ id: "move.setActive", title: "command.move.next", run: ({ id }) => { if (typeof id === "string") setMove({ activeId: id }); } });
  commands.register<{ id: string }>({
    id: "move.choose", title: "command.move.choose",
    run: ({ id }) => {
      const dest = typeof id === "string" && id !== "" ? id : files().move.activeId;
      const item = moveList(store.state).find((d) => d.id === dest);
      if (!item || item.disabled) return;
      const { paths, restore, save } = files().move;
      setFiles((f) => ({ move: { ...f.move, open: false, restore: undefined, save: undefined }, focusRequest: f.focusRequest + 1 }));
      if (restore) return void doRestore([restore], dest);
      if (save) return void saveRecovered(save, dest);
      doMove(paths, dest);
    },
  });
  commands.register({ id: "move.chooseActive", title: "command.move.choose", shortcut: { default: "Enter", handledBy: "moveField" }, layer: "power", group: "files", run: (_a, c) => c.run("move.choose", { id: "" }) });
  commands.register<{ open: boolean }>({ id: "move.setOpen", title: "command.files.moveTo", run: ({ open }) => { if (!open) setFiles((f) => ({ move: { ...f.move, open: false, restore: undefined, save: undefined }, focusRequest: f.focusRequest + 1 })); } });

  // ---- deleting (FIL-01, FIL-02; D-428: a shared or published note comes down first) ----
  const deleting = () => files().deleting ?? [];
  const jobOf = (id: string) => deleting().find((j) => j.id === id);
  const setJob = (id: string, patch: Partial<DeleteJob>) => setFiles((f) => ({ deleting: (f.deleting ?? []).map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
  const dropJob = (id: string) => setFiles((f) => ({ deleting: (f.deleting ?? []).filter((j) => j.id !== id), ...(f.deleteCard === id ? { deleteCard: "" } : {}) }));
  /** Each running delete's Undo, kept from when its notes were deleted for the notification once its page is down. */
  const undoes = new Map<string, () => Promise<void>>();
  /** A row being deleted: one of a job's paths, or inside one. */
  const deletingJob = (path: string) => deleting().find((j) => j.paths.some((p) => isWithin(p, path)));
  /** What has to come down before these go (D-428), through the one takedown boundary: links, pages, and public notes' own pages. */
  const takedownOf = (paths: readonly string[]) => {
    const s = store.state;
    const found = takedown.find(paths);
    // Public notes (a Private + Public project) are web pages themselves: deleting one takes its page down.
    const pages = paths.filter((p) => rootOf(s.workspace.tree, p)?.id === "public").length;
    return { ...found, pages };
  };
  const refreshShares = () => takedown.refresh();
  /** Puts deleted notes back from history (FIL-10), with the folders that went with them; none without Git. */
  function undoOf(paths: string[]): (() => Promise<void>) | undefined {
    if (!canRestore(store.state)) return undefined;
    // Folders that go with it, parent first, so Undo can put notes back where they were.
    const folders = [...walk(tree())].filter((x) => x.node.kind === "folder" && paths.some((p) => isWithin(p, x.path))).map((x) => x.path).sort((a, b) => a.length - b.length);
    const what = whatOf(paths);
    return () => undelete(paths, folders, what);
  }
  function localDelete(paths: string[], done: string, quiet = false, undo = undoOf(paths)): Promise<boolean> {
    const plan = planDelete(tree(), paths);
    const what = whatOf(paths);
    if (plan.kind === "refused") { refused("files.deleteFailed", { what }, plan.reason); return Promise.resolve(false); }
    return perform(plan.tree, paths.map((path) => ({ op: "delete" as const, path })), {
      touched: [], deletes: paths, done, quiet,
      failed: (why) => catalog.format("files.deleteFailed", { what, reason: why }),
      // With Git, a delete is a commit, so Undo restores it from history (FIL-10).
      ...(undo ? { undo } : {}),
    });
  }
  function doDelete(paths: string[]): void {
    const { grants, published, publicPages } = takedownOf(paths);
    const what = whatOf(paths);
    if (!grants.length && !published.length && !publicPages) {
      void localDelete(paths, catalog.format(bridge.platform === "web" ? "files.deleted" : "files.trashed", { what }));
      return;
    }
    const job = newDeleteJob(paths, what, grants, published, Date.now(), publicPages, paths.map((p) => nameOf(p)));
    setFiles((f) => ({ deleting: [...(f.deleting ?? []).filter((j) => j.id !== job.id), job] }));
    void runJob(job.id);
  }
  /** Runs or resumes a delete: the link off, the page down, the website updated, and only then the note deleted. */
  async function runJob(id: string): Promise<void> {
    const get = () => jobOf(id)!;
    const update = (patch: Partial<DeleteJob>) => setJob(id, patch);
    const off = takedown.onPhase((phase) => { const j = jobOf(id); const patch = j && deletePhase(j, phase, Date.now()); if (patch) update(patch); });
    const work = () => runDelete(get, update, {
      withdraw: (grant) => takedown.withdraw(grant),
      redeploy: () => takedown.redeploy(),
      unpublish: (rels) => takedown.unpublish(rels),
      takeDown: () => takedown.takeDown(),
      // A public note's page comes down after it's deleted (D-429): its outcome is said once, when the page is down,
      // with the Undo its delete would have offered.
      deleteLocal: () => {
        const undo = undoOf(get().paths);
        if (undo) undoes.set(id, undo);
        return localDelete(get().paths, catalog.format(deleteDoneKey(get(), false)), get().publicPages > 0, undo);
      },
    });
    try {
      const ok = ctx.tracker ? await ctx.tracker.run("files.deleteTakedown", "files.deleting.mark", work, undefined, "fn:files.deleteTakedown", "none") : await work();
      if (ok && get().publicPages) {
        const done = catalog.format(deleteDoneKey(get(), false));
        const undo = undoes.get(id);
        toast(done, undo ? { action: undoAction(undo) } : {});
        announce(done);
      }
      if (ok) { undoes.delete(id); dropJob(id); }
    } finally {
      off();
    }
  }
  commands.register<{ id: string }>({ id: "files.deleteCard", title: "command.files.delete", run: ({ id }) => setFiles(() => ({ deleteCard: id })) });
  const cardJob = () => jobOf(files().deleteCard ?? "") ?? deleting().find((j) => j.failed) ?? deleting()[0];
  commands.register({
    id: "files.deleteRetry", title: "commit.retry",
    enabled: () => Boolean(cardJob()?.failed && !cardJob()?.busy),
    run: () => { const j = cardJob(); if (j?.failed && !j.busy) void runJob(j.id); },
  });
  // The takedown stopped: the note is deleted here now, and its link or page stays up, as the card warned (D-428).
  commands.register({
    id: "files.deleteAnyway", title: "files.deleting.anyway",
    enabled: () => Boolean(cardJob()?.failed && !cardJob()?.busy && !cardJob()?.deleted),
    run: async () => {
      const j = cardJob();
      if (!j?.failed || j.busy || j.deleted) return;
      setJob(j.id, { busy: true });
      if (await localDelete(j.paths, catalog.format(deleteDoneKey(j, true)))) dropJob(j.id);
      else setJob(j.id, { busy: false });
    },
  });
  /** Undo for a delete: its folders made again, then its notes restored from history where they were. */
  async function undelete(paths: readonly string[], folders: readonly string[], what: string): Promise<void> {
    try {
      await ctx.exclusive(async () => {
        const ids = (await ws!.deleted!()).filter((d) => paths.some((p) => isWithin(p, d.path))).map((d) => d.id);
        if (folders.length) await ws!.apply!(folders.map((path) => ({ op: "createFolder" as const, path })));
        if (ids.length) await ws!.restore!(ids);
      });
      await rescan();
      setFiles((f) => ({ recent: { ...f.recent, notes: undefined } }));
      const done = catalog.format("files.restored", { what });
      toast(done);
      announce(done);
    } catch (e) {
      await rescan();
      refused("files.undoFailed", { what }, opErrorCode(e));
    }
  }
  commands.register({
    id: "files.delete", title: "command.files.delete", icon: "delete", shortcut: { macos: "Mod+Backspace", default: "Delete", handledBy: "filesTree" }, layer: "basic", group: "files",
    enabled: canWrite,
    run: async () => {
      const paths = topLevel(actedOn(files().selection, files().selection.focus).map((id) => rowById(id)?.path ?? id));
      if (!paths.length) return;
      // Already being deleted: its card says how far it got.
      if (paths.some((p) => deletingJob(p))) return;
      const what = whatOf(paths);
      const plan = planDelete(tree(), paths);
      if (plan.kind === "refused") return void refused("files.deleteFailed", { what }, plan.reason);
      // Every delete asks first, and says when a link or a web page goes with it (D-428, was DD-FILES-06).
      await refreshShares();
      const t = takedownOf(paths);
      const shared = t.grants.length;
      const published = t.published.length + t.pages;
      setFiles(() => ({ confirm: { kind: "delete", paths, notes: plan.notes.length, name: what, shared, published } }));
    },
  });
  commands.register({
    id: "files.confirm", title: "command.files.confirm",
    run: () => {
      const c = files().confirm;
      setFiles((f) => ({ confirm: undefined, focusRequest: f.focusRequest + 1 }));
      if (c?.kind === "delete") doDelete(c.paths);
      else if (c?.kind === "visibility") doVisibility(c.paths, c.to, c.dest);
      else if (c?.kind === "discard") void discardRecovered(c.id);
    },
  });
  commands.register<{ open: boolean }>({ id: "files.setConfirmOpen", title: "command.files.confirm", run: ({ open }) => { if (!open) setFiles((f) => ({ confirm: undefined, focusRequest: f.focusRequest + 1 })); } });

  // ---- duplicating (FIL-11's duplicate, D-162) ----
  /**
   * The notes Duplicate copies: with the panel open, the selection's notes when the focused row is in it,
   * else the focused note; from elsewhere (Spotlight), the open note.
   */
  const duplicateTargets = (s: AppState): string[] => {
    const f = s.ui.files;
    if (!f.open) return s.note.path && findNode(s.workspace.tree, s.note.path) && !rootOf(s.workspace.tree, s.note.path)?.readOnly ? [s.note.path] : [];
    const rows = rowsOf(s);
    return actedOn(f.selection, f.selection.focus).map((id) => rows.find((r) => r.id === id)).filter((r): r is FileRow => r?.kind === "note" && !r.readOnly).map((r) => r.path);
  };
  async function doDuplicate(paths: string[]): Promise<void> {
    if (!paths.length || !canWrite(store.state)) return;
    const what = whatOf(paths);
    const failed = (why: string) => catalog.format("files.duplicateFailed", { what, reason: why });
    let t = tree();
    const copies: { path: string; title: string; text: string; source: string }[] = [];
    try {
      for (const p of paths) {
        const found = findNode(t, p);
        if (!found || found.node.kind !== "note") continue;
        // Clear of the titles beside it, copies made just now included.
        const beside = findNode(t, p)!.parent.filter((n) => n.kind === "note").map(titleOfNode);
        const title = copyTitle(titleOfNode(found.node), beside, (name, n) => catalog.format(n === 1 ? "files.copyTitle" : "files.copyTitleN", { title: name, n }));
        const plan = planCreateNote(t, dirOf(p), title);
        if (plan.kind === "refused") return void toast(failed(reason(plan.reason)), { tone: "error" });
        const text = p === store.state.note.path ? store.state.note.markdown : await bridge.readNote(p);
        t = applyChanges(plan.tree, [{ path: plan.path, kind: "note", exists: true, title }]);
        copies.push({ path: plan.path, title, text: retitle(withoutNoteId(text), title), source: p });
      }
    } catch (e) {
      return void toast(failed(reason(opErrorCode(e))), { tone: "error" });
    }
    if (!copies.length) return;
    const made = copies.map((c) => c.path);
    await perform(t, copies.map((c) => ({ op: "create" as const, path: c.path, text: c.text, source: c.source })), {
      touched: made, select: made, done: catalog.format("files.duplicated", { what }), failed,
      undo: () => removeCopies(made),
    });
  }
  /** Undo for Duplicate: the copies go, as one more batch. */
  async function removeCopies(paths: readonly string[]): Promise<void> {
    const what = whatOf(paths);
    const plan = planDelete(tree(), paths);
    if (plan.kind === "refused") return void refused("files.undoFailed", { what }, plan.reason);
    await perform(plan.tree, paths.map((path) => ({ op: "delete" as const, path })), {
      touched: [], deletes: [...paths], done: catalog.format("files.copyRemoved", { what }),
      failed: (why) => catalog.format("files.undoFailed", { what, reason: why }),
    });
  }
  commands.register({
    id: "files.duplicate", title: "command.files.duplicate", icon: "copy", group: "files",
    enabled: (s) => canWrite(s) && duplicateTargets(s).length > 0,
    run: () => doDuplicate(duplicateTargets(store.state)),
  });

  // ---- importing files (FIL-15, D-210) ----
  /**
   * Import files…: the shell asks for Markdown, text, HTML or Word files and reads them; each becomes
   * a new note in the folder the menu opened on, as one batch with an Undo. Nothing is replaced: a
   * name that's taken is numbered.
   */
  async function doImport(): Promise<void> {
    const s = store.state;
    const toMarkdown = ctx.htmlToMarkdown;
    if (!canWrite(s) || !ws?.chooseImport || !ws.readImport || !toMarkdown) return;
    const folder = targetFolder(tree(), rowsOf(s), files().selection.focus, s.note.path);
    if (folder === undefined) return;
    const where = catalog.format("files.quoted", { name: folderLabel(folder) });
    const failed = (why: string) => catalog.format("files.importFailed", { where, reason: why });
    let read: { files: { name: string; kind: "markdown" | "text" | "html"; text: string }[]; skipped: string[] };
    try {
      const chosen = await ws.chooseImport();
      if (!chosen) return;
      const work = () => ws.readImport!(chosen.id);
      read = await (ctx.tracker ? ctx.tracker.run("files.import", "task.importing", work) : work());
    } catch (e) {
      return void toast(failed(reason(opErrorCode(e))), { tone: "error" });
    }
    const skipped = read.skipped.length === 1 ? catalog.format("files.quoted", { name: read.skipped[0]! }) : catalog.format("files.fileCount", { count: read.skipped.length });
    if (!read.files.length) return void toast(catalog.format("files.importNone", { what: skipped }), { tone: "error" });
    let t = tree();
    const made: { path: string; title: string; text: string }[] = [];
    for (const f of read.files) {
      const note = importedNote(f, toMarkdown, catalog.format("files.importUntitled"));
      const plan = planCreateNote(t, folder, note.title);
      if (plan.kind === "refused") return void toast(failed(reason(plan.reason)), { tone: "error" });
      t = applyChanges(plan.tree, [{ path: plan.path, kind: "note", exists: true, title: note.title }]);
      made.push({ path: plan.path, ...note });
    }
    const paths = made.map((m) => m.path);
    const what = made.length === 1 ? catalog.format("files.quoted", { name: made[0]!.title }) : catalog.format("files.noteCount", { count: made.length });
    const root = rootOf(t, folder);
    if (root && folder !== root.path) setExpanded(folder, true);
    else if (root) setExpanded(rootRowId(root.id), true);
    await perform(t, made.map((m) => ({ op: "create" as const, path: m.path, text: m.text })), {
      touched: paths, select: paths,
      done: read.skipped.length ? catalog.format("files.importedSome", { what, where, skipped }) : catalog.format("files.imported", { what, where }),
      failed, undo: () => removeCopies(paths),
    });
  }
  commands.register({
    id: "files.import", title: "command.files.import", icon: "import", group: "files",
    enabled: (s) => canWrite(s) && Boolean(ws?.chooseImport && ws.readImport && ctx.htmlToMarkdown),
    run: () => doImport(),
  });
  // Copy public link for the focused row (SHR-03): the same link and reasons as the open note's.
  const focusedPath = (s: AppState) => rowsOf(s).find((r) => r.id === s.ui.files.selection.focus)?.path;
  commands.register({
    id: "files.copyPublicLink", title: "command.note.copyPublicLink", icon: "link", group: "files",
    enabled: (s) => Boolean(bridge.copyText) && !publicLinkReason(s, focusedPath(s)),
    disabledReason: (s) => publicLinkReason(s, focusedPath(s)) ?? "spotlight.reason.noClipboard",
    run: async () => { await copyPublicLink({ store, commands, catalog, bridge, toast }, focusedPath(store.state)); },
  });
  // Open containing folder (D-192): a note, in the system's file manager at its folder, selected.
  // A folder or a section opens itself: Open in File Explorer, Finder or the file manager. One key does whichever fits.
  const focusedRow = (s: AppState) => rowsOf(s).find((r) => r.id === s.ui.files.selection.focus);
  const opensFolder = (r: FileRow | undefined) => Boolean(r && r.kind !== "note");
  const openFolderAt = async (path: string) => {
    try {
      await ws!.openFolder!(path);
    } catch {
      toast(catalog.format("toast.revealItemFailed"), { tone: "error" });
    }
  };
  commands.register<{ path?: string }>({
    id: "files.revealItem", title: `command.files.showItem.${bridge.platform === "macos" ? "macos" : bridge.platform === "linux" ? "linux" : "windows"}`, icon: "open",
    shortcut: { macos: "Mod+Alt+R", default: "Shift+Alt+R", handledBy: "files" }, layer: "pro", group: "files",
    enabled: (s) => {
      const r = focusedRow(s);
      return Boolean(r) && (opensFolder(r) ? Boolean(ws?.openFolder) : Boolean(ws?.revealItem));
    },
    run: async (a) => {
      const r = focusedRow(store.state);
      const path = typeof a?.path === "string" && a.path ? a.path : r?.path;
      if (!path) return;
      if (!(typeof a?.path === "string" && a.path) && opensFolder(r)) {
        if (ws?.openFolder) await openFolderAt(path);
        return;
      }
      if (!ws?.revealItem) return;
      try {
        await ws.revealItem(path);
      } catch {
        toast(catalog.format("toast.revealItemFailed"), { tone: "error" });
      }
    },
  });
  const fileManager = bridge.platform === "macos" ? "macos" : bridge.platform === "linux" ? "linux" : "windows";
  commands.register<{ path?: string }>({
    id: "files.openFolderItem", title: `command.files.openFolderItem.${fileManager}`, icon: "open", group: "files",
    enabled: (s) => Boolean(ws?.openFolder) && opensFolder(focusedRow(s)),
    run: async (a) => {
      const path = typeof a?.path === "string" && a.path ? a.path : focusedRow(store.state)?.path;
      if (path && ws?.openFolder) await openFolderAt(path);
    },
  });
  // Copy, Copy as path and Copy text (D-192): what's acted on (the selection, else the focused row), as a file manager copies.
  const actedRows = (s: AppState): FileRow[] => {
    const rows = rowsOf(s);
    const focus = rows.find((r) => r.id === s.ui.files.selection.focus);
    if (!focus) return [];
    const acted = actedOn(s.ui.files.selection, focus.id).map((id) => rows.find((r) => r.id === id)).filter((r): r is FileRow => Boolean(r));
    return acted.length ? acted : [focus];
  };
  const rowsWhat = (rows: readonly FileRow[]) => (rows.length === 1
    ? catalog.format("files.quoted", { name: rows[0]!.kind === "root" ? rootLabel(rows[0]!.rootId) : rows[0]!.label })
    : catalog.format("files.items", { count: rows.length }));
  const fileRows = (s: AppState) => actedRows(s).filter((r) => r.kind !== "root");
  commands.register({
    id: "files.copyItem", title: "command.files.copyItem", icon: "copy",
    shortcut: { default: "Mod+C", handledBy: "filesTree" }, layer: "basic", group: "files",
    enabled: (s) => Boolean(ws?.copyItems) && fileRows(s).length > 0,
    run: async () => {
      const rows = fileRows(store.state);
      if (!rows.length || !ws?.copyItems) return;
      const work = () => ws.copyItems!(rows.map((r) => r.path));
      try {
        await (ctx.tracker ? ctx.tracker.run("files.copyItem", "task.copying", work) : work());
        toast(catalog.format("files.copiedItems", { what: rowsWhat(rows) }));
      } catch {
        toast(catalog.format("toast.copyItemsFailed"), { tone: "error" });
      }
    },
  });
  commands.register({
    id: "files.copyPath", title: "command.files.copyPath", icon: "copy",
    shortcut: { macos: "Mod+Alt+C", default: "Shift+Alt+C", handledBy: "files" }, layer: "pro", group: "files",
    enabled: (s) => Boolean(ws?.revealItem) && Boolean(bridge.copyText) && actedRows(s).length > 0,
    run: async () => {
      const rows = actedRows(store.state);
      if (!rows.length || !bridge.copyText) return;
      try {
        await bridge.copyText(rows.map((r) => r.path).join("\n"));
        toast(rows.length === 1 ? catalog.format("files.copiedPath", { what: rowsWhat(rows) }) : catalog.format("files.copiedPaths", { count: rows.length }));
      } catch {
        toast(catalog.format("toast.copyFailed"), { tone: "error" });
      }
    },
  });
  const textRow = (s: AppState) => {
    const rows = actedRows(s);
    return rows.length === 1 && rows[0]!.kind === "note" ? rows[0] : undefined;
  };
  commands.register({
    id: "files.copyText", title: "command.files.copyText", icon: "copy", group: "files",
    enabled: (s) => Boolean(bridge.copyText) && Boolean(textRow(s)),
    run: async () => {
      const row = textRow(store.state);
      if (!row || !bridge.copyText) return;
      try {
        // The open note's text is the editor's, unsaved edits too; the app's own `id` line stays behind.
        const note = store.state.note;
        const text = note.path === row.path ? note.markdown : await bridge.readNote(row.path);
        await bridge.copyText(withoutNoteId(text));
        toast(catalog.format("files.copiedText", { what: rowsWhat([row]) }));
      } catch {
        toast(catalog.format("toast.copyFailed"), { tone: "error" });
      }
    },
  });

  // ---- who can see a note: Make public, Make private (FIL-06, SHR-01, SHR-02) ----
  /** The items a visibility change acts on: the Files selection while the panel is open, else the open note. */
  // A public note held out of Git says so (D-158): not backed up yet, or kept on this computer.
  const publicDescription = (s: AppState, path: string) =>
    catalog.format(s.ui.held.held.waiting.includes(path) ? "held.pill.waiting" : s.ui.held.held.local.includes(path) ? "held.pill.local" : "files.public");
  /** D-422's mark while a Publish runs; once live, the row's published icon says it instead (D-431). */
  const siteMark = (s: AppState, path: string) =>
    publishStatus(publishPathOf(s.workspace.tree, path), s.ui.share.publication) === "publishing" ? catalog.format("files.publish.publishing") : "";
  const visibilityTargets = (s: AppState): string[] => {
    const f = s.ui.files;
    const t = s.workspace.tree;
    if (f.open) return topLevel(actedOn(f.selection, f.selection.focus)).filter((p) => findNode(t, p));
    return s.note.path && findNode(t, s.note.path) ? [s.note.path] : [];
  };
  /** Whether anything acted on can go to the other root: a workspace with both, written here. */
  const canMake = (s: AppState, to: "public" | "private") => {
    const t = s.workspace.tree;
    if (!canWrite(s) || !t.roots.some((r) => r.id === to && !r.readOnly)) return false;
    return visibilityTargets(s).some((p) => { const v = visibilityOf(t, p); return v !== undefined && v !== to && !(to === "private" && v === "shared"); });
  };
  /** Moves between the roots once confirmed: one batch, one commit in each repository, private first (D-97). */
  function doVisibility(paths: string[], to: "public" | "private", dest?: string): void {
    const what = whatOf(paths);
    const failed = (why: string) => catalog.format(to === "public" ? "files.makePublicFailed" : "files.makePrivateFailed", { what, reason: why });
    const plan = dest === undefined ? planVisibility(tree(), paths, to) : planMove(tree(), paths, dest);
    if (plan.kind === "refused") return void toast(failed(reason(plan.reason)), { tone: "error" });
    if (!plan.moves.length) return;
    void perform(plan.tree, plan.moves.map((m) => ({ op: "move" as const, from: m.from, to: m.to })), {
      touched: plan.moves.map((m) => m.to), moves: plan.moves,
      open: [...new Set(plan.moves.flatMap((m) => ancestorsOf(plan.tree, m.to)))],
      done: catalog.format(to === "public" ? "files.madePublic" : "files.madePrivate", { what }),
      failed,
    });
    // The section it went to opens, so it's seen where it is now.
    setFiles((f) => ({ collapsed: f.collapsed.filter((c) => c !== rootRowId(to)) }));
  }
  for (const to of ["public", "private"] as const) {
    commands.register({
      id: to === "public" ? "files.makePublic" : "files.makePrivate", title: to === "public" ? "command.files.makePublic" : "command.files.makePrivate",
      icon: to === "public" ? "globe" : "lock", group: "files",
      enabled: (s) => canMake(s, to),
      run: () => {
        const t = tree();
        const paths = visibilityTargets(store.state).filter((p) => { const v = visibilityOf(t, p); return v !== undefined && v !== to; });
        if (!paths.length) return;
        // Always confirmed, whichever way (DD-FILES-08), so the audience never changes by accident.
        store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false } }));
        setFiles(() => ({ confirm: { kind: "visibility", to, paths, name: whatOf(paths) } }));
      },
    });
  }

  // ---- Recently deleted (FIL-10) ----
  /** Restoring needs Git history: a desktop workspace with a repository. */
  const canRestore = (s: AppState) => Boolean(ws?.deleted && ws.restore && ws.apply) && s.sync.git && s.workspace.access === "write";
  const recent = () => files().recent;
  const setRecent = (patch: Partial<FilesState["recent"]>) => setFiles((f) => ({ recent: { ...f.recent, ...patch } }));
  async function listDeleted(): Promise<void> {
    const generation = ++deletedGeneration;
    setRecent({ loading: true });
    const current = () => generation === deletedGeneration && files().open && recent().open;
    try {
      const read = () => ws!.deleted!();
      const notes = await (ctx.tracker ? ctx.tracker.section("history.deleted", "deleted.loading", read, "fn:history.deleted") : read());
      if (current()) setRecent({ loading: false, failed: false, notes });
    } catch (error) {
      console.warn("history.deleted", opErrorCode(error));
      if (current()) setRecent({ loading: false, failed: true });
    }
  }
  commands.register({
    id: "files.showDeleted", title: "command.files.showDeleted", icon: "history",
    enabled: canRestore,
    run: async () => {
      if (recent().open && recent().loading) return;
      if (!files().open) reveal();
      setFiles((f) => ({ edit: undefined, recent: { ...f.recent, open: true, focus: f.recent.focus + 1 }, recovered: { ...f.recovered, open: false, viewing: undefined } }));
      await listDeleted();
    },
  });
  commands.register({
    id: "files.retryDeleted", title: "commit.retry",
    enabled: (s) => canRestore(s) && s.ui.files.open && s.ui.files.recent.open && s.ui.files.recent.failed === true && !s.ui.files.recent.loading,
    run: listDeleted,
  });
  commands.register({ id: "files.hideDeleted", title: "command.files.hideDeleted", run: () => {
    deletedGeneration++;
    setFiles((f) => ({ recent: { ...f.recent, open: false, loading: false }, focusRequest: f.focusRequest + 1 }));
  } });
  // The footer's button shows the list and goes back to the tree, so focus stays on it.
  commands.register({ id: "files.toggleDeleted", title: "command.files.showDeleted", enabled: canRestore, run: (_a, c) => c.run(recent().open ? "files.hideDeleted" : "files.showDeleted") });
  const deletedNote = (id: string) => recent().notes?.find((n) => n.id === id) ?? openedDeleted.get(id);
  /** Deleted notes opened read-only (D-440), so the banner's Restore works after the list is gone. */
  const openedDeleted = new Map<string, DeletedNote>();
  let openFailedId: string | undefined;
  /** Opens a deleted note's last text read-only in the writing window (D-440): never written, never at its old path. */
  async function openDeleted(id: string): Promise<void> {
    const n = deletedNote(id);
    if (!n || !ws?.readDeleted) return;
    openedDeleted.set(id, n);
    try {
      await ws.readDeleted(id);
    } catch (e) {
      console.warn("history.readDeleted", opErrorCode(e));
      openFailedId = id;
      return void toast(catalog.format("deleted.openFailed", { title: n.title }), { tone: "error", action: { command: "files.retryOpenDeleted", label: catalog.format("commit.retry") } });
    }
    dismiss();
    if (store.state.note.path !== deletedPath(id)) await ctx.load(deletedPath(id));
  }
  commands.register<{ id: string }>({ id: "files.openDeleted", title: "command.files.openDeleted", run: ({ id }) => openDeleted(String(id)) });
  commands.register({ id: "files.retryOpenDeleted", title: "commit.retry", run: () => (openFailedId ? openDeleted(openFailedId) : undefined) });
  // A row's ⋯ menu (D-440): its item names the command, the row names the note.
  commands.register<{ action: string; id: string }>({
    id: "files.deletedAction", title: "command.files.openDeleted",
    run: ({ action, id }, c) => (["files.openDeleted", "files.restore", "files.restoreTo"].includes(String(action)) ? c.run(String(action), { id: String(id) }) : undefined),
  });
  /** Puts deleted notes back, in place or in a chosen folder of their section, in one commit (FIL-10). */
  async function doRestore(ids: string[], folder?: string): Promise<void> {
    const notes = ids.map(deletedNote).filter((n): n is DeletedNote => Boolean(n));
    const what = notes.length === 1 ? catalog.format("files.quoted", { name: notes[0]!.title }) : catalog.format("files.items", { count: ids.length });
    try {
      const back = await ctx.exclusive(() => ws!.restore!(ids, folder));
      deletedGeneration++;
      setTree(applyChanges(tree(), back.map((r) => ({ path: r.path, kind: "note" as const, exists: true, title: r.title }))));
      // Back in the tree, where it was put, selected and focused (Files → Deleting and restoring).
      setFiles((f) => ({
        recent: { ...f.recent, open: false, loading: false, notes: f.recent.notes?.filter((n) => !ids.includes(n.id)) },
        expanded: [...new Set([...f.expanded, ...back.flatMap((r) => ancestorsOf(tree(), r.path))])],
        selection: back[0] ? { selected: back.map((r) => r.path), anchor: back[0].path, focus: back[0].path } : f.selection,
        focusRequest: f.focusRequest + 1,
      }));
      const where = back[0] ? folderLabel(dirOf(back[0].path)) : "";
      const done = catalog.format("files.restoredTo", { what, where: catalog.format("files.quoted", { name: where }) });
      toast(done);
      announce(done);
      // The deleted note open read-only is now the restored note: it opens there, editable (D-440).
      const shown = ids.findIndex((id) => store.state.note.path === deletedPath(id));
      if (shown >= 0 && back[shown]) await ctx.load(back[shown]!.path);
    } catch (e) {
      refused("files.restoreFailed", { what }, opErrorCode(e));
    }
  }
  commands.register<{ id: string }>({ id: "files.restore", title: "command.files.restore", enabled: canRestore, run: ({ id }) => doRestore([String(id)]) });
  commands.register<{ id: string }>({
    id: "files.restoreTo", title: "command.files.restoreTo", enabled: canRestore,
    run: ({ id }) => {
      const n = deletedNote(String(id));
      if (!n) return;
      setMove({ open: true, query: "", paths: [n.path], restore: n.id, focus: files().move.focus + 1, activeId: "" });
      setMove({ activeId: firstEnabled(store.state) });
    },
  });

  // ---- Recovered (QLT-06, D-190, D-221) ----
  // Drafts a crash left that couldn't go back in their notes. Shown only when there are some, in place
  // of the tree like Recently deleted; each opens read-only, to save as a new note, copy, or discard.
  const rec = bridge.recovery;
  const recovered = () => files().recovered;
  const setRecovered = (patch: Partial<FilesState["recovered"]>) => setFiles((f) => ({ recovered: { ...f.recovered, ...patch } }));
  const draftOf = (id: unknown) => recovered().drafts?.find((d) => d.id === id);
  const draftName = (d: RecoveredDraft) => catalog.format("files.quoted", { name: d.title || catalog.format("recovered.untitled") });
  /** Lists the drafts again, keeping what shows until the new list is there. With none left, the tree comes back. */
  async function listRecovered(): Promise<void> {
    if (!rec) return;
    if (!recovered().drafts) setRecovered({ loading: true });
    const drafts = await rec.recovered().catch(() => recovered().drafts ?? []);
    setFiles((f) => {
      const r = f.recovered;
      const empty = !drafts.length;
      const viewing = r.viewing && drafts.some((d) => d.id === r.viewing!.id) ? r.viewing : undefined;
      return { recovered: { ...r, loading: false, drafts, viewing, ...(empty ? { open: false } : {}) }, ...(empty && r.open ? { focusRequest: f.focusRequest + 1 } : {}) };
    });
  }
  /** The draft a row action is for: the one given, else the one open. */
  const actingOn = (a: { id?: unknown } | undefined) => draftOf(typeof a?.id === "string" && a.id ? a.id : recovered().viewing?.id);
  async function saveRecovered(id: string, folder: string): Promise<void> {
    const d = draftOf(id);
    if (!d || !rec || !canWrite(store.state)) return;
    const what = draftName(d);
    const failed = (why: string) => catalog.format("recovered.saveFailed", { what, reason: why });
    const text = await rec.text(id).catch(() => undefined);
    if (text === undefined) return void toast(failed(reason("notFound")), { tone: "error" });
    const title = d.title || catalog.format("recovered.untitled");
    // A free name beside the folder's notes: a new note never takes another's place (the shell refuses one that's there).
    const plan = planCreateNote(tree(), folder, title);
    if (plan.kind === "refused") return void toast(failed(reason(plan.reason)), { tone: "error" });
    const root = rootOf(tree(), folder);
    const saved = await perform(applyChanges(plan.tree, [{ path: plan.path, kind: "note", exists: true, title }]), [{ op: "create", path: plan.path, text: withoutNoteId(text) }], {
      touched: [plan.path], select: [plan.path], open: root && root.path !== folder ? [folder] : [], failed,
      done: catalog.format("recovered.saved", { what, where: catalog.format("files.quoted", { name: folderLabel(folder) }) }),
    });
    if (!saved) return;
    // The draft goes only once its text is in the new note on disk.
    await rec.remove(id).catch(() => {});
    setFiles((f) => ({ recovered: { ...f.recovered, viewing: undefined, drafts: f.recovered.drafts?.filter((x) => x.id !== id) } }));
    await listRecovered();
    await ctx.load(plan.path);
  }
  async function discardRecovered(id: string): Promise<void> {
    const d = draftOf(id);
    if (!d || !rec) return;
    try {
      await rec.remove(id);
    } catch {
      return void toast(catalog.format("recovered.discardFailed", { what: draftName(d) }), { tone: "error" });
    }
    setFiles((f) => ({ recovered: { ...f.recovered, viewing: undefined, back: undefined, drafts: f.recovered.drafts?.filter((x) => x.id !== id) } }));
    const done = catalog.format("recovered.discarded", { what: draftName(d) });
    toast(done);
    announce(done);
    await listRecovered();
  }
  // The browser has no drafts (D-190): Recovered's own steps are there for its views, and do nothing.
  if (rec) {
    commands.register({
      id: "files.showRecovered", title: "command.files.showRecovered", icon: "document",
      // Before the first list it may have some (the launch toast's Review); after, only when it has.
      enabled: (s) => s.ui.files.recovered.drafts?.length !== 0,
      run: async () => {
        if (!files().open) reveal();
        setFiles((f) => ({ edit: undefined, recent: { ...f.recent, open: false }, recovered: { ...f.recovered, open: true, viewing: undefined } }));
        await listRecovered();
      },
    });
  }
  commands.register({ id: "files.hideRecovered", title: "command.files.hideDeleted", run: () => setFiles((f) => ({ recovered: { ...f.recovered, open: false, viewing: undefined }, focusRequest: f.focusRequest + 1 })) });
  // The footer's button shows the list and goes back to the tree, as Recently deleted's does.
  commands.register({ id: "files.toggleRecovered", title: "command.files.showRecovered", run: (_a, c) => c.run(recovered().open ? "files.hideRecovered" : "files.showRecovered") });
  commands.register<{ id: string }>({
    id: "files.openRecovered", title: "command.files.openRecovered",
    run: async ({ id }) => {
      const d = draftOf(id);
      if (!d || !rec) return;
      setRecovered({ viewing: { id: d.id }, back: d.id });
      const text = await rec.text(d.id).catch(() => undefined);
      if (recovered().viewing?.id !== d.id) return;
      if (text !== undefined) return setRecovered({ viewing: { id: d.id, text } });
      // Gone meanwhile (deleted after 30 days, or by another window): the list says what's left.
      toast(catalog.format("recovered.gone", { what: draftName(d) }), { tone: "error" });
      setRecovered({ viewing: undefined });
      await listRecovered();
    },
  });
  commands.register({ id: "files.closeRecovered", title: "command.files.closeRecovered", run: () => setRecovered({ viewing: undefined }) });
  commands.register<{ id?: string }>({
    id: "files.saveRecovered", title: "command.files.saveRecovered", icon: "save", enabled: canWrite,
    run: (a) => {
      const d = actingOn(a);
      if (!d) return;
      setMove({ open: true, query: "", paths: [d.path], save: d.id, restore: undefined, focus: files().move.focus + 1, activeId: "" });
      // Where it was, when that folder is still there; else the top of its section (D-221).
      const list = moveList(store.state);
      const at = (p: string | undefined) => (p === undefined ? undefined : list.find((i) => pathKey(i.id) === pathKey(p))?.id);
      setMove({ activeId: at(dirOf(d.path)) ?? at(sectionOf(tree(), d.path)?.path) ?? firstEnabled(store.state) });
    },
  });
  commands.register<{ id?: string }>({
    id: "files.copyRecovered", title: "command.files.copyRecovered", icon: "copy", enabled: () => Boolean(bridge.copyText),
    run: async (a) => {
      const d = actingOn(a);
      if (!d || !rec || !bridge.copyText) return;
      const what = draftName(d);
      try {
        await bridge.copyText(await rec.text(d.id));
      } catch {
        return void toast(catalog.format("recovered.copyFailed", { what }), { tone: "error" });
      }
      const done = catalog.format("files.copiedText", { what });
      toast(done);
      announce(done);
    },
  });
  commands.register<{ id?: string }>({
    id: "files.discardRecovered", title: "command.files.discardRecovered", icon: "delete",
    // Asks first: a discarded draft can't come back.
    run: (a) => {
      const d = actingOn(a);
      if (d) setFiles(() => ({ confirm: { kind: "discard", id: d.id, name: draftName(d), chars: d.chars } }));
    },
  });

  // ---- creating and renaming (FIL-01, FIL-02) ----
  let lastNewNoteFolder = "";
  const setNewNote = (patch: Partial<FilesState["newNote"]>) => setFiles((f) => ({ newNote: { ...f.newNote, ...patch } }));
  const folderTree = (): WorkspaceTree => {
    const onlyFolders = (nodes: WorkspaceTree["roots"][number]["children"]): WorkspaceTree["roots"][number]["children"] =>
      nodes.flatMap((node) => node.kind === "folder" ? [{ ...node, children: onlyFolders(node.children) }] : []);
    return { roots: tree().roots.filter((r) => !r.readOnly && (r.id === "private" || r.id === "public")).map((r) => ({ ...r, children: onlyFolders(r.children) })) };
  };
  const pickerRows = () => visibleRows(folderTree(), { expanded: new Set(files().newNote.expanded), collapsed: new Set() }, files().newNote.query);
  const validNewFolder = (path: string) => destinations(folderTree(), []).some((d) => d.path === path);
  const pickerRefused = () => {
    const error = catalog.format("newNote.folderUnavailable");
    setNewNote({ error });
    toast(error, { tone: "error" });
  };
  commands.register({
    id: "note.newIn", title: "command.note.newIn", icon: "newNote", shortcut: { default: "Mod+Shift+N", web: null }, layer: "writer", group: "app",
    enabled: (s) => s.workspace.access === "write",
    run: async (_a, c) => {
      if (files().newNote.busy) return;
      if (files().newNote.open) { setNewNote({ focus: files().newNote.focus + 1 }); return; }
      if (!tree().roots.length && ws) await rescan();
      if (!tree().roots.length) return pickerRefused();
      if (!folderTree().roots.length) return c.run("note.new");
      const current = store.state.note.path;
      const preferred = files().open ? targetFolder(tree(), rowsOf(store.state), files().selection.focus, current) : current ? dirOf(current) : undefined;
      const activeId = preferred && validNewFolder(preferred) ? preferred : validNewFolder(lastNewNoteFolder) ? lastNewNoteFolder : folderTree().roots.find((r) => r.id === "private")?.path ?? folderTree().roots[0]!.path;
      setFiles((f) => ({ edit: undefined, newNote: { open: true, query: "", activeId, expanded: destinations(folderTree(), []).map((d) => d.path), focus: f.newNote.focus + 1, busy: false, error: "" } }));
    },
  });
  commands.register({ id: "newNote.dismiss", title: "command.note.newIn", run: () => {
    if (!files().newNote.busy) setFiles((f) => ({ edit: undefined, newNote: { ...f.newNote, open: false, error: "" } }));
  } });
  commands.register<{ value: string }>({ id: "newNote.query", title: "command.note.newIn", run: ({ value }) => setNewNote({ query: String(value ?? "") }) });
  for (const [id, key, direction] of [["newNote.next", "ArrowDown", 1], ["newNote.prev", "ArrowUp", -1]] as const) {
    commands.register({ id, title: "command.note.newIn", shortcut: { default: key, handledBy: "newNoteField" }, layer: "writer", group: "files", run: () => {
      const rows = pickerRows(), index = rows.findIndex((r) => r.path === files().newNote.activeId);
      const row = rows[Math.max(0, Math.min(rows.length - 1, index + direction))];
      if (row) setNewNote({ activeId: row.path });
    } });
  }
  commands.register({ id: "newNote.accept", title: "command.note.newIn", shortcut: { default: "Enter", handledBy: "newNoteField" }, layer: "writer", group: "files", run: (_a, c) => c.run("newNote.create") });
  commands.register<{ id: string }>({ id: "newNote.select", title: "command.note.newIn", run: ({ id }) => {
    if (!files().newNote.open || files().newNote.busy) return;
    const row = pickerRows().find((r) => r.id === id);
    if (!row || !validNewFolder(row.path)) return pickerRefused();
    setNewNote({ activeId: row.path, error: "" });
  } });
  commands.register<{ id: string; expanded: boolean }>({ id: "newNote.expand", title: "command.note.newIn", run: ({ id, expanded }) => {
    setNewNote({ expanded: expanded ? [...new Set([...files().newNote.expanded, id])] : files().newNote.expanded.filter((p) => p !== id) });
  } });
  commands.register({ id: "newNote.newFolder", title: "command.files.newFolder", run: () => {
    const parent = files().newNote.activeId;
    if (!files().newNote.open || files().newNote.busy) return;
    if (!validNewFolder(parent)) return pickerRefused();
    setNewNote({ query: "", expanded: [...new Set([...files().newNote.expanded, parent])] });
    setFiles(() => ({ edit: { kind: "newFolder", id: `new:${parent}`, parent, value: catalog.format("files.newFolderName"), error: "" } }));
  } });
  commands.register({ id: "newNote.create", title: "command.note.newIn", run: async (_a, c) => {
    const picker = files().newNote;
    if (!picker.open || picker.busy || files().edit) return;
    if (!validNewFolder(picker.activeId)) return pickerRefused();
    const previous = store.state.note.path;
    setNewNote({ busy: true, error: "" });
    try {
      const create = () => c.run("note.new", { folder: picker.activeId });
      await (ctx.tracker ? ctx.tracker.run("newNote.create", "newNote.creating", create) : create());
      if (store.state.note.path === previous) {
        setNewNote({ busy: false });
        return;
      }
      lastNewNoteFolder = picker.activeId;
      setNewNote({ open: false, busy: false });
    } catch {
      const error = catalog.format("newNote.createFailed");
      setNewNote({ busy: false, error });
      toast(error, { tone: "error" });
    }
  } });
  commands.register({
    id: "files.newFolder", title: "command.files.newFolder", icon: "folder",
    shortcut: { default: "Ctrl+Alt+N", macos: "Mod+Alt+N", web: "Ctrl+Alt+Shift+N", handledBy: "files" }, layer: "writer", group: "files",
    enabled: canWrite,
    run: () => {
      const s = store.state;
      if (!s.ui.files.open) reveal();
      const parent = targetFolder(tree(), rowsOf(store.state), files().selection.focus, s.note.path);
      if (parent === undefined) return;
      const root = rootOf(tree(), parent);
      if (root && parent !== root.path) setExpanded(parent, true);
      else if (root) setExpanded(rootRowId(root.id), true);
      setFiles(() => ({ edit: { kind: "newFolder", id: `new:${parent}`, parent, value: catalog.format("files.newFolderName"), error: "" } }));
    },
  });
  commands.register({
    id: "files.newNote", title: "command.note.new", icon: "newNote",
    enabled: canWrite, run: (_a, c) => c.run("note.new"),
  });
  commands.register({
    id: "files.rename", title: "command.files.rename", shortcut: { macos: "Enter", default: "F2", handledBy: "filesTree" }, layer: "basic", group: "files",
    enabled: canWrite,
    run: () => {
      const row = rowById(files().selection.focus);
      if (!row || row.kind === "root") return;
      if (row.readOnly) return void refused("files.renameFailed", { what: catalog.format("files.quoted", { name: row.label }) }, "readOnly");
      setFiles(() => ({ edit: { kind: "rename", id: row.id, parent: dirOf(row.path), value: row.kind === "note" ? row.name.replace(/\.md$/i, "") : row.label, error: "" } }));
    },
  });
  commands.register<{ value: string }>({ id: "files.setEditValue", title: "command.files.rename", run: ({ value }) => setFiles((f) => (f.edit ? { edit: { ...f.edit, value: String(value ?? ""), error: "" } } : {})) });
  const cancelEdit = () => setFiles((f) => ({ edit: undefined, focusRequest: f.focusRequest + 1 }));
  commands.register({ id: "files.cancelEdit", title: "command.files.cancelEdit", shortcut: { default: "Escape", handledBy: "filesEdit" }, layer: "basic", group: "files", run: cancelEdit });
  const editError = (r: RefusalReason) => setFiles((f) => (f.edit ? { edit: { ...f.edit, error: catalog.format(`files.nameError.${r}`) } } : {}));
  async function commitEdit(): Promise<void> {
    const e = files().edit;
    if (!e) return;
    const value = e.value.trim();
    if (e.kind === "newFolder") {
      if (!value) return cancelEdit();
      const plan = planCreateFolder(tree(), e.parent, value);
      if (plan.kind === "refused") return editError(plan.reason);
      const picking = files().newNote.open;
      if (picking) {
        if (files().newNote.busy) return;
        setNewNote({ busy: true });
      } else setFiles((f) => ({ edit: undefined, focusRequest: f.focusRequest + 1 }));
      const saved = await perform(plan.tree, [{ op: "createFolder", path: plan.path }], {
        touched: [plan.path], select: [plan.path], done: catalog.format("files.folderCreated", { what: catalog.format("files.quoted", { name: value }) }),
        failed: (why) => catalog.format("files.createFailed", { what: catalog.format("files.quoted", { name: value }), reason: why }),
      });
      if (picking) {
        setNewNote({ busy: false, ...(saved ? { activeId: plan.path, focus: files().newNote.focus + 1 } : {}) });
        if (saved) setFiles(() => ({ edit: undefined }));
      }
      return;
    }
    const row = rowById(e.id);
    if (!row || !value || value === (row.kind === "note" ? row.name.replace(/\.md$/i, "") : row.label)) return cancelEdit();
    if (row.kind === "folder") {
      const plan = planRenameFolder(tree(), row.path, value);
      if (plan.kind === "refused") return editError(plan.reason);
      setFiles((f) => ({ edit: undefined, focusRequest: f.focusRequest + 1 }));
      await perform(plan.tree, [{ op: "move", from: plan.from, to: plan.to }], {
        touched: [plan.to], moves: [{ from: plan.from, to: plan.to }],
        done: catalog.format("files.renamed", { what: catalog.format("files.quoted", { name: value }) }),
        failed: (why) => catalog.format("files.renameFailed", { what: catalog.format("files.quoted", { name: row.label }), reason: why }),
      });
      return;
    }
    setFiles((f) => ({ edit: undefined, focusRequest: f.focusRequest + 1 }));
    await renameNote(row.path, value);
  }
  /**
   * Explicit file renaming leaves the heading and identity untouched; link changes are atomic (FIL-18).
   */
  async function renameNote(path: string, title: string): Promise<void> {
    let others: LinkWrite[] = [];
    let renamed: PathMove | undefined;
    try {
      const work = () => ctx.exclusive(async () => {
        const isOpen = store.state.note.path === path;
        const text = isOpen ? await openText() : await bridge.readNote(path);
        const next = text;
        const before = tree();
        const plan = planRename(before, path, title.replace(/\.md$/i, ""), { explicit: true });
        if (!plan || plan.kind === "blocked") throw new Error(plan?.reason ?? "notFound");
        const to = plan?.kind === "renamed" ? plan.to : path;
        const moves = to === path ? [] : [{ from: path, to }];
        const writes = await planLinkWrites(before, moves, readForLinks({ path, text: next }));
        refusedIfOpen(writes.filter((w) => w.from !== path));
        const own = writes.find((w) => w.from === path)?.text ?? next;
        others = writes.filter((w) => w.from !== path);
        await ws!.apply!([...moves.map((m) => ({ op: "move" as const, ...m })), { op: "write", path: to, text: own, before: text }, ...writeOps(others)]);
        renamed = moves[0];
        if (moves.length) ctx.notesMoved?.(moves);
        if (plan?.kind === "renamed") setTree(plan.tree);
        setFiles((f) => ({
          selection: { selected: [to], anchor: to, focus: to },
          ...(moves.length ? { opened: [...new Set(f.opened.map((o) => rebase(o, moves)))] } : {}),
        }));
        if (isOpen) {
          ctx.setNote({ path: to, key: `${to}#${Date.now()}`, initialMarkdown: own, markdown: own, saveState: "saved" });
          ctx.sawOnDisk?.(to, own);
          ctx.loaded(to, own);
          if (sourceOf(to) !== "private") await ctx.persistAppState({ lastNotePath: to });
        } else followLinks(others, moves, before);
      });
      await (ctx.tracker ? ctx.tracker.run("files.rename", "task.saving", work, undefined, "fn:files.rename", "none") : work());
      const done = withLinks(catalog.format("files.renamed", { what: catalog.format("files.quoted", { name: title }) }), others);
      // Other notes changed too: that's said where it's seen.
      if (renamed) {
        const move = renamed;
        toast(done, { action: undoAction(async () => {
          const current = tree();
          const found = findNode(current, move.to);
          if (!found || found.node.kind !== "note") return void refused("files.undoFailed", { what: title }, "notFound");
          if (found.root.readOnly) return void refused("files.undoFailed", { what: title }, "readOnly");
          if (findNode(current, move.from)) return void refused("files.undoFailed", { what: title }, "taken");
          const restoredTree = applyChanges(current, [
            { path: move.to, kind: "note", exists: false },
            { path: move.from, kind: "note", exists: true, title: found.node.title },
          ]);
          const restored = found.node.published ? markPublished(restoredTree, [move.from]) : restoredTree;
          await perform(restored, [{ op: "move", from: move.to, to: move.from }], {
            touched: [move.from], moves: [{ from: move.to, to: move.from }],
            done: catalog.format("files.movedBack", { what: title }),
            failed: why => catalog.format("files.undoFailed", { what: title, reason: why }),
          });
        }) });
      } else if (others.length) toast(done);
      announce(done);
    } catch (e) {
      void rescan();
      toast(catalog.format("files.renameFailed", { what: whatOf([path]), reason: reason(opErrorCode(e)) }), { tone: "error" });
    }
  }
  commands.register({ id: "files.commitEdit", title: "command.files.commitEdit", shortcut: { default: "Enter", handledBy: "filesEdit" }, layer: "basic", group: "files", run: commitEdit });
  // Clicking away keeps a typed name and drops an empty one (Files → Creating).
  commands.register({ id: "files.editBlur", title: "command.files.commitEdit", run: () => (files().edit?.value.trim() ? commitEdit() : files().edit ? cancelEdit() : undefined) });

  // ---- view models ----
  const TREE_ITEM = {
    type: "object" as const,
    properties: Object.fromEntries([
      ...["id", "label", "description", "detail", "title", "parent", "pinLabel", "countLabel"].map((k) => [k, { type: "string" as const }]),
      ["count", { type: "number" as const }],
      ["pinCommit", { type: "string" as const, enum: ["rest", "pending", "confirmed", "failed"] }],
      ["deleting", { type: "string" as const, enum: ["pending", "failed"] }],
      ["shared", { type: "boolean" as const }],
      ["published", { type: "boolean" as const }],
      ["siteLabel", { type: "string" as const }],
      ["siteDescription", { type: "string" as const }],
      ["siteTooltip", { type: "string" as const }],
      ["siteLive", { type: "string" as const, enum: ["pending", "confirmed", "failed"] }],
      ["kind", { type: "string" as const, enum: ["section", "folder", "note"] }],
      ["level", { type: "number" as const }],
      ["accessory", { type: "number" as const }],
      ...["expanded", "hasChildren", "selected", "current", "pending", "readOnly", "draggable", "droppable", "editing", "pinned"].map((k) => [k, { type: "boolean" as const }]),
    ]),
  };
  viewModels.register({
    id: "vm.newNote",
    reads: ["ui.files.newNote", "ui.files.edit", "ui.files.pending", "workspace.tree"],
    schema: { type: "object", properties: {
      open: { type: "boolean" }, query: { type: "string" }, activeId: { type: "string" }, focusId: { type: "string" }, focus: { type: "number" },
      items: { type: "array", items: TREE_ITEM }, editValue: { type: "string" }, editError: { type: "string" }, editLabel: { type: "string" }, error: { type: "string" },
      cannotCreate: { type: "boolean" }, cannotNewFolder: { type: "boolean" }, createLabel: { type: "string" },
    } },
    setters: { query: "newNote.query" },
    select: () => {
      const p = files().newNote, edit = files().edit;
      const rows = p.open ? pickerRows() : [];
      const items = rows.map((r) => ({ ...r, kind: r.kind === "root" ? "section" : "folder", label: r.kind === "root" ? rootLabel(r.rootId) : r.label, editing: false,
        selected: r.path === p.activeId, current: false, pending: files().pending.includes(r.path), readOnly: p.busy, draggable: false, droppable: false }));
      if (p.open && !p.busy && edit?.kind === "newFolder") {
        const parent = rows.find((r) => r.path === edit.parent);
        if (parent) items.splice(items.findIndex((r) => r.id === parent.id) + 1, 0, {
          id: edit.id, path: edit.parent, name: "", kind: "folder", rootId: parent.rootId, level: parent.level + 1, label: edit.value, hover: "", count: 0, parent: parent.id,
          expanded: false, hasChildren: false, published: false, selected: false, current: false, pending: false, readOnly: p.busy, draggable: false, droppable: false, editing: true,
        });
      }
      return { ...p, items, focusId: rows.find((r) => r.path === p.activeId)?.id ?? "",
        editValue: edit?.value ?? "", editError: edit?.error ?? "", editLabel: catalog.format("files.folderName"), cannotCreate: p.busy || Boolean(edit) || !validNewFolder(p.activeId),
        cannotNewFolder: p.busy || Boolean(edit) || !canWrite(store.state) || !validNewFolder(p.activeId),
        createLabel: catalog.format(p.busy ? edit?.kind === "newFolder" ? "newNote.creatingFolder" : "newNote.creating" : "newNote.create") };
    },
  });
  const NO_ITEM = { id: "", label: "", shortcut: "", disabled: false };
  const NO_SOURCE = { visible: false, icon: "folder", title: "", login: "", hasLogin: false, label: "", revealable: false, repoLink: false, repoLabel: "", profileLink: false, profileLabel: "", titlePlain: false, loginPlain: false };
  /**
   * Where the notes come from (D-188): the notes repository (its name alone when the signed-in account owns it), the account
   * as @login, and whether its folder can be opened. A folder without a GitHub repository shows the folder's name.
   */
  const whereFrom = (s: AppState) => {
    const login = s.account.login;
    const repo = s.workspace.repo ?? "";
    const [owner = "", name = ""] = repo.split("/");
    const folder = (s.workspace.folder ?? "").split(/[\\/]/).filter(Boolean).pop() ?? "";
    const title = repo ? name : folder;
    if (!title) return NO_SOURCE;
    const at = login ? catalog.format("files.source.login", { login }) : "";
    return {
      visible: true, icon: repo ? "github" : "folder", title, login: at, hasLogin: Boolean(at),
      label: catalog.format(at ? "files.source.label" : "files.source.labelLocal", { where: repo || folder, login: at }),
      revealable: Boolean(ws?.reveal) && Boolean(s.workspace.folder),
      // The name opens the repository, @login the profile, on GitHub (D-189).
      repoLink: Boolean(repo && bridge.openLink), repoLabel: repo ? catalog.format("files.source.openRepo", { repo }) : "",
      profileLink: Boolean(login && bridge.openLink), profileLabel: login ? catalog.format("files.source.openProfile", { login }) : "", titlePlain: !(repo && bridge.openLink), loginPlain: Boolean(at) && !bridge.openLink,
    };
  };
  const CLOSED = { source: NO_SOURCE, open: false, pinned: false, docked: false, width: 0, pinIcon: "pin", pinLabel: "", pinShortcut: "", menu: [], menuLabel: "", focusRequest: 0, items: [], focusId: "", editValue: "", editError: "", editLabel: "", filter: "", empty: false, emptyText: "", listingVisible: false, listFailed: false, listRetrying: false, selectedCount: 0, multi: false, selectionText: "", newNote: NO_ITEM, newFolder: NO_ITEM, canMakePublic: false, canMakePrivate: false };
  const newNoteShortcut = () => (ctx.describeItem("note.new").shortcut as string | undefined) ?? "";
  /** The focused row's menu (D-162): its items as the ⋯ menu shows commands, and its name. */
  const menuOf = (s: AppState, rows: readonly FileRow[]) => {
    const f = s.ui.files;
    const focus = rows.find((r) => r.id === f.selection.focus);
    if (!focus) return { menu: [], menuLabel: "" };
    const acted = actedOn(f.selection, focus.id).map((id) => rows.find((r) => r.id === id)).filter((r): r is FileRow => Boolean(r));
    const roots = s.workspace.tree.roots;
    const both = ["public", "private"].every((id) => roots.some((r) => r.id === id && !r.readOnly));
    const item = (id: string) => {
      const d = ctx.describeItem(id);
      if (id === "files.pinItem") return { ...d, label: catalog.format(f.pins.includes(focus.path) ? "files.unpinItem" : "command.files.pinItem") };
      if (id === "files.openItem") return { ...d, label: catalog.format("files.menu.open") };
      if (id === "files.rename" && focus.kind === "folder") return { ...d, label: catalog.format("files.renameFolder") };
      // New note runs the app's own, so it shows that shortcut, as the header's button does.
      if (id === "files.newNote" && newNoteShortcut()) return { ...d, shortcut: newNoteShortcut() };
      return d;
    };
    const sections = rowMenu(focus, acted, {
      both, reveal: Boolean(ws?.revealItem), openFolder: Boolean(ws?.openFolder), paths: Boolean(ws?.revealItem) && Boolean(bridge.copyText), copyFiles: Boolean(ws?.copyItems), copyText: Boolean(bridge.copyText),
      importFiles: Boolean(ws?.chooseImport && ws.readImport && ctx.htmlToMarkdown),
    });
    // Share… for every item, private or published (D-424); the dialog guides when sharing can't start yet.
    // A shared item offers only Share details… (D-431); saving it updates its shares (D-433).
    if (bridge.access && focus.kind !== "root" && acted.length <= 1) sections.splice(1, 0, [liveSharesOf(s, focus.path).length ? "files.shareDetails" : "files.share"]);
    // One Publish and one Unpublish (D-424): the site's Publish… / Unpublish when sharing is live, else moving
    // between private and public notes, which the owner calls publishing too.
    if (focus.kind !== "root") {
      // Without a public section, Publish… is always offered for a private item; before sharing is on it says how (D-424).
      const site = focus.rootId === "private" && (commands.describe("files.publish").enabled || !both) ? ["files.publish"] : [];
      const off = commands.describe("files.unpublish").enabled ? ["files.unpublish"] : [];
      for (const section of sections) {
        if (site.length) { const i = section.indexOf("files.makePublic"); if (i >= 0) section.splice(i, 1); }
        if (off.length) { const i = section.indexOf("files.makePrivate"); if (i >= 0) section.splice(i, 1); }
      }
      if (site.length || off.length) sections.splice(2, 0, [...site, ...off]);
      // D-436: a page that didn't go live: Retry publish and View on GitHub, above Publish and Unpublish.
      const recover = [LIVE_RETRY, LIVE_GITHUB].filter((id) => commands.describe(id).enabled);
      if (recover.length) sections.splice(2, 0, recover);
    }
    const menu = sections.filter((ids) => ids.length).map((ids, i) => ({ id: `rowMenu${i}`, items: ids.map(item) }));
    if (focus.kind !== "root") menu[0]?.items.splice(1, 0, item("files.pinItem"));
    const what = acted.length > 1 ? catalog.format("files.items", { count: acted.length }) : catalog.format("files.quoted", { name: focus.kind === "root" ? rootLabel(focus.rootId) : focus.label });
    return { menu, menuLabel: catalog.format("files.menuLabel", { what }) };
  };
  viewModels.register({
    id: "vm.files",
    schema: {
      type: "object",
      properties: {
        source: { type: "object", properties: { visible: { type: "boolean" }, icon: { type: "string", enum: ["github", "folder"] }, title: { type: "string" }, login: { type: "string" }, hasLogin: { type: "boolean" }, repoLink: { type: "boolean" }, repoLabel: { type: "string" }, profileLink: { type: "boolean" }, profileLabel: { type: "string" }, titlePlain: { type: "boolean" }, loginPlain: { type: "boolean" }, label: { type: "string" }, revealable: { type: "boolean" } } },
        open: { type: "boolean" }, pinned: { type: "boolean" }, docked: { type: "boolean" }, width: { type: "number" }, pinIcon: { type: "string", enum: ["pin", "pinOff"] }, pinLabel: { type: "string" }, pinShortcut: { type: "string" }, pinCommit: { type: "string" },
        menu: { type: "array", items: { type: "object", properties: { id: { type: "string" }, items: { type: "array", items: ctx.itemSchema } } } }, menuLabel: { type: "string" },
        focusRequest: { type: "number" }, items: { type: "array", items: TREE_ITEM }, focusId: { type: "string" },
        shortcuts: { type: "array", items: TREE_ITEM },
        editValue: { type: "string" }, editError: { type: "string" }, editLabel: { type: "string" },
        filter: { type: "string" }, empty: { type: "boolean" }, emptyText: { type: "string" },
        listingVisible: { type: "boolean" }, listFailed: { type: "boolean" }, listRetrying: { type: "boolean" },
        selectedCount: { type: "number" }, multi: { type: "boolean" }, selectionText: { type: "string" },
        canMakePublic: { type: "boolean" }, canMakePrivate: { type: "boolean" },
        newNote: ctx.itemSchema, newFolder: ctx.itemSchema,
        sortLabel: { type: "string" }, sortMenu: { type: "array", items: { type: "object", properties: { id: { type: "string" }, items: { type: "array", items: ctx.itemSchema } } } },
      },
    },
    setters: { filter: "files.setFilter", editValue: "files.setEditValue" },
    // The tree, the open note, and whether the workspace can be written (PRF-11). Cheap while closed.
    reads: ["ui.files", "workspace", "note.path", "ui.held", "account.login", "commits", "tasks", "ui.share.publication", "ui.share.listing", "ui.share.live"],
    shows: (s) => (s.ui.files.open ? [{ kind: "tree" }] : []),
    select: (s) => {
      const f = s.ui.files;
      if (!f.open) return CLOSED;
      const rows = rowsOf(s);
      const selected = new Set(f.selection.selected);
      const pending = new Set(f.pending);
      const unsaved = new Set(f.unsaved);
      const writable = canWrite(s);
      const pinState = (path: string, name: string) => ({
        pinned: f.pins.includes(path),
        pinLabel: catalog.format(f.pins.includes(path) ? "project.open.unpinItem" : "project.open.pinItem", { name }),
        pinCommit: s.commits.find(item => item.target === `vm.files.itemPin:${path}`)?.phase ?? "rest",
      });
      const shortcuts: Record<string, unknown>[] = [];
      const openedSet = new Set(f.opened);
      for (const [section, paths] of [["pinned", f.pins], ["recent", f.visits.filter((p) => !f.pins.includes(p) && !openedSet.has(p))]] as const) {
        const id = `root:${section}`;
        const expanded = !f.collapsed.includes(id);
        const entries = paths.flatMap((path) => {
          const found = findNode(s.workspace.tree, path);
          if (!found || (section === "recent" && found.node.kind !== "note")) return [];
          const label = labelOfNode(found.node, f.label);
          if (f.filter && ![label, hoverOfNode(found.node, f.label)].some((t) => t.toLocaleLowerCase().includes(f.filter.toLocaleLowerCase()))) return [];
          return [{ id: path, kind: found.node.kind, label, level: 2, parent: id, ...pinState(path, label), ...siteMarksOf(s, path, catalog),
            detail: dirOf(path).slice(found.root.path.length).replace(/^[\\/]+/, "") || catalog.format("files.location.root"), description: "", title: hoverOfNode(found.node, f.label) || path,
            selected: selected.has(path), current: path === s.note.path, expanded: false, hasChildren: false }];
        });
        shortcuts.push({ id, kind: "section", label: catalog.format(section === "pinned" ? "project.pinned" : "recent.title"), level: 1, expanded, hasChildren: entries.length > 0 });
        if (expanded) shortcuts.push(...entries);
      }
      const items: Record<string, unknown>[] = rows.map((r) => {
        // D-428: a row whose link or page is coming down stays, marked, until the delete is done.
        const job = r.kind !== "root" ? (f.deleting ?? []).find((j) => j.paths.some((p) => isWithin(p, r.path))) : undefined;
        return {
        id: r.id, kind: r.kind === "root" ? "section" : r.kind, level: r.level,
        label: r.kind === "root" ? rootLabel(r.rootId) : r.label,
        description: job ? catalog.format(job.failed ? "files.deleting.stopped" : "files.deleting.mark")
          : r.readOnly ? catalog.format("files.readOnly") : r.kind === "note" && unsaved.has(r.path) ? catalog.format("files.unsaved")
          : r.rootId === "public" && r.kind === "note" ? publicDescription(s, r.path) : r.kind === "note" ? siteMark(s, r.path) : "",
        ...(job ? { deleting: job.failed ? "failed" : "pending" } : {}),
        detail: "",
        // vq-files-label: hovering a note shows the half its label doesn't (its file name, or its first words).
        title: r.kind === "note" ? r.hover || r.path : "", parent: r.parent ?? "",
        ...(r.kind === "folder" && r.count ? { count: r.count, countLabel: catalog.format("files.folderCount", { count: r.count }) } : {}),
        expanded: r.expanded, hasChildren: r.hasChildren, selected: selected.has(r.id), current: r.path === s.note.path && r.kind === "note",
        pending: pending.has(r.id), readOnly: r.readOnly,
        ...(r.kind !== "root" ? pinState(r.id, r.label) : {}),
        ...(r.kind !== "root" && !job ? siteMarksOf(s, r.path, catalog) : {}),
        draggable: writable && !r.readOnly && r.kind !== "root" && !job, droppable: writable && !r.readOnly && r.kind !== "note" && !job,
        editing: f.edit?.kind === "rename" && f.edit.id === r.id,
        // Private and Public each carry their repository's backup at the trailing end (D-191).
        ...(r.kind === "root" && (r.rootId === "private" || r.rootId === "public") ? { accessory: r.rootId === "private" ? 0 : 1 } : {}),
        };
      });
      // D-428: a note being deleted keeps its row until the job is done, also once its file has left the tree (while
      // its delete is saved, and while a public note's page comes down after it), so the row never goes and comes back.
      const ghosts: { to: number; item: Record<string, unknown> }[] = [];
      for (const job of f.deleting ?? []) {
        job.paths.forEach((path, k) => {
          if (findNode(s.workspace.tree, path)) return;
          const parentPath = dirOf(path);
          const at = rows.findIndex((r) => r.path === parentPath && r.kind !== "note");
          const parent = rows[at];
          if (!parent || !parent.expanded) return;
          const file = path.split(/[\\/]/).pop() ?? path;
          const label = job.titles[k] || stemOf(file);
          let to = at + 1;
          while (to < rows.length && rows[to]!.level > parent.level && !(rows[to]!.level === parent.level + 1 && rows[to]!.label.localeCompare(label) > 0)) to++;
          ghosts.push({ to, item: {
            id: path, kind: "note", level: parent.level + 1, label, title: path, parent: parent.id, detail: stemOf(file) !== label ? file : "",
            description: catalog.format(job.failed ? "files.deleting.stopped" : "files.deleting.mark"), deleting: job.failed ? "failed" : "pending",
            expanded: false, hasChildren: false, selected: false, current: false, pending: false, readOnly: true, draggable: false, droppable: false, editing: false,
          } });
        });
      }
      for (const g of ghosts.sort((a, b) => b.to - a.to)) items.splice(g.to, 0, g.item);
      // A new folder's name field shows in place, first in its folder.
      if (f.edit?.kind === "newFolder") {
        const parentRow = rows.find((r) => (r.kind === "root" ? r.path === f.edit!.parent : r.id === f.edit!.parent));
        const at = parentRow ? rows.indexOf(parentRow) + 1 : 0;
        items.splice(at, 0, {
          id: f.edit.id, kind: "folder", level: (parentRow?.level ?? 1) + 1, label: f.edit.value, description: "", title: "", parent: parentRow?.id ?? "",
          expanded: false, hasChildren: false, selected: false, current: false, pending: false, readOnly: false, draggable: false, droppable: false, editing: true,
        });
      }
      const count = f.selection.selected.filter((x) => !isRootRow(x)).length;
      const content = f.filter.trim()
        ? (f.collapsed.length ? visibleRows(s.workspace.tree, { expanded: new Set(f.expanded), collapsed: new Set() }, f.filter, f.sort) : rows).some(r => r.kind !== "root")
        : s.workspace.tree.roots.some(root => root.children.length > 0);
      const pin = ctx.describeItem("files.togglePin");
      return {
        source: whereFrom(s), shortcuts,
        open: true, pinned: f.pinned, docked: f.pinned && f.fits, width: f.width ?? 0, pinIcon: f.pinned ? "pinOff" : "pin", pinLabel: catalog.format(f.pinned ? "files.unpin" : "files.pin"), pinShortcut: (pin.shortcut as string | undefined) ?? "",
        pinCommit: s.commits.find((item) => item.target === "vm.files.pinned")?.phase ?? "rest",
        ...menuOf(s, rows),
        focusRequest: f.focusRequest, items, focusId: f.edit ? f.edit.id : f.selection.focus,
        editValue: f.edit?.value ?? "", editError: f.edit?.error ?? "",
        editLabel: catalog.format(f.edit?.kind === "newFolder" ? "files.folderName" : rows.find((r) => r.id === f.edit?.id)?.kind === "folder" ? "files.folderName" : "files.fileName"),
        filter: f.filter, empty: s.workspace.tree.roots.length > 0 && s.workspace.listing !== "loading" && s.workspace.listing !== "error" && !content,
        listingVisible: s.workspace.listing === "loading" && !s.workspace.listFailed && !s.workspace.tree.roots.length && s.tasks.findLast(t => t.target === "workspace.list")?.phase === "on",
        listFailed: s.workspace.listFailed === true || s.workspace.listing === "error",
        listRetrying: s.workspace.listFailed === true && s.workspace.listing === "loading",
        emptyText: f.filter.trim() ? catalog.format("files.noMatch", { query: f.filter.trim() }) : catalog.format("files.empty"),
        selectedCount: count, multi: count > 1, selectionText: catalog.format("files.selected", { count }),
        // The header's two buttons (D-123): New note shows the app's new-note shortcut it runs.
        newNote: { shortcut: "", ...ctx.describeItem("files.newNote"), ...(newNoteShortcut() ? { shortcut: newNoteShortcut() } : {}) },
        newFolder: { shortcut: "", ...ctx.describeItem("files.newFolder") },
        canMakePublic: canMake(s, "public"), canMakePrivate: canMake(s, "private"),
        // The header's sort button (D-175): Name or Last changed, the one in use checked.
        sortLabel: catalog.format("files.sortLabel", { order: catalog.format(`files.sort.${f.sort}`) }),
        sortMenu: [{ id: "sort", items: (["name", "changed"] as const).map((o) => ({ ...ctx.describeItem(`files.sort.${o}`), label: catalog.format(`files.sort.${o}`) })) }],
      };
    },
  });
  viewModels.register({
    id: "vm.opened",
    schema: {
      type: "object",
      properties: {
        items: { type: "array", items: TREE_ITEM },
        menu: { type: "array", items: { type: "object", properties: { id: { type: "string" }, items: { type: "array", items: ctx.itemSchema } } } },
      },
    },
    reads: ["ui.files.open", "ui.files.opened", "ui.files.filter", "ui.files.label", "workspace.tree", "note.path", "ui.share.listing", "ui.share.publication"],
    select: (s) => {
      const f = s.ui.files;
      if (!f.open || f.opened.length === 0) return { items: [], menu: [] };
      const query = f.filter.trim().toLocaleLowerCase();
      const hasTree = s.workspace.tree.roots.length > 0;
      const items = f.opened.flatMap((path) => {
        const found = findNode(s.workspace.tree, path);
        if (found && found.node.kind !== "note") return [];
        if (!found && hasTree && path !== s.note.path) return [];
        const label = found ? labelOfNode(found.node, f.label) : path.split(/[\\/:]/).at(-1) ?? path;
        if (query && ![label, found ? hoverOfNode(found.node, f.label) : ""].some((t) => t.toLocaleLowerCase().includes(query))) return [];
        return [{
          id: path, kind: "note", level: 1, label, title: (found && hoverOfNode(found.node, f.label)) || path,
          current: path === s.note.path,
          description: "", detail: "", parent: "",
          expanded: false, hasChildren: false, selected: false,
          pending: false, readOnly: false, draggable: false, droppable: false, editing: false, pinned: false,
          ...(found ? siteMarksOf(s, path, catalog) : {}),
        }];
      });
      const menu = items.length > 0
        ? [{ id: "opened", items: [{ ...ctx.describeItem("files.closeAllOpened"), label: catalog.format("files.opened.closeAll") }] }]
        : [];
      return { items, menu };
    },
  });
  viewModels.register({
    id: "vm.switcher",
    schema: {
      type: "object",
      properties: { open: { type: "boolean" }, items: { type: "array", items: TREE_ITEM }, activeId: { type: "string" }, rail: { type: "array", items: TREE_ITEM }, railShown: { type: "boolean" }, menu: { type: "array", items: { type: "object", properties: { id: { type: "string" }, items: { type: "array", items: ctx.itemSchema } } } }, menuLabel: { type: "string" }, menuFor: { type: "string" } },
    },
    reads: ["ui.files.switcher", "ui.files.opened", "ui.files.open", "ui.files.pinned", "ui.files.fits", "ui.files.selection", "ui.files.pins", "ui.files.expanded", "ui.files.collapsed", "ui.files.label", "commits", "workspace.tree", "note.path", "ui.share.listing", "ui.share.publication"],
    select: (s) => {
      const sw = s.ui.files.switcher;
      const itemOf = (path: string, current: boolean) => {
        const found = findNode(s.workspace.tree, path);
        // D-444: the same name as the note's Opened files tab, by the Files label setting.
        const label = found ? labelOfNode(found.node, s.ui.files.label) : stemOf(path.split(/[\\/:]/).at(-1) ?? path);
        return {
          id: path, kind: "note", level: 1, label, title: (found && hoverOfNode(found.node, s.ui.files.label)) || path,
          current,
          description: "", detail: "", parent: "",
          expanded: false, hasChildren: false, selected: false,
          pending: false, readOnly: false, draggable: false, droppable: false, editing: false, pinned: false,
          ...(found ? siteMarksOf(s, path, catalog) : {}),
        };
      };
      // The rail and the hover card: the tabs in panel order, the open note current. Hidden while Files is docked (pinned).
      const f = s.ui.files;
      const rail = f.opened.filter((p) => tabShown(s, p)).map((p) => itemOf(p, p === s.note.path));
      const railShown = rail.length >= 2 && !(f.pinned && f.fits && f.open);
      // A row's right-click: the Files row menu of the selected file (vm.files.menu's, built the same way).
      const focus = f.selection.focus;
      const rowMenu = railShown || sw.open ? menuOf(s, rowsOf(s)) : { menu: [], menuLabel: "" };
      const menus = { ...rowMenu, menuFor: rowMenu.menu.length ? focus : "" };
      if (!sw.open) return { open: false, items: [], activeId: "", rail, railShown, ...menus };
      const items = sw.order.map((path) => itemOf(path, path === s.note.path));
      return { open: true, items, activeId: sw.order[sw.active] ?? "", rail, railShown, ...menus };
    },
  });
  viewModels.register({
    id: "vm.move",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" }, title: { type: "string" }, query: { type: "string" }, activeId: { type: "string" }, focus: { type: "number" }, summary: { type: "string" },
        items: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, description: { type: "string" }, icon: { type: "string" }, disabled: { type: "boolean" } } } },
      },
    },
    setters: { query: "move.setQuery" },
    reads: ["ui.files.move", "workspace.tree"],
    select: (s) => {
      const m = s.ui.files.move;
      if (!m.open) return { open: false, title: "", query: "", activeId: "", focus: m.focus, summary: "", items: [] };
      const items = moveList(s);
      const restoring = m.restore ? s.ui.files.recent.notes?.find((n) => n.id === m.restore) : undefined;
      const saving = m.save ? s.ui.files.recovered.drafts?.find((d) => d.id === m.save) : undefined;
      const what = restoring ? catalog.format("files.quoted", { name: restoring.title }) : saving ? draftName(saving) : whatOf(m.paths);
      return {
        open: true, title: catalog.format(restoring ? "move.restoreTitle" : saving ? "recovered.saveTitle" : "move.title", { what }), query: m.query, activeId: m.activeId, focus: m.focus, items,
        summary: items.length ? catalog.format("move.count", { count: items.length }) : catalog.format("move.none"),
      };
    },
  });
  viewModels.register({
    id: "vm.confirm",
    schema: { type: "object", properties: {
      open: { type: "boolean" }, title: { type: "string" }, message: { type: "string" }, confirmLabel: { type: "string" }, danger: { type: "boolean" },
      icon: { type: "string" }, tone: { type: "string" }, shared: { type: "boolean" }, sharedText: { type: "string" }, published: { type: "boolean" }, publishedText: { type: "string" },
    } },
    reads: ["ui.files.confirm", "workspace.tree"],
    select: (s) => {
      const c = s.ui.files.confirm;
      const none = { shared: false, sharedText: "", published: false, publishedText: "" };
      if (!c) return { open: false, title: "", message: "", confirmLabel: "", danger: false, icon: "delete", tone: "danger", ...none };
      if (c.kind === "discard") {
        // A discarded draft can't come back: said before it goes (D-221).
        return {
          open: true, title: catalog.format("recovered.confirm.title"), danger: true, icon: "delete", tone: "danger", ...none,
          message: catalog.format("recovered.confirm.message", { what: c.name, chars: c.chars }), confirmLabel: catalog.format("recovered.confirm.action"),
        };
      }
      if (c.kind === "visibility") {
        // Making something public says who will read it; making it private says what it can't undo (Files and sharing → Changing visibility).
        const key = c.to === "public" ? "files.confirmPublic" : "files.confirmPrivate";
        return { open: true, title: catalog.format(`${key}.title`), message: catalog.format(`${key}.message`, { what: c.name }), confirmLabel: catalog.format(`${key}.action`), danger: false,
          icon: c.to === "public" ? "globe" : "lock", tone: "accent", ...none };
      }
      // D-428: what goes with it, in plain words: its link, its web page, or both.
      const one = c.paths.length === 1 && c.notes <= 1;
      const shared = Boolean(c.shared), published = Boolean(c.published);
      return {
        open: true, title: catalog.format("files.confirm.title", { what: c.name }), danger: true, icon: "delete", tone: "danger",
        message: catalog.format("files.confirm.message", { what: c.name, notes: c.notes }),
        confirmLabel: catalog.format(published ? "files.confirm.unpublish" : "files.confirm.delete", { notes: c.notes }),
        shared, sharedText: shared ? catalog.format(one ? "files.confirm.shared" : "files.confirm.sharedMany") : "",
        published, publishedText: published ? catalog.format(one ? "files.confirm.published" : "files.confirm.publishedMany") : "",
      };
    },
  });
  // The deleting row's card (D-428): the steps of the row it's showing for, its elapsed time, and Retry.
  viewModels.register({
    id: "vm.deleting",
    schema: { type: "object", properties: {
      title: { type: "string" }, cardLabel: { type: "string" }, summary: { type: "string" }, icon: { type: "string" }, tone: { type: "string" },
      line: { type: "string" }, still: { type: "string" }, failed: { type: "boolean" }, busy: { type: "boolean" }, problem: { type: "string" }, canAnyway: { type: "boolean" }, anywayWarning: { type: "string" },
      steps: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, icon: { type: "string" }, tone: { type: "string" }, busy: { type: "boolean" }, state: { type: "string" }, stateLabel: { type: "string" } } } },
    } },
    // The tracker's tasks tick every second while a delete runs, which moves the elapsed clock.
    reads: ["ui.files.deleting", "ui.files.deleteCard", "tasks"],
    select: (s) => {
      const jobs = s.ui.files.deleting ?? [];
      const job = jobs.find((j) => j.id === s.ui.files.deleteCard) ?? jobs.find((j) => j.failed) ?? jobs[0];
      return deleteCardView(job, catalog, Date.now());
    },
  });

  // Recently deleted in the Files sheet: its footer, and the list that opens in place (Files → Deleting and restoring).
  const DELETED_NOTE = { type: "object" as const, properties: {
    id: { type: "string" as const }, title: { type: "string" as const }, description: { type: "string" as const },
    excerpt: { type: "string" as const }, excerptMuted: { type: "boolean" as const }, preview: { type: "string" as const },
    menuLabel: { type: "string" as const }, previewLabel: { type: "string" as const },
  } };
  const MENU_SECTIONS = { type: "array" as const, items: { type: "object" as const, properties: { id: { type: "string" as const }, items: { type: "array" as const, items: ctx.itemSchema } } } };
  const dayLabel = (at: number, today: Date) => {
    const d = new Date(at);
    const days = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86_400_000);
    return days === 0 ? catalog.format("deleted.today") : days === 1 ? catalog.format("deleted.yesterday") : catalog.format("deleted.day", { at });
  };
  viewModels.register({
    id: "vm.deleted",
    schema: {
      type: "object",
      properties: {
        available: { type: "boolean" }, open: { type: "boolean" }, loading: { type: "boolean" }, footer: { type: "string" }, footerIcon: { type: "string", enum: ["history", "folder"] }, focus: { type: "number" },
        closed: { type: "boolean" },
        groups: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, notes: { type: "array", items: DELETED_NOTE } } } },
        empty: { type: "boolean" }, failed: { type: "boolean" }, retrying: { type: "boolean" }, status: { type: "string" },
        menu: MENU_SECTIONS,
      },
    },
    reads: ["ui.files.recent", "ui.files.recovered", "ui.files.open", "sync.git", "workspace.access", "workspace.tree", "tasks"],
    select: (s) => {
      const r = s.ui.files.recent;
      const available = s.ui.files.open && canRestore(s);
      const count = r.notes?.length;
      const footer = available ? catalog.format(count === undefined ? "deleted.footer" : "deleted.footerCount", { count: count ?? 0 }) : "";
      // `closed`: the tree shows, neither Recently deleted nor Recovered in its place.
      const tree = !s.ui.files.recovered.open;
      if (!available || !r.open) return { available, open: false, closed: tree, loading: false, failed: false, retrying: false, footer, footerIcon: "history", focus: r.focus, groups: [], empty: false, status: "", menu: [] };
      const now = new Date();
      // Each row's ⋯ menu, and its right-click (D-440): Open, Restore, Restore to….
      const menu = [{ id: "deleted", items: ["files.openDeleted", "files.restore", "files.restoreTo"].map((id) => ({ ...ctx.describeItem(id), shortcut: "" })) }];
      const groups = groupByDay(r.notes ?? []).map((g) => ({
        id: g.day, label: dayLabel(g.at, now),
        notes: g.notes.map((n) => {
          const empty = n.excerpt === "";
          return {
            id: n.id, title: n.title,
            description: n.folder ? catalog.format("deleted.where", { root: catalog.format(`files.root.${n.root}`), folder: n.folder, at: n.deletedAt })
              : catalog.format("deleted.whereRoot", { root: catalog.format(`files.root.${n.root}`), at: n.deletedAt }),
            excerpt: empty ? catalog.format("deleted.emptyNote") : n.excerpt ?? "",
            excerptMuted: empty,
            preview: empty ? catalog.format("deleted.emptyNote") : n.excerpt ?? "",
            menuLabel: catalog.format("deleted.actions", { title: n.title }),
            previewLabel: catalog.format("deleted.preview", { title: n.title }),
          };
        }),
      }));
      return {
        // Back to the tree from the list (D-189): the footer says where it goes.
        available, open: true, closed: false,
        loading: r.loading && !r.notes && !r.failed && s.tasks.findLast(t => t.target === "history.deleted")?.phase === "on",
        failed: r.failed === true, retrying: r.failed === true && r.loading,
        footer: catalog.format("deleted.browseFiles"), footerIcon: "folder", focus: r.focus, groups,
        empty: r.notes !== undefined && !r.loading && !r.failed && !groups.length,
        status: r.failed ? "" : r.loading ? catalog.format("deleted.loading") : count ? catalog.format("deleted.count", { count }) : "",
        menu,
      };
    },
  });

  // A deleted note open read-only in the writing window (D-440): its one banner, with Restore and, in its menu, Restore to….
  viewModels.register({
    id: "vm.deletedNote",
    schema: { type: "object", properties: { open: { type: "boolean" }, id: { type: "string" }, canRestore: { type: "boolean" }, menu: MENU_SECTIONS } },
    reads: ["note.path", "note.status", "sync.git", "workspace.access"],
    select: (s) => {
      const id = deletedIdOf(s.note.path);
      const open = id !== undefined && s.note.status === "ready";
      return {
        open, id: id ?? "", canRestore: open && canRestore(s),
        menu: open ? [{ id: "deletedNote", items: [{ ...ctx.describeItem("files.restoreTo"), shortcut: "" }] }] : [],
      };
    },
  });

  // Recovered in the Files sheet (QLT-06, D-221): its footer, the list in place of the tree, and a draft open read-only.
  const draftDetail = (d: RecoveredDraft) => catalog.format("recovered.detail", {
    where: d.where ? catalog.format("files.quoted", { name: d.where }) : catalog.format("recovered.top"), at: d.at, chars: d.chars,
  });
  const NO_DRAFT = { id: "", title: "", detail: "", until: "", blocks: [] as { id: string; text: string; changed: boolean }[], loading: false, ready: false };
  viewModels.register({
    id: "vm.recovered",
    schema: {
      type: "object",
      properties: {
        available: { type: "boolean" }, open: { type: "boolean" }, listing: { type: "boolean" }, viewing: { type: "boolean" }, loading: { type: "boolean" },
        footer: { type: "string" }, footerIcon: { type: "string", enum: ["document", "folder"] }, status: { type: "string" },
        drafts: { type: "array", items: { type: "object", properties: { id: { type: "string" }, title: { type: "string" }, detail: { type: "string" }, until: { type: "string" }, focus: { type: "boolean" } } } },
        draft: {
          type: "object",
          properties: {
            id: { type: "string" }, title: { type: "string" }, detail: { type: "string" }, until: { type: "string" }, loading: { type: "boolean" }, ready: { type: "boolean" },
            blocks: { type: "array", items: { type: "object", properties: { id: { type: "string" }, text: { type: "string" }, changed: { type: "boolean" } } } },
          },
        },
      },
    },
    reads: ["ui.files.recovered", "ui.files.open"],
    select: (s) => {
      const r = s.ui.files.recovered;
      const count = r.drafts?.length ?? 0;
      // Only on the desktop, and only while there are some (D-190): never an empty Recovered.
      const available = Boolean(rec) && s.ui.files.open && (count > 0 || r.open);
      const footer = !available ? "" : r.open ? catalog.format("deleted.browseFiles") : catalog.format("recovered.footer", { count });
      const base = { available, open: available && r.open, footer, footerIcon: r.open ? "folder" : "document", loading: false, status: "", drafts: [] as unknown[], draft: NO_DRAFT };
      if (!base.open) return { ...base, listing: false, viewing: false };
      const viewed = r.viewing ? r.drafts?.find((d) => d.id === r.viewing!.id) : undefined;
      if (viewed) {
        const text = r.viewing!.text;
        return {
          ...base, listing: false, viewing: true,
          draft: {
            id: viewed.id, title: viewed.title || catalog.format("recovered.untitled"), detail: draftDetail(viewed), until: catalog.format("recovered.until", { until: viewed.until }),
            loading: text === undefined, ready: text !== undefined, blocks: text === undefined ? [] : blocksOf(withoutNoteId(text)).map((b, i) => ({ id: String(i), text: b, changed: false })),
          },
        };
      }
      const back = r.drafts?.some((d) => d.id === r.back) ? r.back : r.drafts?.[0]?.id;
      return {
        ...base, listing: true, viewing: false, loading: r.loading,
        status: r.loading ? catalog.format("deleted.loading") : catalog.format("recovered.count", { count }),
        drafts: (r.drafts ?? []).map((d) => ({
          id: d.id, title: d.title || catalog.format("recovered.untitled"), detail: draftDetail(d), until: catalog.format("recovered.until", { until: d.until }), focus: d.id === back,
        })),
      };
    },
  });

  return {
    /** Lists Recovered again: after launch has sorted the last session's drafts, and after one goes (D-221). */
    restoreShortcuts(pins: readonly string[] = [], visits: readonly string[] = []): void {
      setFiles(() => ({ pins, visits }));
    },
    /** At entry: the session's tabs in their order (D-420); from now on, changes to them are saved. */
    restoreOpened(opened: readonly string[]): void {
      setFiles(() => ({ opened: [...opened] }));
      sessionSaved = files().opened;
    },
    canCreateIn: validNewFolder,
    listRecovered,
    /** At launch: the order chosen on this device (D-175). */
    restoreSort(sort: unknown): void {
      if (sort === "changed") setFiles(() => ({ sort: "changed" }));
    },
    restoreLabel(label: unknown): void {
      if (label === "name") setFiles(() => ({ label: "name" }));
    },
    /** At launch: a panel docked on this device opens, without taking the caret, at its width (D-161, D-187). */
    restorePinned(pinned: boolean | undefined, width?: number): void {
      if (typeof width === "number" && Number.isFinite(width) && width > 0) setFiles(() => ({ width: Math.round(width) }));
      if (!pinned || !ws) return;
      setFiles(() => ({ pinned: true }));
      reveal(undefined, false);
    },
    /** Where note.new puts a note while the panel is open, and closes it (Files → Creating). Undefined otherwise. */
    newNoteFolder(): string | undefined {
      const s = store.state;
      if (!s.ui.files.open) return undefined;
      const folder = targetFolder(tree(), rowsOf(s), s.ui.files.selection.focus, s.note.path);
      dismiss();
      return folder;
    },
    /** A note the app is about to write shows in the tree first (PRF-09). */
    created(path: string): void {
      setTree(applyChanges(tree(), [{ path, kind: "note", exists: true }]));
    },
    joinPath,
  };
}
