import { Store } from "./store.ts";
import { CommandRegistry, chordsFor, formatChord, KEY_LAYERS, type Binding } from "./commands.ts";
import { BUILT_IN_THEMES, CONTENT_FONTS, DEFAULT_THEMES, FOCUS_DIM, LINE_HEIGHT, MEASURE, PARAGRAPH_SPACINGS, UI_SCALES, onSteps, themeById, type ContentFont, type ParagraphSpacing } from "./themes.ts";
import { cheatSheet, displayPlatform, EDITOR_COMMANDS, NATIVE_KEYS, type CheatSheetLayer, type CheatSheetPlatform } from "./keymap.ts";
import { ViewModelRegistry } from "./view-models.ts";
import { MessageCatalog, type Messages } from "./messages.ts";
import { opErrorCode, type PlatformBridge, type AppStateFile, type Compositing, type RepoId } from "./bridge.ts";
import { registerBrowserFeatures, PICKER_CLOSED, UNLOCK_CLOSED, NO_INSTANCE, type PickerState, type UnlockState, type InstanceState } from "./browser.ts";
import { deletedIdOf, isReadOnlyPath, sourceOf } from "./notes.ts";
import { atOrUnder } from "./journal.ts";
import { registerWorkspaceFeatures, noteReadOnly, NO_WORKSPACE, type WorkspaceState, type WorkspaceFormatOptions } from "./workspace-app.ts";
import type { Platform } from "./commands.ts";
import { waits } from "@focus-notes/tokens";
import { NotificationQueue, type NotificationOptions } from "./notifications.ts";
import { CommitTracker, TaskTracker, busyProps, type Clock, type TaskView, type CommitView } from "./tasks.ts";
import { registerFormatting, FORMAT_CLOSED, type FormatState } from "./format.ts";
import { registerFiles, FILES_CLOSED, type FilesState } from "./files-app.ts";
import { planSessionRestore, type SessionProbe } from "./session-restore.ts";
import { dirOf, joinPath, newNoteFolder } from "./workspace.ts";
import { registerImport, IMPORT_CLOSED, type ImportState } from "./import-app.ts";
import { registerPublicLink } from "./public-link-app.ts";
import { appStateOfSettings, parseSettings, settingsFileOf, splitAppState, type SettingsFile } from "./settings.ts";
import { registerRepoBackup, repoBackupView, REPO_IDS, type RepoBackupState } from "./repo-backup.ts";
import { registerSync, NO_SYNC, SyncFailed, saveStateOf, syncProblemAction, type SyncState } from "./sync-app.ts";
import { registerSetup, NO_SETUP, type SetupState } from "./setup-app.ts";
import { registerFirstRun, FIRST_RUN_INACTIVE, NO_ACCOUNT, type FirstRunState, type AccountState } from "./first-run-app.ts";
import { registerRecover, RECOVER_CLOSED, type RecoverState } from "./recover-app.ts";
import { registerRecoveryAlert, RECOVERY_ALERT_INITIAL, type RecoveryAlertAppState } from "./recovery-alert-app.ts";
import { recoveryAlertView } from "./recovery-alert.ts";
import { registerConflicts, CONFLICT_CLOSED, type ConflictState } from "./conflict-app.ts";
import { registerDrafts } from "./drafts-app.ts";
import { registerNoteHistory, HISTORY_CLOSED, type HistoryState } from "./note-history-app.ts";
import { registerDeepLinks } from "./deep-link-app.ts";
import { registerAgents, AGENTS_IDLE, type AgentsState } from "./agents-app.ts";
import { registerKeybindings, KEYBINDINGS_NONE, type KeybindingsState } from "./keybindings-app.ts";
import { registerToolbarCustomize, TOOLBAR_CUSTOMIZE_CLOSED, validPinned, type ToolbarCustomizeState } from "./toolbar-customize.ts";
import { registerHeld, HELD_CLOSED, type HeldUiState } from "./held-app.ts";
import { registerPrint, PRINT_CLOSED, type PrintUiState } from "./print-app.ts";
import { registerSettings, SETTINGS_CLOSED, type SettingsState } from "./settings-app.ts";
import { registerProject } from "./project-app.ts";
import { registerProjectIntro } from "./project-intro-app.ts";
import { githubReferenceUrl } from "./github-links.ts";
import { registerProjectOpen } from "./project-open-app.ts";
import { registerProjectDelete } from "./project-delete-app.ts";
import { registerProjectNew } from "./project-new-app.ts";
import { FEEDBACK_CLOSED, registerFeedback, type FeedbackState } from "./feedback-app.ts";
import { registerAi } from "./ai-app.ts";
import { registerShareManage, shareEntryAvailable, sharingAvailable, SHARE_MANAGE_CLOSED, type ShareManageState } from "./share-manage.ts";
import { registerItemShare } from "./share-item.ts";
import { registerShareProgressView } from "./share-progress.ts";
import { registerSharingSettings } from "./sharing-settings.ts";
import { registerShareDetails, SHARE_DETAILS_COMMAND } from "./share-details.ts";
import { registerSharingPeople } from "./sharing-people.ts";
import { registerSharingPreview } from "./sharing-preview.ts";
import { registerPublishLive } from "./publish-live.ts";
import { registerSiteAppearance } from "./site-appearance.ts";
import { PUBLISH_STATUS_COMMAND, PUBLISH_STATUS_TITLE } from "./publish-status.ts";
import { registerWindow, initialWindow, type WindowState } from "./window-app.ts";
import { registerTextMenu, TEXT_MENU_CLOSED, type TextMenuState } from "./text-menu-app.ts";
import { registerMenuBar } from "./menu-bar.ts";
import { WarmUp } from "./warmup.ts";
import { registerSpotlight, SPOTLIGHT_CLOSED, type SpotlightState } from "./spotlight-app.ts";
import { registerFindAll, FIND_ALL_CLOSED, type FindAllState, type FindJump } from "./find-all-app.ts";
import type { SearchService } from "./search/feed.ts";
import { registerThemeManager, THEME_MANAGER_CLOSED, kindOf, projectAppearance, rootTheme, type Appearance, type ThemeManagerState } from "./theme-manager-app.ts";
import { customThemesOf, isCustomId } from "./custom-themes.ts";
import { headingCount } from "./outline.ts";
import { registerImages, IMAGES_CLOSED, type ImagesState } from "./images-app.ts";
import { HELP_URL, helpUrl, syncHelp } from "./site.ts";

export type SaveState = "saved" | "saving" | "unsaved" | "error";
export type Scheme = "light" | "dark";

export interface AppState {
  note: {
    path?: string;
    /** Changes whenever a different note is loaded, so the editor resets only then. */
    key: string;
    initialMarkdown: string;
    markdown: string;
    status: "loading" | "ready" | "error";
    saveState: SaveState;
  };
  /** Appearance and the reading settings (THM-08, THM-03, Theme manager → Reading). */
  appearance: Appearance;
  focusMode: boolean;
  /** The document minimap's card docked on the right, on this device (D-186, D-187). */
  outlinePinned: boolean;
  /** Printed pages carry their number and the count, on this device (D-231). */
  printPageNumbers: boolean;
  /** Its docked width in px, as resized; undefined: the token's default (D-187). */
  outlineWidth?: number;
  /** The toolbar's actions, in order: at most six (UI-08, D-170). */
  toolbarPinned: string[];
  /** keybindings.json as applied (KEY-07, D-170). */
  keybindings: KeybindingsState;
  /** How the window is composited, as the shell reports it (D-121): in software the note's edges fade without the blur. */
  compositing: Compositing;
  ui: {
    images: ImagesState;
    toolbarOpen: boolean;
    /** The keyboard shortcut cheat sheet (IA-VIEW-SHORTCUTS). */
    shortcuts: { open: boolean; query: string; layer: CheatSheetLayer; platform: CheatSheetPlatform };
    /** The find bar (IA-CMP-FINDBAR, FND-01, FND-02). */
    find: FindState;
    /** Find in all notes (FND-04): its side sheet, query, and results. */
    findAll: FindAllState;
    /** Outcomes ordered by priority; the first three are visible and the rest wait. */
    toasts: ToastState[];
    toastFocusId?: number;
    /** Bumped to move focus to the newest toast's action (F6). */
    toastFocus: number;
    /** Open… for notes the shell keeps itself (the web app). */
    picker: PickerState;
    /** Unlock private notes (PKG-10). */
    unlock: UnlockState;
    /** Use this app for yourself (DST-01). */
    aboutOpen: boolean;
    /** The formatting toolbar, link editor, and link hover card (EDT-12, EDT-13). */
    format: FormatState;
    /** The Files panel, Move to…, and its confirmations: deleting, and changing who can see notes (IA-VIEW-FILES). */
    files: FilesState;
    /** Import notes on the desktop: where a chosen bundle's notes go (FRE-10). */
    importNotes: ImportState;
    /** The conflict resolver (FIL-12, IA-CMP-CONFLICT). */
    conflict: ConflictState;
    /** Customize toolbar (UI-08, D-170). */
    toolbarCustomize: ToolbarCustomizeState;
    /** Note history (FIL-13, IA-VIEW-HISTORY): the open note's versions from Git. */
    history: HistoryState;
    /** A new public note held out of Git until the writer answers (D-158): its pill and its question. */
    held: HeldUiState;
    /** Settings → Agents (WP-7.4, D-166). */
    agents: AgentsState;
    /** Settings (IA-VIEW-SETTINGS): Account and Workspace, with signing out and removing the workspace (FRE-07). */
    settings: SettingsState;
    /** Send feedback (IA-VIEW-FEEDBACK, D-203): the draft, in memory only. */
    feedback: FeedbackState;
    /** Settings → Sharing and its dialogs: audiences made, changed, and withdrawn (WP-5.3). */
    share: ShareManageState;
    /** Spotlight (IA-VIEW-SPOTLIGHT): search and act. */
    spotlight: SpotlightState;
    /** The theme manager (IA-VIEW-THEME, THM-07). */
    theme: ThemeManagerState;
    /** The note laid out for paper while the system's print dialog is open (SHR-12, D-230). */
    print: PrintUiState;
  };
  /** Synced settings (PRV-03): no private repository to sync through, or syncing off or on. */
  settingsSync: "unavailable" | "off" | "on";
  /** The instance this web app was deployed with, read-only (PKG-08, PKG-10). */
  instance: InstanceState;
  /** The workspace: its tree of notes and folders, and whether this app may write it (DST-05). */
  workspace: WorkspaceState;
  /** Save and sync with Git: whether there's a repository, and the problem to show if any (EDT-11). */
  sync: SyncState;
  /** What waits for backup in each section's repository (FIL-14, D-191). */
  repoBackup: RepoBackupState;
  /** Set up my instance: the latest report from the shell's setup (FRE-08). */
  setup: SetupState;
  /** The desktop's first run (FRE-01): the step it's at and what it found. */
  firstRun: FirstRunState;
  /** The GitHub account Git is signed in to on the desktop, for the account pill (UI-12). */
  account: AccountState;
  /** The notes folder is missing at start: the recovery view and the way back under way (FRE-11, FRE-12, D-212). */
  recover: RecoverState;
  /** Account and sync recovery alert while writing carries on (FRE-13, G5.4, D-213). */
  recoveryAlert: RecoveryAlertAppState;
  /** The app-built window on Windows and Linux, as the shell reports it (DSK-03, D-14). Native elsewhere. */
  window: WindowState;
  /** The right-click menu in text the app draws on Windows and Linux (D-204, EDT-14). */
  textMenu: TextMenuState;
  /** Waits a person started (PRF-08). */
  tasks: TaskView[];
  commits: CommitView[];
  /** The latest polite announcement for screen readers; `n` makes repeats announce again. */
  announcement: { text: string; n: number };
}

export interface FindState {
  open: boolean;
  replaceOpen: boolean;
  query: string;
  replace: string;
  caseSensitive: boolean;
  wholeWord: boolean;
  regex: boolean;
  /** Find in selection (FND-03): search only the scope the editor took as the bar opened. */
  inSelection: boolean;
  /** The editor has a scope: text was selected as the bar opened. */
  scoped: boolean;
  count: number;
  current: number;
  invalid: boolean;
  /** A short notice for the live region: "Wrapped to top", "Replaced 12 matches". */
  notice: string;
  /** Bumped to move focus into the find field (or the replace field). */
  focusFind: number;
  focusReplace: number;
}
const FIND_CLOSED: FindState = {
  open: false, replaceOpen: false, query: "", replace: "", caseSensitive: false, wholeWord: false, regex: false, inSelection: false, scoped: false,
  count: 0, current: 0, invalid: false, notice: "", focusFind: 0, focusReplace: 0,
};

export interface ToastState {
  id: number;
  message: string;
  tone: "info" | "error" | "success" | "warning" | "progress";
  /** A command the toast offers ([Undo], [Retry], [Resolve]), its label, and its arguments. */
  action?: { command: string; label: string; args?: Record<string, unknown> };
  paused: boolean;
  sticky?: boolean;
  pending?: boolean;
  count?: number;
  subject?: string;
}

export const SAVE_DELAY_MS = 400;
/**
 * PRF-03's measures, on the User Timing timeline: opening a note, from the request to the first
 * frame that shows it with the caret ready, and each write's end, which a journey compares with the
 * last keystroke. Best effort: hosts without the API skip them.
 */
export const OPEN_MEASURE = "fn:note.open";
export const SAVED_MARK = "fn:note.saved";
const timing = {
  mark(name: string): number | undefined {
    try {
      return performance.mark(name).startTime;
    } catch {
      return undefined;
    }
  },
  measure(name: string, start: number): void {
    try {
      performance.measure(name, { start, end: performance.now() });
    } catch {
      // Not every host has the User Timing API.
    }
  },
};
/** After the next frame is painted (two animation frames), or at once where there are no frames. */
const afterPaint = (fn: () => void) => {
  const raf = (globalThis as { requestAnimationFrame?: (cb: () => void) => number }).requestAnimationFrame;
  if (raf) raf(() => raf(fn));
  else fn();
};
/**
 * The longest the text the editor hands over waits to be kept (QLT-03) in the recovery journal (the
 * desktop). The editor hands text over at most 0.25 s after it changed, so a key typed is kept within
 * 0.4 s and a crash loses at most about a second of typing even on a busy computer (DEF-14, D-152).
 * The wait is from the text's arrival, never from the last write, so a handover just after one isn't
 * held back a whole interval.
 */
export const JOURNAL_INTERVAL_MS = 150;
/**
 * Without a journal (the browser), typing that never pauses saves the note itself at most this long
 * after the text arrives, so it's kept within half a second there.
 */
export const UNJOURNALED_SAVE_MS = 250;
/** The editor action that asks the editor to hand over text it hasn't sent yet (the runtime's flush). */
export const FLUSH_EDITOR = "note.flush";
/** Note text sizes in px (THM-06). */
export const FONT_STEPS = [14, 15, 16, 17, 18, 20, 22, 24, 28, 32] as const;
export const DEFAULT_FONT_SIZE = 16;

/** The six default toolbar actions, in order (UI-07, D-18). */
export const DEFAULT_TOOLBAR = ["note.new", "note.open", "spotlight.open", "note.save", "focus.toggle", "appearance.toggle"] as const;
/** A ⋯ menu entry: a command, or a submenu of commands. */
export type MenuEntry = string | { submenu: string; label: string; items: string[] };
/** The ⋯ menu groups available so far (Main UI → The ⋯ menu). */
export const MORE_MENU: { id: string; label: string; items: MenuEntry[] }[] = [
  {
    id: "view", label: "menu.view",
    items: ["font.smaller", "font.larger", "font.reset", { submenu: "font.content", label: "menu.contentFont", items: CONTENT_FONTS.map((f) => `font.content.${f}`) }, "window.fullScreen", "files.togglePin", "outline.togglePin"],
  },
  {
    id: "theme", label: "menu.theme",
    items: [
      "theme.manager.open",
      "appearance.system", "appearance.light", "appearance.dark",
      { submenu: "theme.light", label: "menu.lightTheme", items: BUILT_IN_THEMES.filter((t) => t.kind === "light").map((t) => `theme.light.${t.id}`) },
      { submenu: "theme.dark", label: "menu.darkTheme", items: BUILT_IN_THEMES.filter((t) => t.kind === "dark").map((t) => `theme.dark.${t.id}`) },
    ],
  },
  { id: "edit", label: "menu.edit", items: ["table.insert", "image.insert", "find.open", "find.replace", "find.allNotes"] },
  { id: "note", label: "menu.note", items: ["note.share", "note.shareDetails", "note.publishStatus", "note.publish", "note.unpublish", "note.copyPublicLink", "history.open", "note.print", "print.pageNumbers"] },
  // Settings is available only where there's a GitHub account to manage (the desktop, FRE-07).
  { id: "app", label: "menu.app", items: ["settings.open", "feedback.open", "toolbar.customize", "shortcuts.open", "help.open"] },
];
export interface App {
  store: Store<AppState>;
  commands: CommandRegistry<AppState>;
  viewModels: ViewModelRegistry<AppState>;
  messages: MessageCatalog;
  bridge: PlatformBridge;
  start(): Promise<void>;
  /** Writes any pending or failed change now. Resolves to false if the note couldn't be saved. */
  flush(): Promise<boolean>;
  /** Editor commands are delivered to the editor surface through this, some with arguments (a link's address). */
  onEditorAction(listener: (id: string, args?: Record<string, unknown>) => void): () => void;
  /** Resolves when no wait is running or showing (PRF-08), so tests never race a save. */
  idle(): Promise<void>;
  /** The page saw a key press that could be a menu bar item's key (DSK-05): that press isn't run again by the menu. */
  keySeen(): void;
  /** The warm-up after start (PRF-10): shells and later features add the work it does. */
  warmUp: WarmUp;
  /** The search index, once the shell has started it (`startSearch`, D-107): Spotlight and Find in all notes ask it. */
  useSearch(service: SearchService): void;
}

export const resolvedScheme = (s: AppState): Scheme =>
  s.appearance.mode === "system" ? s.appearance.system : s.appearance.mode;
/** The theme showing now: the chosen light or dark theme for the resolved scheme (THM-08). */
export const resolvedTheme = (s: AppState): string =>
  resolvedScheme(s) === "dark" ? s.appearance.darkTheme : s.appearance.lightTheme;

export interface AppOptions {
  /** The shell's resolved boot appearance, kept until stored settings are loaded (DSK-09). */
  initialAppearance?: { scheme: Scheme; theme: string };
  /** A clock for the task tracker and toasts; tests pass a fake one. */
  clock?: Clock;
  /** The workspace format and its migrations; tests pass their own (DST-05). */
  workspaceFormat?: WorkspaceFormatOptions;
  /** HTML as Markdown, for Import files (FIL-15): the editor's paste pipeline, which core can't import. */
  htmlToMarkdown?: (html: string) => string;
}

export function createApp(bridge: PlatformBridge, messages: Messages, locale = "en", options: AppOptions = {}): App {
  const store = new Store<AppState>({
    note: { key: "none", initialMarkdown: "", markdown: "", status: "loading", saveState: "saved" },
    appearance: {
      mode: options.initialAppearance?.scheme ?? "system", system: bridge.systemScheme(), fontSize: DEFAULT_FONT_SIZE,
      lightTheme: options.initialAppearance?.scheme === "light" ? options.initialAppearance.theme : DEFAULT_THEMES.light,
      darkTheme: options.initialAppearance?.scheme === "dark" ? options.initialAppearance.theme : DEFAULT_THEMES.dark,
      contentFont: "mono", uiScale: 1,
      lineHeight: LINE_HEIGHT.default, measure: MEASURE.default, paragraphSpacing: "comfortable",
    },
    focusMode: false,
    outlinePinned: false,
    printPageNumbers: false,
    toolbarPinned: [...DEFAULT_TOOLBAR],
    keybindings: KEYBINDINGS_NONE,
    compositing: bridge.compositing?.initial === "software" ? "software" : "gpu",
    ui: { images: IMAGES_CLOSED, toolbarOpen: false, shortcuts: { open: false, query: "", layer: "all", platform: bridge.platform === "macos" ? "mac" : "pc" }, find: FIND_CLOSED, findAll: FIND_ALL_CLOSED, toasts: [], toastFocus: 0, picker: PICKER_CLOSED, unlock: UNLOCK_CLOSED, aboutOpen: false, format: FORMAT_CLOSED, files: FILES_CLOSED, importNotes: IMPORT_CLOSED, conflict: CONFLICT_CLOSED, toolbarCustomize: TOOLBAR_CUSTOMIZE_CLOSED, history: HISTORY_CLOSED, held: HELD_CLOSED, agents: AGENTS_IDLE, settings: SETTINGS_CLOSED, feedback: FEEDBACK_CLOSED, share: SHARE_MANAGE_CLOSED, spotlight: SPOTLIGHT_CLOSED, theme: THEME_MANAGER_CLOSED, print: PRINT_CLOSED },
    settingsSync: "unavailable",
    instance: NO_INSTANCE,
    workspace: NO_WORKSPACE,
    sync: NO_SYNC,
    repoBackup: {},
    setup: NO_SETUP,
    firstRun: FIRST_RUN_INACTIVE,
    account: NO_ACCOUNT,
    recover: RECOVER_CLOSED,
    recoveryAlert: RECOVERY_ALERT_INITIAL,
    window: initialWindow(bridge),
    textMenu: TEXT_MENU_CLOSED,
    tasks: [],
    commits: [],
    announcement: { text: "", n: 0 },
  });
  const commands = new CommandRegistry<AppState>(() => store.state, (r) => store.update(r), bridge.platform);
  const viewModels = new ViewModelRegistry<AppState>();
  const catalog = new MessageCatalog(locale, messages);
  const announce = (text: string) => store.update((s) => ({ ...s, announcement: { text, n: s.announcement.n + 1 } }));
  const tracker = new TaskTracker(waits, {
    change: (tasks) => store.update((s) => ({ ...s, tasks })),
    announce: (key, args) => announce(catalog.has(key) ? catalog.format(key, args) : key),
  }, options.clock);
  const clock = options.clock ?? { now: () => Date.now(), setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms), clearTimeout: (h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>) };
  const commits = new CommitTracker(waits.confirmMinimum, (items) => store.update((s) => ({ ...s, commits: items })), clock);
  const commandCommitTargets: Readonly<Record<string, string>> = {
    "focus.toggle": "vm.app.focusMode",
    "outline.togglePin": "vm.app.outlinePinned",
    "files.togglePin": "vm.files.pinned",
    "font.larger": "vm.app.fontSize",
    "font.smaller": "vm.app.fontSize",
    "font.reset": "vm.app.fontSize",
  };
  commands.register<{ target: string; command: string; value: unknown; label?: string }>({
    id: "commit.run", title: "commit.save",
    run: async ({ target, command, value, label }) => {
      if (!commands.describe(command).enabled) throw new Error(`Setting unavailable: ${command}`);
      const done = catalog.format(label ? "commit.namedSaved" : "commit.saved", label ? { name: label } : undefined);
      await commits.run(target, command, value, () => commands.run(command, { value }));
      announce(done);
    },
  });
  commands.register<{ target: string }>({
    id: "commit.revert", title: "commit.revert", run: ({ target }) => commits.clear(target),
  });
  viewModels.register({
    id: "vm.commits", reads: ["commits"],
    schema: { type: "object", properties: { items: { type: "array", items: { type: "object", properties: {
      id: { type: "number" }, target: { type: "string" }, command: { type: "string" },
      phase: { type: "string", enum: ["pending", "confirmed", "failed"] },
    } } } } },
    select: (s) => ({ items: s.commits.map(({ value: _value, ...item }) => item) }),
  });

  // ---- toasts (IA-CMP-TOAST) ----
  const notifications = new NotificationQueue(clock, waits.toastDuration, (toasts) => store.update((s) => ({ ...s, ui: { ...s.ui, toasts } })), waits.noticeLong);
  const dismissToast = (id: number) => notifications.dismiss(id);
  const toast = (message: string, opts: NotificationOptions = {}) => notifications.show(message, opts);
  // One notification per launch for an unreadable launch record (D-397): entry, tabs and the cursor all read it.
  let launchRestoreWarned = false;
  let launchRestoring = false;
  const launchRestoreFailed = () => {
    if (launchRestoring && launchRestoreWarned) return;
    if (launchRestoring) launchRestoreWarned = true;
    toast(catalog.format("project.launch.restoreFailed"), { tone: "error" });
  };
  store.subscribe(() => notifications.setActive(store.state.window.active));
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let saving: Promise<void> = Promise.resolve();
  /** When the text not yet handed to a write first changed: the browser saves no later than a second after (QLT-03). */
  let unsavedSince: number | undefined;
  const warmUp = new WarmUp({ enabled: bridge.warmUp !== false });
  let appState: AppStateFile = { version: 1 };
  /** What this device keeps (`state.json`), and the synced settings file while syncing is on (PRV-03). */
  let deviceState: AppStateFile = { version: 1 };
  let activeSearch: Parameters<App["useSearch"]>[0] | undefined;
  bridge.onPrivacyCleared?.(() => {
    activeSearch?.stop();
    activeSearch = undefined;
    for (const key of ["lastNotePath", "filesPins", "filesRecent", "filesOpened"] as const) {
      delete appState[key];
      delete deviceState[key];
    }
  });
  let settingsFile: SettingsFile | undefined;
  /** A patch's undefined values remove those keys (the recent note, forgotten on sign out, PRV-02). */
  const merge = (base: AppStateFile, patch: Partial<AppStateFile>) =>
    Object.fromEntries(Object.entries({ ...base, ...patch }).filter(([, v]) => v !== undefined)) as unknown as AppStateFile;
  const saveDevice = async (patch: Partial<AppStateFile>) => {
    const next = merge(deviceState, patch);
    await bridge.saveAppState(next);
    deviceState = next;
  };
  const saveSettings = () => bridge.settings!.save(`${JSON.stringify(settingsFile, null, 2)}\n`);
  let persisting: Promise<void> = Promise.resolve();
  const persistAppState = (patch: Partial<AppStateFile>) => {
    const write = async () => {
      // A window opened for a note never changes which note, or which tabs, the app reopens at launch (DSK-06, D-179, D-420).
      if (bridge.windows?.secondary && ("lastNotePath" in patch || "filesOpened" in patch)) {
        const { lastNotePath: _, filesOpened: __, ...rest } = patch;
        if (!Object.keys(rest).length) return;
        patch = rest;
      }
      const { device, synced } = splitAppState(patch);
      // While syncing, the synced settings go to the private repository and the rest stays here (D-46).
      if (!settingsFile || !Object.keys(synced).length) {
        await saveDevice(patch);
        appState = merge(appState, patch);
        return;
      }
      if (Object.keys(device).length) {
        await saveDevice(device);
        appState = merge(appState, device);
      }
      const next = settingsFileOf(synced, settingsFile);
      await bridge.settings!.save(`${JSON.stringify(next, null, 2)}\n`);
      settingsFile = next;
      appState = merge(appState, synced);
    };
    const result = persisting.then(write, write);
    // Keep the write lane usable after a rejection; the caller still receives that rejection.
    persisting = result.then(() => {}, () => {});
    return result;
  };

  const setNote = (patch: Partial<AppState["note"]>) =>
    store.update((s) => ({ ...s, note: { ...s.note, ...patch } }));
  const sync = registerSync({ store, bridge, catalog, toast, announce });
  const repoBackup = registerRepoBackup({ store, bridge, catalog, tracker, toast, announce });
  // Back up to GitHub for one Files section's repository (FIL-14, D-191).
  commands.register({
    id: "repoBackup.backUp", title: "command.repoBackup.backUp",
    run: (a) => (REPO_IDS.includes(a.repo as RepoId) ? repoBackup.backUp(a.repo as RepoId) : undefined),
  });
  const setup = registerSetup({ store, bridge, catalog, commands, viewModels });
  /** The note put away while the first run's card shows again (Run setup again, Sign in, Switch account, Open another workspace). */
  let held: string | undefined;
  const firstRun = registerFirstRun({
    store, bridge, catalog, commands, viewModels, tracker, toast, persistAppState, now: clock.now,
    hold: async () => {
      editorAction(FLUSH_EDITOR);
      if (!(await flush())) return false;
      held = store.state.note.path;
      // The editor goes away until the card closes; the note is read again from disk then.
      setNote({ status: "loading" });
      return true;
    },
    release: async () => {
      const path = held;
      held = undefined;
      if (!path) return false;
      await load(path);
      return true;
    },
  });
  const recover = registerRecover({ store, bridge, catalog, commands, viewModels, tracker, clock, now: () => Date.now(), again: (scope) => firstRun.again(scope) });
  const recoveryAlert = registerRecoveryAlert({ store, bridge, catalog, commands, viewModels, tracker, toast, again: (scope) => firstRun.again(scope) });
  registerSettings({ store, bridge, catalog, commands, viewModels, toast, persistAppState, appState: () => appState, flush, again: (scope, o) => firstRun.again(scope, o), tracker, prefetchRepos: () => firstRun.prefetchRepos() });
  const project = registerProject({ store, commands, viewModels, catalog, bridge, appState: () => appState, persistAppState });
  registerProjectIntro({ store, commands, viewModels, catalog });
  commands.register<{ reference: string }>({
    id: "github.open", title: "command.github.open",
    enabled: () => Boolean(bridge.openLink ?? bridge.openExternal),
    run: async ({ reference }) => {
      const url = githubReferenceUrl(reference);
      const open = bridge.openLink ?? bridge.openExternal;
      if (!open) throw new Error("External links are unavailable");
      await open(url);
    },
  });
  const projects = registerProjectOpen({ store, commands, viewModels, catalog, bridge, load: (path, keepCurrent = false) => openNote(path, { keepOnFailure: keepCurrent }), flush, toast, tracker });
  registerProjectNew({ store, commands, viewModels, catalog, bridge, tracker });
  registerProjectDelete({
    store, commands, viewModels, catalog, bridge, tracker, flush, toast,
    projectName: () => appState.projectSettings?.[store.state.workspace.folder ?? ""]?.name,
    // The project is gone (DD-PROJ-15): no note is left to show, so the window opens Open, full size.
    deleted: async (openProjects = true) => {
      store.update((s) => ({ ...s, note: { key: "none", initialMarkdown: "", markdown: "", status: "loading", saveState: "saved" }, ui: { ...s.ui, settings: { ...s.ui.settings, open: false } } }));
      await persistAppState({ lastNotePath: undefined }).catch(() => {});
      if (openProjects) await commands.run("projects.open");
    },
  });
  registerFeedback({ store, bridge, catalog, commands, viewModels, toast, announce, tracker, clock });
  registerShareManage({ store, access: bridge.access, catalog, commands, viewModels, tracker });
  let sitePublishedUrl: ((path: string) => string | undefined) | undefined;
  registerItemShare({ store, catalog, commands, viewModels, tracker, access: bridge.access, platform: bridge.platform, flush, toast, publishedUrl: (path) => sitePublishedUrl?.(path), ...(bridge.copyText ? { copyText: (text: string) => bridge.copyText!(text) } : {}) });
  registerSharingSettings({ store, catalog, commands, viewModels, tracker, access: bridge.access });
  registerShareDetails({ store, catalog, commands, viewModels, tracker, access: bridge.access, flush });
  registerShareProgressView(viewModels, catalog);
  const siteAppearance = registerSiteAppearance({ store, catalog, commands, viewModels, tracker, access: bridge.access, toast });
  registerSharingPeople({ store, catalog, commands, viewModels, tracker, access: bridge.access });
  sitePublishedUrl = registerSharingPreview({ store, catalog, commands, viewModels, tracker, appState: () => appState, persistAppState, readNote: path => bridge.readNote(path), toast, siteAppearance,
    ...(bridge.publishing ? { publishing: bridge.publishing } : {}), ...(bridge.copyText ? { copyText: (text: string) => bridge.copyText!(text) } : {}) }).publishedUrl;
  registerPublishLive({ store, commands, catalog, tracker, toast, ...(bridge.publishing ? { bridge: bridge.publishing } : {}) });
  const workspace = registerWorkspaceFeatures({
    store, commands, viewModels, catalog, bridge, tracker, toast, setNote, persistAppState, afterWrites, ...(options.workspaceFormat ? { format: options.workspaceFormat } : {}),
    // Unsaved edits and a file changed outside: both versions go to the resolver (D-92, FIL-12).
    outside: (path, mine, theirs) => conflicts.outside(path, mine, theirs),
    matched: (path) => conflicts.release(path),
    handOver: () => editorAction(FLUSH_EDITOR),
    notesMoved: (moves) => {
      notesMoved(moves);
      for (const { from, to } of moves) conflicts.moved(from, to);
    },
  });

  async function writeNow(): Promise<void> {
    clearTimeout(saveTimer);
    saveTimer = undefined;
    const { path, markdown, saveState } = store.state.note;
    // Never into a workspace this app mustn't write (DST-05); the text stays unsaved, not lost.
    if (!path || saveState === "saved" || noteReadOnly(store.state)) return;
    // The file changed outside while this was unsaved: nothing overwrites it until a choice is made (D-92).
    if (conflicts.holds(path)) return;
    unsavedSince = undefined;
    // What the save covers of the text kept for recovery: confirmed once it's on disk (QLT-06).
    const confirm = drafts.snapshot();
    setNote({ saveState: "saving" });
    try {
      // The shell writes only if the file still holds what this window knows is there: another
      // program's change since then is never saved over, even one the watcher hasn't reported yet
      // (D-92, DEF-26); the edits stay here and wait for a choice.
      const found = await bridge.writeNote(path, markdown, workspace.onDisk(path));
      if (found && typeof found === "object" && typeof found.outside === "string") {
        setNote({ saveState: "unsaved" });
        conflicts.outside(path, store.state.note.path === path ? store.state.note.markdown : markdown, found.outside);
        return;
      }
      timing.mark(SAVED_MARK);
      // Only the provisional first-save name changes (FIL-18); later headings leave the path alone.
      await workspace.written(path, markdown);
      // A held note asks before its first backup only once it has the writer's words (D-158).
      heldNotes.written(path, store.state.note.path);
      // Only mark saved if nothing changed while writing.
      const unchanged = store.state.note.markdown === markdown;
      confirm(unchanged);
      if (unchanged) setNote({ saveState: "saved" });
      else schedule();
    } catch {
      setNote({ saveState: "error" });
    }
  }
  /** Disk observations and mutations share one lane, including the save's acknowledgement. */
  function afterWrites<T>(fn: () => Promise<T>): Promise<T> {
    const run = saving.then(fn);
    saving = run.then(() => {}, () => {});
    return run;
  }
  /** Runs a file operation after pending edits are written, holding later saves until it's done. */
  const exclusive = async <T,>(fn: () => Promise<T>): Promise<T> => {
    await flush();
    return afterWrites(fn);
  };
  const schedule = () => {
    clearTimeout(saveTimer);
    // Without a shell keeping drafts, typing that never pauses is still saved every UNJOURNALED_SAVE_MS (QLT-03).
    const wait = bridge.recovery || unsavedSince === undefined ? SAVE_DELAY_MS : Math.min(SAVE_DELAY_MS, Math.max(0, unsavedSince + UNJOURNALED_SAVE_MS - Date.now()));
    saveTimer = setTimeout(() => {
      saving = saving.then(writeNow);
    }, wait);
  };
  /** Text that's the note's now, unsaved: saved soon, and kept for recovery until it is (QLT-03, QLT-06). */
  const typed = (markdown: string) => {
    unsavedSince ??= Date.now();
    setNote({ markdown, saveState: "unsaved" });
    sync.edited();
    schedule();
    drafts.edited();
  };

  // Back and forward between notes (Keyboard shortcuts → App and window, KEY-03), as in a browser:
  // opening a note drops the notes ahead of it; going back or forward only moves along the list.
  // The trail moves the moment the stepped-to note shows, not after the rest of opening finishes,
  // so forward pressed as soon as the note appears isn't lost (DEF-11).
  const trail = { paths: [] as string[], at: -1, step: undefined as { to: number; shown: boolean } | undefined };
  const notesMoved = (moves: readonly { from: string; to: string }[]) => {
    const paths = new Map(moves.map(({ from, to }) => [from, to]));
    trail.paths = trail.paths.map((path) => paths.get(path) ?? path);
    drafts.moved(moves);
    const moved = store.state.note.path && paths.get(store.state.note.path);
    if (moved && bridge.projects) rememberLaunch(moved, notePosition?.key === store.state.note.key ? notePosition : undefined);
  };
  const visited = (path: string) => {
    const step = trail.step;
    if (step && trail.paths[step.to] === path) {
      trail.at = step.to;
      step.shown = true;
      return;
    }
    if (trail.paths[trail.at] === path) return;
    trail.paths = [...trail.paths.slice(0, trail.at + 1), path].slice(-50);
    trail.at = trail.paths.length - 1;
  };
  const stepTrail = async (dir: 1 | -1) => {
    const to = trail.at + dir;
    const path = trail.paths[to];
    if (path === undefined) return;
    const step = { to, shown: false };
    trail.step = step;
    try {
      await load(path);
    } finally {
      if (trail.step === step) trail.step = undefined;
    }
    if (!step.shown && store.state.note.path !== path) {
      // A note that's gone (deleted, or its folder removed) leaves the trail.
      trail.paths.splice(to, 1);
      if (to < trail.at) trail.at--;
    }
  };

  let opening: number | undefined;
  type NotePosition = { key: string; from: number; to: number; scroll: number };
  let notePosition: NotePosition | undefined;
  let restorePosition: NotePosition | undefined;
  const tabPositions = new Map<string, { from: number; to: number; scroll: number }>();
  let editingScored = false;
  const slashed = (p: string) => p.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  /** Whether a path is in the workspace's Public root (`notes/`). */
  const publicInWorkspace = (path: string, folder: string) => slashed(path).startsWith(`${slashed(folder)}/notes/`);
  /** Opens a note. `accept` may turn it down once read (the launch's last note, D-171): nothing shows then. */
  async function load(path: string): Promise<void> {
    await openNote(path);
  }
  async function openNote(path: string, opts: { accept?: (markdown: string) => boolean; keepOnFailure?: boolean; current?: () => boolean } = {}): Promise<boolean> {
    opening = timing.mark("fn:note.open.start");
    // Never replace a note whose latest text isn't on disk (data safety, QLT-03).
    // A different note replaces the launch record; only a same-note reload needs its outgoing cursor.
    if (!(await flush(path === store.state.note.path))) return false;
    if (opts.current && !opts.current()) return false;
    // Switching notes commits and pushes the one being left (D-23).
    const leaving = store.state.note.path;
    // Each note's caret and scroll this session, so switching tabs back finds them where they were.
    if (leaving && notePosition?.key === store.state.note.key) {
      const { from, to, scroll } = notePosition;
      tabPositions.set(leaving, { from, to, scroll });
    }
    if (leaving && leaving !== path) {
      // A new public note that waits is asked about before its first backup (D-158).
      void heldNotes.backingUp(leaving);
      sync.switched();
    }
    const previousStatus = store.state.note.status;
    if (!opts.keepOnFailure || previousStatus !== "ready") setNote({ status: "loading" });
    // The toolbar and link editor belong to the note that was open.
    store.update((s) => ({ ...s, ui: { ...s.ui, format: FORMAT_CLOSED } }));
    try {
      const deletedId = deletedIdOf(path);
      // A deleted note is read from Git history only (D-440); its old path is never read or written.
      const md = deletedId !== undefined ? await bridge.workspace!.readDeleted!(deletedId) : await bridge.readNote(path);
      if (opts.current && !opts.current()) return false;
      if (opts.accept && !opts.accept(md)) return false;
      const key = `${path}#${Date.now()}`;
      const kept = deletedId === undefined ? tabPositions.get(path) : undefined;
      if (kept) restorePosition = { ...kept, key };
      else if (bridge.projects && deletedId === undefined) {
        try {
          const position = await bridge.projects.position(path);
          if (opts.current && !opts.current()) return false;
          restorePosition = position ? { ...position, key } : undefined;
        } catch {
          if (opts.current && !opts.current()) return false;
          restorePosition = undefined;
          launchRestoreFailed();
        }
      }
      notePosition = undefined;
      editingScored = false;
      setNote({ path, key, initialMarkdown: md, markdown: md, status: "ready", saveState: "saved" });
      workspace.sawOnDisk(path, md);
      workspace.loaded(path, md);
      visited(path);
      // A note sync found changed elsewhere opens the resolver when it's opened (IA-CMP-CONFLICT).
      conflicts.offer(path);
      // A new draft from its first edit; text a crash left for it comes back now (QLT-06).
      drafts.opened(path, md);
      // A private note's name is private: it's never written to this browser's storage (D-90). A deleted note is never the launch's note (D-440).
      if (deletedId !== undefined) return true;
      if (sourceOf(path) !== "private") {
        try { await persistAppState({ lastNotePath: path }); }
        catch {
          console.error("Could not remember the opened note.");
          toast(catalog.format("project.launch.rememberFailed"), { tone: "error" });
        }
      }
      if (opts.current && store.state.note.key !== key) return false;
      if (bridge.projects) {
        rememberLaunch(path);
      }
      return true;
    } catch {
      if (opts.current && !opts.current()) return false;
      setNote({ status: opts.keepOnFailure ? previousStatus : "error" });
      return false;
    }
  }

  function rememberLaunch(path: string, position?: { from: number; to: number; scroll: number }) {
    const remembering = position ? bridge.projects?.remember(path, position) : bridge.projects?.remember(path);
    void remembering?.catch(() => {
      toast(catalog.format("project.launch.rememberFailed"), { tone: "error" });
    });
  }

  /** Writes any unsaved or previously failed change now. Resolves to whether the note is saved. */
  async function flush(rememberPosition = true): Promise<boolean> {
    editorAction(FLUSH_EDITOR);
    if (saveTimer || store.state.note.saveState === "unsaved" || store.state.note.saveState === "error") saving = saving.then(writeNow);
    await saving;
    const path = store.state.note.path;
    if (rememberPosition && bridge.projects && path && notePosition?.key === store.state.note.key) {
      rememberLaunch(path, notePosition);
    }
    // Text that can't be written without overwriting the other version asks for a choice instead.
    if (conflicts.holds(store.state.note.path) && store.state.note.saveState !== "saved") {
      conflicts.offer(store.state.note.path);
      return false;
    }
    return store.state.note.saveState === "saved" || !store.state.note.path;
  }

  // ---- commands (the M0 set) ----
  commands.register({
    id: "note.open",
    title: "command.note.open",
    icon: "open",
    shortcut: { default: "Mod+O" },
    layer: "basic", group: "app",
    run: async (_a, ctx) => {
      // Open… is the Files panel wherever there's a workspace (IA-VIEW-FILES).
      if (bridge.workspace) return ctx.run("files.open");
      // Shells that keep notes themselves show them in an in-app dialog.
      if (bridge.listNotes) return ctx.run("picker.open");
      const path = await bridge.chooseNote();
      if (path) await load(path);
    },
  });
  commands.register({
    id: "note.save",
    title: "command.note.save",
    icon: "save",
    shortcut: { default: "Mod+S" },
    layer: "basic", group: "app",
    // Saving is a wait the person started, so it goes through the task tracker (PRF-08). With Git,
    // it also commits and pushes now, and says "Saved and synced" or why it couldn't (D-23).
    // A note waiting for a conflict choice asks for it instead (FIL-12).
    run: () => (conflicts.holds(store.state.note.path) ? Promise.resolve(conflicts.offer(store.state.note.path)) : tracker.run("note.save", "task.saving", async () => {
      // What's on screen is what's saved: the editor hands over text it hasn't sent yet.
      editorAction(FLUSH_EDITOR);
      clearTimeout(saveTimer);
      saveTimer = undefined;
      saving = saving.then(writeNow);
      await saving;
      if (store.state.note.saveState === "error") throw new Error("save failed");
      // A new public note that waits is asked about; the rest is backed up as usual (D-158).
      await heldNotes.backingUp(store.state.note.path);
      await sync.saveNow();
    }, store.state.sync.git && store.state.sync.remote !== false ? "task.synced" : "task.saved")).catch((e: unknown) => {
      const conflict = e instanceof SyncFailed && e.problem === "conflict";
      const special = e instanceof SyncFailed ? syncProblemAction(e.problem, catalog) : undefined;
      const action = conflict ? { command: "conflict.open", label: catalog.format("conflict.resolve") } : special ?? { command: "note.save", label: catalog.format("toast.retry") };
      toast(e instanceof SyncFailed ? e.message : catalog.format("toast.saveFailed"), {
        tone: "error", action,
        ...(store.state.note.saveState === "error" ? { sticky: true, mustReadReason: "data-at-risk" }
          : conflict ? { sticky: true, mustReadReason: "recovery-decision" } : {}),
      });
    }),
  });
  // Save to cloud (D-132): Mod+Shift+S, and Mod+S for muscle memory, back up now; the pill's menu offers it.
  commands.register({
    id: "sync.now", title: "command.sync.now", icon: "cloudUp",
    shortcut: { default: "Mod+Shift+S" },
    layer: "basic", group: "app",
    enabled: (s) => sync.canSave(s.sync),
    run: (_a, c) => c.run("note.save"),
  });
  commands.register<{ value: string }>({
    id: "note.setContent",
    title: "command.note.setContent",
    run: ({ value }) => {
      if (typeof value !== "string" || value === store.state.note.markdown) return;
      // The instance's notes are read-only in the browser (D-90), and so is a workspace this app
      // mustn't write (DST-05); the editor doesn't change them either.
      if (noteReadOnly(store.state)) return;
      const path = store.state.note.path;
      if (!editingScored && path && bridge.projects) {
        editingScored = true;
        void bridge.projects.edited(path).catch(() => toast(catalog.format("project.launch.rememberFailed"), { tone: "error" }));
      }
      warmUp.typed();
      typed(value);
    },
  });
  let appearanceSaved: Promise<unknown> = Promise.resolve();
  commands.register({
    id: "appearance.toggle",
    title: "command.appearance.toggle",
    icon: "darkTheme",
    shortcut: { default: "Mod+Shift+L" },
    layer: "writer", group: "app",
    checked: (s) => resolvedScheme(s) === "dark",
    // The window answers at once and the latest mode is saved after, in order: a toggle that waited for the
    // save read a stale mode when pressed again before it finished, and a rapid second press was lost (DSK-09).
    run: ({}, ctx) => {
      const mode = resolvedScheme(ctx.state) === "dark" ? "light" : "dark";
      ctx.update((s) => ({ ...s, appearance: { ...s.appearance, mode } }));
      const saved = appearanceSaved.then(() => persistAppState({ appearance: store.state.appearance.mode }));
      appearanceSaved = saved.catch(() => {});
      return saved;
    },
  });
  for (const mode of ["system", "light", "dark"] as const) {
    commands.register({
      id: `appearance.${mode}`,
      title: `command.appearance.${mode}`,
      checked: (s) => s.appearance.mode === mode,
      run: async (_a, ctx) => {
        await persistAppState({ appearance: mode });
        ctx.update((s) => ({ ...s, appearance: { ...s.appearance, mode } }));
      },
    });
  }
  const setFontSize = async (size: number) => {
    if (!(FONT_STEPS as readonly number[]).includes(size)) throw new Error("Invalid text size");
    await persistAppState({ fontSize: size });
    store.update((s) => ({ ...s, appearance: { ...s.appearance, fontSize: size } }));
  };
  const step = (dir: 1 | -1) => {
    const i = FONT_STEPS.indexOf(store.state.appearance.fontSize as (typeof FONT_STEPS)[number]);
    const at = i < 0 ? FONT_STEPS.indexOf(DEFAULT_FONT_SIZE) : i;
    return FONT_STEPS[Math.min(FONT_STEPS.length - 1, Math.max(0, at + dir))]!;
  };
  commands.register<{ value: number }>({ id: "font.setSize", title: "reading.size", run: ({ value }) => setFontSize(value) });
  const fontSizePending = (s: AppState) => s.commits.some((item) => item.target === "vm.app.fontSize" && item.phase === "pending");
  const commitFontSize = (value: number) => commands.run("commit.run", { target: "vm.app.fontSize", command: "font.setSize", value, label: catalog.format("reading.size") });
  commands.register<{ value?: number }>({
    id: "font.larger", title: "command.font.larger", icon: "font",
    shortcut: { default: "Mod+=", quiet: ["Mod+Plus", "Mod+Shift+Plus"] }, layer: "writer", group: "app",
    enabled: (s) => !fontSizePending(s) && s.appearance.fontSize < FONT_STEPS[FONT_STEPS.length - 1]!,
    run: ({ value }) => commitFontSize(value ?? step(1)),
  });
  commands.register<{ value?: number }>({
    id: "font.smaller", title: "command.font.smaller", icon: "font", shortcut: { default: "Mod+-" }, layer: "writer", group: "app",
    enabled: (s) => !fontSizePending(s) && s.appearance.fontSize > FONT_STEPS[0],
    run: ({ value }) => commitFontSize(value ?? step(-1)),
  });
  // Theme choices (THM-08) and content fonts (THM-03): one command each, so menus, Spotlight, and agents can run them.
  const setAppearance = async (patch: Partial<Pick<AppState["appearance"], "lightTheme" | "darkTheme" | "contentFont" | "uiScale">>) => {
    await persistAppState(patch);
    store.update((s) => ({ ...s, appearance: { ...s.appearance, ...patch } }));
  };
  for (const t of BUILT_IN_THEMES) {
    const key = t.kind === "light" ? "lightTheme" : "darkTheme";
    commands.register({
      id: `theme.${t.kind}.${t.id}`, title: t.title,
      checked: (s) => s.appearance[key] === t.id,
      run: () => setAppearance({ [key]: t.id }),
    });
  }
  for (const f of CONTENT_FONTS) {
    commands.register({
      id: `font.content.${f}`, title: `font.${f}`,
      checked: (s) => s.appearance.contentFont === f,
      run: () => setAppearance({ contentFont: f }),
    });
  }
  const scaleStep = (dir: 1 | -1) => {
    const i = UI_SCALES.indexOf(store.state.appearance.uiScale as (typeof UI_SCALES)[number]);
    return UI_SCALES[Math.min(UI_SCALES.length - 1, Math.max(0, (i < 0 ? 1 : i) + dir))]!;
  };
  commands.register({ id: "ui.scaleUp", title: "command.ui.scaleUp", enabled: (s) => s.appearance.uiScale < UI_SCALES[UI_SCALES.length - 1]!, run: () => setAppearance({ uiScale: scaleStep(1) }) });
  commands.register({ id: "ui.scaleDown", title: "command.ui.scaleDown", enabled: (s) => s.appearance.uiScale > UI_SCALES[0], run: () => setAppearance({ uiScale: scaleStep(-1) }) });
  commands.register({ id: "ui.scaleReset", title: "command.ui.scaleReset", run: () => setAppearance({ uiScale: 1 }) });
  commands.register<{ value?: number }>({ id: "font.reset", title: "command.font.reset", shortcut: { default: "Mod+0" }, layer: "writer", group: "app", enabled: (s) => !fontSizePending(s), run: ({ value }) => commitFontSize(value ?? DEFAULT_FONT_SIZE) });
  commands.register<{ value: boolean }>({
    id: "focus.setMode", title: "command.focus.toggle",
    run: async ({ value }, ctx) => {
      if (typeof value !== "boolean") throw new Error("Invalid focus mode");
      await persistAppState({ focusMode: value });
      ctx.update((s) => ({ ...s, focusMode: value }));
    },
  });
  commands.register<{ value?: boolean }>({
    id: "focus.toggle", title: "command.focus.toggle", icon: "focus",
    shortcut: { default: "Mod+Shift+D", alternates: { default: ["F8"] } }, layer: "writer", group: "app",
    checked: (s) => s.focusMode,
    enabled: (s) => !s.commits.some((item) => item.target === "vm.app.focusMode" && item.phase === "pending"),
    run: ({ value }, ctx) => ctx.run("commit.run", {
      target: "vm.app.focusMode", command: "focus.setMode",
      value: typeof value === "boolean" ? value : !ctx.state.focusMode, label: catalog.format("command.focus.toggle"),
    }),
  });
  // A note in a window of its own, side by side with this one (DSK-06, D-179): this window keeps its
  // note. Saved first, so the new window reads what's on screen here.
  commands.register({
    id: "note.openInNewWindow", title: "command.note.openInNewWindow", icon: "fullScreen", layer: "power", group: "app",
    enabled: (s) => Boolean(bridge.windows) && Boolean(s.note.path) && s.note.status === "ready",
    run: async () => {
      const path = store.state.note.path;
      if (!path || !bridge.windows) return;
      editorAction(FLUSH_EDITOR);
      await flush();
      await bridge.windows.open(path);
    },
  });
  const openNewNote = async (path: string, current?: () => boolean) => {
    files.created(path);
    await heldNotes.refresh();
    return openNote(path, { current });
  };
  commands.register({
    id: "note.new", title: "command.note.new", icon: "newNote", shortcut: { default: "Mod+N", web: "Ctrl+Alt+N" }, layer: "basic", group: "app",
    enabled: (s) => s.workspace.access === "write",
    disabledReason: "command.note.new.readOnly",
    // With a title (Spotlight's Create note "…"), the note starts with it as its H1 and is named after it (FIL-07).
    run: async ({ title, folder: chosenFolder }: { title?: unknown; folder?: unknown }) => {
      const current = store.state.note.path;
      // With the Files panel open, the note goes into the selected folder (Files → Creating); else
      // into the open note's folder if it's private, or the Private root: private by default (SHR-01).
      // Before the tree has been read (just after launch), whether the open note is private isn't known:
      // then only a chosen folder counts, and the shell puts it in the Private root (D-171).
      const tree = store.state.workspace.tree;
      const known = tree.roots.length > 0;
      const folder = typeof chosenFolder === "string" ? chosenFolder : known ? newNoteFolder(tree, files.newNoteFolder(), isReadOnlyPath(current) ? undefined : current) : files.newNoteFolder();
      if (chosenFolder !== undefined) {
        const root = tree.roots.find((r) => folder === r.path || Boolean(folder?.startsWith(r.path + "/") || folder?.startsWith(r.path + "\\")));
        if (!bridge.workspace?.apply || !root || root.readOnly || !folder || !files.canCreateIn(folder)) throw new Error("folder-unavailable");
      }
      const near = folder !== undefined ? joinPath(folder, "untitled.md") : known && !isReadOnlyPath(current) ? current : undefined;
      const path = await bridge.newNotePath(near);
      if (typeof chosenFolder === "string") {
        const normal = (p: string) => bridge.platform === "windows" ? p.replace(/\\/g, "/").toLowerCase() : p;
        if (normal(path.slice(0, Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\")))) !== normal(chosenFolder)) throw new Error("folder-unavailable");
      }
      if (!(await flush())) return;
      if (bridge.workspace?.apply) await bridge.workspace.apply([{ op: "create", path, text: "" }]);
      else await bridge.writeNote(path, "");
      await openNewNote(path);
      const heading = typeof title === "string" ? title.replace(/\s+/g, " ").trim() : "";
      if (heading && store.state.note.path === path) {
        const md = `# ${heading}\n\n`;
        setNote({ key: `${path}#${Date.now()}`, initialMarkdown: md, markdown: md, saveState: "unsaved" });
        await flush();
      }
    },
  });
  commands.register({
    id: "note.back", title: "command.note.back", icon: "history",
    shortcut: { macos: "Mod+[", default: "Alt+Left" }, layer: "power", group: "app",
    enabled: () => trail.at > 0, disabledReason: "command.note.back.none",
    run: () => stepTrail(-1),
  });
  commands.register({
    id: "note.forward", title: "command.note.forward", icon: "history",
    shortcut: { macos: "Mod+]", default: "Alt+Right" }, layer: "power", group: "app",
    enabled: () => trail.at < trail.paths.length - 1, disabledReason: "command.note.forward.none",
    run: () => stepTrail(1),
  });
  commands.register({
    id: "window.fullScreen", title: "command.window.fullScreen", icon: "fullScreen",
    // Alt+Enter as in Windows games, media players and terminals; macOS keeps its own key.
    shortcut: { macos: "Ctrl+Mod+F", default: "F11", web: null, alternates: { windows: ["Alt+Enter"], linux: ["Alt+Enter"] } }, layer: "writer", group: "app",
    enabled: () => Boolean(bridge.toggleFullScreen),
    run: () => bridge.toggleFullScreen?.(),
  });
  commands.register<{ open: boolean }>({
    id: "toolbar.setOpen", title: "command.toolbar.toggle",
    run: ({ open }) => store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: Boolean(open) } })),
  });
  commands.register({
    id: "toolbar.toggle", title: "command.toolbar.toggle",
    shortcut: { default: "Mod+.", alternates: { windows: ["F10"], linux: ["F10"] } }, layer: "writer", group: "app",
    run: () => store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: !s.ui.toolbarOpen } })),
  });
  commands.register<{ id: string }>({
    id: "command.run", title: "command.command.run",
    // Runs a command chosen from a registry-built list (toolbar, menus). Unknown IDs are refused.
    run: async ({ id }, ctx) => {
      if (typeof id !== "string" || id === "command.run" || !commands.has(id)) return;
      // The command runs first, so one that opens a panel (find, the cheat sheet) owns focus
      // before the toolbar closes and would hand the caret back to the note.
      const done = ctx.run(id);
      if (!commandCommitTargets[id]) store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false } }));
      await done;
    },
  });
  // Editor commands: the editor's keymap runs their keys; menus and Spotlight run them through here.
  const editorListeners = new Set<(id: string, args?: Record<string, unknown>) => void>();
  for (const spec of EDITOR_COMMANDS) {
    commands.register({
      ...spec,
      enabled: (s) => s.note.status === "ready",
      run: () => { for (const l of editorListeners) l(spec.id); },
    });
  }

  // Markdown has no underline (D-12): its key says so, once, instead of doing nothing (KEY-03).
  let underlineHinted = false;
  commands.register({
    id: "format.underline", title: "command.format.underline", shortcut: { default: "Mod+U" }, layer: "basic", group: "formatting",
    run: () => {
      if (underlineHinted) return;
      underlineHinted = true;
      toast(catalog.format("toast.noUnderline"), { tone: "warning" });
    },
  });

  // ---- find and replace (FND-01, FND-02) ----
  const setFind = (patch: Partial<FindState>) => store.update((s) => ({ ...s, ui: {
    ...s.ui, find: { ...s.ui.find, ...patch },
    ...(patch.open ? { findAll: { ...s.ui.findAll, open: false } } : {}),
  } }));
  const editorAction = (id: string, args?: Record<string, unknown>) => { for (const l of editorListeners) l(id, args); };
  commands.register({
    id: "app.reloadPanel", title: "app.reloadPanel",
    run: ({ view }) => {
      if (typeof view !== "string" || !view) throw new Error("Missing panel identifier");
      editorAction("panel.reload", { view });
    },
  });
  // AI Rewrite and Settings → AI: on every note, with no switch to turn them on.
  const ai = registerAi({ store, bridge, catalog, commands, viewModels, tracker, commits, editorAction, announce, toast });
  const findHistory: string[] = [];
  let historyAt = -1;
  const remember = () => {
    const q = store.state.ui.find.query;
    if (q && findHistory[0] !== q) findHistory.unshift(q);
    findHistory.length = Math.min(findHistory.length, 20);
    historyAt = -1;
  };
  const openFind = (replace: boolean, inSelection = false) => {
    const f = store.state.ui.find;
    setFind({
      open: true, replaceOpen: replace || (f.open && f.replaceOpen), notice: "",
      ...(replace && f.query ? { focusReplace: f.focusReplace + 1 } : { focusFind: f.focusFind + 1 }),
      // A newly opened bar takes the selection as find in selection's scope; the editor says if there is one.
      ...(f.open ? {} : { inSelection, scoped: false }),
    });
    store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false } }));
    // A selection in the note fills the field, as in VS Code and browsers; not when the bar is
    // already open, where the selection is just the current match, nor when opened to find in it.
    if (!f.open) editorAction("find.prefill", inSelection ? { scopeOnly: true } : undefined);
  };
  const ready = (s: AppState) => s.note.status === "ready";
  const findCmd = (id: string, title: string, extra: Partial<Parameters<typeof commands.register>[0]>, run: () => void) =>
    commands.register({ id, title, enabled: ready, ...extra, run });
  findCmd("find.open", "command.find.open", { icon: "search", shortcut: { default: "Mod+F" }, layer: "basic", group: "find" }, () => openFind(false));
  findCmd("find.replace", "command.find.replace", { shortcut: { macos: "Mod+Alt+F", default: "Mod+H" }, layer: "power", group: "find" }, () => openFind(true));
  const findStep = (id: "find.next" | "find.prev") => () => {
    if (!store.state.ui.find.open) return openFind(false);
    remember();
    setFind({ notice: "" });
    editorAction(id);
  };
  findCmd("find.next", "command.find.next", { shortcut: { macos: "Mod+G", default: "F3" }, layer: "basic", group: "find" }, findStep("find.next"));
  findCmd("find.prev", "command.find.prev", { shortcut: { macos: "Mod+Shift+G", default: "Shift+F3" }, layer: "basic", group: "find" }, findStep("find.prev"));
  findCmd("find.nextInField", "command.find.nextInField", { shortcut: { default: "Enter", handledBy: "findField" }, layer: "basic", group: "find" }, findStep("find.next"));
  findCmd("find.prevInField", "command.find.prevInField", { shortcut: { default: "Shift+Enter", handledBy: "findField" }, layer: "basic", group: "find" }, findStep("find.prev"));
  // Replacing works only with the replace row showing and something to replace (never by accident).
  const canReplace = (s: AppState) => ready(s) && s.ui.find.open && s.ui.find.replaceOpen && s.ui.find.count > 0;
  findCmd("find.replaceNext", "command.find.replaceNext", { enabled: canReplace, shortcut: { default: "Enter", handledBy: "replaceField" }, layer: "power", group: "find" }, () => {
    remember();
    editorAction("find.replaceNext");
  });
  findCmd("find.replaceAll", "command.find.replaceAll", { enabled: canReplace, shortcut: { macos: "Mod+Enter", default: "Ctrl+Alt+Enter", handledBy: "findBar" }, layer: "power", group: "find" }, () => {
    remember();
    editorAction("find.replaceAll");
  });
  findCmd("find.close", "command.find.close", { shortcut: { default: "Escape", handledBy: "findBar" }, layer: "basic", group: "find" }, () => {
    remember();
    setFind({ open: false, notice: "", inSelection: false, scoped: false });
  });
  // The document minimap's contents card from the keyboard (UI-13, D-185): the editor opens it.
  commands.register({
    id: "outline.show", title: "command.outline.show",
    enabled: (s) => ready(s) && headingCount(s.note.markdown) >= 2, disabledReason: "command.outline.show.reason",
    run: () => editorAction("outline.show"),
  });
  // Pinned open beside the text (D-186): the card stays wherever it fits; kept on this device.
  commands.register<{ value: boolean }>({
    id: "outline.setPinned", title: "command.outline.togglePin",
    run: async ({ value }, ctx) => {
      if (typeof value !== "boolean") throw new Error("Invalid contents docking");
      await persistAppState({ outlinePinned: value ? true : undefined });
      ctx.update((s) => ({ ...s, outlinePinned: value }));
    },
  });
  commands.register<{ value?: boolean }>({
    id: "outline.togglePin", title: "command.outline.togglePin", icon: "pin", group: "app",
    checked: (s) => s.outlinePinned,
    enabled: (s) => !s.commits.some((item) => item.target === "vm.app.outlinePinned" && item.phase === "pending"),
    run: ({ value }, ctx) => ctx.run("commit.run", {
      target: "vm.app.outlinePinned", command: "outline.setPinned",
      value: typeof value === "boolean" ? value : !ctx.state.outlinePinned, label: catalog.format("command.outline.togglePin"),
    }),
  });
  // Resized by dragging its edge or with the arrow keys on it (D-187): kept on this device.
  commands.register<{ width: number }>({
    id: "outline.setWidth", title: "outline.resize",
    run: async ({ width }, ctx) => {
      if (typeof width !== "number" || !Number.isFinite(width) || width <= 0) return;
      const w = Math.round(width);
      await persistAppState({ outlineWidth: w });
      ctx.update((s) => ({ ...s, outlineWidth: w }));
    },
  });
  // Find in selection (FND-03, D-160): opens the bar scoped to the selection, or toggles the scope.
  commands.register({
    id: "find.toggle.inSelection", title: "command.find.inSelection",
    enabled: (s) => ready(s) && (!s.ui.find.open || s.ui.find.scoped), disabledReason: "find.noScope",
    shortcut: { macos: "Mod+Alt+L", default: "Alt+L" }, layer: "pro", group: "find",
    checked: (s) => s.ui.find.inSelection,
    run: () => {
      const f = store.state.ui.find;
      if (!f.open) return openFind(false, true);
      setFind({ inSelection: !f.inSelection, focusFind: f.focusFind + 1 });
    },
  });
  commands.register<{ scoped: boolean }>({
    id: "find.setScope", title: "command.find.setScope",
    run: ({ scoped }) => setFind({ scoped: Boolean(scoped), ...(scoped ? {} : { inSelection: false }) }),
  });
  findCmd("find.toggleReplace", "command.find.toggleReplace", {}, () => setFind({ replaceOpen: !store.state.ui.find.replaceOpen }));
  for (const [opt, key, title] of [["caseSensitive", "C", "command.find.matchCase"], ["wholeWord", "W", "command.find.wholeWord"], ["regex", "R", "command.find.regex"]] as const) {
    commands.register({
      id: `find.toggle.${opt}`, title, enabled: ready,
      shortcut: { macos: `Mod+Alt+${key}`, default: `Alt+${key}`, handledBy: "findBar" }, layer: "pro", group: "find",
      checked: (s) => s.ui.find[opt],
      run: () => setFind({ [opt]: !store.state.ui.find[opt] }),
    });
  }
  const recall = (dir: 1 | -1) => () => {
    const next = historyAt + dir;
    if (next < -1 || next >= findHistory.length) return;
    historyAt = next;
    setFind({ query: next === -1 ? "" : findHistory[next]! });
  };
  commands.register({ id: "find.historyOlder", title: "command.find.historyOlder", shortcut: { default: "Up", handledBy: "findField" }, layer: "power", group: "find", run: recall(1) });
  commands.register({ id: "find.historyNewer", title: "command.find.historyNewer", shortcut: { default: "Down", handledBy: "findField" }, layer: "power", group: "find", run: recall(-1) });
  commands.register<{ value: string }>({ id: "find.setQuery", title: "command.find.setQuery", run: ({ value }) => setFind({ query: typeof value === "string" ? value : "", notice: "" }) });
  commands.register<{ value: string }>({ id: "find.setReplace", title: "command.find.setReplace", run: ({ value }) => setFind({ replace: typeof value === "string" ? value : "" }) });
  commands.register<{ value: string }>({
    id: "find.prefill", title: "command.find.setQuery",
    run: ({ value }) => { if (typeof value === "string" && value) setFind({ query: value }); },
  });
  // A match opened from Find in all notes (FND-04): the find bar opens on the note's matches with
  // that one selected and the find field focused, once the note's editor is ready.
  let pendingJump: { path: string; jump: FindJump } | undefined;
  const showJump = (jump: FindJump) => {
    const f = store.state.ui.find;
    setFind({
      open: true, query: jump.query, caseSensitive: jump.caseSensitive, wholeWord: jump.wholeWord, regex: jump.regex, inSelection: false, scoped: false,
      notice: "", focusFind: f.focusFind + 1,
    });
    remember();
    store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false } }));
    editorAction("find.select", { ...jump });
  };
  const openMatch = async (path: string, jump: FindJump) => {
    if (store.state.note.path === path && store.state.note.status === "ready") return showJump(jump);
    const request = { path, jump };
    pendingJump = request;
    await load(path);
    // A previous open of this path must not clear a newer request while it is still loading.
    if (pendingJump === request && store.state.note.path !== path) pendingJump = undefined;
  };
  commands.register<{ count: number; current: number; invalid: boolean; wrapped: boolean; replaced: number }>({
    id: "find.setResult", title: "command.find.setResult",
    run: ({ count, current, invalid, wrapped, replaced }) => {
      // Replace all is confirmed by a toast; wrapping is a short notice in the bar.
      if (replaced > 0) toast(catalog.format("find.replaced", { count: replaced }), { tone: "success" });
      const notice = wrapped ? catalog.format("find.wrapped") : replaced > 0 ? "" : store.state.ui.find.notice;
      setFind({ count: Number(count) || 0, current: Number(current) || 0, invalid: Boolean(invalid), notice });
    },
  });

  // Toast commands: dismiss, the toast's action, pausing while hovered or focused, and F6 to reach it.
  commands.register<{ command?: string; args?: Record<string, unknown> }>({
    id: "app.reportFailure", title: "command.app.reportFailure",
    run: ({ command, args }) => {
      const retried = command === "toast.action" ? store.state.ui.toasts.find((item) => item.id === args?.id) : undefined;
      const action = retried?.action;
      const attempted = action?.command ?? command;
      const attemptedArgs = action?.args ?? args;
      const original = attempted === "command.run" && typeof attemptedArgs?.id === "string" ? attemptedArgs.id : attempted;
      const pinValue = attemptedArgs?.value;
      const pinPath = typeof pinValue === "object" && pinValue !== null && "path" in pinValue && typeof pinValue.path === "string" ? pinValue.path : attempted === "files.pinItem" ? attemptedArgs?.id : undefined;
      const pinFailure = original === "files.pinItem" ? store.state.commits.filter(item => item.command === "files.saveItemPin" && item.phase === "failed" && (typeof pinPath !== "string" || item.target === `vm.files.itemPin:${pinPath}`)).sort((a, b) => a.id - b.id).at(-1) : undefined;
      const target = pinFailure?.target ?? (original ? commandCommitTargets[original] : undefined);
      const failed = target ? store.state.commits.find((item) => item.target === target && item.phase === "failed") : undefined;
      const retryCommand = failed ? target === "vm.app.fontSize" ? "font.reset" : original : attempted;
      const retryArgs = failed ? { value: failed.value } : attemptedArgs;
      toast(catalog.format("toast.actionFailed"), {
        tone: "error",
        ...(original ? { subject: retried?.subject ?? original } : {}),
        ...(retryCommand && commands.has(retryCommand) ? { action: { command: retryCommand, ...(retryArgs ? { args: retryArgs } : {}), label: catalog.format("toast.retry") } } : {}),
      });
    },
  });
  commands.register<{ id: number }>({ id: "toast.dismiss", title: "command.toast.dismiss", run: ({ id }) => dismissToast(Number(id)) });
  commands.register<{ id: number }>({
    id: "toast.action", title: "command.toast.action",
    run: async ({ id }, ctx) => {
      const t = store.state.ui.toasts.find((x) => x.id === Number(id));
      if (!t?.action || t.pending) return;
      notifications.pending(t.id, true);
      try {
        await ctx.run(t.action.command, t.action.args);
        dismissToast(t.id);
      } finally {
        notifications.pending(t.id, false);
      }
    },
  });
  commands.register<{ id: number; paused: boolean }>({
    id: "toast.setPaused", title: "command.toast.setPaused",
    run: ({ id, paused }) => {
      notifications.pause(Number(id), Boolean(paused));
    },
  });
  commands.register<{ id: number }>({ id: "toast.wrapped", title: "command.toast.setPaused", run: ({ id }) => notifications.wrapped(Number(id)) });
  commands.register({
    id: "toast.focus", title: "command.toast.focus", shortcut: { default: "F6" }, layer: "power", group: "app",
    enabled: (s) => s.ui.toasts.length > 0,
    run: () => store.update((s) => ({ ...s, ui: {
      ...s.ui, toastFocus: s.ui.toastFocus + 1,
      toastFocusId: s.ui.toasts.slice(0, 3).find((item) => item.action)?.id ?? s.ui.toasts[0]?.id,
    } })),
  });

  const setShortcuts = (patch: Partial<AppState["ui"]["shortcuts"]>) =>
    store.update((s) => ({ ...s, ui: { ...s.ui, shortcuts: { ...s.ui.shortcuts, ...patch } } }));
  commands.register({
    id: "shortcuts.open", title: "command.shortcuts.open", icon: "keyboard",
    shortcut: { default: "Mod+Shift+/" }, layer: "writer", group: "app",
    run: () => store.update((s) => ({
      ...s,
      ui: { ...s.ui, toolbarOpen: false, shortcuts: { open: true, query: "", layer: "all", platform: s.ui.shortcuts.platform } },
    })),
  });
  commands.register<{ open: boolean }>({
    id: "shortcuts.setOpen", title: "command.shortcuts.open",
    // Opening goes through shortcuts.open, which resets the search; this only closes.
    run: ({ open }) => { if (!open) setShortcuts({ open: false }); },
  });
  commands.register<{ value: string }>({
    id: "shortcuts.setQuery", title: "command.shortcuts.setQuery",
    run: ({ value }) => setShortcuts({ query: typeof value === "string" ? value : "" }),
  });
  commands.register<{ value: string }>({
    id: "shortcuts.setLayer", title: "command.shortcuts.setLayer",
    run: ({ value }) => { if (value === "all" || (KEY_LAYERS as readonly string[]).includes(value)) setShortcuts({ layer: value as CheatSheetLayer }); },
  });
  commands.register<{ value: string }>({
    id: "shortcuts.setPlatform", title: "command.shortcuts.setPlatform",
    run: ({ value }) => { if (value === "mac" || value === "pc") setShortcuts({ platform: value }); },
  });

  const openHelp = bridge.openLink ?? bridge.openExternal;
  // Help and docs, Learn more and How to fix this (WP-10.7): a topic opens its article on the product site, through the link policy.
  commands.register<{ topic?: string }>({
    id: "help.open", title: "command.help.open", icon: "info",
    enabled: () => Boolean(openHelp),
    run: (args) => openHelp!(args?.topic ? helpUrl(args.topic) : HELP_URL),
  });

  commands.register<NotePosition>({
    id: "note.position", title: "command.app.ready",
    run: (position) => {
      if (position.key === store.state.note.key) notePosition = position;
    },
  });
  // The project's session (D-420): each note is checked; gone notes are dropped and counted, never named.
  let sessionRetry: { tabs: readonly string[]; active?: string } | undefined;
  async function probeSession(tabs: readonly string[], active: string | undefined) {
    const probes = new Map<string, SessionProbe>();
    await Promise.all([...new Set([...tabs, ...(active ? [active] : [])])].map(async (path) => {
      try { probes.set(path, (await bridge.readNoteIfExists!(path)) === null ? "missing" : "present"); }
      catch { probes.set(path, "error"); }
    }));
    const plan = planSessionRestore({ opened: tabs, active }, (path) => probes.get(path));
    if (plan.kind !== "error" && plan.dropped) console.warn("session.restore.dropped", plan.dropped);
    return plan;
  }
  commands.register({
    id: "project.session.retry", title: "command.project.session.retry",
    enabled: () => sessionRetry !== undefined,
    run: async () => {
      const pending = sessionRetry;
      if (!pending || !bridge.readNoteIfExists) return;
      const plan = await probeSession(pending.tabs, pending.active);
      if (plan.kind === "error") {
        toast(catalog.format("project.session.restoreFailed"), {
          tone: "error", sticky: true, mustReadReason: "recovery-decision",
          action: { command: "project.session.retry", label: catalog.format("toast.retry") },
        });
        return;
      }
      sessionRetry = undefined;
      const current = store.state.note.status === "ready" ? store.state.note.path : undefined;
      if (plan.kind === "untitled") {
        files.restoreOpened(current ? [current] : []);
        return;
      }
      files.restoreOpened(plan.opened);
      if (current !== plan.active) await openNote(plan.active);
      editorAction("edit.focus");
    },
  });
  commands.register({
    id: "app.ready",
    title: "command.app.ready",
    // The editor for the note just loaded is built and focused: once it's painted, the open is done.
    run: () => {
      bridge.markReady?.();
      const start = opening;
      opening = undefined;
      if (start !== undefined) afterPaint(() => timing.measure(OPEN_MEASURE, start));
      // The caret is ready: the warm-up may begin (PRF-10).
      warmUp.start();
      drafts.editorReady();
      const position = restorePosition;
      restorePosition = undefined;
      if (position) afterPaint(() => editorAction("note.restorePosition", position));
      const jump = pendingJump;
      if (jump && jump.path === store.state.note.path) {
        pendingJump = undefined;
        const key = store.state.note.key;
        // A newer note may open before these frames; its editor must not receive the old match.
        afterPaint(() => {
          if (store.state.note.key === key && store.state.note.status === "ready") showJump(jump.jump);
        });
      }
    },
  });

  // Menu groups only some shells have (the web app's Notes group), placed before Help.
  const extraMenu: { id: string; label: string; items: MenuEntry[] }[] = [];

  // ---- view models ----
  // A command's busy sign and words come from the task tracker (PRF-08), by the one busy policy (D-199).
  const busyOf = (id: string) => busyProps(store.state.tasks, id, (key, args) => catalog.format(key, args));
  const describeItem = (id: string) => {
    const d = commands.describe(id);
    const target = commandCommitTargets[id];
    const commit = target ? store.state.commits.find((item) => item.target === target)?.phase : undefined;
    return {
      ...busyOf(id),
      ...(commit ? { commit } : {}),
      id,
      label: catalog.format(d.title),
      ...(d.icon ? { icon: d.icon } : {}),
      ...(d.shortcut ? { shortcut: formatChord(d.shortcut, bridge.platform) } : {}),
      ...(d.checked !== undefined ? { checked: d.checked } : {}),
      ...(!d.enabled && commit !== "pending" ? { disabled: true, ...(d.disabledReason ? { reason: catalog.format(d.disabledReason) } : {}) } : {}),
    };
  };
  const ITEM_SCHEMA = {
    type: "object" as const,
    properties: {
      id: { type: "string" as const }, label: { type: "string" as const }, icon: { type: "string" as const },
      shortcut: { type: "string" as const }, checked: { type: "boolean" as const }, mixed: { type: "boolean" as const }, disabled: { type: "boolean" as const }, reason: { type: "string" as const },
      busy: { type: "boolean" as const }, busyLabel: { type: "string" as const },
      commit: { type: "string" as const, enum: ["rest", "pending", "confirmed", "failed"] },
    },
  };
  registerFormatting({
    store, commands, viewModels, catalog, bridge, editorAction, toast: (m) => void toast(m),
    announce: (key, args) => announce(catalog.has(key) ? catalog.format(key, args) : key),
    openNote: (path) => load(path),
  });
  const images = registerImages({ store, bridge, catalog, commands, viewModels, editorAction, toast, announce, tracker, appState: () => appState, persistAppState, itemSchema: ITEM_SCHEMA, describeItem });
  const files = registerFiles({
    store, commands, viewModels, catalog, bridge, toast, announce, load, exclusive, setNote, persistAppState,
    loaded: (path, md) => workspace.loaded(path, md), sawOnDisk: (path, text) => workspace.sawOnDisk(path, text), holds: (path) => conflicts.holds(path),
    moved: (from, to) => {
      workspace.movedOnDisk(from, to);
      conflicts.moved(from, to);
    },
    notesMoved,
    describeItem, itemSchema: ITEM_SCHEMA, editorAction: (id) => editorAction(id), tracker, htmlToMarkdown: options.htmlToMarkdown,
  });
  const browser = registerBrowserFeatures({
    store, commands, viewModels, catalog, bridge, load, flush, toast, tracker, menu: extraMenu,
    appState: () => appState, persistAppState, itemSchema: ITEM_SCHEMA, describeItem,
  });
  registerImport({ store, commands, viewModels, catalog, bridge, tracker, toast, menu: extraMenu });
  registerPublicLink({ store, commands, catalog, bridge, toast });
  registerPrint({ store, commands, viewModels, catalog, bridge, tracker, toast, dismissToast: id => notifications.dismiss(id), handOver: () => editorAction(FLUSH_EDITOR), afterPaint, persistAppState });
  const conflicts = registerConflicts({
    store, commands, viewModels, catalog, bridge, tracker, toast, announce, exclusive, afterWrites, setNote, flush,
    handOver: () => editorAction(FLUSH_EDITOR),
    loaded: (path, md) => workspace.loaded(path, md),
    sawOnDisk: (path, text) => workspace.sawOnDisk(path, text),
    dropped: () => drafts.dropped(),
    ...(options.clock ? { now: options.clock.now } : {}),
  });
  // Crash recovery (QLT-06, D-190): drafts kept by the shell, and what the last session left.
  const drafts = registerDrafts({
    store, commands, catalog, bridge, toast, editorAction, afterPaint, typed, load,
    flush: () => {
      editorAction(FLUSH_EDITOR);
      return flush();
    },
    compare: (path, recovered, disk) => conflicts.recovered(path, recovered, disk),
    comparing: () => store.state.ui.conflict.kind === "recovered" && conflicts.holds(store.state.note.path),
    interval: JOURNAL_INTERVAL_MS,
  });
  // The demo (WP-10.6, D-177): its banner's actions, and what the desktop app would do instead.
  {
    const isDemo = () => Boolean(bridge.demo);
    commands.register({ id: "demo.download", title: "command.demo.download", icon: "download", enabled: isDemo, run: () => bridge.demo?.download() });
    commands.register({
      id: "demo.reset", title: "command.demo.reset", enabled: isDemo,
      run: async () => {
        if (!bridge.demo) return;
        announce(catalog.format("demo.resetting"));
        await bridge.demo.reset();
      },
    });
    commands.register({ id: "demo.about", title: "command.demo.about", enabled: isDemo, run: () => void toast(catalog.format("demo.aboutText"), { action: { command: "demo.download", label: catalog.format("command.demo.download") } }) });
  }
  viewModels.register({
    id: "vm.demo",
    schema: { type: "object", properties: { on: { type: "boolean" } } },
    reads: [],
    select: () => ({ on: Boolean(bridge.demo) }),
  });
  registerNoteHistory({ store, commands, viewModels, catalog, bridge, toast, announce, setNote, flush, tracker });
  const heldNotes = registerHeld({ store, commands, viewModels, catalog, bridge, toast, announce });
  void heldNotes.refresh();
  const windowApp = registerWindow({ store, commands, viewModels, catalog, bridge });
  const textMenuApp = registerTextMenu({ store, commands, viewModels, catalog, bridge, announce, extra: images.textSections });
  // The compositing can change while the app runs: the GPU process crashed and came back in software (D-121).
  bridge.compositing?.onChange((c) => {
    if ((c === "gpu" || c === "software") && c !== store.state.compositing) store.update((s) => ({ ...s, compositing: c }));
  });
  const menuBar = registerMenuBar({ store, commands, catalog, platform: bridge.platform, ...(bridge.nativeWindow ? { bridge: bridge.nativeWindow } : {}) });
  // The actions that can be pinned (UI-08, D-170): the six defaults, then ⋯'s own commands.
  // Share… is offered for every open note (D-424), and with no note where sharing is set up.
  const shareShown = (s: AppState) => Boolean(s.note.path) || shareEntryAvailable(s);
  const pinnable = () => [...new Set([...DEFAULT_TOOLBAR, ...[...MORE_MENU, ...extraMenu].flatMap((g) => g.items.filter((e): e is string => typeof e === "string"))])].filter((id) => commands.has(id) && id !== PUBLISH_STATUS_COMMAND && id !== SHARE_DETAILS_COMMAND && (id !== "note.share" || shareShown(store.state)));
  registerToolbarCustomize({
    store, commands, viewModels, catalog, persistAppState, announce, toast, pinnable, defaults: DEFAULT_TOOLBAR,
    describeItem,
    groups: () => [
      { id: "actions", label: catalog.format("menu.actions"), items: DEFAULT_TOOLBAR.map(describeItem) },
      ...[...MORE_MENU, ...extraMenu].map(g => ({
        id: g.id, label: catalog.format(g.label),
        items: g.items.filter((e): e is string => typeof e === "string" && pinnable().includes(e)).map(describeItem),
      })).filter(g => g.items.length),
    ],
  });
  const keybindings = registerKeybindings({ store, commands, viewModels, catalog, bridge, toast });
  registerAgents({ store, commands, viewModels, catalog, bridge, toast, announce, tracker, commits });
  const spotlight = registerSpotlight({ store, commands, viewModels, catalog, bridge, load, toast, editorAction, now: clock.now, ai });
  commands.addHold((id, s) => /\.txt$/i.test(s.note.path ?? "") && (
    /^(block|table|task|image)\./.test(id) || /^(format\.(bold|italic|strike|code|clear|underline)|link\.(edit|apply|remove))$/.test(id)
  ) ? id.startsWith("image.") ? "file.settings.imagesTxt" : "file.settings.markdownOnly" : undefined);
  commands.register({
    id: "note.saveAsMarkdown", title: "file.settings.saveAsMarkdown",
    enabled: s => s.note.status === "ready" && /\.txt$/i.test(s.note.path ?? "") && Boolean(bridge.projects?.saveAsMarkdown),
    run: async () => {
      editorAction(FLUSH_EDITOR);
      const { path, markdown } = store.state.note;
      if (!path || !bridge.projects?.saveAsMarkdown) return;
      try {
        const copy = await tracker.run("note.convert", "file.settings.copying", () => bridge.projects!.saveAsMarkdown!(path, markdown), undefined, "fn:note.convert");
        if (copy) {
          toast(catalog.format("file.settings.copied"));
          if (await flush()) await load(copy);
        }
      } catch (error) {
        console.error("Could not save a Markdown copy:", error instanceof Error ? error.name : "Error");
        toast(catalog.format("file.settings.copyFailed"), { tone: "error" });
      }
    },
  });
  bridge.projects?.onFileError?.(() => toast(catalog.format("project.open.fileFailed"), { tone: "error" }));
  const deepLinks = registerDeepLinks({ bridge, openAt: (path, at) => spotlight.openAt(path, at), searchNotes: (q) => spotlight.searchNotes(q) });
  const findAll = registerFindAll({ store, commands, viewModels, catalog, bridge, openMatch });
  registerThemeManager({ store, commands, viewModels, catalog, persistAppState, project, announce, ...(bridge.themes?.save ? { saveTheme: (file: string, text: string) => bridge.themes!.save!(file, text) } : {}), ...(bridge.themes ? { listThemes: () => bridge.themes!.list() } : {}), ...(bridge.themes?.remove ? { removeTheme: (file: string) => bridge.themes!.remove!(file) } : {}), ...(bridge.themes?.reveal ? { revealTheme: (file: string) => bridge.themes!.reveal!(file) } : {}), toast,
    // A workspace (its Private or Public root) holds theme files; a plain folder of notes doesn't (D-173).
    themesAvailable: () => { const roots = store.state.workspace.tree.roots; return !roots.length || roots.some((r) => r.id === "private" || r.id === "public"); } });
  // Sync appearance (PRV-03, THM-05): on writes the synced settings to the private repository; off
  // keeps them on this device as they are now, and deletes the file.
  commands.register<{ value?: boolean }>({
    id: "settings.sync", title: "command.settings.sync",
    enabled: (s) => s.settingsSync !== "unavailable" && !s.commits.some(c => c.target === "settings.sync" && c.phase === "pending"),
    checked: (s) => s.settingsSync === "on",
    run: async ({ value }) => {
      if (!bridge.settings || store.state.settingsSync === "unavailable") return;
      const on = value ?? store.state.settingsSync === "off";
      const { synced } = splitAppState(appState);
      const before = settingsFile;
      try {
        await commits.run("settings.sync", "settings.sync", on, async () => {
          if (on) {
            settingsFile = settingsFileOf(synced);
            await saveSettings();
          } else {
            settingsFile = undefined;
            await saveDevice(synced);
            await bridge.settings!.remove();
          }
        });
        store.update((s) => ({ ...s, settingsSync: on ? "on" : "off" }));
        toast(catalog.format(on ? "toast.settingsSynced" : "toast.settingsLocal"), { tone: "success" });
      } catch (error) {
        settingsFile = before;
        console.error("Appearance sync write failed", opErrorCode(error));
        toast(catalog.format("toast.settingsFailed"), { tone: "error" });
        throw error;
      }
    },
  });
  viewModels.register({
    id: "vm.feedback",
    schema: {
      type: "object",
      properties: {
        announcement: { type: "string" },
        announcementKey: { type: "number" },
        toasts: { type: "array", items: { type: "object", properties: {
          id: { type: "number" }, message: { type: "string" }, tone: { type: "string", enum: ["info", "error", "success", "warning", "progress"] }, sticky: { type: "boolean" }, actionPending: { type: "boolean" },
          actionLabel: { type: "string" }, hasAction: { type: "boolean" }, paused: { type: "boolean" }, focusRequest: { type: "number" },
        } } },
        toastFocus: { type: "number" },
        overflowLabel: { type: "string" },
        dismissLabel: { type: "string" },
      },
    },
    reads: ["announcement", "ui.toasts", "ui.toastFocus", "ui.toastFocusId"],
    select: (s) => ({
      announcement: s.announcement.text,
      announcementKey: s.announcement.n,
      toasts: s.ui.toasts.slice(0, 3).map((t) => ({ id: t.id, message: (t.count ?? 1) > 1 ? catalog.format("toast.repeated", { message: t.message, count: t.count ?? 1 }) : t.message, tone: t.tone, sticky: Boolean(t.sticky), actionPending: Boolean(t.pending), actionLabel: t.action?.label ?? "", hasAction: Boolean(t.action), paused: t.paused, focusRequest: t.id === s.ui.toastFocusId ? s.ui.toastFocus : 0 })),
      toastFocus: s.ui.toastFocus,
      overflowLabel: s.ui.toasts.length > 3 ? catalog.format("toast.queued", { count: s.ui.toasts.length - 3 }) : "",
      dismissLabel: catalog.has("toast.dismiss") ? catalog.format("toast.dismiss") : "",
    }),
  });
  viewModels.register({
    id: "vm.toolbar",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" },
        items: { type: "array", items: ITEM_SCHEMA },
        more: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, items: { type: "array", items: { ...ITEM_SCHEMA, properties: { ...ITEM_SCHEMA.properties, items: { type: "array", items: ITEM_SCHEMA } } } } } } },
        triggerShortcut: { type: "string" },
      },
    },
    // Command states can depend on anything; the value is kept while it's equal (PRF-11).
    reads: "*",
    select: (s) => ({
      open: s.ui.toolbarOpen,
      // The six the writer pinned (UI-08, D-170); a pinned action leaves ⋯, and an unpinned default joins it.
      items: s.toolbarPinned.filter(id => id !== "note.share" || shareShown(s)).map(describeItem),
      // Sync appearance joins the Theme group where there's a private repository to sync through (PRV-03).
      more: [
        ...(DEFAULT_TOOLBAR.some((d) => !s.toolbarPinned.includes(d)) ? [{ id: "actions", label: "menu.actions", items: DEFAULT_TOOLBAR.filter((d) => !s.toolbarPinned.includes(d)) as MenuEntry[] }] : []),
        ...[...MORE_MENU.slice(0, -1), ...extraMenu, ...MORE_MENU.slice(-1)].map((g) => ({
          ...g,
          items: (bridge.projects?.local && g.id === "note" ? ["local.import", "note.print", "print.pageNumbers"] : g.items)
            .filter((e) => typeof e !== "string" || (!s.toolbarPinned.includes(e) && (e !== "note.share" || shareShown(s))
              && (e !== PUBLISH_STATUS_COMMAND || commands.describe(e).title !== PUBLISH_STATUS_TITLE)
              // A shared note offers Share details… instead of Share… (D-431).
              && (e !== SHARE_DETAILS_COMMAND || commands.describe(e).enabled)
              && (e !== "note.share" || !commands.describe(SHARE_DETAILS_COMMAND).enabled))),
        })),
      ].filter((g) => g.items.length).map((g) => (g.id === "theme" && s.settingsSync !== "unavailable" ? { ...g, items: [...g.items, "settings.sync"] } : g)).map((g) => ({
        id: g.id, label: catalog.format(g.label),
        items: g.items.map((e) => (typeof e === "string" ? describeItem(e) : { id: e.submenu, label: catalog.format(e.label), items: e.items.map(describeItem) })),
      })),
      triggerShortcut: formatChord("Mod+.", bridge.platform),
    }),
  });
  viewModels.register({
    id: "vm.find",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" }, replaceOpen: { type: "boolean" }, query: { type: "string" }, replace: { type: "string" },
        caseSensitive: { type: "boolean" }, wholeWord: { type: "boolean" }, regex: { type: "boolean" }, invalid: { type: "boolean" },
        inSelection: { type: "boolean" }, scoped: { type: "boolean" },
        status: { type: "string" }, statusTone: { type: "string", enum: ["muted", "danger"] }, notice: { type: "string" },
        focusFind: { type: "number" }, focusReplace: { type: "number" }, canReplace: { type: "boolean" },
        actions: {
          type: "object",
          properties: Object.fromEntries(["prev", "next", "close", "case", "word", "regex", "inSelection", "replaceNext", "replaceAll", "toggleReplace"].map((k) => [k, {
            type: "object" as const, properties: { label: { type: "string" as const }, shortcut: { type: "string" as const } },
          }])),
        },
      },
    },
    setters: { query: "find.setQuery", replace: "find.setReplace" },
    reads: ["ui.find"],
    select: (s) => {
      const f = s.ui.find;
      if (!f.open) return { ...f, status: "", statusTone: "muted", canReplace: false, actions: {} };
      const status = !f.query ? "" : f.invalid ? catalog.format("find.invalid") : f.count === 0 ? catalog.format("find.none") : catalog.format("find.count", { current: f.current, count: f.count });
      // Each action's name and shortcut come from the registry, so tooltips teach the keys.
      const action = (id: string) => {
        const d = commands.describe(id);
        return { label: catalog.format(d.title), shortcut: d.shortcut ? formatChord(d.shortcut, bridge.platform) : "" };
      };
      return {
        ...f, status, statusTone: f.query && (f.count === 0 || f.invalid) ? "danger" : "muted", canReplace: f.count > 0,
        actions: {
          prev: action("find.prev"), next: action("find.next"), close: action("find.close"), case: action("find.toggle.caseSensitive"),
          word: action("find.toggle.wholeWord"), regex: action("find.toggle.regex"), inSelection: action("find.toggle.inSelection"), replaceNext: action("find.replaceNext"),
          replaceAll: action("find.replaceAll"), toggleReplace: action("find.toggleReplace"),
        },
      };
    },
  });

  // The editor's keymap comes from the registry, so keys are defined once (KEY-02), with the
  // person's own keys from keybindings.json (D-170): made again when the file changes.
  let keymapMemo: { version: number; keymap: { id: string; chord: string }[] } | undefined;
  const editorKeymapOf = (version: number) => {
    if (keymapMemo?.version !== version) keymapMemo = { version, keymap: commands.bindings().filter((b) => b.handledBy === "editor" || b.handledBy === "table").flatMap((b) => b.chords.map((chord) => ({ id: b.id, chord }))) };
    return keymapMemo.keymap;
  };
  viewModels.register({
    id: "vm.app",
    schema: {
      type: "object",
      properties: {
        scheme: { type: "string", enum: ["light", "dark"] },
        platform: { type: "string", enum: ["macos", "windows", "linux", "web"] },
        fontSize: { type: "number" },
        fontSizeSmaller: { type: "number" }, fontSizeLarger: { type: "number" },
        focusMode: { type: "boolean" },
        outlineCommit: { type: "string" },
        /** The document minimap's card docked (D-186, D-187), its width, and Files' docking as the canvas arbitrates it (D-187). */
        outlinePinned: { type: "boolean" },
        outlineWidth: { type: "number" },
        filesDock: { type: "boolean" },
        filesWidth: { type: "number" },
        theme: { type: "string", enum: BUILT_IN_THEMES.map((t) => t.id) },
        contentFont: { type: "string", enum: [...CONTENT_FONTS] },
        // Reading settings (Theme manager → Reading): unset where they're the token's own value.
        lineHeight: { type: "number" },
        measure: { type: "number" },
        paragraphSpacing: { type: "string", enum: [...PARAGRAPH_SPACINGS] },
        focusDim: { type: "number" },
        /** An edited copy of the theme showing (Edit colors): its colors over the theme's tokens. */
        themeColors: { type: "array", items: { type: "object", properties: { id: { type: "string" }, value: { type: "string" } } } },
        uiScale: { type: "number" },
        /** GPU or software compositing (D-121). */
        compositing: { type: "string", enum: ["gpu", "software"] },
        editorKeymap: { type: "array", items: { type: "object", properties: { id: { type: "string" }, chord: { type: "string" } } } },
      },
    },
    reads: "*",
    select: (s) => {
      // The theme manager's keyboard preview shows on the real note (THM-07), and so does an edited copy.
      // A custom theme shows through its base's styles with its own colors over them (D-173).
      const root = rootTheme({ ...s, appearance: projectAppearance(s.appearance, project.theme()) });
      const theme = root.theme;
      const a = { ...s.appearance, ...s.ui.theme.readingPreview };
      return {
        scheme: root.scheme ?? themeById(theme)?.kind ?? resolvedScheme(s), theme, platform: bridge.platform,         fontSize: a.fontSize, fontSizeSmaller: step(-1), fontSizeLarger: step(1), focusMode: s.focusMode, outlinePinned: s.outlinePinned,
        outlineCommit: s.commits.find((item) => item.target === "vm.app.outlinePinned")?.phase ?? "rest",
        outlineWidth: s.outlineWidth ?? 0, filesDock: s.ui.files.pinned, filesWidth: s.ui.files.width ?? 0,
        contentFont: a.contentFont, uiScale: a.uiScale, editorKeymap: editorKeymapOf(s.keybindings.version), compositing: s.compositing,
        lineHeight: a.lineHeight === LINE_HEIGHT.default ? undefined : a.lineHeight,
        measure: a.measure === MEASURE.default ? undefined : a.measure,
        paragraphSpacing: a.paragraphSpacing, focusDim: a.focusDim, themeColors: root.colors,
      };
    },
  });

  const allBindings = (platform: Platform): Binding[] => {
    const natives = NATIVE_KEYS.map((k) => ({ id: k.id, title: k.title, layer: k.layer, group: k.group, chords: chordsFor(k.shortcut, platform) }));
    return [...commands.bindings(platform), ...natives].filter((b) => b.chords.length);
  };
  const option = (id: string, label: string) => ({ id, label: catalog.format(label) });
  const CLOSED = { open: false, query: "", layer: "all", platform: "pc", layers: [], platforms: [], groups: [], count: 0, summary: "" };
  let sheetMemo: { key: AppState["ui"]["shortcuts"]; version: number; value: Record<string, unknown> } | undefined;
  const KEY_SCHEMA = { type: "object" as const, properties: { id: { type: "string" as const }, text: { type: "string" as const }, spoken: { type: "string" as const }, keys: { type: "array" as const, items: { type: "string" as const } }, first: { type: "boolean" as const } } };
  const OPTION_SCHEMA = { type: "object" as const, properties: { id: { type: "string" as const }, label: { type: "string" as const } } };
  viewModels.register({
    id: "vm.shortcuts",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" },
        query: { type: "string" },
        layer: { type: "string", enum: ["all", ...KEY_LAYERS] },
        platform: { type: "string", enum: ["mac", "pc"] },
        layers: { type: "array", items: OPTION_SCHEMA },
        platforms: { type: "array", items: OPTION_SCHEMA },
        groups: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" }, label: { type: "string" },
              rows: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, layer: { type: "string" }, chords: { type: "array", items: KEY_SCHEMA } } } },
            },
          },
        },
        count: { type: "number" },
        summary: { type: "string" },
        conflicts: { type: "array", items: { type: "object", properties: { id: { type: "string" }, text: { type: "string" } } } },
        hasConflicts: { type: "boolean" },
      },
    },
    setters: { query: "shortcuts.setQuery", layer: "shortcuts.setLayer", platform: "shortcuts.setPlatform" },
    reads: ["ui.shortcuts", "keybindings.version"],
    // Re-selected on every keystroke in the note, so it's cheap while closed and memoized while open.
    select: (s) => {
      const sh = s.ui.shortcuts;
      if (!sh.open) return CLOSED;
      if (sheetMemo?.key === sh && sheetMemo.version === s.keybindings.version) return sheetMemo.value;
      const platform = displayPlatform(sh.platform, bridge.platform);
      const groups = cheatSheet(allBindings(platform), catalog, { query: sh.query, layer: sh.layer, platform });
      const count = groups.reduce((n, g) => n + g.rows.length, 0);
      const summary = count ? catalog.format("shortcuts.count", { count }) : catalog.format("shortcuts.empty", { query: sh.query.trim() });
      const layers = ["all", ...KEY_LAYERS].map((l) => option(l, `shortcuts.layer.${l}`));
      const platforms = [option("mac", "shortcuts.platform.mac"), option("pc", "shortcuts.platform.pc")];
      // Keys that run more than one command, from keybindings.json (D-170), at the top.
      const conflicts = keybindings.conflictTexts(s).map((text, i) => ({ id: `c${i}`, text }));
      const value = { ...sh, layers, platforms, groups, count, summary, conflicts, hasConflicts: conflicts.length > 0 };
      sheetMemo = { key: sh, version: s.keybindings.version, value };
      return value;
    },
  });
  viewModels.register({
    id: "vm.canvas",
    schema: {
      type: "object",
      properties: {
        noteKey: { type: "string" },
        initialMarkdown: { type: "string" },
        plainText: { type: "boolean" },
        status: { type: "string", enum: ["loading", "ready", "error"] },
        saveState: { type: "string", enum: ["saved", "saving", "unsaved", "error"] },
        saveProblem: { type: "boolean" },
        readOnly: { type: "boolean" },
        problem: { type: "boolean" },
        problemLabel: { type: "string" },
      },
    },
    // Not note.markdown: typing never re-selects the canvas (PRF-11). It shows one note, by path.
    reads: ["note.key", "note.initialMarkdown", "note.status", "note.saveState", "note.path", "workspace.access", "workspace.folder", "sync", "ui.conflict.held"],
    shows: (s) => (s.note.path ? [{ kind: "note", path: s.note.path }] : []),
    select: (s) => ({
      noteKey: s.note.key,
      initialMarkdown: s.note.initialMarkdown,
      plainText: /\.txt$/i.test(s.note.path ?? ""),
      status: s.note.status,
      saveState: s.note.saveState,
      saveProblem: s.note.saveState === "error",
      readOnly: noteReadOnly(s),
      // The trigger's dot shows a save or sync problem (Feedback → Save and sync status).
      problem: s.note.saveState === "error" || Boolean(s.sync.problem) || Boolean(s.ui.conflict.held),
      problemLabel: s.note.saveState === "error" ? (catalog.has("trigger.saveProblem") ? catalog.format("trigger.saveProblem") : "")
        : s.ui.conflict.held && catalog.has("trigger.conflict") ? catalog.format("trigger.conflict")
          : s.sync.problem && catalog.has("trigger.syncProblem") ? catalog.format("trigger.syncProblem") : "",
    }),
  });

  // ---- the save state: the bottom-left pill's icon (EDT-11, UI-12, D-132) ----
  // The time of day, not "2 min ago": nothing repeats on a timer at rest to keep a relative time true (PRF-04).
  const timeOfDay = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const when = (at: number) => timeOfDay.format(at);
  const backupDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
  const localLocation = (s: AppState) => Boolean(s.note.path && s.note.status === "ready" && bridge.workspace?.revealItem && !s.sync.git && !s.workspace.repo);
  commands.register({
    id: "note.revealLocal", title: `command.files.showItem.${bridge.platform === "macos" ? "macos" : bridge.platform === "linux" ? "linux" : "windows"}`, icon: "hardDrive",
    enabled: localLocation,
    run: async () => {
      const path = store.state.note.path;
      if (!path || !bridge.workspace?.revealItem) return;
      try { await bridge.workspace.revealItem(path); }
      catch { toast(catalog.format("toast.revealItemFailed"), { tone: "error" }); }
    },
  });
  viewModels.register({
    id: "vm.saveState",
    schema: {
      type: "object",
      properties: {
        visible: { type: "boolean" },
        backupVisible: { type: "boolean" }, local: { type: "boolean" }, location: { type: "string" }, locationLabel: { type: "string" },
        interactive: { type: "boolean" },
        state: { type: "string", enum: ["savedLocal", "pending", "syncing", "synced", "offline", "error"] },
        label: { type: "string" }, text: { type: "string" }, cardLabel: { type: "string" },
        backingUp: { type: "boolean" }, canBackUp: { type: "boolean" },
        backupTime: { type: "string" }, waitingText: { type: "string" }, backupReason: { type: "string" },
        icon: { type: "string" }, tone: { type: "string", enum: ["neutral", "accent", "warning", "danger", "success"] },
        helpTopic: { type: "string", description: "How to fix this: the backup problem's cause in Couldn't back up (WP-10.7), or empty." },
      },
    },
    reads: ["sync", "recoveryAlert", "note.saveState", "note.path", "note.status", "workspace"],
    select: (s) => {
      const alert = recoveryAlertView({
        report: s.recoveryAlert.report,
        sync: s.sync,
        folder: s.workspace.folder,
        repository: s.workspace.repo,
        cornerOpen: s.recoveryAlert.cornerOpen,
        headerOpen: s.recoveryAlert.headerOpen,
      }, catalog);
      const state = alert.active ? alert.cornerState : saveStateOf(s.sync, s.note.saveState === "unsaved" || s.note.saveState === "saving");
      const label = alert.active ? alert.alertLabel
        : !catalog.has("save.state.savedLocal") ? ""
          : state === "synced" ? (s.sync.backedUpAt !== undefined ? catalog.format("save.state.synced", { time: when(s.sync.backedUpAt) }) : catalog.format("save.state.syncedNow"))
            : catalog.format(`save.state.${state}`);
      const text = alert.active ? alert.cornerText
        : !s.sync.asked || !catalog.has("save.label.done") ? "" : catalog.format(s.sync.asked === "done" ? "save.label.done" : "save.label.syncing");
      // The card opens even for local-only notes; its backup action explains when Git is unavailable.
      const backingUp = state === "syncing";
      const local = localLocation(s);
      const folder = dirOf(s.note.path ?? "");
      const location = /^[A-Za-z]:[\\/]|^\//.test(folder) ? folder : joinPath(s.workspace.folder ?? "", folder);
      const backupVisible = !local && Boolean(bridge.sync) && Boolean(s.note.path) && s.note.status === "ready";
      // A repository with no remote keeps history here only: never a backup time or a cloud (D-pending).
      const noRemote = s.sync.git && s.sync.remote === false;
      return {
        visible: local || backupVisible, backupVisible, local, location,
        locationLabel: catalog.format("local.location.label", { location, action: catalog.format(`command.files.showItem.${bridge.platform === "macos" ? "macos" : bridge.platform === "linux" ? "linux" : "windows"}`) }),
        interactive: Boolean(bridge.sync), state, label, text,
        cardLabel: alert.active ? catalog.format("recoveryAlert.cardLabel") : catalog.format("save.backup.title"),
        backingUp, canBackUp: s.sync.git && !noRemote && !backingUp,
        backupTime: noRemote ? catalog.format("save.backup.none")
          : s.sync.backedUpAt === undefined ? catalog.format("save.backup.unknown")
            : catalog.format("save.backup.last", { time: backupDate.format(s.sync.backedUpAt) }),
        waitingText: noRemote ? catalog.format("save.backup.local")
          : catalog.format(backingUp ? "save.backup.progress" : s.sync.waiting ? "save.backup.waiting" : s.sync.unknown ? "repoBackup.unknown" : "save.backup.current", { count: s.sync.waiting ?? 0 }),
        backupReason: catalog.format(backingUp ? "save.backup.progress" : "save.backup.local"),
        icon: alert.active ? alert.icon : state === "error" ? "warning" : noRemote ? "hardDrive" : state === "offline" ? "cloudOff" : backingUp ? "cloudUp" : state === "synced" ? "cloudCheck" : "cloud",
        tone: alert.active ? alert.tone : state === "error" || state === "offline" ? "danger" : backingUp ? "accent" : state === "synced" ? "success" : "neutral",
        helpTopic: !alert.active && (state === "error" || state === "offline") ? syncHelp(s.sync.problem ?? (state === "offline" ? "offline" : "failed")) : "",
      };
    },
  });
  // ---- backup by repository: the icon on each Files section's heading, and its card (FIL-14, D-191) ----
  const REPO_VIEW = {
    type: "object" as const,
    properties: {
      visible: { type: "boolean" as const }, hasRepository: { type: "boolean" as const }, repositoryLink: { type: "boolean" as const }, backingUp: { type: "boolean" as const }, canBackUp: { type: "boolean" as const },
      state: { type: "string" as const, enum: ["savedLocal", "pending", "syncing", "synced", "offline", "error"] },
      ...Object.fromEntries(["name", "stateText", "label", "repository", "backupTime", "waitingText", "backupReason"].map((k) => [k, { type: "string" as const }])),
      icon: { type: "string" as const }, tone: { type: "string" as const, enum: ["neutral", "accent", "danger", "success"] },
    },
  };
  viewModels.register({
    id: "vm.repoBackup",
    schema: { type: "object", properties: { private: REPO_VIEW, public: REPO_VIEW } },
    reads: ["sync", "repoBackup"],
    select: (s) => ({
      private: repoBackupView("private", s.repoBackup.private, s.sync, catalog),
      public: repoBackupView("public", s.repoBackup.public, s.sync, catalog),
    }),
  });

  return {
    store, commands, viewModels, messages: catalog, bridge, flush,
    idle: () => tracker.idle(),
    keySeen: () => menuBar.keySeen(),
    warmUp,
    useSearch: (service) => {
      activeSearch?.stop();
      activeSearch = service;
      spotlight.attach(service);
      findAll.useSearch(service);
    },
    onEditorAction(listener) {
      editorListeners.add(listener);
      return () => editorListeners.delete(listener);
    },
    async start() {
      windowApp.start();
      textMenuApp.start();
      const missing = await recover.begin();
      // Recovery owns a missing folder; source reads wait for verified admission.
      const formatRead = missing ? Promise.resolve() : workspace.prepare();
      const [loaded, synced] = await Promise.all([
        bridge.loadAppState().catch(() => ({ version: 1 as const })),
        missing ? undefined : bridge.settings?.load().catch(() => undefined),
      ]);
      deviceState = loaded;
      // Synced settings, when they're on, are read over this device's own (PRV-03).
      settingsFile = synced?.available ? parseSettings(synced.text) : undefined;
      appState = { ...deviceState, ...appStateOfSettings(settingsFile) };
      // Custom themes from the workspace (THM-04, D-173), read at launch only when a slot holds one,
      // to put it back: otherwise nothing about them is read, parsed, or checked at start (PRF-14);
      // the theme manager reads them when it opens.
      const wantsCustom = isCustomId(appState.lightTheme) || isCustomId(appState.darkTheme);
      const customThemes = wantsCustom && !missing ? customThemesOf((await bridge.themes?.list().catch(() => [])) ?? []) : [];
      if (customThemes.length) store.update((s) => ({ ...s, appearance: { ...s.appearance, customThemes } }));
      store.update((s) => ({ ...s, settingsSync: !synced?.available ? "unavailable" : settingsFile ? "on" : "off" }));
      store.update((s) => ({
        ...s,
        appearance: {
          ...s.appearance,
          mode: appState.appearance ?? "system",
          ...(appState.fontSize ? { fontSize: appState.fontSize } : {}),
          // Unknown or removed themes fall back to the defaults rather than failing.
          lightTheme: kindOf({ customThemes }, appState.lightTheme) === "light" ? appState.lightTheme! : DEFAULT_THEMES.light,
          darkTheme: kindOf({ customThemes }, appState.darkTheme) === "dark" ? appState.darkTheme! : DEFAULT_THEMES.dark,
          ...((CONTENT_FONTS as readonly string[]).includes(appState.contentFont ?? "") ? { contentFont: appState.contentFont as ContentFont } : {}),
          ...((UI_SCALES as readonly number[]).includes(appState.uiScale ?? 0) ? { uiScale: appState.uiScale! } : {}),
          ...(onSteps(appState.lineHeight, LINE_HEIGHT) !== undefined ? { lineHeight: onSteps(appState.lineHeight, LINE_HEIGHT)! } : {}),
          ...(onSteps(appState.measure, MEASURE) !== undefined ? { measure: onSteps(appState.measure, MEASURE)! } : {}),
          ...((PARAGRAPH_SPACINGS as readonly string[]).includes(appState.paragraphSpacing ?? "") ? { paragraphSpacing: appState.paragraphSpacing as ParagraphSpacing } : {}),
          ...(onSteps(appState.focusDim, FOCUS_DIM) !== undefined ? { focusDim: onSteps(appState.focusDim, FOCUS_DIM)! } : {}),
        },
        // Focus mode is on for new installs: it's a signature feature (D-04).
        focusMode: appState.focusMode ?? true,
        outlinePinned: appState.outlinePinned === true,
        printPageNumbers: appState.printPageNumbers === true,
        ...(typeof appState.outlineWidth === "number" && appState.outlineWidth > 0 ? { outlineWidth: Math.round(appState.outlineWidth) } : {}),
        // The toolbar's six, as pinned on this device (UI-08, D-170).
        toolbarPinned: validPinned(appState.toolbarPinned, pinnable(), DEFAULT_TOOLBAR),
      }));
      bridge.onSystemSchemeChange((system) => store.update((s) => ({ ...s, appearance: { ...s.appearance, system } })));
      await formatRead;
      // The person's own keys, before the first key can be pressed (KEY-07, D-170).
      await keybindings.load();
      // The notes folder is missing (FRE-11, D-212): the recovery view, and nothing that reads or
      // writes the folder (no note, Files, backup or setup) until the shell has one again and starts
      // the app over. The first run's steps are still there, for Sign in again and Choose your notes.
      // What the last session left is asked for now, and never delays the first note (PRF-02).
      // Files → Recovered shows once the launch has sorted what the last session left (D-221).
      const recovering = missing ? undefined : drafts.start().catch(() => {}).then(() => files.listRecovered());
      if (missing) await firstRun.begin({ ...appState, firstRun: "done" });
      // The desktop's first run shows over the blank canvas; the first note opens when it's done (FRE-01).
      else if (bridge.windows?.initialOpen || !(await firstRun.begin(appState))) {
        // A panel pinned on this device is there from the first frame, so the text never jumps aside (D-161).
        files.restoreSort(appState.filesSort);
        files.restoreLabel(appState.filesLabel);
        files.restoreShortcuts(appState.filesPins, appState.filesRecent);
        files.restorePinned(appState.filesPinned, appState.filesWidth);
        // Restore the person's last note, including a blank Markdown note (D-397).
        // A window opened for a note opens that note (DSK-06, D-179); the first window, the last one.
        let remembered: string | undefined;
        let restoreFailed = false;
        // An unreadable launch record (D-397) is treated as missing and said once: the project's most recent
        // note from Recent opens instead, else the empty-Untitled path. It never blocks entry.
        let lastFailed = false;
        launchRestoring = true;
        launchRestoreWarned = false;
        const currentProjectNote = (path: string | undefined) => {
          const folder = store.state.workspace.folder;
          if (!path || !folder || !bridge.projects || bridge.projects.local) return path;
          const normalize = (value: string) => {
            const normalized = value.replace(/\\/g, "/").replace(/\/+$/, "");
            return bridge.platform === "windows" ? normalized.toLowerCase() : normalized;
          };
          return atOrUnder(normalize(path), normalize(folder)) ? path : undefined;
        };
        if (bridge.projects && !bridge.windows?.initialNote && !bridge.windows?.initialOpen) {
          try { remembered = currentProjectNote(await bridge.projects.lastNote()); }
          catch {
            lastFailed = true;
            launchRestoreFailed();
            try { remembered = currentProjectNote(await bridge.projects.recentNote?.()); }
            catch { remembered = undefined; }
          }
        }
        const saved = currentProjectNote(appState.lastNotePath || undefined);
        let last = bridge.windows?.initialOpen ? undefined : bridge.windows?.initialNote ?? remembered ?? saved;
        // The project's session (D-420): its opened-files tabs in order and the active note, with no Untitled on top.
        // Notes that are gone are dropped quietly; a note that can't be read is an error, and the saved tabs stay as they were.
        let sessionGone = false;
        // The tabs come from the protected launch record (private notes included); state.json's public-only list
        // is the fallback for a record saved before tabs were kept there, or one that can't be read.
        let savedTabs: readonly string[] | undefined = appState.filesOpened;
        if (bridge.projects?.opened && !lastFailed && !restoreFailed && !bridge.windows?.initialOpen && !bridge.windows?.initialNote && !bridge.windows?.secondary) {
          try { savedTabs = (await bridge.projects.opened()) ?? savedTabs; }
          catch { restoreFailed = true; launchRestoreFailed(); }
        }
        const sessionTabs = bridge.windows?.initialOpen || bridge.windows?.initialNote || bridge.windows?.secondary || restoreFailed
          ? undefined : (savedTabs ?? []).map(currentProjectNote).filter((path): path is string => Boolean(path));
        if (sessionTabs?.length && bridge.readNoteIfExists) {
          const plan = await probeSession(sessionTabs, last);
          if (plan.kind === "error") {
            restoreFailed = true;
            sessionRetry = { tabs: sessionTabs, active: last };
            toast(catalog.format("project.session.restoreFailed"), {
              tone: "error", sticky: true, mustReadReason: "recovery-decision",
              action: { command: "project.session.retry", label: catalog.format("toast.retry") },
            });
          } else {
            files.restoreOpened(plan.kind === "restore" ? plan.opened : []);
            if (plan.kind === "restore") last = plan.active;
            else { sessionGone = plan.gone; last = undefined; }
          }
        } else if (sessionTabs) files.restoreOpened([]);
        let reopened = last !== undefined && (await openNote(last));
        const tried = last !== undefined ? [last] : [];
        // A crash can leave protected metadata behind a completed rename. The saved disk path is
        // still usable; explicit window targets never fall back to a different note.
        if (!reopened && !bridge.windows?.initialOpen && !bridge.windows?.initialNote && remembered && saved && saved !== remembered) {
          launchRestoreFailed();
          tried.push(saved);
          reopened = await openNote(saved);
        }
        // A last note that's gone (deleted, renamed or moved) leaves the project without history: it starts
        // writing (D-397). Only a confirmed absence counts; a failed read stays an error.
        let lastGone = false;
        if (!reopened && tried.length && !bridge.windows?.initialNote && !bridge.windows?.initialOpen && bridge.readNoteIfExists) {
          try { lastGone = (await Promise.all(tried.map(path => bridge.readNoteIfExists!(path)))).every(text => text === null); }
          catch { lastGone = false; }
        }
        let startupSuperseded = false;
        if (!reopened && (!last || lastGone || sessionGone) && !restoreFailed && !bridge.windows?.initialOpen && !bridge.windows?.secondary
          && store.state.workspace.access === "write" && bridge.projects?.firstNote) {
          const initialKey = store.state.note.key;
          const initialPath = store.state.note.path;
          try {
            reopened = await tracker.run("project.firstNote", "command.note.new", async () => {
              const path = await bridge.projects!.firstNote!(...(lastGone || sessionGone || lastFailed ? ["history" as const] : []));
              startupSuperseded = store.state.note.key !== initialKey || store.state.note.path !== initialPath;
              if (startupSuperseded) return false;
              if (!path) return false;
              const opened = await openNewNote(path, () => store.state.note.key === initialKey && store.state.note.path === initialPath);
              if (!opened && store.state.note.path !== path) startupSuperseded = true;
              return opened;
            }, undefined, "fn:project.firstNote");
          } catch (error) {
            startupSuperseded = store.state.note.key !== initialKey || store.state.note.path !== initialPath;
            console.error("First project note failed", error);
            toast(catalog.format("newNote.createFailed"), { tone: "error" });
          }
        }
        if (!reopened && !startupSuperseded && bridge.projects) await projects.start();
        else if (!reopened && !startupSuperseded) await load(await bridge.defaultNotePath());
        launchRestoring = false;
        // A link the app was opened with goes on from the note it opened (D-165).
        if (!bridge.windows?.initialOpen) void deepLinks.take();
      }
      if (!missing) {
        // What a crash left is back in its notes, or waits for a choice; one toast says so, calmly.
        await recovering;
        workspace.start();
        sync.start();
        recoveryAlert.start();
        repoBackup.start();
        setup.start();
      }
      await browser.start();
      if (!missing && bridge.access) await commands.run("share.manage.load");
      // Once every command is registered and the first note is open: the menu bar never delays the caret (PRF-02).
      menuBar.start();
      if (bridge.startupNotice === "preview-carry-over") {
        toast(catalog.format("toast.previewCarryOverFailed"), { tone: "warning", sticky: true, mustReadReason: "profile-carry-over" });
      }
      if (bridge.startupNotice === "file-open") toast(catalog.format("project.open.fileFailed"), { tone: "error" });
    },
  };
}
