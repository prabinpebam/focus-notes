import type { Platform } from "./commands.ts";
import { lastWord } from "./scan.ts";
import type { WorkspaceChange, WorkspaceScan } from "./workspace.ts";
import type { SetupBridge } from "./setup.ts";
import type { ExistingCopy, FirstRunBridge, FirstRunStep } from "./first-run.ts";

import type { RecoverBridge } from "./recover.ts";
import type { SyncAlertBridge } from "./recovery-alert.ts";
import type { ConflictChoiceKind, DeletedNote, NoteVersion } from "./history.ts";
import type { KeybindingsBridge } from "./keybindings-app.ts";
import type { HeldNotes } from "./held.ts";
import type { AgentsBridge } from "./agents-app.ts";
import type { NativeWindowBridge, WindowBridge } from "./window-app.ts";
import type { TextMenuBridge } from "./text-menu-app.ts";
import type { AccessBridge } from "./share-manage.ts";
import type { PublishingBridge } from "./sharing-preview.ts";
import type { DiagnosticsPreview, TimingSummary } from "./diagnostics.ts";
import type { FeedbackCopied, FeedbackInput, FeedbackResult } from "./feedback.ts";

export type CleanupReason = "file-lock" | "window-ack" | "notify" | "watch" | "unknown";
export interface CleanupIssue { scope: string; reason: CleanupReason }
export interface CleanupStatus { cleanupPending: string[]; cleanupIssues: CleanupIssue[] }

export type ProjectCreateStep = "check" | "folder" | "history" | "repository" | "push" | "profile";
export type ProjectCreateResult = string | { folder: string; problem: "github"; repository: string };
export interface ProjectCreateProgress {
  request: string;
  steps: ProjectCreateStep[];
  step: ProjectCreateStep;
  done: boolean;
}

/**
 * Services a shell provides. The Electron preload implements this as `window.focusNotes`;
 * tests implement it in memory. The app never talks to Node or the network directly.
 */
export interface PlatformBridge {
  canCache?(): Promise<boolean>;
  onPrivacyCleared?(listener: () => void): () => void;
  onPrivacyResumed?(listener: () => void): () => void;
  removedRoots?(): Promise<string[]>;
  onPrivacyFiltered?(listener: (roots: readonly string[]) => void): () => void;
  platform: Platform;
  /** Dirty watcher reads observe changes without acknowledging new text-file bytes for saving. */
  readNote(path: string, acknowledge?: boolean): Promise<string>;
  readImage?(note: string, src: string): Promise<string>;
  copyImage?(note: string, src: string, alt: string, caption: string): Promise<void>;
  saveImage?(note: string, src: string): Promise<boolean>;
  /** Stage a bounded derived asset without overwriting or deleting the source, including on failure. */
  createImageCopy?(note: string, src: string, data: string, expected: string): Promise<{ src: string; width: number; height: number }>;
  importImages?(note: string, inputs?: readonly { data: string }[], replace?: boolean): Promise<{ batch: string; images: { src: string; width: number; height: number }[] } | undefined>;
  finishImageImport?(batch: string, keep: boolean): Promise<void>;
  /** As readNote, but only a missing file is null; permission and other read failures still reject. */
  readNoteIfExists?(path: string): Promise<string | null>;
  /**
   * Several notes' text at once, for the search index (D-107): `null` for one that can't be read.
   * Reads past the note snapshot, which is for notes people open (PRF-10). Optional: without it the
   * index reads with `readNote`.
   */
  readNotes?(paths: readonly string[]): Promise<(string | null)[]>;
  /**
   * Atomic write: temporary file, then rename. With `expected` (the text the app knows is on disk:
   * what it last read or wrote there), the shell first checks the file still holds it and, when
   * another program changed it meanwhile, writes nothing and resolves to the text it found
   * (`{ outside }`, D-92, DEF-26). A missing file is written.
   */
  writeNote(path: string, content: string, expected?: string): Promise<void | { outside: string }>;
  /** Shows the open dialog. Resolves to undefined if cancelled. */
  chooseNote(): Promise<string | undefined>;
  /** A free path for a new untitled note next to the given note, or in the notes folder. */
  newNotePath(near?: string): Promise<string>;
  /** Enters or leaves full screen (DSK-04). Absent where the shell can't. */
  toggleFullScreen?(): void;
  /**
   * Prints the page as it's laid out now through the system's print dialog (SHR-12, D-230), with
   * `title` as the job's name. Resolves when the dialog closes, printed or cancelled. Absent where the shell can't.
   */
  print?(o: { title: string }): Promise<void>;
  /** Decode the rendered print images; unavailable pixels become their descriptions before printing. */
  preparePrintImages?(): Promise<void>;
  /** The default note for a first launch, created if missing. */
  /** The workspace's custom theme files (THM-04, D-173): `private/.focus-notes/themes/*.json`, or `.focus-notes/themes/` without a private repository. */
  themes?: {
    list(): Promise<{ file: string; text: string }[]>;
    /** Writes a new theme file (`<slug>.json`) there, never over another. Resolves to its file name. */
    save?(file: string, text: string): Promise<string>;
    /** Deletes a theme file there. */
    remove?(file: string): Promise<void>;
    /** Shows a theme file in the system's file manager. */
    reveal?(file: string): Promise<void>;
  };
  defaultNotePath(): Promise<string>;
  loadAppState(): Promise<AppStateFile>;
  /** A nonpersistent startup outcome, announced once by the existing notification surface. */
  startupNotice?: "preview-carry-over" | "file-open";
  saveAppState(state: AppStateFile): Promise<void>;
  /** The OS color scheme, and changes to it. */
  systemScheme(): "light" | "dark";
  onSystemSchemeChange(listener: (scheme: "light" | "dark") => void): () => void;
  /** Marks the moment the caret is ready, for the start-time budget (PRF-02). */
  markReady?(): void;
  /** Notes the shell keeps itself (the web app's IndexedDB). When present, Open… shows them in-app. */
  listNotes?(): Promise<NoteSummary[]>;
  /** Opens a page in a new tab or the default browser. Only GitHub's own pages are ever opened. */
  openExternal?(url: string): void;
  /**
   * Opens a link from a note in the default browser or a new tab (EDT-13). Shells accept only
   * http, https, and mailto, and the app window itself never navigates.
   */
  openLink?(url: string): void;
  /** Puts text on the clipboard (a link's address). */
  copyText?(text: string): Promise<void>;
  /** The instance this web app was deployed with: its public notes and its vault (PKG-08, PKG-10). */
  instance?: InstanceBridge;
  /** Saves every note written here as one bundle file (PKG-11). Resolves to the number of notes. */
  exportNotes?(): Promise<number>;
  /** Asks for a bundle file and adds its notes here, never replacing any (PKG-11). Undefined if cancelled. */
  importNotes?(): Promise<{ added: number; renamed: number } | undefined>;
  /** The workspace: its notes and folders, its format, and changes made outside the app (WP-2.3). */
  workspace?: WorkspaceBridge;
  /**
   * Read-only deep links (WP-7.3, D-165): the link the shell was opened with, checked and resolved
   * inside the workspace, taken once; and a signal when another arrives. The desktop's only.
   */
  deepLinks?: { take(): Promise<ResolvedDeepLink | undefined>; onArrive(listener: () => void): () => void };
  /** Settings → Agents (WP-7.4, D-166): agents.json, the snippets, recent agent changes, and the command-line tool. The desktop's only. */
  agents?: AgentsBridge;
  /** keybindings.json in the app's data folder (KEY-07, D-170). The desktop's only. */
  keybindings?: KeybindingsBridge;
  /** Commits and pushes with the user's own Git (the desktop, WP-3.3). Absent in the browser. */
  sync?: SyncBridge;
  /** Sets up the user's instance on GitHub and this computer (the desktop, FRE-08). Absent in the browser. */
  setup?: SetupBridge;
  /** The desktop's first run: Git, signing in, the identity, and the workspace (FRE-01). Absent in the browser. */
  firstRun?: FirstRunBridge;
  /**
   * The notes folder is missing at start (FRE-11, FRE-12, D-212): what the workspace record says
   * about it, and the ways back. The desktop's only.
   */
  recover?: RecoverBridge;
  /** Account and sync recovery alert while writing carries on (FRE-13, G5.4, D-213). The desktop's only. */
  syncAlert?: SyncAlertBridge;
  /** Synced settings in the private repository (PRV-03, D-46). Absent where there can't be one (the browser). */
  settings?: SettingsBridge;
  /** Share audiences in the private repository's access.json (WP-5.3, D-134). Absent in the browser. */
  access?: AccessBridge;
  /** Publish and Unpublish to the paired public site (G3, SHR-20/25/26). Absent in the browser. */
  publishing?: PublishingBridge;
  /** The window the app draws and manages itself on Windows and Linux (DSK-03, D-14). Absent on macOS and in the browser. */
  window?: WindowBridge;
  /** macOS's native window: its menu bar and traffic lights (DSK-02, DSK-05, D-14). Absent elsewhere. */
  nativeWindow?: NativeWindowBridge;
  /** The right-click menu in text the app draws (D-204, EDT-14): Windows and Linux. Absent on macOS (the system's menu) and in the browser. */
  textMenu?: TextMenuBridge;
  /**
   * Crash recovery (QLT-03, QLT-06, D-190): each open note's unsaved text is kept as a draft in the
   * app's data folder at least every second, never in the workspace, and what a crash left comes
   * back through the editor. The desktop's; absent in the browser, where the note itself is saved at
   * least every second while typing goes on.
   */
  recovery?: RecoveryBridge;
  /** Windows of their own, one note each (desktop, DSK-06, D-179). Absent where the shell has one window. */
  windows?: WindowsBridge;
  /** Local project windows, isolated from each other's workspace services. */
  projects?: {
    local?: boolean;
    localNote(): Promise<void>;
    /** A retained request ID returns the same completed copy rather than importing twice after a lost reply. */
    importLocal(path: string, folder: string, request?: string): Promise<string>;
    upload(): Promise<string | undefined>;
    edited(path: string): Promise<void>;
    pin(folder: string, path?: string): Promise<void>;
    /** Shows a folder Open lists in File Explorer or Finder. */
    reveal?(folder: string): Promise<void>;
    /** A listed project's size line (D-346): counted in the main process, cached per folder. */
    stats?(folder: string): Promise<ProjectStats>;
    /** Opens a listed project's GitHub repository, rebuilt from its own Git remote; never a URL from the window (D-346). */
    openRepo?(folder: string): Promise<void>;
    /** Open file…: the platform picker; a file in this window's project comes back to open here. */
    openFile?(): Promise<{ file: string; here: boolean } | undefined>;
    saveAsMarkdown?(path: string, text: string): Promise<string | undefined>;
    onFileError?(listener: () => void): () => void;
    /** Open from GitHub…: the account's own repositories (never templates). */
    githubRepos?(): Promise<{ owner: string; name: string; private: boolean }[]>;
    /** Clones a repository into a new project and opens its window; `use`: a folder `githubCopies` offered, fast-forwarded only and opened instead (D-415). */
    openGitHub?(owner: string, name: string, use?: string): Promise<void>;
    /** Copies of that repository already on this computer, newest first (D-415). Read-only. */
    githubCopies?(owner: string, name: string): Promise<ExistingCopy[]>;
    lastNote(): Promise<string | undefined>;
    /** The project's most recent note from Recent, asked for only when lastNote can't be read (D-397); rejects when Recent can't be read either. */
    recentNote?(): Promise<string | undefined>;
    /** The opened-files tabs in order (D-420), private notes included, from OS-protected storage; undefined: none saved yet. */
    opened?(): Promise<string[] | undefined>;
    /** Saves the opened-files tabs in order to OS-protected storage, beside the last note. */
    rememberOpened?(paths: string[]): Promise<void>;
    /**
     * Exclusively creates an ordinary first note only in a positively verified empty project. `"history"`:
     * the remembered last note is gone, so only an empty Untitled is admitted, never a written certified one.
     */
    firstNote?(reason?: "history"): Promise<string | undefined>;
    position(path: string): Promise<{ from: number; to: number; scroll: number } | undefined>;
    remember(path: string, position?: { from: number; to: number; scroll: number }): Promise<void>;
    list(): Promise<ProjectEntry[]>;
    open(folder: string, note?: string): Promise<void>;
    choose(): Promise<string | undefined>;
    onNote?(listener: (path: string) => void): () => void;
    parent(): Promise<string>;
    chooseParent(parent: string): Promise<string | undefined>;
    check(parent: string, name: string): Promise<{ folder: string; problem: string }>;
    /** Whether the signed-in account already has a repository by this name; undefined when GitHub can't say. Read-only. */
    repoTaken?(name: string): Promise<boolean | undefined>;
    /** github: also a new private repository, named repo, on the signed-in account; otherwise on this computer only. */
    create(input: { parent: string; name: string; accent: string; logo: string; request?: string; github?: boolean; repo?: string }): Promise<ProjectCreateResult>;
    continueCreate?(folder: string, request?: string): Promise<ProjectCreateResult>;
    pendingCreate?(): Promise<{ folder: string; name: string; accent: string; logo: string; repo: string } | undefined>;
    onCreateProgress?(listener: (progress: ProjectCreateProgress) => void): () => void;
    cancelCreate?(request: string): Promise<void>;
  };
  /** False turns the warm-up after start off, as in end-to-end tests (PRF-10). */
  warmUp?: boolean;
  /**
   * The demo at /demo/ (WP-10.6, D-177): the web app on sample notes kept in the visitor's browser.
   * Present only there: its quiet banner says so, with Download and Reset demo.
   */
  demo?: DemoBridge;
  /**
   * How the window is composited (D-121): in software the note's edges fade without the blur. The
   * desktop's; absent in the browser, which can't tell, and keeps the blur.
   */
  compositing?: CompositingBridge;
  /**
   * Local diagnostics (QLT-04, D-140): the shell builds the report from facts, redacts it, and
   * copies or saves it. Nothing is sent. The desktop's; absent in the browser.
   */
  diagnostics?: DiagnosticsBridge;
  /**
   * Send feedback (QLT-07, D-203): the shell posts an issue to the project's fixed repository with
   * the signed-in token, which never reaches the window, or opens GitHub's new-issue form. The
   * desktop's; the browser continues on GitHub through `openExternal`.
   */
  feedback?: FeedbackBridge;
  /**
   * AI Rewrite (desktop): the main process keeps the service and its key (sealed with the system's
   * key store) and makes the one request. The key goes in once and never comes back to the window.
   */
  ai?: AiBridge;
}

export interface ProjectEntry {
  folder: string;
  name: string;
  accent: string;
  logo: string;
  logoSrc?: string;
  lastNote?: string;
  pinned?: boolean;
  rank?: number;
  recent?: { path: string; rank: number; pinned: boolean }[];
  /** Its Recent record couldn't be read (D-397): `recent` is empty because of an error, not because there are none. */
  recentUnreadable?: boolean;
  localNotes?: boolean;
  /** owner/repo of the folder's GitHub remote, read from its own Git config (D-346). */
  repo?: string;
  /** The last count of the folder, when there is one: the card shows it at once while it's recounted. */
  stats?: ProjectStats;
}

/** A project's size line (D-346): hidden files and folders left out. */
export interface ProjectStats { bytes: number; files: number; media: number; folders: number }

/** Settings → AI as the window sees it: its connections and the Writer, never a key. */
export interface AiSettingsView { writer: string; connections: import("./ai-providers.ts").AiConnectionView[] }
/** A connection being added or changed; `key` crosses once, and an empty one keeps the saved key. */
export interface AiConnectionInput { id?: string; provider: string; name: string; endpoint: string; model: string; deployment?: string; apiVersion?: string; account?: string; key?: string }
export interface AiConnectionDetailInput { id?: string; provider: string; field: "name" | "endpoint" | "model" | "deployment" | "apiVersion" | "account"; value: string }
export interface AiBridge {
  /** Confirm image input from each saved integration's own metadata, never from its model name. */
  captionSettings?(): Promise<AiSettingsView>;
  /** Only this bounded metadata-free raster and instruction cross; the choice never changes Writer. */
  captionStart?(id: string, input: { connection: string; instruction: string; image: string }): Promise<void>;
  captionCancel?(id: string): Promise<void>;
  onCaptionEvent?(listener: (event: unknown) => void): () => void;
  settings(): Promise<AiSettingsView>;
  save(input: AiConnectionInput): Promise<AiSettingsView>;
  /** One independent detail. Never accepts a key or contacts a provider. */
  saveDetail(input: AiConnectionDetailInput): Promise<AiSettingsView & { id: string }>;
  /** Provider-check a synthetic request before sealing a replacement key durably. */
  saveKey(input: { id: string; key: string }): Promise<AiSettingsView>;
  remove(id: string): Promise<AiSettingsView>;
  writer(id: string): Promise<AiSettingsView>;
  /** One short synthetic request to the saved connection; never note text. Rejects with a reason code. */
  test(id: string): Promise<AiSettingsView>;
  /** Local servers answering on this computer's usual ports, with their models. */
  discover(input?: { id: string }): Promise<import("./ai-providers.ts").AiFound[]>;
  discoverCancel?(id: string): Promise<void>;
  onDiscoverEvent?(listener: (event: unknown) => void): () => void;
  /** The models a connection (saved, or the draft with its typed endpoint) lists. */
  models(input: AiConnectionInput): Promise<{ id: string; cloud: boolean }[]>;
  /**
   * Rewrite: starts streaming the Writer's rewrite of `text` under the window's own `id`; its chunks,
   * then `done` or `error` (a reason code, with `retryAfter` seconds for a rate limit), come through
   * `onRewriteEvent`. `path` identifies the source note. The visible integration and the person's
   * Generate action decide what is sent; private notes do not have a separate sending gate.
   */
  rewriteStart(id: string, input: { text: string; instruction: string; path: string; mode?: "write" }): Promise<void>;
  rewriteCancel(id: string): Promise<void>;
  onRewriteEvent(listener: (event: unknown) => void): () => void;
}

export interface FeedbackBridge {
  /**
   * Builds the redacted report to attach (with the window's timings), keeps it in the shell, and
   * returns it for the preview: it's going public, so the person sees exactly what's posted (D-203).
   */
  preview?(timings: TimingSummary[]): Promise<string>;
  /**
   * Posts the issue, with the report last previewed when `attachReport`. Resolves to the issue's
   * number and address, or a problem code; never the token.
   */
  send?(input: FeedbackInput): Promise<FeedbackResult>;
  /** Opens the new-issue form filled in, and copies what the address can't hold: the previewed report when attached, the details when cut. */
  continue(input: FeedbackInput): Promise<FeedbackCopied>;
}

/** A deep link the shell resolved: an existing note's own path (and a heading anchor), or a search. */
export type ResolvedDeepLink = { kind: "open"; path: string; heading?: string } | { kind: "search"; q: string };

export interface DiagnosticsBridge {
  /** A summary of each part of the report, for the preview. */
  preview(): Promise<DiagnosticsPreview>;
  /** Puts the report on the clipboard, with the window's timings summary (names and numbers only). */
  copy(timings: TimingSummary[]): Promise<void>;
  /** Saves the report where the person chooses. False when they cancel. */
  save(timings: TimingSummary[]): Promise<boolean>;

}

/** GPU or software compositing (D-121). */
export type Compositing = "gpu" | "software";
export interface CompositingBridge {
  initial: Compositing;
  /** Changes, as after the GPU process crashed and came back in software. Values other than the two are ignored. */
  onChange(listener: (c: unknown) => void): () => void;
}

/**
 * Crash recovery (QLT-06, D-190, Architecture → Crash recovery). The shell keeps each draft only in
 * the app's data folder and never writes, creates, renames, moves or deletes anything in the
 * workspace for it; recovered text reaches a note only through the person's save or a choice.
 */
export interface RecoveryBridge {
  /**
   * Keeps the open note's unsaved text. `draft` names it for as long as the window has the note open,
   * through every rename; `seq` rises with each handover, and an older one arriving late is dropped.
   * `path` only places a draft the shell doesn't know yet; a known draft keeps the path the shell has.
   */
  keep(draft: string, seq: number, path: string, text: string): Promise<void>;
  /** The text handed over at `seq` is saved: the draft goes, unless a newer text has arrived since. */
  saved(draft: string, seq: number): Promise<void>;
  /** The person left the note without saving its text: its draft goes. */
  discard(draft: string): Promise<void>;
  /**
   * What the last session left, matched to notes now, without writing anything. Told to the first
   * window that asks after a launch or after its renderer was replaced; later asks get nothing.
   */
  found(): Promise<RecoveryFound>;
  /** The drafts that couldn't be placed (Files → Recovered), newest first. */
  recovered(): Promise<RecoveredDraft[]>;
  /** A Recovered draft's text, to read, copy or save as a new note. */
  text(id: string): Promise<string>;
  /** Deletes a Recovered draft (Discard, or once it's saved as a new note). */
  remove(id: string): Promise<void>;
  /** How many drafts this workspace has, of any kind: removing the workspace or signing out asks first when there are some. */
  count(): Promise<number>;
}

/** A draft matched to its note at launch. */
export interface FoundDraft {
  /** The draft's ID: the window opening the note goes on keeping its text under it. */
  draft: string;
  /** Where the note is now (it may have been renamed or moved since). */
  path: string;
  title: string;
  /** The recovered text. */
  text: string;
  /** Only when the note changed since the text was typed over it: the text on disk now. */
  disk?: string;
}

export interface RecoveryFound {
  /** The note is as it was under the text: it opens with the text as unsaved edits. */
  matched: FoundDraft[];
  /** The note changed since: opening it compares the two in the resolver. */
  changed: FoundDraft[];
  /** Drafts that couldn't be placed, waiting in Files → Recovered. */
  recovered: number;
}

/** A draft in Files → Recovered. */
export interface RecoveredDraft {
  id: string;
  title: string;
  /** The folder it was last known in, relative to the workspace ("" at a root's top). */
  where: string;
  /** The note's last known path. */
  path: string;
  /** When its text was last kept, and when it'll be deleted unless saved (30 days later). */
  at: number;
  until: number;
  /** Its length in characters. */
  chars: number;
}

/**
 * `private/.focus-notes/settings.json` (D-46). Syncing is opted into: while the file exists, the
 * synced settings are read from it and written to it, and it's committed like a note.
 */
export interface SettingsBridge {
  /** Whether the workspace has a private repository to sync through, and the file's text while syncing is on. */
  load(): Promise<{ available: boolean; text?: string }>;
  /** Writes the file (syncing on). The shell checks it against the schema first. */
  save(text: string): Promise<void>;
  /** Deletes the file (syncing off). */
  remove(): Promise<void>;
}

/** Why saving to Git or syncing failed (Feedback → Save and sync status). */
export type SyncProblem = "offline" | "auth" | "conflict" | "locked" | "identity" | "signing" | "hook" | "template" | "unreadableRemote" | "failed";
/** Where Git saving stands. Only problems are shown (EDT-11). */
export interface SyncReport {
  /** False when the workspace isn't a Git repository: saving stays local, with no Git UI. */
  git: boolean;
  state: "idle" | "syncing" | "problem";
  problem?: SyncProblem;
  /** Changes not yet on GitHub: notes not committed, and commits not pushed. */
  waiting: number;
  /**
   * False when the notes repository's branch tracks no remote (a project kept on this computer, D-pending):
   * its commits are history here, never a backup, so nothing may say "Backed up". Absent: not known.
   */
  remote?: boolean;
  /** Git couldn't read a repository's status: whether it's backed up isn't known, never "Backed up" (D-414). */
  unknown?: boolean;
}
/**
 * Save and sync (Desktop and Git → Save and sync, D-23). The shell commits on its own after 60 s
 * with no typing and on quit; the app asks at once on Mod+S and when switching notes. Each Files
 * batch is one commit, made by `workspace.apply` itself.
 */
export interface SyncBridge {
  /** Commits written notes and pushes, then resolves with how it went. */
  now(reason: "save" | "switch"): Promise<SyncReport>;
  /** The latest report, from the cached Git status (PRF-07): never waits for a commit. */
  status(): Promise<SyncReport>;
  onStatus(listener: (report: SyncReport) => void): () => void;
  /** Notes changed both here and elsewhere, with both versions (FIL-12). Empty when nothing conflicts. */
  conflicts?(): Promise<NoteConflict[]>;
  /**
   * Settles conflicts as chosen, then syncs (FIL-12, DD-FB-04). A note without a choice stays in
   * conflict, and so does its repository: its commits wait until it's settled.
   */
  resolve?(choices: ConflictChoice[]): Promise<SyncReport>;
  /**
   * New public notes held out of Git until the writer answers, and notes kept on this computer
   * (D-158), as absolute paths. Absent where nothing is held (the browser).
   */
  held?(): Promise<HeldNotes>;
  /** Make it public (backed up with the next save) or Keep it on this computer only. Resolves to the lists after. */
  answerHeld?(path: string, choice: "public" | "local"): Promise<HeldNotes>;
  /** What waits in each repository's notes, from the cached status (FIL-14, D-191). Absent where there's no Git. */
  repos?(): Promise<RepoBackupReport[]>;
  /** Commits everything waiting in one repository's notes (empty folders kept with a `.gitkeep`), then pushes (FIL-14). */
  backupRepo?(repo: RepoId): Promise<SyncReport>;
}

/** A Files section's repository: Private is the `private/` submodule, Public the notes repository (D-191). */
export type RepoId = "private" | "public";
/** What waits for backup in one repository's notes: not committed, or committed and not pushed (FIL-14). */
export interface RepoBackupReport {
  repo: RepoId;
  /** The repository, as owner/name when its remote is on GitHub. */
  name?: string;
  /** Folders added or removed, empty ones included (Git keeps a folder through its `.gitkeep`). */
  folders: number;
  notes: number;
  /** Other files in the notes (images, attachments). */
  other: number;
  /** Commits made here and not pushed yet. */
  commits: number;
  /** False when the repository's branch tracks no remote: nothing here can be backed up (D-pending). */
  remote?: boolean;
  /** Git couldn't read this repository's status: what waits isn't known (D-414). */
  unknown?: boolean;
}

/** A note changed both on this computer and elsewhere since they last synced (FIL-12). */
export interface NoteConflict {
  /** The note's path, in the shell's own spelling. */
  path: string;
  /** This computer's version, or undefined where it was deleted here. */
  mine?: string;
  /** The other version, or undefined where it was deleted there. */
  theirs?: string;
  /** When the other version was made, in ms. */
  theirsAt?: number;
}
/** How to settle one conflicting note. `copyTitle` names the copy of this computer's version, when one is kept. */
export interface ConflictChoice {
  path: string;
  choice: ConflictChoiceKind;
  copyTitle?: string;
}

/**
 * The workspace a shell keeps (Desktop and Git, Web app). Paths are the shell's own, as for
 * `readNote`. The desktop reads a folder and watches it; the browser reads IndexedDB and its site.
 */
/** A file picked for Import files (FIL-15): its name without the extension, and its text. */
export interface ImportedFile {
  name: string;
  /** How its text reads: Markdown as it is, plain text as Markdown too, HTML converted. */
  kind: "markdown" | "text" | "html";
  text: string;
}

export interface WorkspaceBridge {
  /**
   * Where the workspace is, and the text of its format file if it has one (DST-05). Quick: read before the first note opens.
   * `site` is the GitHub Pages address the public root publishes to, once it's known (SHR-03, D-139).
   * `repo` is the notes repository on GitHub, as owner/name, read from its origin (D-188).
   */
  info(): Promise<{ folder: string; format?: string; site?: string; repo?: string }>;
  /** Opens the workspace's folder in the system's file manager (D-188). Desktop only. */
  reveal?(): Promise<void>;
  /** Opens the folder that holds a note, folder or section, with it selected, in the system's file manager (D-192). Desktop only. */
  revealItem?(path: string): Promise<void>;
  /** Opens a folder or section itself in the system's file manager: File Explorer, Finder or the Linux one (D-192). Desktop only. */
  openFolder?(path: string): Promise<void>;
  /** Puts notes and folders on the system's clipboard as files, as a file manager's Copy does (D-192). Desktop only. */
  copyItems?(paths: string[]): Promise<void>;
  /** Every note and folder in the workspace's roots. */
  scan(): Promise<WorkspaceScan>;
  /** Writes the format file, after a migration the person agreed to. */
  writeFormat(text: string): Promise<void>;
  /** Renames a note in its folder. Rejects if the new name is taken, except for a change of case. */
  renameNote(from: string, to: string): Promise<void>;
  /**
   * Applies a batch of file operations as one: every operation is checked first, and if any is
   * refused nothing changes (WP-2.4). In a Git workspace the desktop makes each batch one commit
   * per repository before resolving (FIL-05); a commit that fails is reported through `sync`, and
   * the files stay as the batch left them. A move between the Public and Private roots changes
   * who can see a note: one commit in each repository, private first (FIL-06, D-97). Rejects with
   * an Error whose message ends in an {@link OpErrorCode}.
   */
  apply?(ops: WorkspaceOp[]): Promise<void | { rewrites?: NoteRewrite[] }>;
  /**
   * Asks for an export bundle with the system's open dialog (FRE-10). Only the shell reads the file,
   * refusing one that's too large (the message ends in `tooLarge`) or isn't a bundle. Undefined if cancelled.
   */
  chooseBundle?(): Promise<{ id: string; name: string; notes: number } | undefined>;
  /** Adds the chosen bundle's notes to a root as one batch and one commit, replacing nothing (FRE-10). */
  importBundle?(id: string, to: "private" | "public"): Promise<{ added: number; renamed: number }>;
  /**
   * Asks for files to import with the system's open dialog (FIL-15, D-210). Only the shell knows
   * the files: the app gets a handle and how many were picked. Undefined if cancelled. Desktop only.
   */
  chooseImport?(): Promise<{ id: string; count: number } | undefined>;
  /**
   * Reads the picked files: Markdown, text, HTML, and Word documents as HTML. `skipped` names the
   * files that couldn't be read (too large, unreadable, or past the limit).
   */
  readImport?(id: string): Promise<{ files: ImportedFile[]; skipped: string[] }>;
  /** Notes deleted in the last 30 days, found from Git history (FIL-10). Absent without Git. */
  deleted?(): Promise<DeletedNote[]>;
  /**
   * Puts deleted notes back as one batch and one commit (FIL-10): where they were (or in their
   * root if that folder is gone), or in `folder` of the same root; a taken name is numbered.
   * Resolves to where each went. Rejects like `apply`.
   */
  restore?(ids: string[], folder?: string): Promise<{ path: string; title: string }[]>;
  /** A deleted note's last text, read from Git history only, never from or to its old path (D-440). Rejects when it can't be read. */
  readDeleted?(id: string): Promise<string>;
  /**
   * A note's saved versions from Git, newest first, following renames (FIL-13, D-175): a page at a
   * time, at most `limit`, from HEAD or from a version already listed (`from`, which comes first again).
   * Read only when Note history opens. Absent without Git.
   */
  versions?(path: string, page?: { from?: { commit: string; file: string }; limit: number }): Promise<NoteVersion[]>;
  /** A note's text in one of its versions (a commit and file `versions` listed), or undefined if it can't be read. */
  version?(path: string, commit: string, file: string): Promise<string | undefined>;
  /** Changes made outside the app, in batches (the desktop's file watcher). */
  onChange?(listener: (changes: WorkspaceChange[]) => void): () => void;
  /**
   * Whether the workspace can be removed from this computer (FRE-07): only a Git workspace whose
   * two repositories have nothing that isn't on their remote. Never removes anything.
   */
  removal?(): Promise<RemovalCheck>;
  /**
   * Removes the workspace's local clone and what the data inventory lists for it (PRV-02), after
   * checking again; nothing on GitHub is touched. Resolves `removed` (the window then starts again)
   * or why not.
   */
  remove?(): Promise<RemovalCheck>;
  /**
   * Links an offline project to a new private GitHub repository (project model, slice 3b): not built
   * yet, so Settings offers Link to GitHub only once a shell provides it.
   */
  link?(): Promise<void>;
  /**
   * Deleting the project (PRJ-23, D-413, DD-PROJ-09 to 17): what it would delete, read once the dialog opens.
   * Never deletes anything, and never calls GitHub except to read.
   */
  deletion?(): Promise<DeletionCheck>;
  /** Whether a repository is still on GitHub, read while the person deletes it on GitHub's web page (D-413). */
  repoStatus?(repo: string): Promise<RepoStatus>;
  cancelDelete?(): Promise<void>;
  /** Opens the repository's own Settings page on GitHub, where its Danger Zone is (D-413). */
  openRepoSettings?(repo: string): Promise<void>;
  /** Copies the notes not on GitHub yet to a folder the person picks, outside the project. Undefined when they cancel. */
  exportUnsynced?(): Promise<string | undefined>;
  /**
   * Moves the project's folder and history to the Recycle Bin and forgets it on this computer
   * (DD-PROJ-15). With `keepPrivate`, `private/` is moved beside the folder first, and nothing is
   * recycled if that fails. Resolves `deleted` (the window then shows Open) or why not.
   */
  /** `scope`, in a Private + Public project, says which repositories the person chose to delete on GitHub (D-429). */
  deleteLocal?(opts: { keepPrivate: boolean; scope?: "both" | "public" | "private" }): Promise<DeletionResult>;
  /**
   * The resumable record of a delete that has started to remove something (proposed, D-pending): only
   * the targets' identities and the completed steps, never credentials or note content. Kept in the
   * app's own data so "Finish deleting ⟨name⟩?" can show after a quit or crash.
   */
  deletionRecord?: {
    load(): Promise<DeletionRecord | undefined>;
    save(record: DeletionRecord): Promise<void>;
    clear(): Promise<void>;
  };
}

/** A delete that started to remove something, so it can be finished, never repeated, after a quit or crash. */
export interface DeletionRecord {
  version: 1;
  name: string;
  folder: string;
  kind: "linked" | "offline";
  /** Each repository being deleted on GitHub, and whether the person confirmed it's deleted. */
  repos: { id: string; deleted: boolean }[];
  /** The private notes' repository kept, so `private/` is moved beside the folder. */
  keepPrivate: boolean;
  /** The folder's move to the Recycle Bin started (it may or may not have finished). */
  local: boolean;
}

/** What deleting the project would delete (PRJ-23). */
export interface DeletionCheck {
  /** `linked`: its notes repository is on GitHub. `offline`: on this computer only. */
  kind: "linked" | "offline";
  /** `notProject`: the folder isn't a Focus Notes project, so nothing is deleted. */
  problem?: "notProject";
  name: string;
  folder: string;
  /** owner/name, or "" when offline. */
  repo: string;
  /** The paired public site repository as owner/name, or "" without one. */
  siteRepo?: string;
  /** The private notes' own repository as owner/name, or "" without one. */
  privateRepo: string;
  /** How many private notes `private/` holds. */
  privateCount: number;
  /** How many public notes the site publishes. */
  siteNotes: number;
  /** Notes changed since the last save to GitHub, relative to the folder. */
  unsynced: string[];
  /** Git couldn't say what's on GitHub for at least one repository: `unsynced` may be incomplete, never "all saved". */
  backupUnknown?: boolean;
}

/** A repository on GitHub, as the person deletes it on GitHub's web page (D-413). `gone` requires 404 + valid session. */
export type RepoStatus =
  | { state: "exists"; admin: boolean; owner: string; organization: boolean }
  | { state: "gone" }
  | { state: "offline" }
  | { state: "signin" }
  | { state: "error" }
  | { state: "rateLimit"; retryAt: number };

/** Deleting the project on this computer: done, a file another app holds, refused (not this project's folder), or failed. */
export interface DeletionResult {
  state: "deleted" | "locked" | "refused" | "failed";
  /** Local cleanup refused because private Git history could not be kept safely. */
  reason?: "privateHistory";
  /** The file another app holds, for `locked`. */
  file?: string;
  /** Where the private notes were kept, with `keepPrivate`. */
  privateKept?: string;
}

/**
 * Removing the workspace from this computer: ready, changes not on GitHub yet, not a Git
 * repository, a folder that isn't a Focus Notes workspace, done, or failed.
 */
export interface RemovalCheck {
  cleanupIssues?: CleanupIssue[];
  cleanupPending?: string[];
  state: "ready" | "unpushed" | "notGit" | "notWorkspace" | "removed" | "failed";
  /** Changes not on the remote: uncommitted files, commits not pushed, and stashes, in both repositories. */
  waiting: number;
  folder: string;
  /** The repositories the notes stay in, as owner/name: the notes repository first. */
  repositories: string[];
}

/** One file operation in a batch (Files panel, D-94). Paths are the shell's own. */
export type WorkspaceOp =
  | { op: "createFolder"; path: string }
  | { op: "move"; from: string; to: string }
  /** Desktop: to the system trash until Git keeps deletions (FIL-10). Browser: kept, marked deleted. */
  | { op: "delete"; path: string }
  /** A note's new text, at its path after the batch's moves: links that follow a rename or move (FIL-09, D-95). */
  /** `before`: the text the app read and rewrote; the shell writes nothing if the file holds anything else (DEF-26). */
  | { op: "write"; path: string; text: string; before?: string }
  /** A new note, never over another: a copy the conflict resolver keeps (FIL-12), or a duplicate of `source` (D-162), which gets its own copies of the images only that note owns. */
  | { op: "create"; path: string; text: string; source?: string };

/**
 * A note the shell itself rewrote in a batch: a note moved into the other root points at its own
 * copies of its images (D-365). `from` and `path` are before and after; `before` is the text it read.
 */
export interface NoteRewrite { from: string; path: string; before: string; text: string }

/** Why a batch was refused. The shell's error message ends with one of these. */
export const OP_ERROR_CODES = ["notFound", "taken", "readOnly", "invalid", "intoItself", "trash", "failed", "changed", "missingImage", "recovery"] as const;
export type OpErrorCode = (typeof OP_ERROR_CODES)[number];
/** The code at the end of a shell's error message (Electron prefixes its own words), or "failed". */
export function opErrorCode(error: unknown): OpErrorCode {
  const word = lastWord(error instanceof Error ? error.message : String(error));
  return (OP_ERROR_CODES as readonly string[]).includes(word ?? "") ? (word as OpErrorCode) : "failed";
}

export interface NoteSummary {
  /** Notes written here have plain paths; the instance's are `public:` or `private:` (notes.ts). */
  path: string;
  updated: number;
  title?: string;
}

export type VaultState = "none" | "locked" | "unlocked";
export interface VaultStatus {
  state: VaultState;
  /** The instance owner's GitHub name, once unlocked. */
  owner?: string;
  /** Unlocked with a key this browser remembers (PKG-10). */
  remembered?: boolean;
}

export class UnlockError extends Error {
  /** wrong: the passphrase doesn't open it (one message for every cause). offline, unavailable. */
  readonly code: "wrong" | "offline" | "unavailable";
  constructor(code: "wrong" | "offline" | "unavailable") {
    super(code);
    this.code = code;
  }
}

/**
 * The instance's site, read-only (D-90). The browser never writes to it and holds no GitHub
 * credential: public notes are files of the site, and private ones are sealed copies it decrypts.
 */
export interface InstanceBridge {
  /** Undefined where there's no instance (local development, a site without a manifest). */
  info(): Promise<{ publicNotes: number; hasVault: boolean } | undefined>;
  vault(): VaultStatus;
  onVault(listener: (v: VaultStatus) => void): () => void;
  /** Rejects with UnlockError. With remember, a non-extractable key stays in this browser. */
  unlock(passphrase: string, remember: boolean): Promise<void>;
  /** Locks, and forgets the remembered key if there is one. */
  lock(): Promise<void>;
  /** The address shown in the warning about sites that share this browser's storage (SEC-08). */
  origin(): string;
}

/** Per-device app state, stored in the app's data folder (see the data inventory). */
/** The demo's own actions (D-177). */
export interface DemoBridge {
  /** Puts the sample notes back, forgetting what the visitor changed, and starts the app again. */
  reset(): Promise<void>;
  /** Goes to the site's downloads. */
  download(): void;
}

export interface AppStateFile {
  imageDefaults?: { rounded: boolean; fitHeight: boolean };
  sharingDrafts?: Record<string, import("./sharing-people.ts").SharingDraft>;
  version: 1;
  projectIntroSeen?: boolean;
  localNotes?: boolean;
  /** Per-workspace identity kept only on this device while the project UX is being reviewed. */
  projectSettings?: Record<string, import("./project-app.ts").ProjectSettings>;
  lastNotePath?: string;
  appearance?: "system" | "light" | "dark";
  fontSize?: number;
  focusMode?: boolean;
  /** The toolbar's actions, in order, as pinned on this device (UI-08, D-170). */
  toolbarPinned?: string[];
  /** The Files panel is pinned open on this device (D-161). */
  filesPinned?: boolean;
  /** The document minimap's card is docked on this device (D-186, D-187), and its docked width. */
  outlinePinned?: boolean;
  outlineWidth?: number;
  /** Printed pages carry their number and the count (D-231); absent: they don't. */
  printPageNumbers?: boolean;
  /** The docked Files panel's width (D-187). */
  filesWidth?: number;
  /** The Files tree sorted by last change (FIL-11, D-175); absent: by name. */
  filesSort?: "changed";
  /** Files rows named by their file name, hovering showing their first words (vq-files-label); absent: the other way round. */
  filesLabel?: "name";
  filesPins?: string[];
  filesRecent?: string[];
  /** The opened-files tabs outside any private root, the fallback for a launch record from before D-420; all tabs live in the protected launch record. */
  filesOpened?: string[];
  /** The chosen light and dark themes (THM-08). */
  lightTheme?: string;
  darkTheme?: string;
  contentFont?: string;
  uiScale?: number;
  /** Reading settings (Theme manager → Reading): line spacing, reading width in characters, paragraph spacing, and focus dim. */
  lineHeight?: number;
  measure?: number;
  paragraphSpacing?: "compact" | "comfortable" | "airy";
  focusDim?: number;
  /** The web first run has been seen (FRE-09). */
  webWelcomed?: boolean;
  /** The desktop first run's step, kept so quitting resumes there, or done (FRE-01). */
  firstRun?: FirstRunStep | "done";
}

/** Notes in windows of their own (DSK-06, D-179). */
export interface WindowsBridge {
  /** Opens the note in a new window, which shows on its first themed frame (DSK-09). */
  open(path: string): Promise<void>;
  /** The note this window was opened for, if it was opened for one: it opens that note, not the last one. */
  initialNote?: string;
  /** A repeated no-path launch opens this window's chooser, never the primary's remembered note. */
  initialOpen?: boolean;
  /** A window opened for a note: what it opens is never remembered as the note to reopen at launch, which is the first window's. */
  secondary: boolean;
}
