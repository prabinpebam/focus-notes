/**
 * The Electron main process (PKG-03, SEC-01, PKG-06, PRV-01): a hardened shell that owns the
 * window, the file system, and the user's own `git`. It allows no network requests from the
 * renderer; Git talks to the workspace's remotes (WP-3.3). Main-process requests include GitHub's
 * API for setup and sharing, configured AI integrations, and the workspace's own Pages site to
 * confirm publication without credentials or redirects (D-344).
 */
import { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, nativeImage, nativeTheme, safeStorage, session, ShareMenu, shell, View, type IpcMainEvent, type IpcMainInvokeEvent } from "electron";
import { importImages, imageInputsFromPaths, type ImageInput } from "./image-import.ts";
import { createImageCopy } from "./image-edit.ts";
import { imageClipboard } from "./image-transfer.ts";
import { copyFile, lstat, mkdir, open, readdir, readFile, realpath, rename, rm, writeFile, stat } from "node:fs/promises";
import { parseDeepLink, type DeepLink } from "@focus-notes/core/deep-link";
import { rootOf as agentRootOf, rootDir as agentRootDir } from "@focus-notes/core/agents";
import type { ResolvedDeepLink } from "@focus-notes/core";
import { runCli } from "../cli/run.ts";
import { SWITCHES, connectionSnippets, type AgentsPage, type SwitchId } from "@focus-notes/core/agents-app";
import { readAgentPermissions, writeAgentPermissions } from "@focus-notes/core/agents-fs";
import type { AgentPermissions } from "@focus-notes/core/agents";
import { cliInstallState, installCli, type InstallHost } from "./agents/install-cli.ts";
import { cliArgv, isStoreBuild, storeAliasPath } from "./store-build.ts";
import { appIdentity, preparePreviewProfile } from "./app-identity.ts";
import { appendFileSync, existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { NoteWriter, noteSave, readNow, writeBack, changedOutside } from "./note-write.ts";
import { stageNoteMove, validateNoteImages } from "./note-move.ts";
import { copyNoteMedia, ownSidecar, removeCopies } from "./note-media.ts";
import { opErrorCode } from "@focus-notes/core";
import { watchKeybindings } from "./keybindings-watch.ts";
import { stateFromWindow } from "./windows.ts";
import { firstProjectFolder, firstProjectNote, prepareProjectNoteRoots } from "./first-project-note.ts";
import { textFiles, decodeText } from "./text-files.ts";
import { spawn } from "node:child_process";
import { candidateGitHubApi, fileLaunchProfile, projectGitHubClient, projectWindows, resumeProjectProfile, writingFile } from "./projects.ts";
import { localImportCopies } from "./local-import.ts";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";
import { release as osRelease } from "node:os";
import { readWorkspaceFormat } from "@focus-notes/core/workspace-format";
import { leadOfMarkdown, titleOfMarkdown } from "@focus-notes/core/workspace";
import { BUNDLE_MAX_BYTES, parseBundle, planImport, safeWorkspacePath, type Bundle } from "@focus-notes/core/notes";
import { parseSettings } from "@focus-notes/core/settings";
import { restorePlace, titleOrName } from "@focus-notes/core/history";
import { GitSync, NO_GIT } from "./git/sync.ts";
import { pushGate } from "./git/push-gate.ts";
import { remoteRepo, TemplateGuard } from "./git/template-guard.ts";
import { HeldFile, excludeFileOf } from "./git/held.ts";
import { changedChars, type BackupPolicy } from "./git/cadence.ts";
import { createRunner, whenGitIdle, type GitRunner } from "./git/run.ts";
import { bundleEnv, gitBundle } from "./git/bundle.ts";
import { passphraseStrength } from "@focus-notes/seal";
import { accessStore, siteFromGitConfig } from "./share/access.ts";
import { sharedNoteUpdates, sharedNotesSignature } from "./share/share-updates.ts";
import { audienceState } from "@focus-notes/seal/access";
import { invitationsFile, projectPeople } from "./share/people.ts";
import { projectSharingLayout } from "./share/layout.ts";
import { sharingRuntime } from "./share/runtime.ts";
import { liveWatcher, type LiveEntry, type LiveItem, type LiveRecord, type LiveWatcher } from "./share/live-status.ts";
import { siteRebuilder, type SiteRebuilder } from "./share/site-rebuild.ts";
import { takeDownAfterDelete } from "./share/delete-takedown.ts";
import { fetchDeployedSite } from "./share/site-publish.ts";
import { publicNoteUrl, publicPagePath } from "@focus-notes/core/public-page";

/** D-436: a failed build's or deploy's reason, as the live status names it (never a note's name or text). */
function liveReason(error: unknown): string {
  const text = error instanceof Error ? error.message : "";
  if (/Leak check failed/.test(text)) return "leak";
  const code = /(?:sharing|access):([a-zA-Z]+)/.exec(text)?.[1]?.toLowerCase();
  return code === "signedout" || code === "offline" || code === "refused" || code === "pages" ? code : "failed";
}
/** D-436: what the window gets of a live check: where the note is, its page address, and its state. */
const liveView = (e: LiveEntry) => ({ root: e.root, path: e.path, url: e.url, action: e.action, state: e.state, ...(e.reason ? { reason: e.reason } : {}) });
import { githubRepo } from "./project-card.ts";
import { memoryClipboard, secretClipboard, type TextClipboard } from "./share/clipboard.ts";
import { ProblemLog, type RedactOptions } from "@focus-notes/core/diagnostics";
import { feedbackMain } from "./feedback.ts";
import { diagnostics, knownStrings, reportFileName, reportPathAllowed } from "./diagnostics.ts";
import { DEFAULT_SETUP, isRepoName, SETUP_STEPS, type SetupStepId } from "@focus-notes/core/setup";
import { FIRST_RUN_PAGES, identityProblem, pageAllowed, type FirstRunProgress, type ExistingCopy, type RepoChoice, type WorkspaceResult } from "@focus-notes/core/first-run";
import { checkOptions, notesRepos, SetupEngine } from "./setup/engine.ts";
import { githubFetch } from "./setup/credential.ts";
import { readTemplate, TEMPLATE_RESOURCE } from "./setup/bundled-template.ts";
import { avatarLoader } from "./first-run/avatar.ts";
import type { BatchOp } from "./git/message.ts";
import { Account } from "./first-run/account.ts";
import { createToolRunner } from "./first-run/tools.ts";
import { applyLocalIdentity, checkWorkspace, cloneWorkspace, folderFree, homesFor, mapLimit, savedToGitHub, setupTarget } from "./first-run/workspace.ts";
import { findCopies, reuseCopy } from "./first-run/existing-copies.ts";
import type { ConflictChoice, DeletionResult, NoteRewrite, RemovalCheck } from "@focus-notes/core";
import { CHROMIUM_FOLDERS, DATA_FILES, type DataFile } from "@focus-notes/core/inventory";
import { forgetLocalData, removalCheck, removeWorkspace } from "./workspace/remove.ts";
import { PrivacyCleanupError, withoutPrivacyTraces, withoutRemovedReferences } from "./privacy-cleanup.ts";
import { atOrUnder } from "@focus-notes/core/journal";
import { deletionCheck, deletionFolderIdentity, deletionGate, isRepoSlug, optionalPlace, recycleProject, recycleRefusal, repoStatus, RemoteProjectDeletion, sameDeletionFolder } from "./workspace/delete.ts";
import { backupToRecord, checkFolder, configUrl, driveOf, envSyncRoots, folderNameOk, movedDocuments, nextFree, parseRecord, realInside, recordFor, recoveredNote, samePath, serializeRecord, shortPath, startDecision, syncService, type FolderCheck, type FolderFacts, type WorkspaceRecord } from "./workspace/record.ts";
import { createSyncAlertController } from "./workspace/sync-alert.ts";
import type { RecoverAccount, RecoverPlace, RecoverProgress, RecoverResult, RecoverStatus } from "@focus-notes/core/recover";
import { GitHubError } from "@focus-notes/github";
import { projectRepos, type ProjectChecks } from "./github-projects.ts";
import { AppWindowFrame, frameKindFor } from "./window/frame.ts";
import { CrashRecovery, coverBounds } from "./window/crash-cover.ts";
import { COPY_PATHS_MAX, copyFilesToClipboard, defaultRun } from "./copy-files.ts";
import { IMPORT_EXTENSIONS, readImportFiles } from "./import-files.ts";
import { themeCanvas, WINDOW_METRICS } from "@focus-notes/core/window-geometry";
import { AppMenuBar } from "./window/menu-bar.ts";
import { describeMenu, spellingMenu, type SpellingMenuParams } from "./spelling/menu.ts";
import { DrawnTextMenu } from "./spelling/drawn-menu.ts";
import { textMenuEntries } from "@focus-notes/core/text-menu";
import { themeSourceFor, type ThemeSource } from "./window/native-theme.ts";
import { HELPER_ARGS, MAX_WORD, OsSpellChecker } from "./spelling/os-spellchecker.ts";
import { spawnOffThread } from "./spelling/off-thread.ts";
import { SnapshotCache } from "@focus-notes/core/snapshot";
import { textHash } from "@focus-notes/core/journal";
import { DraftStore } from "./drafts.ts";
import { AiError, AiService, reasonOf } from "./ai-rewrite.ts";
import { watchTree, type TreeWatcher } from "./watch-tree.ts";
import { JOURNEY_WINDOW_OPTIONS, keepOutOfTheWay } from "./window/journey-window.ts";
import { watchCompositing } from "./window/compositing.ts";
import { AppTray, trayMode } from "./window/tray.ts";
import { allowedRequest, HARDENED_WEB_PREFERENCES, isAppPage, isWebLink } from "./hardening.ts";

const platform = process.platform === "darwin" ? "macos" : process.platform === "win32" ? "windows" : "linux";
/** Windows and Linux: the transparent window with app-built window management; macOS: the system's (D-14). */
const frameKind = frameKindFor(platform, process.argv, process.env);
let windowFrame: AppWindowFrame | undefined;

const identity = appIdentity({
  store: isStoreBuild(), packaged: app.isPackaged, executable: process.execPath,
  defaultUserData: process.env.FOCUS_NOTES_USER_DATA ? resolve(process.env.FOCUS_NOTES_USER_DATA) : app.getPath("userData"),
  userData: process.env.FOCUS_NOTES_USER_DATA,
  channel: process.env.FOCUS_NOTES_CHANNEL,
});
const previewCarryOverFailed = await preparePreviewProfile(identity, (error) => {
  console.error("Could not carry over the Preview profile; the original is unchanged. Will retry next launch.", error);
});
if (identity.channel !== "stable") {
  app.setName(identity.name);
  if (process.platform === "win32") app.setAppUserModelId(identity.appId);
  process.env.FOCUS_NOTES_CHANNEL = identity.channel;
}
app.setPath("userData", identity.userData);
let fileLaunchFailed = false;
const launchFile = !process.env.FOCUS_NOTES_PROJECT_NOTE && !cliArgv(process.argv, { packaged: app.isPackaged, store: isStoreBuild() })
  ? process.argv.find(arg => isAbsolute(arg) && writingFile(arg)) : undefined;
if (launchFile) {
  try {
    const selected = await fileLaunchProfile(app.getPath("userData"), launchFile);
    process.env.FOCUS_NOTES_PROJECTS_PROFILE = app.getPath("userData");
    process.env.FOCUS_NOTES_DOCS = selected.folder;
    process.env.FOCUS_NOTES_LOCAL_NOTES = selected.localNotes ? "1" : "";
    process.env.FOCUS_NOTES_PROJECT_NOTE = selected.file;
    app.setPath("userData", selected.profile);
  } catch (error) {
    fileLaunchFailed = true;
    console.error("Could not open the requested file:", error instanceof Error ? error.name : "Error");
  }
}
if (!process.env.FOCUS_NOTES_PROJECTS_PROFILE && !process.env.FOCUS_NOTES_PROJECT_NOTE) {
  const rootProfile = app.getPath("userData");
  const resume = resumeProjectProfile(rootProfile);
  if (resume) {
    process.env.FOCUS_NOTES_PROJECTS_PROFILE = rootProfile;
    process.env.FOCUS_NOTES_DOCS = resume.folder;
    process.env.FOCUS_NOTES_LOCAL_NOTES = resume.localNotes ? "1" : "";
    // As a project window started for this profile has it, so its project data is this profile's.
    process.env.FOCUS_NOTES_USER_DATA = resume.profile;
    app.setPath("userData", resume.profile);
  }
}
/** A file in the app's data folder: only those the data inventory names (PRV-02). */
const dataFile = (f: DataFile) => join(app.getPath("userData"), f);
// Chromium's working files go in one folder of the data folder, which the inventory lists as one item.
app.setPath("sessionData", join(app.getPath("userData"), CHROMIUM_FOLDERS.session));
// Chromium's crash database too (`Crashpad`, made on macOS and Linux): nothing in it is ever sent.
app.setPath("crashDumps", join(app.getPath("sessionData"), "Crashpad"));

// ---- the command-line tool (WP-7.3, D-165) ----
// Released builds can't run Electron as Node, so the app's own executable runs the commands:
// `focus-notes --cli <command> …` (the launcher in the app's resources adds `--cli`); in the Store
// build the package's alias passes the command as typed (D-202). Only as the very first argument,
// and never alongside a deep link, so a link can't turn into a command (cliArgv). No window,
// no single-instance lock, no watcher: the command runs, and the process exits with its code.
/** Running from the Microsoft Store's package (PKG-12, D-202). */
const storeBuild = isStoreBuild();
{
  const command = cliArgv(process.argv, { packaged: app.isPackaged, store: storeBuild });
  if (command) {
    const code = await runCli(command, {
      dataDir: app.getPath("userData"),
      defaultWorkspace: resolve(process.env.FOCUS_NOTES_DOCS ?? join(app.getPath("documents"), "Focus Notes")),
      stdin: process.stdin, stdout: process.stdout, stderr: process.stderr,
      // `open`: the link goes to the app through the system, as any deep link does.
      openUrl: (url) => shell.openExternal(url),
    }).catch(() => 1);
    await new Promise((r) => process.stdout.write("", r));
    app.exit(code);
    // Nothing below runs for a command.
    await new Promise(() => {});
  }
}
/** Where a new workspace goes unless another folder is chosen: Documents/Focus Notes. */
const defaultHome = () => resolve(process.env.FOCUS_NOTES_DOCS ?? join(app.getPath("documents"), "Focus Notes"));
/** The workspace the first run opened (D-98), kept by the main process only: the renderer can't name a folder. */
const workspaceFile = () => dataFile(DATA_FILES.workspace);
let chosenHome: string | undefined;
/** The workspace record (FRE-11, D-212): the folder, and what it is. Undefined until a folder is chosen. */
let record: WorkspaceRecord | undefined;
function readRecord(): WorkspaceRecord | undefined {
  try {
    return parseRecord(readFileSync(workspaceFile(), "utf8"));
  } catch {
    return undefined;
  }
}
/**
 * Whether the notes folder is there (FRE-11). While it's missing, the recovery view shows, and
 * nothing writes into it, re-makes it, or starts Git or the watcher in it.
 */
let folderState: FolderCheck = "ok";
/** Recovery reopened the notes from `to` in place of the missing `from`: the last note follows them (FRE-12, D-397). */
let recoveredFolder: { from: string; to: string } | undefined;
/** A remembered note path as it is after recovery: re-based into the recovered folder, or undefined when it isn't there. */
const afterRecovery = (path: string | undefined): string | undefined => {
  if (!path || !recoveredFolder) return path;
  const { from, to } = recoveredFolder;
  // Only the same note, by its place under the old folder, and only when its real path stays inside the found one.
  // A note that isn't there opens Untitled; any other failure to read it is an error, never emptiness.
  return recoveredNote(path, from, to, (p) => realInside(to, p, realpathSync.native)) ?? undefined;
};
const notesHome = () => chosenHome ?? defaultHome();
const stateFile = () => dataFile(DATA_FILES.state);

// Test seams, never in a packaged app: a local fake of GitHub's API and local bare remotes, so the
// journeys make no network request; and a log of every program started, to check no token is in one.
const devEnv = (name: string) => (app.isPackaged ? undefined : process.env[name]);
const fakeApi = devEnv("FOCUS_NOTES_GITHUB_API");
const localRemotes = devEnv("FOCUS_NOTES_GIT_REMOTES");
const logSpawns = devEnv("FOCUS_NOTES_LOG_SPAWNS") === "1";
/** Journeys and the bench: windows never take the computer's focus (D-104 (7)). */
const journey = devEnv("FOCUS_NOTES_E2E") === "1";
/** Journeys print to this PDF instead of showing the system's print dialog (SHR-12, D-230). */
const printToPdf = devEnv("FOCUS_NOTES_E2E_PRINT_PDF");
// Software rendering, as on a CI runner with no GPU, to reproduce it on any computer (D-121).
if (devEnv("FOCUS_NOTES_DISABLE_GPU") === "1") app.disableHardwareAcceleration();
// Chromium switches for journeys on CI, to reach a compositing path the runner has no hardware for:
// the GPU's (DirectComposition) through Direct3D 11 on WARP (D-153). Never in a packaged app.
for (const s of (devEnv("FOCUS_NOTES_CHROMIUM_SWITCHES") ?? "").split(",").filter(Boolean)) {
  const [name, value] = s.split("=");
  if (name && /^[a-z0-9-]+$/.test(name)) {
    if (value) app.commandLine.appendSwitch(name, value);
    else app.commandLine.appendSwitch(name);
  }
}
/**
 * The window's compositing, followed from the first window on (D-121). The override is read in a
 * packaged app too, to diagnose; journeys print the status once, so CI's log shows which path ran.
 */
let compositingWatch: ReturnType<typeof watchCompositing> | undefined;
const compositing = () => (compositingWatch ??= watchCompositing(app, process.env.FOCUS_NOTES_GPU_COMPOSITING, journey ? (line) => process.stdout.write(`[focus-notes] ${line}\n`) : undefined));
/**
 * The app's own log (QLT-04, D-140): counts, states, and problem codes, written to standard output
 * and kept in memory for the diagnostic report, redacted as each line arrives. Never a file.
 */
const redaction = (): RedactOptions => ({ home: app.getPath("home"), workspace: notesHome(), known: knownCache });
/** The login, names, emails, and repository names the report must never hold (D-140), refreshed before each report. */
let knownCache: string[] = [];
const problemLog = new ProblemLog(200, redaction);
// The log goes to whatever started the app. When that terminal or launcher has closed, writing to it fails
// (EPIPE), and the lines just go nowhere: an unhandled stream error would stop the app with an error dialog.
for (const out of [process.stdout, process.stderr]) out.on("error", () => {});
const logLine = (line: string) => {
  process.stdout.write(`[focus-notes] ${line}\n`);
  problemLog.add(line);
};
/**
 * Launch timings for `pnpm bench:launch` (D-216): when `FOCUS_NOTES_LAUNCH_LOG` names a file, the
 * moments the window showed and the caret was ready are appended to it as JSON lines, with the
 * clock time, so an installed or portable build can be timed from outside. Timings only.
 */
const launchLog = (event: "shown" | "ready") => {
  const file = process.env.FOCUS_NOTES_LAUNCH_LOG;
  if (!file || !isAbsolute(file)) return;
  try {
    appendFileSync(file, `${JSON.stringify({ event, at: Date.now(), uptimeMs: Math.round(process.uptime() * 1000) })}\n`);
  } catch {
    // Timing is never worth an error.
  }
};
/** What the app set `nativeTheme.themeSource` to (D-204): only macOS sets it, from Appearance. */
let appThemeSource: ThemeSource = "system";
/** A link from a note or its menu (EDT-13, D-204): only http, https and mailto, and only in the user's browser. */
function openWebLink(url: string): void {
  if (isWebLink(url)) void shell.openExternal(url);
}
/** The clipboard: in memory for journeys (`FOCUS_NOTES_MEMORY_CLIPBOARD`, never packaged), so they never touch the computer's. */
let memClipboard: TextClipboard | undefined;
const appClipboard = (): TextClipboard => (devEnv("FOCUS_NOTES_MEMORY_CLIPBOARD") === "1" ? (memClipboard ??= memoryClipboard()) : clipboard);
const devVersion = () => {
  try {
    return String((JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "package.json"), "utf8")) as { version?: unknown }).version ?? "unknown");
  } catch {
    return "unknown";
  }
};
const onSpawn = logSpawns ? (program: string, args: string[]) => process.stdout.write(`[focus-notes] spawn ${JSON.stringify([program, ...args])}\n`) : undefined;
/** Windows' spell checker, asked directly for the right-click menu (D-193): Electron reports no misspelled word there. */
const osSpelling = platform === "windows"
  ? new OsSpellChecker(() => {
    const exe = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
    onSpawn?.(exe, HELPER_ARGS);
    return spawnOffThread(exe, HELPER_ARGS);
  }, whenGitIdle)
  : undefined;
const SPELLING_TARGET_MS = 250;
/** How long the drawn menu waits for the OS spell checker before it shows without its suggestions (one frame, PRF-14). */
const FRAME_MS = 16;
/** The word under the right-click, from the page's preload, or "" (none, or no answer in time). */
function spellingTarget(wc: Electron.WebContents): Promise<string> {
  return new Promise((resolve) => {
    const done = (word: string) => {
      clearTimeout(timer);
      ipcMain.removeListener("spelling:target", answer);
      resolve(word);
    };
    const answer = (e: IpcMainEvent, word: unknown) => {
      if (e.sender === wc && fromApp(e)) done(typeof word === "string" && word.length <= MAX_WORD ? word : "");
    };
    const timer = setTimeout(() => done(""), SPELLING_TARGET_MS);
    ipcMain.on("spelling:target", answer);
    wc.send("spelling:target");
  });
}
const apiFetch = githubFetch(fakeApi && /^http:\/\/127\.0\.0\.1:\d+$/.test(fakeApi)
  ? (i, init) => fetch(fakeApi + i.slice("https://api.github.com".length), init)
  : undefined);
const remoteUrl = (owner: string, repo: string) => (localRemotes ? `${localRemotes.replace(/\\/g, "/")}/${owner}/${repo}.git` : `https://github.com/${owner}/${repo}.git`);

const WELCOME = `# Welcome to Focus Notes

Everything you write here is saved as plain Markdown on your computer.
`;

/** Only the first instance: a second start hands over to it and quits (its drafts are the first one's). */
const primary = app.requestSingleInstanceLock();
if (!primary) app.quit();

// ---- save and sync with Git (WP-3.3, D-133) ----
// The workspace folder's own repository, if it is one; otherwise saving stays local, with no Git UI.
// The delays are configurable (D-23), which also lets the journeys use short ones.
const envMs = (name: string) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v >= 0 ? v : undefined;
};
let gitSync: GitSync | undefined;
/** Each note's text as this app last wrote it, so a write knows how many characters it changed (D-133). */
const lastWritten = new Map<string, string>();
let gitOpened = false;
let gitWaiting: ((g: GitSync) => void)[] = [];
/** Runs now if Git is open, or once it opens (a note written before then is still committed). */
const withGit = (fn: (g: GitSync) => void) => {
  if (gitSync) fn(gitSync);
  else if (!gitOpened) gitWaiting.push(fn);
};
let startGit: () => void = () => {};
let gitOpening: Promise<GitSync | undefined>;
/** Changes waiting in the last sync report: when they reach 0 again, a backup reached GitHub. */
let lastWaiting = 0;
/** Records the backup's time (D-212), at most once a minute, for the recovery view's "Backed up yesterday at 2:41 PM". */
function backedUp(): void {
  const r = record;
  const at = r?.kind === "github" ? backupToRecord(r.lastBackup, Date.now()) : undefined;
  if (r && at && r.folder === notesHome()) void saveRecord({ ...r, lastBackup: at }).catch(() => {});
  afterBackup?.();
}
/** Set with sharing: keeps the Private + Public site's published pages in step with notes/ after a backup (D-429). */
let afterBackup: (() => void) | undefined;
/** One queue per repository for the backup's pushes and the website's uploads (D-432). */
const repoPushGate = pushGate();
/** D-436: stops the open project's live checks and site rebuild retries when the project closes or changes. */
let closeLive: (() => void) | undefined;
/** Opened once the caret is ready, so Git never competes with the first frame (PRF-02, PRF-07). Again after the workspace changes. */
const armGit = () => (closeLive?.(), gitSync = undefined, gitOpened = false, gitWaiting = [], lastWaiting = 0, gitOpening = new Promise<GitSync | undefined>((resolve) => {
  startGit = () => {
    startGit = () => {};
    // The backup policy's thresholds (D-133); FOCUS_NOTES_IDLE_COMMIT_MS stays the 60 s pause.
    const policy: Partial<BackupPolicy> = {};
    for (const [key, name] of [["idleMs", "IDLE_COMMIT_MS"], ["shortIdleMs", "BACKUP_SHORT_MS"], ["minChars", "BACKUP_MIN_CHARS"], ["bigChars", "BACKUP_BIG_CHARS"], ["staleMs", "BACKUP_STALE_MS"], ["ceilingMs", "BACKUP_CEILING_MS"]] as const) {
      const v = envMs(`FOCUS_NOTES_${name}`);
      if (v !== undefined) policy[key] = v;
    }
    const pointerGapMs = envMs("FOCUS_NOTES_POINTER_GAP_MS");
    resolve(GitSync.open({
      folder: notesHome(),
      ...(onSpawn ? { run: createRunner({ onSpawn: (args) => onSpawn("git", args) }) } : {}),
      policy,
      ...(pointerGapMs !== undefined ? { pointerGapMs } : {}),
      // Never pushed to a template repository (D-157).
      checkRemote: (url) => templateGuard.checkRemote(url),
      beforeSync: () => syncAlert.checkBeforeSync(),
      // A push never lands between a website upload's head read and its ref update on the same repository (D-432).
      pushGate: repoPushGate,
      // After the window closes, the final sync on quit still runs; there's just no one to tell.
      onReport: (r) => {
        if (r.git && r.state === "idle" && r.waiting === 0 && lastWaiting > 0) backedUp();
        lastWaiting = r.waiting;
        syncAlert.onGitReport(r);
        sendAll("sync:status", r);
      },
      // Counts and problems only: note names are private.
      log: logLine,
    }).then((g) => {
      gitSync = g;
      // The log's lines are redacted as they arrive: with the names known from here on.
      void refreshKnown().catch(() => {});
      gitOpened = true;
      for (const fn of gitWaiting.splice(0)) if (g) fn(g);
      return g;
    }, () => {
      gitOpened = true;
      gitWaiting.length = 0;
      return undefined;
    }));
  };
}));
armGit();

// ---- set up my instance (WP-3.1, FRE-08) ----
// Opened when first asked. The token is read from Git's credential helper when a step needs it and
// kept only in the engine; progress (names and step states, nothing secret) is in setup.json.
let setupEngine: Promise<SetupEngine> | undefined;
const setupRunner = createRunner(onSpawn ? { onSpawn: (args) => onSpawn("git", args) } : {});
const syncAlert = createSyncAlertController({
  folder: () => notesHome(),
  home: app.getPath("home"),
  record: () => record,
  runGit: setupRunner,
  syncNow: async () => {
    const g = await gitOpening;
    return g ? g.request("save") : NO_GIT;
  },
  onReport: (r) => sendAll("syncAlert:status", r),
});
/** Setup's commits carry the identity chosen for only this workspace (FRE-05) until it's in the workspace's own settings. */
const setupGit: GitRunner = (call) => {
  const id = workspaceIdentity;
  return setupRunner(id ? { ...call, args: ["-c", `user.name=${id.name}`, "-c", `user.email=${id.email}`, ...call.args] } : call);
};
const setup = () => (setupEngine ??= SetupEngine.open({
  ...(journey ? { beforeStep: (id: SetupStepId) => slowSeam(`setup:${id}`) } : {}),
  git: setupGit,
  progressFile: dataFile(DATA_FILES.setup),
  token: () => account.token(),
  fetch: apiFetch,
  remoteUrl,
  isTemplate: (owner, name) => templateGuard.isTemplateRepo(owner, name),
  // A new instance's first commit comes from the template the app carries (DST-08, D-201).
  bundledTemplate: () => readTemplate(join(import.meta.dirname, TEMPLATE_RESOURCE)),
  onReport: (r) => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("setup:report", r);
  },
  // Step names, states, and problem codes only.
  log: logLine,
  // A folder the app chose that's taken when Download runs: the next free one beside the default (D-154).
  folders: (instance) => homesFor(documentsDir(), instance),
}));
/** A vault passphrase from the renderer: text, or none (Skip for now). Never logged or stored. */
const passphraseArg = (p: unknown) => (typeof p === "string" && p.length > 0 && p.length <= 1024 ? p : undefined);

// ---- the first run (WP-3.2, FRE-01 to FRE-06) ----
// Signing in goes through Git's own helpers; the token is read from them when needed and kept only
// in memory (SEC-03). The folder a workspace goes in is chosen here, with the system's dialog (D-98).
const account = new Account({
  git: createRunner(onSpawn ? { onSpawn: (args) => onSpawn("git", args) } : {}),
  tools: createToolRunner(onSpawn ? { onSpawn } : {}),
  fetch: apiFetch,
  home: app.getPath("home"),
  // The Store package's own Git and its sign-in helper first on PATH (PKG-13, D-228).
  env: bundleEnv(process.env),
  bundled: Boolean(gitBundle()),
  onProgress: (p) => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("firstRun:signIn", p);
  },
  log: logLine,
  signedOutFile: dataFile(DATA_FILES.account),
  // The picture comes only from GitHub's avatar host, never in journeys (their fake GitHub has none).
  avatar: avatarLoader({ fetch: fakeApi ? () => Promise.reject(new Error("No pictures in journeys")) : (i, init) => fetch(i, init), file: dataFile(DATA_FILES.avatar) }),
});
/**
 * A template repository is never someone's notes (D-157): asked before cloning or opening a
 * workspace, by setup's steps, and before every push. GitHub's answer is kept for the session; when
 * it can't answer, a repository not known as a template isn't blocked. Journeys without the fake
 * GitHub never ask the real one.
 */
const templateGuard = new TemplateGuard({
  lookup: async (owner, name) => {
    if (journey && !fakeApi) return undefined;
    const s = await account.api();
    const r = s ? await s.api.findRepo(owner, name) : undefined;
    return r ? r.template === true : undefined;
  },
  ...(localRemotes ? { localBase: localRemotes } : {}),
});
function isTemplateRemote(url: string): Promise<boolean> {
  return templateGuard.isTemplateRemote(url);
}
const firstRunFile = () => dataFile(DATA_FILES.firstRun);
/** A name and email for only the notes workspace, kept until the workspace has them (not secret). */
let workspaceIdentity: { name: string; email: string } | undefined;
/** Where a new or cloned workspace goes: Documents/Focus Notes unless another folder was chosen. */
let targetFolder: string | undefined;
/** A workspace cloned or chosen, waiting to be opened. */
let pendingWorkspace: string | undefined;
let activeFirstClone: { requested: boolean } | undefined;
let firstCloneReceipt: string | undefined;
const saveFirstRun = () => atomicWrite(firstRunFile(), JSON.stringify({ version: 1, ...(workspaceIdentity ? { identity: workspaceIdentity } : {}) }, null, 2));
function readFirstRun(): void {
  try {
    const f = JSON.parse(readFileSync(firstRunFile(), "utf8")) as { version?: number; identity?: { name?: unknown; email?: unknown } };
    const i = f.identity;
    if (f.version === 1 && i && typeof i.name === "string" && typeof i.email === "string" && !identityProblem({ name: i.name, email: i.email })) workspaceIdentity = { name: i.name, email: i.email };
  } catch {
    // Nothing chosen yet.
  }
}
/** The folder the notes folders go in: Documents (beside Documents/Focus Notes, D-155). */
const documentsDir = () => dirname(defaultHome());
/**
 * A folder a new or cloned workspace can go in (D-155): Documents/<repository name>, or, when that
 * already holds files (a folder used on this computer only, or another workspace), the first free
 * one beside it: "<name> 2", "<name> 3" (D-124). Nothing existing is renamed or moved.
 */
async function freeFor(repo: string): Promise<string> {
  const all = homesFor(documentsDir(), repo);
  for (const folder of all) if (await folderFree(folder)) return folder;
  return all[0]!;
}
/** Where setup makes the workspace (D-124, D-154): never a folder used on this computer only. */
async function setupWhere(instance?: string): Promise<{ folder: string; chosen: boolean }> {
  const engine = await setup();
  const local = isWorkspace() && !(await savedToGitHub(setupRunner, notesHome()));
  // A setup started (by an earlier version) with the folder used on this computer only moves off it (D-154).
  const r0 = engine.report();
  if (local && r0.options && resolve(r0.options.folder) === resolve(notesHome()) && r0.steps.find((s) => s.id === "clone")?.state !== "done") await engine.useFolder(await freeFor(r0.options.instance), false);
  const o = engine.report().options;
  const t = setupTarget({
    ...(o ? { started: o } : {}),
    ...(targetFolder ? { picked: targetFolder } : {}),
    ...(isWorkspace() ? { open: { folder: notesHome(), savedToGitHub: !local } } : {}),
  });
  return { folder: t.folder ?? (await freeFor(instance && isRepoName(instance) ? instance : DEFAULT_SETUP.instance)), chosen: t.chosen };
}
/**
 * Deletes what the data inventory lists for signing out or removing the workspace (PRV-02): setup's
 * progress (through the engine, so it forgets too), the first run's workspace identity, and, for
 * removing, the workspace folder's name; Chromium's caches and web storage are emptied too. The
 * renderer forgets the recent note in state.json itself, since it owns that file.
 */
async function forgetLocal(event: "signOut" | "removeWorkspace" | "deleteProject"): Promise<void> {
  // D-436: no live check or rebuild retry may write publish-live.json again once it's forgotten.
  closeLive?.();
  if (projectMetadata) {
    await projectMetadata.purge(async () => {}, event);
    return;
  }
  const remove = async () => {
    if (setupEngine) await (await setupEngine).reset();
    workspaceIdentity = undefined;
    targetFolder = undefined;
    pendingWorkspace = undefined;
    firstCloneReceipt = undefined;
    // Crash recovery's drafts of this workspace go too (QLT-06); the window asked first when there were some.
    await drafts?.removeAll();
    await forgetLocalData(app.getPath("userData"), event, true);
    await session.defaultSession.clearCache();
    await session.defaultSession.clearStorageData();
  };
  await remove();
}
/**
 * Removes the workspace's local clone (FRE-07): checked again here, with the watcher and Git
 * stopped first so nothing writes into it, and only when everything is on the remote. Afterwards
 * the window starts again with no workspace, at the first run's Your notes step.
 */
/** Only a Focus Notes workspace (its format file is there) is ever removed: never just any repository. */
const removal = async (): Promise<RemovalCheck> => (isWorkspace() ? removalCheck(setupRunner, notesHome()) : { state: "notWorkspace", waiting: 0, folder: notesHome(), repositories: [] });
async function removeLocalWorkspace(): Promise<RemovalCheck> {
  const folder = notesHome();
  const first = await removal();
  if (first.state !== "ready") return first;
  await Promise.allSettled([...writeQueues.values()]);
  watcher?.close();
  watcher = undefined;
  const old = gitSync;
  armGit();
  await old?.dispose({ settle: true });
  const r = await removeWorkspace(setupRunner, folder);
  if (r.state !== "removed") {
    watcher = watchWorkspace(() => windows);
    startGit();
    return r;
  }
  try { await forgetLocal("removeWorkspace"); }
  catch (error) {
    if (!(error instanceof PrivacyCleanupError)) throw error;
    return { ...r, state: "failed", cleanupPending: [...error.pending], cleanupIssues: [...error.issues] };
  }
  chosenHome = undefined;
  record = undefined;
  process.stdout.write("[focus-notes] workspace-removed\n");
  restartInPlace();
  return r;
}
/**
 * Delete project (PRJ-23, DD-PROJ-15): the open project's folder goes to the Recycle Bin, checked here
 * again (the renderer's word isn't enough), with writes finished and the watcher and Git stopped first.
 * GitHub's side is already done by the person. The window then shows Open; this process writes
 * nothing more into the folder, and quits once another project opens.
 */
let projectDeleted = false;
/** Delete project's gate: a workspace or a project New project made, never Local notes (D-pending). */
const deletionRefused = () => deletionGate({ deleted: projectDeleted, localNotes: process.env.FOCUS_NOTES_LOCAL_NOTES === "1" });
async function deleteLocalProject(keepPrivate: boolean, current: () => Promise<boolean>): Promise<DeletionResult> {
  const folder = notesHome();
  const places = { home: app.getPath("home"), userData: app.getPath("userData"), documents: optionalPlace("documents", () => app.getPath("documents")), desktop: optionalPlace("desktop", () => app.getPath("desktop")) };
  if (deletionRefused() || recycleRefusal(folder, places)) return { state: "refused" };
  // Only a folder that is its own repository's top is a project, checked again here.
  if ((await deletionCheck(setupRunner, folder, {})).problem) return { state: "refused" };
  await Promise.all([...writeQueues.values()]);
  await watcher?.close();
  watcher = undefined;
  const old = gitSync;
  armGit();
  await old?.dispose({ settle: true });
  // The watcher and Git restart whatever the last check or the move does, even if one of them throws.
  let r: DeletionResult = { state: "refused" };
  try {
    r = await current().catch(() => false) ? await recycleProject(folder, { keepPrivate, trash: (p) => shell.trashItem(p), current }) : { state: "refused" };
  } finally {
    if (r.state !== "deleted") {
      watcher = watchWorkspace(() => windows);
      startGit();
    }
  }
  if (r.state !== "deleted") return r;
  projectDeleted = true;
  await forgetLocal("deleteProject");
  process.stdout.write("[focus-notes] project-deleted\n");
  // Windows opened for one of its notes close: their notes are gone.
  for (const w of [...windows]) if (w !== mainWindow && !w.isDestroyed()) w.destroy();
  return r;
}
/**
 * The renderer starts again in place, never by reloading the page (DSK-09, D-148): a reload shows the
 * unpainted page, white or see-through in the transparent window. It builds its stores and views off
 * screen and swaps them in one frame (apps/desktop/src/renderer/main.ts).
 */
function restartInPlace(): void {
  setTimeout(() => {
    // Windows opened for a note close (their notes are the old workspace's), saving first; the first restarts (DSK-06).
    for (const w of [...windows]) if (w !== mainWindow && !w.isDestroyed()) w.close();
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("workspace:switched");
  }, 0);
}
async function chooseFolder(title: string, at?: string): Promise<string | undefined> {
  const w = mainWindow;
  const opts = { title, defaultPath: at ?? dirname(defaultHome()), properties: ["openDirectory" as const, "createDirectory" as const, "promptToCreate" as const] };
  const r = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
  return r.canceled || !r.filePaths[0] ? undefined : resolve(r.filePaths[0]);
}
/** The first run's long calls say how they're going (PRF-13, D-149): repositories checked, a download's part and percentage. */
const firstRunProgress = (p: FirstRunProgress) => {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("firstRun:progress", p);
};
/** How many of the most recent repositories are checked for a workspace, and how many at once. */
const CHECK_RECENT = 30, CHECK_AT_ONCE = 6;
/** Repositories in the signed-in account, Focus Notes workspaces first (checked for the most recent, a few at a time, counted). */
async function repositories(): Promise<RepoChoice[]> {
  const s = await account.api();
  if (!s) throw new Error("Signed out");
  const repos = notesRepos(await s.api.ownRepos());
  const recent = repos.slice(0, CHECK_RECENT);
  firstRunProgress({ op: "findNotes", done: 0, total: recent.length });
  const found = await mapLimit(recent, CHECK_AT_ONCE, (r) => s.api.hasFile(r.owner, r.name, ".focus-notes/workspace.json").catch(() => false),
    (done, total) => firstRunProgress({ op: "findNotes", done, total }));
  const checked = repos.map((_, i) => found[i] ?? false);
  const list = repos.map((r, i) => ({ owner: r.owner, name: r.name, private: r.private, instance: checked[i]!, ...(r.pushedAt ? { pushedAt: r.pushedAt } : {}) }));
  return [...list.filter((r) => r.instance), ...list.filter((r) => !r.instance)];
}
/** What a folder is, from its own Git files (no Git process, no network), and the service that syncs it. */
async function folderFacts(folder: string): Promise<FolderFacts> {
  const read = (f: string) => readFile(join(folder, f), "utf8").catch(() => undefined);
  const [config, modules] = await Promise.all([read(join(".git", "config")), read(".gitmodules")]);
  const repoOf = (url: string | undefined) => {
    const r = url ? remoteRepo(url, localRemotes) : undefined;
    return r ? `${r.owner}/${r.name}` : undefined;
  };
  const repository = config ? repoOf(configUrl(config, 'remote "origin"')) : undefined;
  const privateRepository = repository && modules ? repoOf(configUrl(modules, 'submodule "private"')) : undefined;
  const service = syncService(folder, syncRoots());
  const login = repository ? account.account?.login : undefined;
  return { ...(repository ? { repository } : {}), ...(privateRepository ? { privateRepository } : {}), ...(service ? { service } : {}), ...(login ? { account: login } : {}) };
}
const syncRoots = () => envSyncRoots(process.env, app.getPath("home"));
/** Written atomically, like every file the app keeps (D-212). */
const saveRecord = (r: WorkspaceRecord) => {
  record = r;
  return atomicWrite(workspaceFile(), serializeRecord(r));
};
/**
 * Opens a workspace in this window (D-98): the main process keeps the folder, the watcher and Git
 * move to it, and the renderer starts again in it, in place (D-148). The record says what it is
 * (D-212). From the recovery view, writing opens again here (FRE-11).
 */
async function switchWorkspace(folder: string, keep?: Pick<WorkspaceRecord, "kind" | "repository">): Promise<void> {
  if (workspaceIdentity) {
    await applyLocalIdentity(setupRunner, folder, workspaceIdentity);
    workspaceIdentity = undefined;
    await saveFirstRun();
  }
  const from = record?.folder ?? notesHome();
  const missingFolder = folderState !== "ok" ? from : undefined;
  // Read before anything changes: only a pointer that doesn't exist counts as absent; another failure stops the switch.
  const named = await readFile(dataFile(DATA_FILES.projectFolder), "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
  const canonical = (p: string) => realpath(p).catch(() => resolve(p));
  const namesFrom = named !== undefined && (samePath(named.trim(), from) || samePath(await canonical(named.trim()), await canonical(from)));
  await saveRecord(recordFor(folder, await folderFacts(folder), record, keep));
  recoveredFolder = missingFolder ? { from: missingFolder, to: resolve(folder) } : undefined;
  // This window's own project pointer follows the notes, recovered or switched (setup, Open other notes, D-415's
  // copies), so writing is admitted there (D-397); a pointer naming another project's folder is never touched.
  if (namesFrom) {
    const to = dataFile(DATA_FILES.projectFolder), temp = `${to}.${process.pid}.tmp`;
    await writeFile(temp, resolve(folder), "utf8");
    await rename(temp, to);
  }
  await projectMetadata?.resume();
  chosenHome = folder;
  folderState = "ok";
  stopFolderWatch();
  pendingWorkspace = undefined;
  firstCloneReceipt = undefined;
  watcher?.close();
  const old = gitSync;
  armGit();
  await old?.dispose();
  // This folder's drafts, matched now (QLT-06): another folder's wait in their own place for it.
  openDrafts();
  watcher = watchWorkspace(() => windows);
  setTimeout(() => startGit(), 3000);
  restartInPlace();
}

// ---- the notes folder is missing (FRE-11, WP-5.14, D-212) ----
// The recovery view's shell half: what's missing, what the account can reach, and the ways back.
// The renderer never names a path: the shell keeps the folder found, the one chosen, and the place.
let folderWatch: ReturnType<typeof setInterval> | undefined;
/** A way back is running: a download into the folder isn't the folder coming back by itself. */
let recovering = false;
/** The notes Download brings back: the record's, or for a record from before D-212, the account check's. */
let recoverRepo: string | undefined;
/** The same notes where Windows moved Documents (R-24), and different notes Find the folder… was given. */
let foundFolder: string | undefined;
let chosenFolder: string | undefined;
/** Where Start with an empty folder makes it. */
let emptyParent: string | undefined;
const stopFolderWatch = () => {
  clearInterval(folderWatch);
  folderWatch = undefined;
};
const sendMain = (channel: string, ...args: unknown[]) => {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, ...args);
};
/** While the view shows, the folder is checked every second (2 s for a drive): when it's back, writing opens by itself. */
function watchForFolder(): void {
  stopFolderWatch();
  folderWatch = setInterval(() => void (async () => {
    if (folderState === "ok" || recovering) return;
    const now = await checkFolder(notesHome());
    if (now !== "ok" || recovering) return;
    stopFolderWatch();
    sendMain("recover:found");
    setTimeout(() => void switchWorkspace(notesHome()).catch(() => watchForFolder()), 1000);
  })(), folderState === "drive" ? 2000 : 1000);
}
/** Where Download puts the notes: the folder, or the next free name beside it (D-155); in Documents when its drive isn't connected. */
async function downloadFolder(): Promise<string> {
  const folder = folderState === "drive" ? join(documentsDir(), basename(notesHome())) : notesHome();
  for (let i = 1; i < 100; i++) {
    const f = i === 1 ? folder : `${folder} ${i}`;
    if (await folderFree(f)) return f;
  }
  return `${folder} ${Date.now()}`;
}
const recordedLocal = () => record?.kind === "local" || record?.kind === "synced";
/** The same notes, where Windows moved Documents (OneDrive's Known Folder Move, R-24). */
async function findMoved(): Promise<string | undefined> {
  if (!record) return undefined;
  const at = movedDocuments(record.folder, documentsDir());
  if (!at || (await checkFolder(at)) !== "ok") return undefined;
  const want = record.repository ?? recoverRepo;
  if (recordedLocal() || (!record.kind && !want)) return at;
  const facts = await folderFacts(at);
  return facts.repository && (!want || facts.repository.toLowerCase() === want.toLowerCase()) ? at : undefined;
}
async function recoverStatus(): Promise<RecoverStatus | undefined> {
  if (folderState === "ok" || !record) return undefined;
  const home = app.getPath("home");
  const folder = notesHome();
  foundFolder = await findMoved().catch(() => undefined);
  const service = syncService(folder, syncRoots());
  return {
    missing: folderState === "drive" ? "drive" : "folder", folder, short: shortPath(folder, home),
    ...(folderState === "drive" ? { drive: driveOf(folder) } : {}),
    ...(record.kind ? { kind: record.kind } : {}),
    ...(record.repository ? { repository: record.repository } : {}),
    ...(record.account ? { account: record.account } : {}),
    ...(record.lastBackup ? { lastBackup: record.lastBackup } : {}),
    ...(service ? { service } : {}),
    downloadTo: shortPath(await downloadFolder(), home),
    ...(foundFolder ? { found: { folder: foundFolder, short: shortPath(foundFolder, home) } } : {}),
  };
}
/** What the account can reach: the notes the record names, or for a record from before D-212, the ones named like the folder. */
async function recoverAccount(): Promise<RecoverAccount> {
  const st = await account.status();
  if (st.problem === "offline") return { state: "offline" };
  if (!st.account || st.signedOut) return { state: "signedOut" };
  const login = st.account.login;
  const s = await account.api();
  if (!s) return { state: "signedOut" };
  if (recordedLocal()) return { state: "ok", login };
  try {
    let repo = record?.repository;
    if (!repo && record && !record.kind) {
      const name = basename(record.folder);
      if (isRepoName(name) && (await s.api.hasFile(login, name, ".focus-notes/workspace.json"))) repo = `${login}/${name}`;
    }
    if (!repo) return { state: "ok", login };
    const [owner, name] = repo.split("/") as [string, string];
    const r = await s.api.findRepo(owner, name);
    if (!r) return { state: "noAccess", login };
    recoverRepo = repo;
    return { state: "ok", login, repository: repo, ...(r.pushedAt ? { pushedAt: r.pushedAt } : {}) };
  } catch (e) {
    return e instanceof GitHubError && e.unauthorized ? { state: "signedOut" } : { state: "offline" };
  }
}
const RECOVER_ACCOUNT_MS = 10_000;
const recoverProblem = (p: WorkspaceResult["problem"]): RecoverResult => ({
  ok: false,
  problem: p === "offline" ? "offline" : p === "auth" ? "signedOut" : p === "notGit" || p === "notWorkspace" || p === "template" ? "notNotes" : "failed",
});
/** One way back at a time; the folder watch waits for it. */
async function recoverWith<T>(fn: () => Promise<T>): Promise<T> {
  recovering = true;
  try {
    return await fn();
  } finally {
    recovering = false;
  }
}
/** Find the folder…: a clone of the recorded notes, with any name, anywhere; in offline mode, a folder of notes as it is. */
async function takeFolder(folder: string): Promise<RecoverResult> {
  const want = record?.repository ?? recoverRepo;
  // Still missing, or a folder with nothing of a project in it: never opened as the person's notes (G5.1).
  // A folder that can't be read is an error, never emptiness; a valid project with no notes yet opens (D-397).
  let entries: string[];
  try {
    if ((await checkFolder(folder)) !== "ok") return recoverProblem("notWorkspace");
    entries = await readdir(folder);
  } catch {
    return { ok: false, problem: "failed" };
  }
  if (!entries.length) return recoverProblem("notWorkspace");
  if (recordedLocal() || (!record?.kind && !want)) {
    await switchWorkspace(folder);
    return { ok: true };
  }
  const c = await checkWorkspace(setupRunner, folder, isTemplateRemote);
  if (!c.ok) return recoverProblem(c.problem);
  const facts = await folderFacts(folder);
  if (want && facts.repository?.toLowerCase() !== want.toLowerCase()) {
    chosenFolder = folder;
    return { ok: false, problem: "different", ...(facts.repository ? { repository: facts.repository } : {}) };
  }
  await switchWorkspace(folder);
  return { ok: true };
}
const placeOf = (place: string): RecoverPlace => ({ place, short: shortPath(place, app.getPath("home")), name: nextFree("Focus Notes", (n) => existsSync(join(place, n))) });

// ---- the workspace (WP-2.3) ----
// New projects keep notes private at the root; legacy pairs retain their two repositories.
const formatFile = () => join(notesHome(), ".focus-notes", "workspace.json");
const isWorkspace = () => existsSync(formatFile());
// A clone whose account can't reach the private repository has no private root (FRE-06).
const projectLayout = () => projectSharingLayout(notesHome(), isWorkspace());
const hasPrivate = () => projectLayout().privateDir !== undefined;
/** Where a project note's managed images live: its visibility's `assets/images` (D-365). */
const imageRoot = (note: string) => {
  if (!isWorkspace()) return undefined;
  const layout = projectLayout();
  if (layout.privateNotes && inside(layout.privateNotes, note)) return layout.privateDir;
  if (layout.publicDir && inside(join(layout.publicDir, "notes"), note)) return layout.publicDir;
  return undefined;
};
/** Whether images written for this note may be published, so their metadata is stripped (D-365). */
const publicMedia = (note: string) =>
  imageRoot(note) !== undefined && record?.kind !== "local" && record?.kind !== "synced" && !inside(join(notesHome(), "private"), note);
// New notes without a private repository (D-158): held out of Git, in the notes repository's
// info/exclude, until the writer answers Make it public or Keep it on this computer only.
let heldCache: { home: string; file: HeldFile } | undefined;
async function heldNotes(): Promise<HeldFile | undefined> {
  const home = notesHome();
  if (!isWorkspace()) return undefined;
  if (heldCache?.home === home) return heldCache.file;
  const file = await excludeFileOf(home);
  heldCache = file ? { home, file: new HeldFile(home, file) } : undefined;
  return heldCache?.file;
}
const roots = () => projectLayout().roots;
/** Where new notes go when there's no note to put them next to. */
const notesRoot = () => roots()[0]!.path;
const createFirstProjectNote = firstProjectNote({
  allowNonempty: true,
  prepareRoots: trustedRoots => prepareProjectNoteRoots(notesHome(), trustedRoots, assertWritable),
  admit: (roots, work) => {
    if (!projectMetadata) throw new Error("Project startup metadata is unavailable");
    return projectMetadata.firstNoteAdmission(roots, work);
  },
  roots: async () => {
    if (process.env.FOCUS_NOTES_LOCAL_NOTES === "1") return undefined;
    const project = await firstProjectFolder(dataFile(DATA_FILES.projectFolder), workspaceFile(), record !== undefined, notesHome);
    if (!project) return undefined;
    return roots().map(root => root.path);
  },
  writable: async path => {
    await assertWritable(path);
    if (isWorkspace() && !hasPrivate() && inside(join(notesHome(), "notes"), path)) await (await heldNotes())?.hold(path);
  },
});
const isMarkdown = (p: string) => /\.(md|markdown)$/i.test(p);
const inside = (base: string, p: string) => {
  const r = relative(base, p);
  return r === "" || (!r.startsWith("..") && !isAbsolute(r));
};
const readFormat = () => readFile(formatFile(), "utf8").catch((e: NodeJS.ErrnoException) => (e.code === "ENOENT" ? undefined : "unreadable"));
/** This app never writes into a workspace whose format it mustn't write (DST-05). */
async function assertWritable(p: string): Promise<void> {
  if (!inside(notesHome(), p)) return;
  // A deleted project's folder is never made again by a late write (PRJ-23).
  if (projectDeleted) throw new Error("This project was deleted");
  // A missing notes folder is never made again by a write (FRE-11).
  if (folderState !== "ok") throw new Error("The notes folder is missing");
  // The format file itself is written only by workspace:writeFormat, which checks what it writes.
  if (p === formatFile()) return;
  if (readWorkspaceFormat(await readFormat()).access !== "write") throw new Error("This workspace is read-only for this version of Focus Notes");
}
/**
 * A note's title from its first 16 KB, so the Files panel shows titles without reading whole notes.
 * Kept in the snapshot, so a note that hasn't changed isn't opened again (PRF-10).
 */
async function readTitle(p: string, seen?: (changed: number) => void): Promise<Head> {
  const st = await stat(p).catch(() => undefined);
  if (!st) return {};
  // When it last changed, for sorting the tree by last change (D-175): from the stat this read makes anyway.
  seen?.(Math.round(st.mtimeMs));
  const key = { path: p, size: st.size, mtimeMs: st.mtimeMs };
  const known = localTracesCleared ? undefined : titles.get(key);
  // An entry from before first words were kept has no `lead`: the note's head is read again.
  if (known && known.lead !== undefined) return headOf(known);
  const whole = localTracesCleared ? undefined : parsed.get(key);
  if (whole) return headOf({ title: whole.title, lead: leadOfMarkdown(whole.text) ?? "" });
  const h = await open(p, "r").catch(() => undefined);
  if (!h) return {};
  try {
    const buf = Buffer.alloc(16 * 1024);
    const { bytesRead } = await h.read(buf, 0, buf.length, 0);
    const text = buf.subarray(0, bytesRead).toString("utf8");
    const title = titleOfMarkdown(text);
    const lead = leadOfMarkdown(text) ?? "";
    if (!localTracesCleared) titles.set(key, { ...(title ? { title } : {}), lead });
    return headOf({ title, lead });
  } catch {
    return {};
  } finally {
    await h.close();
  }
}
/** A note's title and first words for the Files panel (vq-files-label); an empty `lead` is a note with no text. */
type Head = { title?: string; lead?: string };
const headOf = (h: { title?: string | undefined; lead?: string | undefined }): Head => ({ ...(h.title ? { title: h.title } : {}), ...(h.lead ? { lead: h.lead } : {}) });
type Entry = { path: string; kind: "note" | "folder"; title?: string; changed?: number };
/** Every note (with its title) and folder under a root; folders and files starting with a dot are skipped. */
async function listTree(dir: string, out: Entry[] = []): Promise<Entry[]> {
  const items = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const notes: Promise<Entry>[] = [];
  for (const d of items) {
    if (d.name.startsWith(".") || d.name === "node_modules") continue;
    const p = join(dir, d.name);
    if (d.isDirectory()) {
      out.push({ path: p, kind: "folder" });
      await listTree(p, out);
    } else if (d.isFile() && isMarkdown(d.name)) {
      let changed: number | undefined;
      notes.push(readTitle(p, (t) => (changed = t)).then((head) => ({ path: p, kind: "note" as const, ...head, ...(changed !== undefined ? { changed } : {}) })));
    }
  }
  out.push(...(await Promise.all(notes)));
  return out;
}

// ---- the parsed-note snapshot (PRF-10, Performance and quality → Less reading) ----
// Each note read or written, keyed by path, size, and modification time: reopening one that hasn't
// changed reads nothing. Titles from the Files panel's scan are kept the same way, on their own.
type ParsedNote = { text: string; hash: string; title?: string };
const parsed = new SnapshotCache<ParsedNote>({ maxBytes: 32 * 1024 * 1024, sizeOf: (n) => 2 * n.text.length + 96 });
let localTracesCleared = false;
const titles = new SnapshotCache<{ title?: string; lead?: string }>({ maxBytes: 4 * 1024 * 1024, sizeOf: (t) => 2 * ((t.title?.length ?? 0) + (t.lead?.length ?? 0)) + 96 });
const parseNote = (text: string): ParsedNote => {
  const title = titleOfMarkdown(text);
  return { text, hash: textHash(text), ...(title ? { title } : {}) };
};
/** A note as it is on disk now: from the snapshot when its size and time haven't changed. */
async function readParsed(path: string): Promise<ParsedNote> {
  const h = await open(path, "r");
  try {
    const st = await h.stat();
    const key = { path, size: st.size, mtimeMs: st.mtimeMs };
    const known = localTracesCleared ? undefined : parsed.get(key);
    if (known) return known;
    const value = parseNote(await h.readFile("utf8"));
    return localTracesCleared ? value : parsed.set(key, value);
  } finally {
    await h.close();
  }
}

// ---- crash recovery's drafts (QLT-06, D-190, D-219) ----
// Unsaved text is kept only in the app's data folder, one draft per open note, and matched to notes
// at launch without writing, creating, renaming or deleting anything in the workspace
// (Architecture → Crash recovery). The store never sees the note writer, a batch or Git: Git's
// read-only answers come in through `git`.
let drafts: DraftStore | undefined;
/** Opens the open workspace's drafts: the first instance only, with its folder there. Matching runs in the background, off the first frame. */
function openDrafts(): void {
  const old = drafts;
  drafts = undefined;
  void old?.settled();
  if (!primary || folderState !== "ok") return;
  drafts = DraftStore.open({
    dataDir: app.getPath("userData"),
    workspace: notesHome(),
    journal: dataFile(DATA_FILES.journal),
    git: async (cwd, args) => {
      const r = await setupRunner({ cwd, args, read: true, timeoutMs: 5000 }).catch(() => undefined);
      return r?.code === 0 ? r.stdout : undefined;
    },
    // Private notes' drafts are encrypted with the operating system's key store (Privacy).
    crypt: {
      available: () => safeStorage.isEncryptionAvailable(),
      encrypt: (text) => safeStorage.encryptString(text),
      decrypt: (data) => safeStorage.decryptString(data),
    },
    log: logLine,
  });
}

/** The most notes the search index reads in one call (`notes:read`). */
const NOTES_PER_READ = 64;
/** Files it reads at once (Node has four file threads by default). */
const FILES_AT_ONCE = 2;

/** Supported writing files, given as absolute paths. */
function notePath(p: unknown): string {
  if (typeof p !== "string" || !p) throw new Error("A note path is required");
  const abs = resolve(p);
  if (![".md", ".markdown", ".txt"].includes(extname(abs).toLowerCase())) throw new Error("Choose a Markdown or text file.");
  return abs;
}

/**
 * Writes to one path run one after another, so an older write can never land after a newer one; each
 * is atomic, a temporary file next to the note, then a rename (Performance and quality → Reliability).
 * With `expected`, the file is checked once the write's turn has come, after any Git pull, and right
 * before the rename: another program's change is never written over (D-92, DEF-26).
 */
const texts = textFiles();
const isText = (path: string) => extname(path).toLowerCase() === ".txt";
const writer = new NoteWriter({
  outside: (path, content, expected) => isText(path) ? texts.outside(path, content, expected) : changedOutside(path, content, expected),
  encode: (path, content) => isText(path) ? texts.encode(path, content) : content,
  replace: (path, write) => createFirstProjectNote.write(path, write),
  ready: async (path) => {
    await assertWritable(path);
    // A pull rewriting files finishes first, so a save never lands in the middle of it.
    await gitSync?.writable();
  },
  // A write hands its result straight to the snapshot: the next read doesn't touch the disk (PRF-10).
  written: async (path, content) => {
    noteWritten?.();
    if (isText(path)) { texts.written(path, content); return; }
    if (!isMarkdown(path)) return;
    const st = await stat(path).catch(() => undefined);
    if (st && !localTracesCleared) parsed.set({ path, size: st.size, mtimeMs: st.mtimeMs }, parseNote(content));
  },
});
const writeQueues = writer.queues;
/** Set with sharing: a saved note may be a shared one, whose shares then update once the notes are idle (D-433). */
let noteWritten: (() => void) | undefined;
const atomicWrite = (path: string, content: string, expected?: string) => writer.write(path, content, expected);

/** Renames, retrying while Windows sync clients and antivirus briefly lock a file they just saw. */
async function renameRetrying(from: string, to: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await rename(from, to);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (attempt >= 4 || (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES")) throw error;
      await new Promise((r) => setTimeout(r, 50 * 2 ** attempt));
    }
  }
}

// ---- file operations from the Files panel (WP-2.4, D-94) ----

/** A refusal the renderer explains: the message is the reason's code (OpErrorCode in core). */
class Refused extends Error {}
const refuse = (code: ReturnType<typeof opErrorCode>) => new Refused(code);
/** A path the Files panel may change: absolute, inside a writable root (not the root itself), no dot folders. */
function opPath(p: unknown): { path: string; root: string } {
  if (typeof p !== "string" || !p || !isAbsolute(p) || resolve(p) !== p) throw refuse("invalid");
  const root = roots().find((r) => p !== r.path && inside(r.path, p));
  if (!root || relative(root.path, p).split(sep).some((part) => part.startsWith("."))) throw refuse("invalid");
  return { path: p, root: root.path };
}
const isDir = (p: string) => stat(p).then((s) => s.isDirectory(), () => false);
/** Writes already under way to anything inside a path finish first, so none lands in the old place. */
const writesDone = (p: string) => Promise.allSettled([...writeQueues].filter(([k]) => inside(p, k)).map(([, v]) => v));

/**
 * A batch from the Files panel, all or nothing (Desktop and Git → Changes shown before they're
 * saved): every operation is checked, folders are created and items moved in order, and if any step
 * fails the earlier ones are undone. A write replaces a moved or linking note's text (links that
 * follow the move, FIL-09), and is undone by writing the old text back. Deletes go last, to the
 * system trash, until Git keeps them (FIL-10).
 * A move between the Private and Public roots changes who can see it (FIL-06): the folders it needs
 * in the other root are made, and taken away again if the batch is undone.
 */
async function applyOps(raw: unknown): Promise<{ done: BatchOp[]; rewrites: NoteRewrite[] }> {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 5000) throw refuse("invalid");
  type Op = { op: "createFolder" | "delete"; path: string; root: string } | { op: "move"; path: string; to: string; root: string; toRoot: string }
    | { op: "write" | "create"; path: string; text: string; root: string; before?: string; source?: string };
  const ops = raw.map((op: unknown): Op => {
    const o = op as Record<string, unknown>;
    if (o?.op === "createFolder" || o?.op === "delete") return { op: o.op, ...opPath(o.path) };
    if (o?.op === "move") {
      const from = opPath(o.from);
      const to = opPath(o.to);
      // Only a workspace's two roots can be crossed (D-84); anything else stays in its root.
      if (from.root !== to.root && !isWorkspace()) throw refuse("invalid");
      return { op: "move" as const, path: from.path, to: to.path, root: from.root, toRoot: to.root };
    }
    if (o?.op === "write" || o?.op === "create") {
      const at = opPath(o.path);
      if (typeof o.text !== "string" || (!isMarkdown(at.path) && !isText(at.path))) throw refuse("invalid");
      if (o.before !== undefined && (o.op !== "write" || typeof o.before !== "string")) throw refuse("invalid");
      // A duplicate names the note it copies, in the same root, so the sidecar images it owns can be copied too.
      let source: string | undefined;
      if (o.source !== undefined) {
        if (o.op !== "create") throw refuse("invalid");
        const from = opPath(o.source);
        if (from.root !== at.root || (!isMarkdown(from.path) && !isText(from.path)) || isText(from.path) !== isText(at.path)) throw refuse("invalid");
        source = from.path;
      }
      return { op: o.op, ...at, text: o.text, ...(typeof o.before === "string" ? { before: o.before } : {}), ...(source ? { source } : {}) };
    }
    throw refuse("invalid");
  });
  for (const op of ops) await assertWritable(op.path).catch(() => { throw refuse("readOnly"); });
  // Deletes are checked before anything changes, because the trash can't be undone from here.
  for (const op of ops) if (op.op === "delete" && !existsSync(op.path)) throw refuse("notFound");
  const undo: (() => Promise<unknown>)[] = [];
  const finishMoves: (() => Promise<void>)[] = [];
  const consumed = new Set<Op>();
  const media: string[] = [];
  const rewrites: NoteRewrite[] = [];
  const held = await heldNotes();
  try {
    for (const op of ops) {
      if (op.op === "createFolder") {
        if (existsSync(op.path)) throw refuse("taken");
        if (!(await isDir(dirname(op.path)))) throw refuse("notFound");
        await mkdir(op.path);
        undo.push(() => rm(op.path, { recursive: true, force: true }));
        // Git tracks folders only through files (Files and sharing → Operations).
        await writeFile(join(op.path, ".gitkeep"), "");
      } else if (op.op === "move") {
        const { path: from, to } = op;
        const st = await stat(from).catch(() => undefined);
        if (!st) throw refuse("notFound");
        if (st.isFile() && (!isMarkdown(from) || !isMarkdown(to))) throw refuse("invalid");
        if (st.isDirectory() && inside(from, to)) throw refuse("intoItself");
        const caseOnly = from.toLowerCase() === to.toLowerCase();
        if (!caseOnly && existsSync(to)) throw refuse("taken");
        if (!inside(op.root, to)) {
          // Into the other root: the same folder path there is made if it's missing (Files and sharing → Changing visibility).
          const made = await mkdir(dirname(to), { recursive: true });
          if (made) undo.push(() => rm(made, { recursive: true, force: true }));
        }
        if (!(await isDir(dirname(to)))) throw refuse("notFound");
        await writesDone(from);
        // A note into the other root gets its own copies of its images; the originals stay (D-365).
        const crossNote = st.isFile() && !caseOnly && !inside(op.root, to);
        const safeNoteMove = st.isFile() && !caseOnly && (crossNote || inside(op.root, to));
        const toPublic = !inside(join(notesHome(), "private"), to);
        let copiedHold: "waiting" | "local" | undefined;
        if (held && safeNoteMove) {
          const state = await held.list();
          copiedHold = state.local.includes(from) ? "local" : state.waiting.includes(from) ? "waiting" : undefined;
          if (copiedHold && toPublic) {
            // Both complete copies must stay excluded, including after an interrupted staging (D-158).
            await held.hold(to);
            if (copiedHold === "local") await held.answer(to, "local");
            undo.push(async () => { if (!existsSync(to)) await held.removed(to); });
          }
        } else if (held) {
          await held.moved(from, to);
          undo.push(() => held.moved(to, from));
        }
        const paired = ops.find((candidate) => candidate.op === "write" && candidate.path === to);
        let staged = false;
        if (safeNoteMove) {
          const before = await readFile(from, "utf8");
          if (paired?.op === "write" && paired.before !== undefined && paired.before !== before) throw refuse("changed");
          const boundary = isWorkspace() ? dirname(op.root) : op.root;
          const toBoundary = isWorkspace() ? dirname(op.toRoot) : op.toRoot;
          const canonical = await realpath(boundary);
          if (!inside(canonical, await realpath(from)) || !inside(await realpath(toBoundary), await realpath(dirname(to)))) throw refuse("invalid");
          let text = paired?.op === "write" ? paired.text : before;
          if (crossNote) {
            const copy = await copyNoteMedia(text, from, to, boundary, imageRoot(to), publicMedia(to), before);
            undo.push(() => removeCopies(copy.paths));
            media.push(...copy.paths);
            if (copy.text !== text) rewrites.push({ from, path: to, before, text: copy.text });
            text = copy.text;
          } else await validateNoteImages(before, from, boundary);
          const noteMove = await stageNoteMove(from, to, text, before);
          staged = true;
          undo.push(async () => {
            if (copiedHold && held) {
              await held.hold(from);
              if (copiedHold === "local") await held.answer(from, "local");
            }
            await noteMove.undo();
          });
          finishMoves.push(async () => {
            await noteMove.finish();
            if (copiedHold) await held?.removed(from);
          });
          if (paired) consumed.add(paired);
        }
        if (!staged && caseOnly && from !== to) {
          const tmp = `${from}.${process.pid}.move.tmp`;
          await renameRetrying(from, tmp);
          await renameRetrying(tmp, to);
        } else if (!staged) await renameRetrying(from, to);
        if (!staged) undo.push(() => renameRetrying(to, from));
      } else if (op.op === "write") {
        if (consumed.has(op)) continue;
        // Only a note that's there (after the batch's moves) is written: never a new file.
        const old = (await isDir(op.path)) ? undefined : await readNow(op.path).catch(() => undefined);
        if (old === undefined) throw refuse("notFound");
        // Links rewritten from the text the app read: never over a change since (DEF-26).
        if (await atomicWrite(op.path, op.text, op.before)) throw refuse("changed");
        // Put back only over this batch's own text: never over a change made since (DEF-26).
        undo.push(() => writeBack(atomicWrite, op.path, old, op.text));
      } else if (op.op === "create") {
        // A new note, never over another (the conflict resolver's copies, FIL-12).
        if (existsSync(op.path)) throw refuse("taken");
        if (!(await isDir(dirname(op.path)))) throw refuse("notFound");
        let text = op.text;
        if (op.op === "create" && op.source && !isText(op.source)) {
          // Images in the original's own sidecar are copied into the duplicate's; shared ones stay shared.
          const boundary = isWorkspace() ? dirname(op.root) : op.root;
          const copy = await copyNoteMedia(text, op.source, op.path, boundary, undefined, false, text, ownSidecar(op.source));
          undo.push(() => removeCopies(copy.paths));
          media.push(...copy.paths);
          text = copy.text;
        }
        await writeFile(op.path, isText(op.path) && op.source ? texts.encode(op.source, text) : text, { encoding: "utf8", flag: "wx" });
        undo.push(() => rm(op.path, { force: true }));
      }
    }
    for (const finish of finishMoves) await finish();
    for (const op of ops) {
      if (op.op !== "delete") continue;
      await writesDone(op.path);
      await shell.trashItem(op.path).catch(() => { throw refuse("trash"); });
      await held?.removed(op.path).catch(() => {});
    }
  } catch (error) {
    let recoveryFailed = false;
    for (const u of undo.reverse()) {
      try { await u(); }
      catch {
        recoveryFailed = true;
        console.error("Could not roll back a file batch; retained note copies need review in Files.");
      }
    }
    if (recoveryFailed) throw refuse("recovery");
    throw error instanceof Refused ? error : refuse(opErrorCode(error));
  }
  for (const op of ops) {
    if (op.op === "move") {
      parsed.move(op.path, op.to);
      titles.move(op.path, op.to);
      void drafts?.moved(op.path, op.to);
    } else if (op.op === "write") void drafts?.rewritten(op.path);
    else if (op.op === "delete") {
      parsed.delete(op.path);
      titles.delete(op.path);
      void drafts?.gone(op.path);
    }
  }
  // What was done, for the batch's one commit: copied images are committed with their notes.
  const done = ops.map((op): BatchOp => (op.op === "move" ? { op: "move", from: op.path, to: op.to } : { op: op.op, path: op.path }));
  return { done: [...done, ...media.map((path): BatchOp => ({ op: "media", path }))], rewrites };
}

// ---- Recently deleted and conflicts (FIL-10, FIL-12) ----

/** A folder deleted notes may be restored into: a root, or a folder in one, that's there. */
async function restoreFolder(p: unknown): Promise<string> {
  if (typeof p !== "string" || !p || !isAbsolute(p) || resolve(p) !== p) throw refuse("invalid");
  const root = roots().find((r) => inside(r.path, p));
  if (!root || relative(root.path, p).split(sep).some((part) => part.startsWith(".")) || !(await isDir(p))) throw refuse("notFound");
  return p;
}
/**
 * Puts deleted notes back from Git history (FIL-10), all or nothing and never over a file (`wx`):
 * where each was, in its root when its folder is gone, or in the chosen folder of the same root
 * (Restore to… doesn't change who can see a note). One commit, like any batch.
 */
async function restoreNotes(rawIds: unknown, rawFolder: unknown): Promise<{ path: string; title: string }[]> {
  const g = await gitOpening;
  if (!g || !isWorkspace()) throw refuse("notFound");
  if (!Array.isArray(rawIds) || !rawIds.length || rawIds.length > 1000 || rawIds.some((i) => typeof i !== "string")) throw refuse("invalid");
  const folder = rawFolder === undefined || rawFolder === null ? undefined : await restoreFolder(rawFolder);
  const planned: { path: string; text: string; title: string }[] = [];
  const names = new Map<string, string[]>();
  for (const id of rawIds as string[]) {
    const d = await g.readDeleted(id);
    if (!d) throw refuse("notFound");
    const root = roots().find((r) => r.id === d.root);
    if (!root || !inside(root.path, d.path) || d.path === root.path || (folder && !inside(root.path, folder))) throw refuse("invalid");
    await assertWritable(d.path).catch(() => { throw refuse("readOnly"); });
    const dir = folder ?? ((await isDir(dirname(d.path))) ? dirname(d.path) : root.path);
    const taken = names.get(dir) ?? (await readdir(dir).catch(() => [] as string[]));
    names.set(dir, taken);
    const path = restorePlace({ original: d.path, root: root.path, folder: dir, folderExists: true, taken });
    taken.push(basename(path));
    planned.push({ path, text: d.text, title: titleOrName(d.text, path) });
  }
  const written: string[] = [];
  try {
    for (const p of planned) {
      await writeFile(p.path, p.text, { encoding: "utf8", flag: "wx" });
      written.push(p.path);
    }
  } catch (error) {
    for (const w of written.reverse()) await rm(w, { force: true }).catch(() => {});
    throw refuse((error as NodeJS.ErrnoException).code === "EEXIST" ? "taken" : "failed");
  }
  await g.commitBatch(planned.map((p) => ({ op: "restore", path: p.path })));
  return planned.map(({ path, title }) => ({ path, title }));
}
/** The resolver's choices, checked: notes in the workspace, one of three outcomes, a short copy title. */
function conflictChoices(raw: unknown): ConflictChoice[] {
  if (!Array.isArray(raw) || raw.length > 1000) throw new Error("invalid");
  return raw.map((c: unknown) => {
    const o = c as Record<string, unknown>;
    if (typeof o?.path !== "string" || !isAbsolute(o.path) || !inside(notesHome(), o.path) || !["mine", "theirs", "both"].includes(String(o.choice))) throw new Error("invalid");
    if (o.copyTitle !== undefined && (typeof o.copyTitle !== "string" || o.copyTitle.length > 300)) throw new Error("invalid");
    return { path: resolve(o.path), choice: o.choice as ConflictChoice["choice"], ...(typeof o.copyTitle === "string" ? { copyTitle: o.copyTitle } : {}) };
  });
}

// ---- importing browser notes (FRE-10, D-90) ----
// Only this process reads the bundle: the renderer gets a handle and a count, never the file.
let chosenBundle: { id: string; bundle: Bundle } | undefined;
const fold = (p: string) => p.normalize("NFC").toLowerCase();
/** Every note's path in a root, relative with forward slashes; dot folders skipped as in the scan. */
async function notesIn(dir: string, base = dir, out: string[] = []): Promise<string[]> {
  for (const d of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (d.name.startsWith(".")) continue;
    const p = join(dir, d.name);
    if (d.isDirectory()) await notesIn(p, base, out);
    else if (d.isFile() && isMarkdown(d.name)) out.push(relative(base, p).split(sep).join("/"));
  }
  return out;
}
async function chooseBundle(w: BrowserWindow | undefined): Promise<{ id: string; name: string; notes: number } | undefined> {
  const opts = { properties: ["openFile" as const], filters: [{ name: "Focus Notes export", extensions: ["json"] }] };
  const res = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
  const file = res.canceled ? undefined : res.filePaths[0];
  if (!file) return undefined;
  // A file that's too large is refused unread (web-app.md → Moving notes).
  const st = await stat(file).catch(() => undefined);
  if (!st?.isFile()) throw new Error("invalid");
  if (st.size > BUNDLE_MAX_BYTES) throw new Error("tooLarge");
  let bundle: Bundle;
  try {
    bundle = parseBundle(await readFile(file, "utf8"));
  } catch {
    throw new Error("invalid");
  }
  chosenBundle = { id: randomUUID(), bundle };
  return { id: chosenBundle.id, name: basename(file), notes: bundle.notes.length };
}
/**
 * Adds the chosen bundle's notes to a root, all or nothing, never replacing a file (`wx`), then
 * commits them as one batch in that root's repository.
 */
async function importBundle(id: unknown, to: unknown): Promise<{ added: number; renamed: number }> {
  if (!chosenBundle || chosenBundle.id !== id) throw refuse("notFound");
  const root = isWorkspace() ? roots().find((r) => r.id === to) : undefined;
  if (!root) throw refuse("invalid");
  await assertWritable(root.path).catch(() => { throw refuse("readOnly"); });
  const { bundle } = chosenBundle;
  const existing = new Map<string, string | undefined>((await notesIn(root.path)).map((p) => [p, undefined]));
  // Only the notes a bundle note could be the same as are read, to skip identical copies.
  const named = new Set(bundle.notes.map((n) => fold(safeWorkspacePath(n.path))));
  for (const p of existing.keys()) if (named.has(fold(p))) existing.set(p, await readFile(join(root.path, ...p.split("/")), "utf8").catch(() => undefined));
  const plan = planImport(bundle, existing, { foldCase: true });
  const written: string[] = [];
  const made: string[] = [];
  try {
    for (const n of plan) {
      const abs = resolve(root.path, ...n.path.split("/"));
      if (!inside(root.path, abs) || abs === root.path) throw refuse("invalid");
      const dir = await mkdir(dirname(abs), { recursive: true });
      if (dir) made.push(dir);
      await writeFile(abs, n.text, { encoding: "utf8", flag: "wx" });
      written.push(abs);
    }
  } catch (error) {
    for (const p of written.reverse()) await rm(p, { force: true }).catch(() => {});
    for (const d of made.reverse()) await rm(d, { recursive: true, force: true }).catch(() => {});
    throw error instanceof Refused ? error : refuse("failed");
  }
  chosenBundle = undefined;
  // Ordinary commits: one for the import, in the chosen root's repository (FRE-10, D-97).
  if (written.length) await (await gitOpening)?.commitBatch(written.map((path) => ({ op: "import", path })));
  return { added: plan.length, renamed: plan.filter((n) => n.renamed).length };
}

// ---- synced settings (PRV-03, D-46) ----
// Only where there's a private repository to sync through; while the file exists, syncing is on.
const privateDir = () => {
  const dir = projectLayout().privateDir;
  if (!dir) throw new Error("access:unavailable");
  return dir;
};
const settingsFile = () => join(privateDir(), ".focus-notes", "settings.json");
const settingsAvailable = () => isWorkspace() && hasPrivate();

/** The renderer page every IPC request must come from (review issue 4). */
const appPagePath = join(import.meta.dirname, "..", "renderer", "index.html");
function fromApp(e: IpcMainInvokeEvent | IpcMainEvent): boolean {
  const url = e.senderFrame?.url ?? "";
  return isAppPage(url, appPagePath);
}
/**
 * The strings no diagnostic report may hold (D-140): Git's user.name and user.email and each
 * repository's remote owner and name (local `git config`, no network), the signed-in login and name,
 * setup's login and repository names, and a workspace-only identity.
 */
async function refreshKnown(): Promise<void> {
  const values: (string | undefined)[] = [];
  const remotes: string[] = [];
  const cfg = async (dir: string, key: string) => {
    const r = await setupRunner({ cwd: dir, args: ["config", "--get", key], read: true }).catch(() => undefined);
    return r?.code === 0 ? r.stdout.trim() : undefined;
  };
  for (const dir of [notesHome(), join(notesHome(), "private")]) {
    if (!existsSync(dir)) continue;
    values.push(await cfg(dir, "user.name"), await cfg(dir, "user.email"));
    const url = await cfg(dir, "remote.origin.url");
    if (url) remotes.push(url);
  }
  values.push(account.account?.login, account.account?.name, workspaceIdentity?.name, workspaceIdentity?.email);
  const s = setupEngine ? (await setupEngine.catch(() => undefined))?.report() : undefined;
  values.push(s?.login, s?.options?.instance, s?.options?.private);
  knownCache = knownStrings(values, remotes);
}

/** Custom themes read at launch: at most this many files, each at most this big (D-173). */
const THEMES_AT_MOST = 100;
const THEME_FILE_BYTES = 64 * 1024;

function handle(channel: string, fn: (...args: any[]) => unknown): void {
  handleFrom(channel, (_e, ...args) => fn(...args));
}
/** `handle`, telling the handler which window asked (its web contents' ID). */
function handleFrom(channel: string, fn: (e: IpcMainInvokeEvent, ...args: any[]) => unknown): void {
  ipcMain.handle(channel, async (e, ...args) => {
    if (!fromApp(e)) throw new Error("Refused: request didn't come from the app");
    await slowSeam(channel);
    return fn(e, ...args);
  });
}
/**
 * The "no silent wait" journey's slow-down (PRF-13, D-149): journeys only, never a packaged app.
 * The journey sets `globalThis.focusNotesSlow = { "<channel>": ms }` in this process, and that call
 * waits that long first, so each wait's sign and words can be checked at their times.
 */
async function slowSeam(channel: string): Promise<void> {
  if (!journey) return;
  const ms = (globalThis as { focusNotesSlow?: Record<string, number> }).focusNotesSlow?.[channel];
  if (typeof ms === "number" && ms > 0) await new Promise((r) => setTimeout(r, Math.min(ms, 60_000)));
}

let projectMetadata: Pick<ReturnType<typeof projectWindows>, "closed" | "purge" | "resume" | "firstNoteAdmission" | "openFilePath" | "saveState" | "canCache" | "pendingCleanup" | "retryCleanup"> | undefined;
function registerIpc(win: () => BrowserWindow | undefined): void {
  const imageBatches = new Map<string, string[]>();
  handleFrom("image:import", async (event, path, inputs, replace) => {
    if (replace !== undefined && typeof replace !== "boolean") throw new Error("invalid-image");
    const note = notePath(path);
    await assertWritable(note);
    await stat(note);
    let files: ImageInput[];
    if (inputs === undefined) {
      const options = { properties: replace ? ["openFile" as const] : ["openFile" as const, "multiSelections" as const], filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp"] }] };
      const parent = win();
      const choice = parent ? await dialog.showOpenDialog(parent, options) : await dialog.showOpenDialog(options);
      if (choice.canceled) return undefined;
      files = await imageInputsFromPaths(choice.filePaths);
    } else {
      if (!Array.isArray(inputs) || inputs.length > 20 || inputs.some((item) => !item || typeof item !== "object" || typeof item.data !== "string")) throw new Error("invalid-image");
      files = inputs;
    }
    if (replace && files.length !== 1) throw new Error("image-count");
    const root = imageRoot(note);
    const result = await importImages(note, root, files, async (path, size) => {
      // Chromium's async decoder does not depend on Windows thumbnail codecs.
      const data = `data:image/${path.endsWith(".jpg") ? "jpeg" : path.endsWith(".webp") ? "webp" : "png"};base64,${(await readFile(path)).toString("base64")}`;
      const valid: boolean = await event.sender.executeJavaScript(`(async () => {
        const image = new Image();
        let timer;
        try {
          image.src = ${JSON.stringify(data)};
          await Promise.race([
            image.decode(),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("invalid-image")), 10000); })
          ]);
          return image.naturalWidth === ${size.width} && image.naturalHeight === ${size.height};
        } finally { clearTimeout(timer); image.src = ""; }
      })()`);
      if (!valid) throw new Error("invalid-image");
    }, publicMedia(note));
    const batch = randomUUID();
    imageBatches.set(batch, result.paths);
    return { batch, images: result.images };
  });
  handle("image:finishImport", async (batch, keep) => {
    if (typeof batch !== "string" || typeof keep !== "boolean" || !imageBatches.has(batch)) throw new Error("invalid-image-batch");
    const paths = imageBatches.get(batch)!;
    if (!keep) for (const path of paths) await rm(path, { force: true });
    else if (isWorkspace()) await (await gitOpening)?.commitBatch(paths.map((path) => ({ op: "import", path })));
    imageBatches.delete(batch);
  });
  const imagePath = async (note: unknown, src: unknown) => {
    if (typeof src !== "string" || /^[a-z][a-z\d+.-]*:/i.test(src) || isAbsolute(src)) throw new Error("invalid-image");
    const noteFile = notePath(note);
    const parent = await realpath(dirname(noteFile));
    const boundary = await realpath(imageRoot(noteFile) ?? parent);
    const path = await realpath(resolve(parent, src));
    if (isWorkspace() && !inside(join(notesHome(), "private"), noteFile) && inside(join(notesHome(), "private"), path)) throw new Error("invalid-image");
    const rel = relative(boundary, path);
    if (rel.startsWith(`..${sep}`) || rel === ".." || isAbsolute(rel)) throw new Error("invalid-image");
    return path;
  };
  const imageMime = (path: string) => {
    const mime = ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" })[extname(path).toLowerCase()];
    if (!mime) throw new Error("invalid-image");
    return mime;
  };
  handleFrom("image:createCopy", async (event, path, src, data, expected) => {
    const note = notePath(path);
    await assertWritable(note);
    if (typeof data !== "string" || typeof expected !== "string") throw new Error("invalid-image");
    const source = await imagePath(note, src), root = imageRoot(note);
    const result = await createImageCopy(note, root, source, expected, data, async (file, size) => {
      const encoded = `data:image/png;base64,${(await readFile(file)).toString("base64")}`;
      const valid = await event.sender.executeJavaScript(`(async () => {
        const image = new Image(); let timer;
        try {
          image.src = ${JSON.stringify(encoded)};
          await Promise.race([image.decode(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("invalid-image")), 10000); })]);
          return image.naturalWidth === ${size.width} && image.naturalHeight === ${size.height};
        } finally { clearTimeout(timer); image.src = ""; }
      })()`);
      if (!valid) throw new Error("invalid-image");
    }, root !== undefined && record?.kind !== "local" && record?.kind !== "synced" && !inside(join(notesHome(), "private"), note));
    await assertWritable(note);
    if (isWorkspace()) await (await gitOpening)?.commitBatch(result.paths.map(path => ({ op: "import", path })));
    return result.image;
  });
  handle("image:read", async (note, src) => {
    if (typeof src === "string" && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src) && src.length <= 28 * 1024 * 1024) return src;
    const path = await imagePath(note, src);
    const info = await stat(path);
    if (!info.isFile() || info.size > 20 * 1024 * 1024) throw new Error("image-too-large");
    return `data:${imageMime(path)};base64,${(await readFile(path)).toString("base64")}`;
  });
  const transferImage = async (note: unknown, src: unknown) => {
    const path = await imagePath(note, src);
    const info = await stat(path);
    if (!info.isFile() || info.size > 20 * 1024 * 1024) throw new Error("image-too-large");
    const data = `data:${imageMime(path)};base64,${(await readFile(path)).toString("base64")}`;
    return data;
  };
  handle("image:copy", async (note, src, alt, caption) => {
    if (typeof alt !== "string" || typeof caption !== "string") throw new Error("invalid-image");
    const content = imageClipboard(await transferImage(note, src), alt, caption);
    const image = nativeImage.createFromBuffer(content.bytes);
    if (image.isEmpty()) throw new Error("invalid-image");
    clipboard.write({ image, html: content.html, text: content.text });
  });
  handle("image:save", async (note, src) => {
    const content = imageClipboard(await transferImage(note, src), "", "");
    const image = nativeImage.createFromBuffer(content.bytes);
    if (image.isEmpty()) throw new Error("invalid-image");
    const options = { defaultPath: "image.png", filters: [{ name: "PNG image", extensions: ["png"] }], properties: ["showOverwriteConfirmation" as const] };
    const parent = win();
    const chosen = parent ? await dialog.showSaveDialog(parent, options) : await dialog.showSaveDialog(options);
    if (chosen.canceled || !chosen.filePath) return false;
    if (extname(chosen.filePath).toLowerCase() !== ".png") throw new Error("invalid-image-destination");
    const temporary = `${chosen.filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary, image.toPNG(), { flag: "wx" });
      await rename(temporary, chosen.filePath);
    } finally { await rm(temporary, { force: true }); }
    return true;
  });
  const reviewGitHub = process.env.FOCUS_NOTES_CANDIDATE_GITHUB_API;
  const reviewRemotes = reviewGitHub ? process.env.FOCUS_NOTES_CANDIDATE_GIT_REMOTES : undefined;
  const projectGitHub = () => projectGitHubClient(reviewGitHub, () => account.api(), Boolean(journey && !fakeApi));
  const projectRemote = (owner: string, name: string) => {
    if (reviewGitHub && !reviewRemotes) throw new Error("This review build has no local remotes.");
    return reviewRemotes ? `${reviewRemotes.replace(/\\/g, "/")}/${owner}/${name}.git` : remoteUrl(owner, name);
  };
  const metadataWriter = new NoteWriter();
  const projects = projectWindows(notesHome, async (path, content) => {
    if (await metadataWriter.write(path, content)) throw new Error("Launch metadata changed outside the app.");
  }, process.env.FOCUS_NOTES_CANDIDATE_GITHUB_API ?? fakeApi, setupRunner, () => {
    // A deleted project's window has nothing left to show once another project opens (PRJ-23).
    if (projectDeleted) setTimeout(() => app.quit(), 500);
  }, projectGitHub, projectRemote);
  projectMetadata = projects;
  const privacyNotice = async (channel: "privacy:cleared" | "privacy:filtered", roots?: string[]) => {
    const id = randomUUID();
    const pending = new Set([...windows].filter(window => !window.isDestroyed()).map(window => window.webContents.id));
    await new Promise<void>((accept, reject) => {
      const acknowledgement = (event: IpcMainEvent, received: unknown) => {
        if (received !== id || !fromApp(event)) return;
        pending.delete(event.sender.id);
        if (!pending.size) { clearTimeout(timer); ipcMain.removeListener("privacy:ack", acknowledgement); accept(); }
      };
      const timer = setTimeout(() => { ipcMain.removeListener("privacy:ack", acknowledgement); reject(new Error("Project windows have not cleared local traces.")); }, 5000);
      ipcMain.on("privacy:ack", acknowledgement);
      if (!pending.size) { clearTimeout(timer); ipcMain.removeListener("privacy:ack", acknowledgement); accept(); }
      for (const window of windows) if (!window.isDestroyed()) window.webContents.send(channel, id, roots);
    });
  };
  projects.onFiltered(async roots => {
    for (const root of roots) {
      parsed.delete(root);
      titles.delete(root);
      for (const path of lastWritten.keys()) if (atOrUnder(path, root)) lastWritten.delete(path);
    }
    await privacyNotice("privacy:filtered", roots);
  });
  projects.onCleared(async () => {
    localTracesCleared = true;
    parsed.clear();
    titles.clear();
    lastWritten.clear();
    problemLog.clear();
    account.forgetSession();
    workspaceIdentity = undefined;
    targetFolder = undefined;
    pendingWorkspace = undefined;
    firstCloneReceipt = undefined;
    if (setupEngine) { await (await setupEngine).reset(); setupEngine = undefined; }
    await privacyNotice("privacy:cleared");
    await session.defaultSession.clearCache();
    await session.defaultSession.clearStorageData();
  });
  handle("privacy:cache", () => projects.canCache());
  handle("privacy:removedRoots", () => projects.removedRoots());
  handle("privacy:retry", async () => {
    try {
      await projects.retryCleanup();
      if (await projects.removed()) {
        chosenHome = undefined;
        record = undefined;
        restartInPlace();
      }
      return { cleanupPending: [], cleanupIssues: [] };
    }
    catch (error) { if (!(error instanceof PrivacyCleanupError)) throw error; return { cleanupPending: [...error.pending], cleanupIssues: [...error.issues] }; }
  });
  void projects.canCache().then(enabled => { localTracesCleared = !enabled; });
  const markdownCopies = localImportCopies();
  handle("note:saveAsMarkdown", async (input: unknown, content: unknown) => {
    const source = notePath(input);
    if (!isText(source) || typeof content !== "string") throw new Error("Choose an open text file.");
    const chosen = await dialog.showSaveDialog({ defaultPath: source.replace(/\.txt$/i, ".md"), filters: [{ name: "Markdown", extensions: ["md"] }] });
    if (chosen.canceled || !chosen.filePath) return undefined;
    if (!isMarkdown(chosen.filePath)) throw new Error("Choose a Markdown filename.");
    await assertWritable(chosen.filePath);
    return markdownCopies(randomUUID(), source, dirname(chosen.filePath), basename(chosen.filePath, extname(chosen.filePath)), content);
  });
  const resumeSignedInProject = async (operation: ReturnType<Account["status"]>) => {
    const status = await operation;
    if (status.account && !status.signedOut) {
      await projects.resume();
      localTracesCleared = false;
      sendAll("privacy:resumed");
    }
    return status;
  };
  handle("projects:list", () => projects.list());
  handleFrom("projects:firstNote", (event, reason: unknown) => {
    if (reason !== undefined && reason !== "history") throw new Error("Invalid first note request");
    return secondaryPages.has(event.sender.id) ? undefined : createFirstProjectNote(reason);
  });
  handle("projects:upload", () => projects.upload());
  handle("projects:localNote", () => projects.localNote());
  handle("projects:importLocal", (path: unknown, folder: unknown, request: unknown) => {
    if (typeof path !== "string" || typeof folder !== "string" || (request !== undefined && (typeof request !== "string" || !/^[0-9a-f-]{36}$/i.test(request)))) throw new Error("Invalid local import");
    return projects.importLocal(path, folder, request);
  });
  handle("projects:edited", (path: unknown) => {
    if (typeof path !== "string") throw new Error("Invalid recent note");
    return projects.edited(path);
  });
  handle("projects:pin", (folder: unknown, path: unknown) => {
    if (typeof folder !== "string" || (path !== undefined && typeof path !== "string")) throw new Error("Invalid project pin");
    return projects.pin(folder, path);
  });
  handle("projects:lastNote", async () => process.env.FOCUS_NOTES_PROJECT_NOTE || afterRecovery(await projects.lastNote()));
  // Only asked for when the launch record can't be read (D-397): the project's most recent note instead.
  handle("projects:recentNote", async () => afterRecovery(await projects.recentNote()));
  // The session's tabs (D-420), from the protected launch record: private notes included, never in state.json.
  handle("projects:opened", async () => {
    const tabs = await projects.opened();
    return tabs?.map(afterRecovery).filter((path): path is string => Boolean(path));
  });
  handleFrom("projects:rememberOpened", (event, paths: unknown) => {
    if (!Array.isArray(paths) || paths.some(path => typeof path !== "string")) throw new Error("Invalid opened notes");
    if (secondaryPages.has(event.sender.id)) return;
    return projects.rememberOpened(paths as string[]);
  });
  handle("projects:position", (path: unknown) => {
    if (typeof path !== "string") throw new Error("Invalid recent note");
    return projects.position(path);
  });
  handleFrom("projects:remember", (event, path: unknown, position: unknown) => {
    if (typeof path !== "string") throw new Error("Invalid recent note");
    if (position === undefined) return secondaryPages.has(event.sender.id) ? undefined : projects.remember(path);
    if (!position || typeof position !== "object" || !("from" in position) || !("to" in position) || !("scroll" in position)
      || typeof position.from !== "number" || !Number.isInteger(position.from) || position.from < 0
      || typeof position.to !== "number" || !Number.isInteger(position.to) || position.to < 0
      || typeof position.scroll !== "number" || !Number.isFinite(position.scroll) || position.scroll < 0) throw new Error("Invalid note position");
    if (secondaryPages.has(event.sender.id)) return;
    return projects.remember(path, { from: position.from, to: position.to, scroll: position.scroll });
  });
  handle("projects:choose", () => projects.choose());
  handle("projects:parent", () => projects.parent());
  handle("projects:pendingCreate", () => projects.pendingCreate());
  handle("projects:chooseParent", (parent: unknown) => {
    if (typeof parent !== "string") throw new Error("Invalid project parent");
    return projects.chooseParent(parent);
  });
  handle("projects:check", (parent: unknown, name: unknown) => {
    if (typeof parent !== "string" || typeof name !== "string") throw new Error("Invalid project folder");
    return projects.check(parent, name);
  });
  const projectCreates = new Map<string, AbortController>();
  handleFrom("projects:continueCreate", async (event, folder: unknown, request: unknown) => {
    if (typeof folder !== "string" || typeof request !== "string" || !/^[0-9a-f-]{36}$/i.test(request)) throw new Error("Invalid project operation");
    const key = `${event.sender.id}:${request}`;
    if (projectCreates.has(key)) throw new Error("Project operation already running");
    const controller = new AbortController();
    projectCreates.set(key, controller);
    const abort = () => controller.abort();
    event.sender.once("destroyed", abort);
    try {
      return await projects.continueCreate(folder, { signal: controller.signal, progress: progress => {
        if (!event.sender.isDestroyed()) event.sender.send("projects:createProgress", { ...progress, request });
      } });
    } finally { projectCreates.delete(key); event.sender.removeListener("destroyed", abort); }
  });
  handleFrom("projects:cancelCreate", (event, request: unknown) => {
    if (typeof request !== "string" || !/^[0-9a-f-]{36}$/i.test(request)) throw new Error("Invalid project operation");
    projectCreates.get(`${event.sender.id}:${request}`)?.abort();
  });
  handleFrom("projects:create", async (event, input: unknown) => {
    if (!input || typeof input !== "object" || !("parent" in input) || typeof input.parent !== "string" || !("name" in input) || typeof input.name !== "string" || !("accent" in input) || typeof input.accent !== "string" || !("logo" in input) || typeof input.logo !== "string") throw new Error("Invalid new project");
    const request = "request" in input ? input.request : undefined;
    if (request !== undefined && (typeof request !== "string" || !/^[0-9a-f-]{36}$/i.test(request))) throw new Error("Invalid project operation");
    const github = "github" in input ? input.github : undefined;
    if (github !== undefined && typeof github !== "boolean") throw new Error("Invalid new project");
    const repo = "repo" in input ? input.repo : undefined;
    if (github === true ? typeof repo !== "string" || !isRepoName(repo) : repo !== undefined) throw new Error("Invalid new project");
    const key = `${event.sender.id}:${request}`;
    if (projectCreates.has(key)) throw new Error("Project operation already running");
    const controller = new AbortController();
    const abort = () => controller.abort();
    event.sender.once("destroyed", abort);
    projectCreates.set(key, controller);
    try {
      return await projects.create({ parent: input.parent, name: input.name, accent: input.accent, logo: input.logo, github: github === true, ...(github === true ? { repo: repo as string } : {}) }, {
        signal: controller.signal,
        progress: progress => {
          if (request && !event.sender.isDestroyed()) event.sender.send("projects:createProgress", { ...progress, request });
        },
      });
    } finally {
      projectCreates.delete(key);
      event.sender.removeListener("destroyed", abort);
    }
  });
  handle("projects:open", (folder: unknown, note: unknown) => {
    if (typeof folder !== "string" || (note !== undefined && typeof note !== "string")) throw new Error("Invalid project request");
    return projects.open(folder, note);
  });
  // A project card's folder path shows that folder in File Explorer or Finder (owner, 4 November). Only a
  // folder Open lists; journeys log it instead of opening a window over the owner's screen (D-141).
  handle("projects:reveal", async (folder: unknown) => {
    if (typeof folder !== "string") throw new Error("Invalid project folder");
    const canonical = await projects.known(folder);
    if (journey) return void process.stdout.write(`[focus-notes] reveal-project ${canonical}\n`);
    const problem = await shell.openPath(canonical);
    if (problem) throw new Error(problem);
  });
  // A project card's GitHub line (D-346): the address is rebuilt here from the folder's own Git remote, never
  // taken from the window, and opens through the safe link path. Journeys log it instead of opening a browser.
  handle("projects:stats", (folder: unknown) => {
    if (typeof folder !== "string") throw new Error("Invalid project folder");
    return projects.stats(folder);
  });
  handle("projects:openRepo", async (folder: unknown) => {
    if (typeof folder !== "string") throw new Error("Invalid project folder");
    const url = `https://github.com/${await projects.repo(folder)}`;
    if (journey) return void process.stdout.write(`[focus-notes] open-repo ${url}\n`);
    if (!isWebLink(url)) throw new Error("Invalid repository address");
    await shell.openExternal(url);
  });
  // Open file… (owner, 4 November): the platform picker; a file in a known project opens in its window, else on its own.
  handle("projects:openFile", () => projects.openFile());
  // Open from GitHub… (owner, 4 November): the account's own repositories, then the first run's clone into
  // a new project window. A review build reads only its local stand-in and clones from its local remotes.
  // New project's repository name (the owner, 7 November): a read-only lookup on the signed-in account; nothing is created here.
  handle("projects:repoTaken", async (name: unknown) => {
    if (typeof name !== "string" || !isRepoName(name)) throw new Error("Not a repository name");
    const api = await projectGitHub();
    if (!api) return undefined;
    return Boolean(await api.findRepo((await api.user()).login, name));
  });
  // Copies already here (D-415): Documents' "<name>" and "<name> N" folders, the known projects and the open
  // one, kept only when their origin is this repository. Use existing folder takes only a folder offered here.
  let offeredCopies: string[] = [];
  const copiesOf = async (url: string | readonly string[], name: string): Promise<ExistingCopy[]> => {
    const known = await projects.list().then((l) => l.map((p) => p.folder), () => [] as string[]);
    const candidates = [...homesFor(documentsDir(), name).filter((f) => existsSync(f)), ...known, ...(isWorkspace() ? [notesHome()] : [])];
    const found = await findCopies(setupRunner, url, candidates, () => logLine("copies: a folder couldn't be read, so it isn't offered"));
    offeredCopies = found.map((c) => c.folder);
    return found;
  };
  /** The address Open from GitHub clones from: a review build's local remotes, or GitHub. */
  const githubUrl = (owner: string, name: string) => (reviewRemotes ? `${reviewRemotes.replace(/\\/g, "/")}/${owner}/${name}.git` : remoteUrl(owner, name));
  handle("projects:githubCopies", async (owner: unknown, name: unknown): Promise<ExistingCopy[]> => {
    if (typeof owner !== "string" || !/^[A-Za-z0-9-]{1,39}$/.test(owner) || typeof name !== "string" || !isRepoName(name)) throw new Error("Not a repository");
    if (reviewGitHub && !reviewRemotes) return [];
    return copiesOf([githubUrl(owner, name), `https://github.com/${owner}/${name}.git`], name);
  });
  // Only Focus Notes projects are listed (D-416); answers are kept for this run, per repository and push.
  const projectChecks: ProjectChecks = new Map();
  handle("projects:githubRepos", async () => {
    const api = await projectGitHub();
    if (!api) throw new Error("signedOut");
    let unreadable = 0;
    const repos = await projectRepos(api, await api.ownRepos(), projectChecks, () => unreadable++);
    if (unreadable) logLine(`projects.githubRepos: ${unreadable} repositor${unreadable === 1 ? "y" : "ies"} couldn't be checked, so ${unreadable === 1 ? "it isn't" : "they aren't"} listed`);
    return repos.map((r) => ({ owner: r.owner, name: r.name, private: r.private }));
  });
  handle("projects:openGitHub", async (owner: unknown, name: unknown, use: unknown) => {
    if (typeof owner !== "string" || !/^[A-Za-z0-9-]{1,39}$/.test(owner) || typeof name !== "string" || !isRepoName(name)) throw new Error("Not a repository");
    if (reviewGitHub && !reviewRemotes) throw new Error("This review build has no local remotes.");
    // Use existing folder (D-415): only a folder offered for this repository; fast-forwarded only, never overwritten.
    if (use !== undefined) {
      if (typeof use !== "string" || !offeredCopies.includes(use)) throw new Error("Not a copy that was offered");
      const reused = await reuseCopy(setupRunner, use);
      logLine(`projects.useCopy: ${reused.project}${reused.private ? `, private ${reused.private}` : ""}`);
      const checked = await checkWorkspace(setupRunner, use, reviewGitHub ? undefined : isTemplateRemote);
      if (!checked.ok) throw new Error(checked.problem);
      const canonical = await realpath(use);
      await projects.adopt(canonical, { name, accent: "teal", logo: "book" });
      await projects.open(canonical);
      return;
    }
    const url = githubUrl(owner, name);
    let folder = reviewGitHub ? join(dirname(notesHome()), name) : await freeFor(name);
    for (let i = 2; reviewGitHub && existsSync(folder); i++) folder = join(dirname(notesHome()), `${name} ${i}`);
    const r = await cloneWorkspace(setupRunner, url, folder, reviewGitHub ? undefined : isTemplateRemote);
    if (!r.ok) throw new Error(r.problem);
    const canonical = await realpath(r.folder ?? folder);
    await projects.adopt(canonical, { name, accent: "teal", logo: "book" });
    await projects.open(canonical);
  });
  handle("note:read", async (p, acknowledge: unknown = true) => {
    if (typeof acknowledge !== "boolean") throw new Error("Invalid note read.");
    try {
      const path = notePath(p);
      return isText(path) ? await texts.read(path, acknowledge) : (await readParsed(path)).text;
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return null;
      throw error;
    }
  });
  // keybindings.json (KEY-07, D-170): read as text, checked in the window; at most 256 KB.
  const keybindingsFile = () => dataFile(DATA_FILES.keybindings);
  handle("keybindings:load", async () => {
    // The size first: a huge file is never read into memory (it's reported, and the defaults apply).
    const st = await stat(keybindingsFile()).catch(() => undefined);
    if (!st) return undefined;
    if (!st.isFile() || st.size > 256 * 1024) return "too large";
    return readFile(keybindingsFile(), "utf8").catch(() => undefined);
  });
  handle("keybindings:edit", async () => {
    // Made with an empty list when it's missing, never over one that's there.
    await writeFile(keybindingsFile(), "[]\n", { encoding: "utf8", flag: "wx" }).catch(() => {});
    // Journeys never open another program over the owner's screen. The system's reason is the window's to show.
    if (journey) return;
    const problem = await shell.openPath(keybindingsFile());
    if (problem) throw new Error(problem);
  });
  handle("keybindings:reset", async () => {
    await writeFile(keybindingsFile(), "[]\n", "utf8");
    sendAll("keybindings:changed");
  });
  // ---- Settings → AI and Rewrite: the key is sealed here and never sent to the window ----
  const ai = new AiService(dataFile(DATA_FILES.ai), {
    available: () => safeStorage.isEncryptionAvailable(),
    encrypt: (text) => safeStorage.encryptString(text),
    decrypt: (data) => safeStorage.decryptString(data),
  }, (path, content) => atomicWrite(path, content), (...args) => fetch(...args));
  handle("ai:settings", () => ai.settings());
  handle("ai:save", (input: unknown) => ai.save(input));
  handle("ai:saveDetail", (input: unknown) => ai.saveDetail(input));
  /** An AI call whose failure carries the service's own words: answered as data, so Electron's handler-error log never holds them (D-438). */
  const aiResult = async (run: () => Promise<unknown>) => {
    try {
      return await run();
    } catch (error) {
      if (error instanceof AiError && error.detail) return { aiError: reasonOf(error) };
      throw error;
    }
  };
  handle("ai:saveKey", (input: unknown) => aiResult(() => ai.saveKey(input)));
  handle("ai:remove", (id: unknown) => ai.remove(id));
  handle("ai:writer", (id: unknown) => ai.writer(id));
  handle("ai:test", (id: unknown) => aiResult(() => ai.test(id)));
  const discoveries = new Map<number, { id: string; abort: AbortController }>();
  handleFrom("ai:discover", async (e, input: unknown) => {
    const id = input && typeof input === "object" && "id" in input ? input.id : "legacy";
    if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id)) throw new Error("invalid-request");
    const sender = e.sender, owner = sender.id;
    discoveries.get(owner)?.abort.abort();
    const abort = new AbortController();
    discoveries.set(owner, { id, abort });
    const gone = () => abort.abort();
    sender.once("destroyed", gone);
    sender.once("did-start-loading", gone);
    try {
      return await ai.discover({
        signal: abort.signal,
        progress: event => { if (!sender.isDestroyed() && !abort.signal.aborted) sender.send("ai:discoverEvent", { id, ...event }); },
      });
    } finally {
      if (discoveries.get(owner)?.abort === abort) discoveries.delete(owner);
      if (!sender.isDestroyed()) {
        sender.removeListener("destroyed", gone);
        sender.removeListener("did-start-loading", gone);
      }
    }
  });
  handleFrom("ai:discoverCancel", (e, id: unknown) => {
    const scan = discoveries.get(e.sender.id);
    if (scan && scan.id === id) scan.abort.abort();
  });
  handle("ai:models", (input: unknown) => aiResult(() => ai.models(input)));
  handle("ai:captionSettings", () => ai.captionSettings());
  const captions = new Map<number, { id: string; abort: AbortController }>();
  handleFrom("ai:captionStart", (e, id: unknown, input: unknown) => {
    if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id) || !input || typeof input !== "object") throw new Error("invalid-request");
    const data = input as Record<string, unknown>;
    const sender = e.sender, owner = sender.id;
    captions.get(owner)?.abort.abort();
    const abort = new AbortController();
    captions.set(owner, { id, abort });
    const gone = () => abort.abort();
    sender.once("destroyed", gone);
    sender.once("did-start-loading", gone);
    const send = (event: Record<string, unknown>) => { if (!sender.isDestroyed()) sender.send("ai:captionEvent", { id, ...event }); };
    void (async () => {
      try {
        for await (const text of ai.stream({ mode: "caption", text: "", connection: data.connection, instruction: data.instruction, image: data.image }, abort.signal)) send({ type: "delta", text });
        send({ type: "done" });
      } catch (error) { send({ type: "error", ...reasonOf(error) }); }
      finally {
        if (captions.get(owner)?.abort === abort) captions.delete(owner);
        if (!sender.isDestroyed()) {
          sender.removeListener("destroyed", gone);
          sender.removeListener("did-start-loading", gone);
        }
      }
    })();
  });
  handleFrom("ai:captionCancel", (e, id: unknown) => {
    const caption = captions.get(e.sender.id);
    if (caption && caption.id === id) caption.abort.abort();
  });
  // Rewrite streams: one per window at a time, each chunk sent to the window that asked, tagged with its id.
  // A Stop, a new rewrite, or the window closing or reloading aborts the request here, not just in the window.
  const rewrites = new Map<number, { id: string; abort: AbortController }>();
  handleFrom("ai:rewriteStart", (e, id: unknown, input: unknown) => {
    if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id)) throw new Error("invalid-request");
    const sender = e.sender;
    const owner = sender.id;
    rewrites.get(owner)?.abort.abort();
    const abort = new AbortController();
    rewrites.set(owner, { id, abort });
    const send = (event: Record<string, unknown>) => { if (!sender.isDestroyed()) sender.send("ai:rewriteEvent", { id, ...event }); };
    const gone = () => abort.abort();
    sender.once("destroyed", gone);
    sender.once("did-start-loading", gone);
    void (async () => {
      try {
        for await (const text of ai.stream(input, abort.signal)) send({ type: "delta", text });
        send({ type: "done" });
      } catch (error) {
        send({ type: "error", ...reasonOf(error) });
      } finally {
        if (rewrites.get(owner)?.id === id) rewrites.delete(owner);
        if (!sender.isDestroyed()) {
          sender.removeListener("destroyed", gone);
          sender.removeListener("did-start-loading", gone);
        }
      }
    })();
  });
  handleFrom("ai:rewriteCancel", (e, id: unknown) => {
    const r = rewrites.get(e.sender.id);
    if (r && r.id === id) r.abort.abort();
  });
  // ---- Settings → Agents (WP-7.4, AGT-02, D-166) ----
  // The main process reads and writes agents.json and builds every command line; the window only
  // sees the page and asks for a switch by name.
  const agentsData = () => app.getPath("userData");
  const cliBin = () => join(process.resourcesPath, "bin");
  /** Install command-line tool only in an installed app: never development builds or journeys. */
  const cliAvailable = () => app.isPackaged && !journey && existsSync(cliBin());
  const installHost = (): InstallHost => ({
    platform: process.platform, binDir: cliBin(), home: app.getPath("home"), envPath: process.env.PATH ?? "",
    // One of the two fixed scripts, from a temporary file of its own, by Windows PowerShell's absolute
    // path (never a program found on the PATH), with its values in the environment (D-166 (5)).
    powershell: async (script, env) => {
      const exe = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
      const file = join(tmpdir(), `focus-notes-${randomBytes(8).toString("hex")}.ps1`);
      await writeFile(file, script, { encoding: "utf8", flag: "wx" });
      try {
        return await new Promise<{ code: number; stdout: string }>((resolve) => {
          const p = spawn(exe, ["-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", file], { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
          let stdout = "";
          p.stdout.on("data", (d: Buffer) => void (stdout += d.toString("utf8")));
          p.on("error", () => resolve({ code: -1, stdout: "" }));
          p.on("exit", (code) => resolve({ code: code ?? -1, stdout }));
        });
      } finally {
        await rm(file, { force: true });
      }
    },
  });
  async function agentsPage(): Promise<AgentsPage> {
    const { permissions, changedOutside } = await readAgentPermissions(agentsData());
    const g = await gitOpening;
    const recent = g ? await g.agentChanges(50).catch(() => []) : [];
    // The app's own executable runs the server (D-165): with the built main script in development.
    const args = [...(app.isPackaged ? [] : [join(import.meta.dirname, "main.mjs")]), "--cli", "mcp", "--data", agentsData()];
    const cli = storeBuild
      ? { installed: true, onPath: true, store: true }
      : cliAvailable() ? await cliInstallState(installHost()).catch(() => ({ installed: false, onPath: false })) : { installed: false, onPath: false };
    // The Store's package starts by its alias, whose path stays the same across versions (D-202).
    const exe = storeBuild && process.env.LOCALAPPDATA ? storeAliasPath(process.env.LOCALAPPDATA) : process.execPath;
    return { permissions, changedOutside, snippets: connectionSnippets(exe, args, process.platform === "win32" ? "windows" : "posix"), recent, cli: { available: storeBuild || cliAvailable(), ...cli } };
  }
  handle("agents:load", () => agentsPage());
  handle("agents:set", async (raw) => {
    // Exactly the five switches, each true or false; the folder limit is kept as the file has it.
    const o = raw as Record<string, unknown>;
    if (typeof o !== "object" || o === null || Object.keys(o).length !== SWITCHES.length || !SWITCHES.every((k) => typeof o[k] === "boolean")) throw new Error("Not agent switches");
    const { permissions } = await readAgentPermissions(agentsData());
    await writeAgentPermissions(agentsData(), { ...permissions, ...(Object.fromEntries(SWITCHES.map((k) => [k, o[k] === true])) as Pick<AgentPermissions, SwitchId>) });
    return agentsPage();
  });
  handle("agents:undo", async (repo, commit) => {
    if ((repo !== "notes" && repo !== "private") || typeof commit !== "string" || !/^([0-9a-f]{40}|[0-9a-f]{64})$/.test(commit)) return { problem: "notAgent" };
    const g = await gitOpening;
    return g ? g.undoAgentChange(repo, commit) : { problem: "failed" };
  });
  handle("agents:installCli", async () => {
    // The Store's package has its alias already; its folder is read-only and moves with each version (D-202).
    if (storeBuild) return { installed: true, onPath: true };
    if (!cliAvailable()) return { installed: false, onPath: false, problem: "unavailable" };
    return installCli(installHost()).catch(() => ({ installed: false, onPath: false, problem: "failed" }));
  });
  // The link the app was opened with (or the latest one), taken once (D-165).
  handle("deeplink:take", async () => {
    const l = pendingLink;
    pendingLink = undefined;
    return l ? resolveDeepLink(l) : undefined;
  });
  // The search index's reads (D-107): a batch per call, past the snapshot, which is for opened notes.
  handle("notes:read", async (ps) => {
    if (!Array.isArray(ps) || ps.length > NOTES_PER_READ) throw new Error(`Up to ${NOTES_PER_READ} note paths are required`);
    if (!(await projects.canCache())) throw new Error("Local search was cleared. Open the project or sign in to search again.");
    const paths = ps.map((p) => { try { return notePath(p); } catch { return undefined; } });
    const removedRoots = await projects.removedRoots();
    // A few files at a time, so the app's own reads and writes (opening a note, saving) never wait
    // behind a whole batch for Node's file threads.
    const out: (string | null)[] = [];
    for (let i = 0; i < paths.length; i += FILES_AT_ONCE) {
      out.push(...(await Promise.all(paths.slice(i, i + FILES_AT_ONCE).map((p) => (p && !removedRoots.some(root => atOrUnder(p, root)) ? readFile(p, "utf8").catch(() => null) : null)))));
    }
    return await projects.canCache() ? out : out.map(() => null);
  });
  // A save: written only over the text the window expects on disk (D-92, DEF-26).
  handle("note:write", noteSave({
    path: notePath,
    write: atomicWrite,
    // How much changed decides when it's backed up (D-133): against the text last written here, or on disk.
    before: async (path) => lastWritten.get(path) ?? (isText(path) ? decodeText(await readFile(path)).text : await readFile(path, "utf8").catch(() => "")),
    written: (path, before, content) => {
      if (!localTracesCleared) lastWritten.set(path, content);
      withGit((g) => g.written(path, changedChars(before, content)));
    },
    landed: async (path) => drafts?.written(path),
  }));
  handle("note:choose", async () => {
    const w = win();
    const opts = { properties: ["openFile" as const], defaultPath: notesHome(), filters: [{ name: "Markdown and text", extensions: ["md", "markdown", "txt"] }] };
    const res = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    return res.canceled ? undefined : res.filePaths[0];
  });
  handle("note:default", async () => {
    // The welcome note never makes a missing notes folder again (FRE-11).
    if (folderState !== "ok" || !existsSync(notesHome())) throw new Error("The notes folder is missing");
    const p = isWorkspace() ? join(notesRoot(), "welcome.md") : join(notesHome(), "Welcome.md");
    // Made here in a workspace without a private repository: held like any new public note (D-158).
    if (!existsSync(p) && isWorkspace() && !hasPrivate()) await (await heldNotes())?.hold(p).catch(() => {});
    // Not written into a workspace this app mustn't write (DST-05): the app then shows it can't open it.
    if (!existsSync(p)) await atomicWrite(p, WELCOME).catch(() => {});
    return p;
  });
  handle("note:newPath", async (near) => {
    const dir = typeof near === "string" && near ? dirname(notePath(near)) : notesRoot();
    for (let i = 1; ; i++) {
      const p = join(dir, i === 1 ? "Untitled.md" : `Untitled ${i}.md`);
      if (existsSync(p)) continue;
      // Without a private repository, a new public note is held before its file is first written (D-158).
      if (isWorkspace() && !hasPrivate() && inside(join(notesHome(), "notes"), p)) await (await heldNotes())?.hold(p);
      return p;
    }
  });
  // The Pages site the public root publishes to (SHR-03, D-139): setup's, or the notes repository's origin on github.com.
  const sendSharing = (channel: string, value: unknown) => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, value); };
  /** D-436: the open project's live checks and its one site rebuild (set up by `liveFor`, further down). */
  let liveNow: { project: string; watcher: LiveWatcher; rebuilds: SiteRebuilder; parts: Map<string, string> | undefined } | undefined;
  closeLive = () => { liveNow?.watcher.dispose(); liveNow?.rebuilds.dispose(); liveNow = undefined; };
  const sharing = sharingRuntime({
    root: notesHome, layout: projectLayout, api: projectGitHub, repository: githubRepo, pushGate: repoPushGate,
    write: async (file, text) => { await assertWritable(file); await atomicWrite(file, text); },
    written: file => withGit(g => g.written(file)), temporary: app.getPath("userData"),
    step: step => sendSharing("sharing:setupStep", step),
    reader: () => {
      const dir = devEnv("FOCUS_NOTES_READER") ?? (app.isPackaged ? join(process.resourcesPath, "reader") : join(import.meta.dirname, "..", "..", "..", "web", "dist-reader"));
      return existsSync(join(dir, "render.mjs")) ? dir : undefined;
    },
    publishStep: step => sendSharing("sharing:publishStep", step),
    publishLive: event => sendSharing("sharing:publishLive", event),
    renameFollowed: event => sendSharing("sharing:renameFollowed", event),
    // D-436: each upload's pages and each failure reach the live-status checks.
    siteBuilt: site => void liveNow?.watcher.built(site),
    siteFailed: error => void liveNow?.watcher.buildFailed(liveReason(error)),
    // Journeys only: a short Pages wait, so Still publishing can be walked without waiting 10 minutes.
    ...(devEnv("FOCUS_NOTES_PAGES_WAIT_MS") ? { pagesWaitMs: Number(devEnv("FOCUS_NOTES_PAGES_WAIT_MS")), pagesWatch: { delayMs: 500 } } : {}),
    // Journeys only: Still working after a short build, not after 2 minutes (D-427).
    ...(devEnv("FOCUS_NOTES_PAGES_SLOW_MS") ? { pagesSlowMs: Number(devEnv("FOCUS_NOTES_PAGES_SLOW_MS")) } : {}),
    withdrawShares: () => access.withdrawAll(),
    // What a build reads beyond the share records: the public notes' files and the shared notes' files (D-436).
    sourceExtra: async () => `${projectLayout().legacy ? await publicNotesSignature() : ""}\n${(await shareUpdates?.snapshot())?.signature ?? ""}`,
  });
  // A legacy pair's own repository site, where its public notes are (D-424); shares go to its paired site (D-425).
  const legacySite = async () => (await setup()).report().site ?? siteFromGitConfig(await readFile(join(notesHome(), ".git", "config"), "utf8"));
  const pagesSite = async () => {
    if (!settingsAvailable()) return projectLayout().legacy ? legacySite() : undefined;
    const pairing = await sharing.pairing();
    if (pairing) return pairing.phase === "ready" ? pairing.site : undefined;
    return projectLayout().legacy ? legacySite() : undefined;
  };
  handle("sharing:setupPreview", () => sharing.describe());
  handle("sharing:setupEnable", (name: unknown) => {
    if (typeof name !== "string") throw new Error("sharing:name");
    return sharing.enable(name);
  });
  handle("sharing:setupDisable", () => sharing.disable());
  // D-429: the old separate shares site, after its shares moved into the public repository. The owner deletes it on
  // GitHub (D-413's way, never from the app); the app only opens its settings and checks it's gone.
  handle("sharing:oldSite", () => sharing.oldSite());
  handle("sharing:oldSiteOpen", async () => {
    const old = await sharing.oldSite();
    if (!old || !isRepoSlug(old)) throw new Error("sharing:unconfigured");
    const url = `https://github.com/${old}/settings`;
    if (!isWebLink(url)) throw new Error("sharing:failed");
    if (journey) return void process.stdout.write(`[focus-notes] open-external ${url}\n`);
    await shell.openExternal(url);
  });
  handle("sharing:oldSiteCheck", () => sharing.checkOldSite());
  // Publish and Unpublish (G3): notes-root-relative paths; staging re-validates each one.
  const notePaths = (value: unknown): string[] => {
    if (!Array.isArray(value) || value.length > 10_000 || value.some(p => typeof p !== "string")) throw new Error("sharing:scope");
    return value as string[];
  };
  handle("sharing:published", () => sharing.published());
  // D-436: Publish and Unpublish are checked live on Pages from the moment they start; a stop before the upload fails them.
  const privateLive = (paths: readonly string[], action: "publish" | "unpublish") =>
    liveItems(paths.map(p => ({ root: "private" as const, path: p, pagePath: p, action })));
  const tracked = async <T>(items: Promise<LiveItem[]>, work: () => Promise<T>): Promise<T> => {
    const live = liveFor(), list = await items.catch(() => [] as LiveItem[]);
    await live.watcher.track(list);
    try { return await work(); }
    catch (error) {
      // A stop before GitHub built it (refused, leak check, offline, signed out): it never reached the site, so nothing
      // is kept of it. A failed Pages deploy is on the site's branch: kept as failed, with Retry.
      const reason = liveReason(error);
      if (reason === "pages") await live.watcher.buildFailed(reason); else await live.watcher.forget(list);
      throw error;
    }
  };
  handle("sharing:publish", (selection: unknown) => {
    const s = selection as { notes?: unknown; folders?: unknown } | null;
    if (!s || typeof s !== "object") throw new Error("sharing:scope");
    const notes = notePaths(s.notes);
    return tracked(privateLive(notes, "publish"), () => sharing.publishNotes({ notes, ...(s.folders === undefined ? {} : { folders: notePaths(s.folders) }) }));
  });
  handle("sharing:unpublish", (paths: unknown) => {
    const notes = notePaths(paths);
    return tracked(privateLive(notes, "unpublish"), () => sharing.unpublishNotes(notes));
  });
  handle("sharing:liveStatus", async () => { const live = liveFor(); await live.watcher.start(); return live.watcher.entries().map(liveView); });
  handle("sharing:liveRetry", async (root: unknown, path: unknown) => {
    if ((root !== "private" && root !== "public") || typeof path !== "string") throw new Error("sharing:scope");
    const live = liveFor();
    const entry = await live.watcher.retry(root, path);
    if (!entry) return;
    // Private + Public: the one rebuild builds the whole site again. A private-only project publishes or unpublishes it again.
    if (projectLayout().legacy) { live.rebuilds.request(true); return; }
    try { await (entry.action === "publish" ? sharing.publishNotes({ notes: [path] }) : sharing.unpublishNotes([path])); }
    catch (error) { await live.watcher.buildFailed(liveReason(error)); }
  });
  // View on GitHub: the site repository's Actions runs, where its Pages deploys are.
  handle("sharing:liveGitHub", async () => {
    const pairing = await sharing.pairing().catch(() => undefined);
    const slug = pairing ? `${pairing.owner}/${pairing.name}` : await githubRepo(notesHome());
    if (!slug || !isRepoSlug(slug)) throw new Error("sharing:unconfigured");
    const url = `https://github.com/${slug}/actions`;
    if (!isWebLink(url)) throw new Error("sharing:failed");
    if (journey) return void process.stdout.write(`[focus-notes] open-external ${url}\n`);
    await shell.openExternal(url);
  });
  handle("sharing:followRetry", () => sharing.followRetry());
  // Custom themes (THM-04, D-173): the workspace's theme files, private when it has a private
  // repository. Read only, small files only, never followed out of the folder.
  handle("themes:list", async () => {
    if (!isWorkspace()) return [];
    const dir = join(hasPrivate() ? privateDir() : notesHome(), ".focus-notes", "themes");
    const names = (await readdir(dir).catch(() => [] as string[])).filter((n) => /\.json$/i.test(n) && !n.startsWith(".")).sort().slice(0, THEMES_AT_MOST);
    const out: { file: string; text: string }[] = [];
    for (const name of names) {
      const p = join(dir, name);
      const info = await lstat(p).catch(() => undefined);
      if (!info?.isFile() || info.size > THEME_FILE_BYTES) continue;
      const text = await readFile(p, "utf8").catch(() => undefined);
      if (text !== undefined) out.push({ file: name, text });
    }
    return out;
  });  // Saving edited colors as a theme (D-173): a new file in the themes folder, never over another.
  handle("themes:save", async (file, text) => {
    if (!isWorkspace() || typeof file !== "string" || typeof text !== "string" || text.length > THEME_FILE_BYTES) throw new Error("Not a theme file");
    const m = /^([\p{Ll}\p{Lo}\p{N}][\p{Ll}\p{Lo}\p{N}-]{0,80})\.json$/u.exec(file);
    if (!m) throw new Error("Not a theme file name");
    JSON.parse(text);
    const dir = join(hasPrivate() ? privateDir() : notesHome(), ".focus-notes", "themes");
    await assertWritable(join(dir, file));
    await mkdir(dir, { recursive: true });
    for (let i = 1; i < 1000; i++) {
      const name = i === 1 ? file : `${m[1]}-${i}.json`;
      const p = join(dir, name);
      if (existsSync(p)) continue;
      await atomicWrite(p, text);
      return name;
    }
    throw new Error("No free theme file name");
  });  // A theme file by its name in the themes folder (D-173): never a path, never outside it.
  const themeFile = (file: unknown): string => {
    if (!isWorkspace() || typeof file !== "string" || !/^[^\\/:*?"<>|]{1,120}\.json$/i.test(file) || file.startsWith(".")) throw new Error("Not a theme file");
    const dir = join(hasPrivate() ? privateDir() : notesHome(), ".focus-notes", "themes");
    return join(dir, file);
  };
  handle("themes:remove", async (file) => {
    const p = themeFile(file);
    await assertWritable(p);
    await rm(p, { force: true });
  });
  handle("themes:reveal", async (file) => {
    const p = themeFile(file);
    if (existsSync(p)) shell.showItemInFolder(p);
  });
  // The notes repository on GitHub (D-188): read from the clone's own config, no Git process and no network.
  const notesRepo = async () => {
    const config = await readFile(join(notesHome(), ".git", "config"), "utf8");
    const raw = /\[remote "origin"\][^[]*?url\s*=\s*([^\r\n]+)/.exec(config)?.[1]?.trim();
    // A config value may be quoted, with \\ and \" escaped (Git writes a Windows path's backslashes so).
    const url = raw?.replace(/^"(.*)"$/, "$1").replace(/\\([\\"])/g, "$1");
    const r = url ? remoteRepo(url, localRemotes) : undefined;
    return r ? `${r.owner}/${r.name}` : undefined;
  };
  handle("workspace:info", async () => {
    const [format, site, repo] = await Promise.all([readFormat(), (projectLayout().legacy ? legacySite() : pagesSite()).catch(() => undefined), notesRepo().catch(() => undefined)]);
    return { folder: notesHome(), ...(format !== undefined ? { format } : {}), ...(site ? { site } : {}), ...(repo ? { repo } : {}) };
  });
  // Open local folder (D-188): the workspace's folder in the system's file manager, nothing else.
  handle("workspace:reveal", async () => {
    const problem = await shell.openPath(notesHome());
    if (problem) throw new Error(problem);
  });
  // Open containing folder, Copy and Copy as path (D-192): only notes, folders and sections inside the workspace's roots,
  // as the file system resolves them: no control characters, no symbolic link or short name (GIT~1) leading elsewhere.
  const sameName = (a: string, b: string) => (process.platform === "linux" ? a === b : a.toLowerCase() === b.toLowerCase());
  const itemPath = (p: unknown): string => {
    if (typeof p !== "string" || !p || /[\x00-\x1f\x7f]/.test(p) || !isAbsolute(p) || resolve(p) !== p) throw refuse("invalid");
    const root = roots().find((r) => inside(r.path, p));
    if (!root || relative(root.path, p).split(sep).some((part) => part.startsWith("."))) throw refuse("invalid");
    if (!existsSync(p)) throw refuse("notFound");
    let real: string, realRoot: string;
    try {
      real = realpathSync.native(p);
      realRoot = realpathSync.native(root.path);
    } catch {
      throw refuse("notFound");
    }
    if (!inside(realRoot, real) || !sameName(relative(realRoot, real), relative(root.path, p))) throw refuse("invalid");
    return p;
  };
  handle("workspace:revealItem", async (p) => {
    shell.showItemInFolder(itemPath(p));
  });
  handle("workspace:openFolder", async (p) => {
    const dir = itemPath(p);
    if (!statSync(dir).isDirectory()) throw refuse("invalid");
    const problem = await shell.openPath(dir);
    if (problem) throw new Error(problem);
  });
  handle("workspace:copyItems", async (ps) => {
    if (!Array.isArray(ps) || !ps.length || ps.length > 1000) throw refuse("invalid");
    const paths = ps.map(itemPath);
    // A Windows environment variable holds at most 32,767 characters.
    if (paths.join("\n").length > COPY_PATHS_MAX) throw refuse("invalid");
    // Journeys copy into memory, never the computer's clipboard: the paths, marked as files.
    if (devEnv("FOCUS_NOTES_MEMORY_CLIPBOARD") === "1") return appClipboard().writeText(`files:\n${paths.join("\n")}`);
    await copyFilesToClipboard(paths, { platform: process.platform, run: defaultRun, writeBuffer: (f, d) => clipboard.writeBuffer(f, d) });
  });
  handle("workspace:scan", async () => {
    const rs = roots();
    const entries = [];
    for (const r of rs) entries.push(...(await listTree(r.path)));
    return { folder: notesHome(), roots: rs, entries };
  });
  handle("workspace:writeFormat", async (text) => {
    // Only a format file this app writes itself: the current version (a migration the person agreed to).
    if (typeof text !== "string" || readWorkspaceFormat(text).access !== "write" || text.length > 64 * 1024) throw new Error("Not a workspace format file");
    await atomicWrite(formatFile(), text);
  });
  handle("workspace:rename", async (from, to) => {
    const a = notePath(from);
    const b = notePath(to);
    // A file name that follows its title (FIL-07): same folder, inside the workspace, never over another note.
    if (dirname(a) !== dirname(b) || !inside(notesHome(), a) || basename(b).startsWith(".")) throw new Error("Can't rename there");
    await assertWritable(a);
    await (writeQueues.get(a) ?? Promise.resolve()).catch(() => {});
    const caseOnly = a.toLowerCase() === b.toLowerCase();
    if (!caseOnly && existsSync(b)) throw new Error("That name is taken");
    // A held note's line follows it before the file moves, so its new name is never committed (D-158).
    const held = await heldNotes();
    await held?.moved(a, b);
    try {
      if (caseOnly && a !== b) {
        // Case-insensitive file systems need two steps for a change of case.
        const tmp = `${a}.${process.pid}.rename.tmp`;
        await renameRetrying(a, tmp);
        await renameRetrying(tmp, b);
      } else await renameRetrying(a, b);
    } catch (error) {
      await held?.moved(b, a).catch(() => {});
      throw error;
    }
    parsed.move(a, b);
    void drafts?.moved(a, b);
    withGit((g) => g.renamed(a, b));
    // A published note follows its new name on the site (D-423); its outcome comes as a notification.
    void sharing.followRename(a, b).catch(() => {});
  });
  // Each batch is one commit (FIL-05, D-94): resolved after the commit, so "saved" means saved (PRF-09).
  // A commit that fails leaves the files as the batch made them and is reported as a sync problem.
  handle("workspace:apply", async (ops) => {
    const { done, rewrites } = await applyOps(ops);
    await (await gitOpening)?.commitBatch(done);
    // Published notes moved or renamed in Files follow on the site (D-423).
    for (const op of ops as { op?: unknown; from?: unknown; to?: unknown }[]) {
      if (op?.op === "move" && typeof op.from === "string" && typeof op.to === "string") void sharing.followRename(op.from, op.to).catch(() => {});
    }
    // Private + Public with sharing on: Publish and Unpublish move notes in or out of notes/, whose pages the app builds (D-429).
    if (projectLayout().legacy) {
      // D-436: each move in or out of the public notes is checked live on Pages from now, where the note is now.
      void (async () => {
        if (!await legacySiteReady()) return;
        const layout = projectLayout();
        const pub = layout.roots.find(r => r.id === "public")?.path, priv = layout.roots.find(r => r.id === "private")?.path;
        const relIn = (root: string | undefined, p: string) => { if (!root) return undefined; const r = relative(root, p); return !r || r.startsWith("..") || isAbsolute(r) ? undefined : r.split(sep).join("/"); };
        const notes: Parameters<typeof liveItems>[0] = [];
        for (const op of ops as { op?: unknown; from?: unknown; to?: unknown }[]) {
          if (op?.op !== "move" || typeof op.from !== "string" || typeof op.to !== "string" || !/\.(md|markdown)$/i.test(op.to)) continue;
          const fromPublic = relIn(pub, op.from), toPublic = relIn(pub, op.to), toPrivate = relIn(priv, op.to);
          if (toPublic) notes.push({ root: "public", path: toPublic, pagePath: toPublic, action: "publish" });
          else if (fromPublic && toPrivate) notes.push({ root: "private", path: toPrivate, pagePath: fromPublic, action: "unpublish" });
        }
        await liveFor().watcher.track(await liveItems(notes));
      })().catch(() => {}).finally(() => afterBackup?.());
    }
    // The shell's own reference changes, so the open note follows them instead of saving old ones back.
    return rewrites.length ? { rewrites } : undefined;
  });
  handle("bundle:choose", () => chooseBundle(win()));
  handle("bundle:import", (id, to) => importBundle(id, to));
  // Import files (FIL-15, D-210): the dialog and the reading are this process's; the notes are made through workspace:apply.
  let picked: { id: string; files: string[] } | undefined;
  handle("import:choose", async () => {
    const w = win();
    const opts = { properties: ["openFile" as const, "multiSelections" as const], filters: [{ name: "Notes and documents", extensions: [...IMPORT_EXTENSIONS] }] };
    const res = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    if (res.canceled || !res.filePaths.length) return undefined;
    picked = { id: randomUUID(), files: res.filePaths };
    return { id: picked.id, count: res.filePaths.length };
  });
  handle("import:read", async (id) => {
    if (!picked || picked.id !== id) throw refuse("notFound");
    const { files } = picked;
    picked = undefined;
    return readImportFiles(files);
  });
  handle("settings:load", async () => {
    if (!settingsAvailable()) return { available: false };
    const text = await readFile(settingsFile(), "utf8").catch(() => undefined);
    return { available: true, ...(text !== undefined && text.length <= 64 * 1024 ? { text } : {}) };
  });
  handle("settings:save", async (text) => {
    // Only a settings file, and only what's valid in it, is ever written (schemas/settings.schema.json).
    const parsed = typeof text === "string" && text.length <= 64 * 1024 ? parseSettings(text) : undefined;
    if (!settingsAvailable() || !parsed) throw new Error("Not a settings file");
    await atomicWrite(settingsFile(), `${JSON.stringify(parsed, null, 2)}\n`);
    withGit((g) => g.written(settingsFile()));
  });
  handle("settings:remove", async () => {
    if (!settingsAvailable()) return;
    await assertWritable(settingsFile());
    await rm(settingsFile(), { force: true });
    withGit((g) => g.written(settingsFile()));
  });
  // Share audiences (WP-5.3, D-134): only this process writes access.json and makes its secrets.
  const people = projectPeople({
    api: async () => (await account.api())?.api,
    repository: () => githubRepo(hasPrivate() ? privateDir() : notesHome()),
    known: invitationsFile(dataFile(DATA_FILES.invitations)),
    step: step => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("sharing:inviteStep", step);
    },
  });
  handle("sharing:people", () => people.load());
  handle("sharing:invite", (repository: unknown, login: unknown, role: unknown) => {
    if (typeof repository !== "string" || typeof login !== "string" || typeof role !== "string") throw new Error("invite:invalid");
    return people.invite(repository, login, role);
  });
  handle("sharing:cancelInvite", (repository: unknown, id: unknown) => {
    if (typeof repository !== "string" || typeof id !== "number") throw new Error("invite:invalid");
    return people.cancel(repository, id);
  });
  handle("sharing:dismissInvite", (repository: unknown, login: unknown) => {
    if (typeof repository !== "string" || typeof login !== "string") throw new Error("invite:invalid");
    return people.dismiss(repository, login);
  });
  handle("sharing:managePeople", async (repository: unknown) => {
    const current = await people.load();
    if (repository !== current.repository) throw new Error("invite:changed");
    await shell.openExternal(`https://github.com/${current.repository}/settings/access`);
  });
  /** `fromBackup`: a backup just finished, so there's nothing to save, and a site already serving the source stays (D-436). */
  const deploySite = async ({ fromBackup = false } = {}) => {
    const g = await gitOpening;
    if (!g) throw new Error("access:site.unavailable");
    if (!fromBackup) {
      const report = await g.request("save");
      if (report.state === "problem") throw new Error(`access:${report.problem ?? "failed"}`);
    }
    // A legacy pair without its own paired site still deploys through its repository's Actions (D-425).
    if (projectLayout().legacy && (await sharing.pairing().catch(() => undefined))?.phase !== "ready") return;
    // The share dialog names offline and signed out with their recovery (sharing.md States).
    try { await sharing.publish({ ifChanged: fromBackup }); } catch (error) {
      const code = error instanceof Error ? /sharing:([a-z]+)/.exec(error.message)?.[1] : undefined;
      if (code === "offline") throw new Error("access:offline");
      if (code === "signedout") throw new Error("access:signedOut");
      throw error;
    }
  };
  // Every site build seals the shared notes as they are now, so D-433's automatic update has nothing older left.
  let shareUpdates: ReturnType<typeof sharedNoteUpdates> | undefined;
  const deployAccess = async (options: { fromBackup?: boolean } = {}) => {
    const before = await shareUpdates?.snapshot();
    await deploySite(options);
    shareUpdates?.built(before);
  };
  const access = accessStore({
    dir: privateDir,
    site: pagesSite,
    configured: async () => (await sharing.pairing())?.phase === "ready",
    // A legacy pair pairs its private repository with a shares-only public site, like New project (D-425).
    setupAvailable: async () => Boolean(await githubRepo(privateDir())),
    write: async (file, text) => { await assertWritable(file); await atomicWrite(file, text); },
    written: (file) => withGit((g) => g.written(file)),
    writeNoteId: async (file, text, expected) => {
      const outside = await atomicWrite(file, text, expected);
      if (outside) throw new Error("access:scope.changed");
    },
    publish: deployAccess,
    getSite: (site, signal) => async (path) => {
      const base = new URL(site);
      const url = new URL(path, base.href.endsWith("/") ? base : `${base.href}/`);
      if (url.origin !== base.origin) throw new Error("access:site.unavailable");
      let response: Response;
      try {
        response = await fetch(url, { redirect: "error", credentials: "omit", cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]) });
      } catch { throw new Error(signal.aborted ? "access:cancelled" : "access:offline"); }
      if (response.status === 404) return undefined;
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? "access:signedOut" : "access:site.unavailable");
      return response.text();
    },
  });
  handle("access:load", async () => (settingsAvailable() ? access.load() : { available: false, vault: false, grants: [] }));
  // D-433: saving a shared note updates its existing shares (same link, code and expiry) after the backup, once idle.
  shareUpdates = sharedNoteUpdates({
    current: async () => {
      if (!settingsAvailable() || (await sharing.pairing().catch(() => undefined))?.phase !== "ready") return undefined;
      const items = (await access.load()).grants
        .filter((g) => g.item && ["active", "soon"].includes(audienceState(g)))
        .map((g) => ({ path: g.item!.path, folder: Boolean(g.item!.folder) }));
      return items.length ? { key: privateDir(), signature: await sharedNotesSignature(join(privateDir(), "notes"), items) } : undefined;
    },
    deploy: () => deploySite(),
    report: (event) => {
      if (event.status === "failed") logLine(`Sharing: updating shares after a save failed (${event.problem})`);
      sendSharing("sharing:sharesUpdated", event);
    },
    idleMs: Number(process.env.FOCUS_NOTES_SHARE_UPDATE_MS) || undefined,
  });
  void Promise.resolve(gitOpening).then(() => shareUpdates?.prime(), () => {});
  noteWritten = () => shareUpdates?.changed();
  handle("sharing:sharesRetry", () => shareUpdates?.retry());
  // A withdrawal, expiry change or removal reaches readers only when the paired site is deployed again (G6.2):
  // deploy now; if that fails, the change stays recorded and the one site rebuild (D-436) keeps trying until it lands.
  const redeployAfter = (): Promise<boolean> => deployAccess().then(() => true, (error: unknown) => {
    logLine(`Sharing: site deploy after an access change failed (${error instanceof Error ? error.message : "unknown"})`);
    liveFor().rebuilds.request(true);
    return false;
  });
  // D-429: in the Private + Public layout with sharing on, the app builds the project's public site, so a backup that
  // changed the public notes (Publish and Unpublish move notes in and out of them) updates their pages too.
  const publicNoteParts = async () => {
    const dir = join(notesHome(), "notes"), parts = new Map<string, string>();
    const walk = async (d: string): Promise<void> => {
      for (const e of await readdir(d, { withFileTypes: true }).catch(() => [])) {
        if (e.name.startsWith(".")) continue;
        const p = join(d, e.name);
        if (e.isDirectory()) await walk(p);
        else if (e.isFile()) { const s = await stat(p); parts.set(relative(dir, p).split(sep).join("/"), `${s.size}:${s.mtimeMs}`); }
      }
    };
    await walk(dir);
    return parts;
  };
  const publicNotesSignature = async () => [...await publicNoteParts()].map(([p, v]) => `${p}:${v}`).sort().join("\n");
  const legacySiteReady = async () => projectLayout().legacy && (await sharing.pairing().catch(() => undefined))?.phase === "ready";
  /**
   * D-436: one site rebuild and one set of live checks per project. The rebuild builds the whole site from the source
   * as it is after the change committed (D-432's queue holds it apart from the backup's pushes), again if the source
   * changed while it ran, and keeps trying a failed one with backoff, owed across a restart. Closing the project stops both.
   */
  const liveFor = () => {
    const project = notesHome();
    if (liveNow?.project === project) return liveNow;
    liveNow?.watcher.dispose();
    liveNow?.rebuilds.dispose();
    const file = dataFile(DATA_FILES.publishLive);
    const quick = devEnv("FOCUS_NOTES_LIVE_CHECK_MS") ? Number(devEnv("FOCUS_NOTES_LIVE_CHECK_MS")) : undefined;
    const watcher = liveWatcher({
      project,
      read: async () => JSON.parse(await readFile(file, "utf8")) as LiveRecord,
      write: async record => { await atomicWrite(file, `${JSON.stringify(record)}\n`); },
      get: fetchDeployedSite,
      // Only the owner's own Pages site, also for an address read back from the data file.
      allowed: url => { try { const u = new URL(url); return u.protocol === "https:" && u.hostname.endsWith(".github.io"); } catch { return false; } },
      changed: entries => sendSharing("sharing:liveStatus", entries.map(liveView)),
      // Journeys only: quick checks, so amber, green and the timeout can be walked in seconds.
      ...(quick ? { fastMs: quick, slowMs: quick, holdMs: 1_000, ...(devEnv("FOCUS_NOTES_LIVE_TIMEOUT_MS") ? { timeoutMs: Number(devEnv("FOCUS_NOTES_LIVE_TIMEOUT_MS")) } : {}) } : {}),
    });
    const rebuilds = siteRebuilder({
      signature: publicNotesSignature,
      deploy: async (forced) => { if (await legacySiteReady()) await deployAccess({ fromBackup: !forced }); },
      persist: owed => watcher.setOwed(owed),
      report: event => {
        if (event.status !== "failed") return;
        logLine(`Sharing: site rebuild failed (${event.problem ?? "unknown"}), attempt ${event.attempt ?? 1}`);
        void watcher.buildFailed(liveReason(new Error(event.problem ?? "")));
      },
      ...(quick ? { retryMs: [quick] } : {}),
    });
    void watcher.start().then(owed => { if (owed && liveNow?.rebuilds === rebuilds) rebuilds.request(true); });
    return liveNow = { project, watcher, rebuilds, parts: undefined };
  };
  /** Notes now on (or leaving) the site, as the live checks name them; none while the site's address isn't known. */
  const liveItems = async (notes: { root: "private" | "public"; path: string; pagePath: string; action: "publish" | "unpublish" }[]): Promise<LiveItem[]> => {
    const site = await pagesSite().catch(() => undefined);
    if (!site || !notes.length) return [];
    return notes.map(n => ({ root: n.root, path: n.path, action: n.action, url: publicNoteUrl(site.endsWith("/") ? site : `${site}/`, n.pagePath),
      page: `${publicPagePath(n.pagePath).split("/").map(s => decodeURIComponent(s)).join("/")}index.html` }));
  };
  afterBackup = () => void (async () => {
    shareUpdates?.changed();
    if (!await legacySiteReady()) return;
    const live = liveFor();
    // D-436: a public note saved since the last look is an update of its page; the first look is only the baseline.
    const parts = await publicNoteParts();
    if (live.parts) {
      const changed = [...parts].filter(([p, v]) => live.parts!.get(p) !== v).map(([p]) => p).filter(p => /\.(md|markdown)$/i.test(p));
      await live.watcher.track(await liveItems(changed.map(p => ({ root: "public" as const, path: p, pagePath: p, action: "publish" as const }))));
    }
    live.parts = parts;
    live.rebuilds.request();
  })().catch(() => {});
  handle("access:apply", async (change) => {
    if (!settingsAvailable()) throw new Error("access:failed");
    const result = await access.apply(change);
    const op = (change as { op?: unknown } | null)?.op;
    if (op !== "createItem" && op !== "addItemNotes" && (await sharing.pairing())?.phase === "ready") return { ...result, deployed: await redeployAfter() };
    return result;
  });
  // Retry of a failed website update after a saved change (D-427): one attempt, its answer to the dialog.
  handle("access:redeploy", async () => {
    if (!settingsAvailable() || (await sharing.pairing())?.phase !== "ready") return false;
    await deployAccess();
    return true;
  });
  // D-428 takedown (D-429's one public site): the deleted note's file is already out of the public notes, or its share
  // already withdrawn. Its backup and the site build run side by side; the site joins the rebuild for this change (D-436).
  handle("sharing:takeDown", async () => {
    if (!settingsAvailable()) throw new Error("sharing:unavailable");
    const g = await gitOpening;
    const live = await legacySiteReady() ? liveFor() : undefined;
    return takeDownAfterDelete({
      // The delete's own backup has usually pushed it already; sync again only if something still waits (D-436).
      ...(g ? { backup: () => g.backedUp() } : {}),
      ...(live ? { rebuild: live.rebuilds } : {}),
      takeDown: () => sharing.takeDown(),
    });
  });
  // D-430: the website's look (theme and font) for its published pages and shared notes; a change rebuilds the site.
  handle("sharing:appearance", async () => settingsAvailable() ? sharing.appearance() : undefined);
  handle("sharing:appearanceSet", async (look: unknown) => {
    if (!settingsAvailable()) throw new Error("sharing:unavailable");
    return sharing.setAppearance(look);
  });
  // A secret goes to the window only for an open invite, and to the clipboard only from here, cleared after 90 s (review L1, L2).
  // Journeys copy into memory, so they never overwrite (or depend on) the computer's clipboard.
  const secretCopy = secretClipboard(appClipboard());
  handle("access:reveal", async (id) => access.reveal(id));
  handle("access:words", (previousId) => access.prepareWords(typeof previousId === "string" ? previousId : undefined));
  handle("access:ready", (id) => access.ready(id));
  handle("access:cancelReady", (id) => access.cancelReady(id));
  handle("access:template", async (template) => {
    if (!settingsAvailable()) throw new Error("access:failed");
    return access.setTemplate(template);
  });
  handle("access:itemTemplate", async (template) => {
    if (!settingsAvailable()) throw new Error("access:failed");
    return access.setItemTemplate(template);
  });
  handle("access:copy", async (id, what, invite, options) => access.handoff(id, what, invite, (text) => secretCopy.write(text),
    Boolean(options && typeof options === "object" && (options as { known?: unknown }).known === true)));
  handleFrom("access:systemShare", async (e, id, invite) => {
    if (process.platform !== "darwin") throw new Error("access:sheet.unavailable");
    const window = BrowserWindow.fromWebContents(e.sender);
    if (!window || window.isDestroyed()) throw new Error("access:sheet.unavailable");
    await access.handoff(id, "information", invite, (text) => {
      if (window.isDestroyed()) throw new Error("access:sheet.unavailable");
      new ShareMenu({ texts: [text] }).popup({ window });
    });
  });
  // Local diagnostics (QLT-04, D-140): built and redacted here; copied or saved only when the person asks.
  const diag = diagnostics({
    // Started from its built script (journeys, `pnpm dev`), Electron would report its own version: read the app's.
    app: { version: app.isPackaged ? app.getVersion() : devVersion(), packaged: app.isPackaged },
    os: { platform: process.platform, release: osRelease(), arch: process.arch },
    runtime: { electron: process.versions.electron ?? "", chrome: process.versions.chrome ?? "", node: process.versions.node },
    git: () => account.gitCheck(),
    sync: async () => {
      const g = await gitOpening;
      if (!g) return undefined;
      const report = await g.status();
      // Conflicts are counted only when the report says there are some: never waits behind a sync otherwise.
      const conflicts = report.problem === "conflict" ? await Promise.race([g.conflicts().then((c) => c.length), new Promise<number>((r) => setTimeout(() => r(-1), 5000))]) : 0;
      return { report, repositories: await g.health(), conflicts };
    },
    recovery: () => drafts?.stats() ?? { drafts: 0, bytes: 0 },
    compositing: () => compositing().current(),
    state: async () => JSON.parse(await readFile(stateFile(), "utf8")) as Record<string, unknown>,
    log: problemLog,
    redaction,
    refresh: refreshKnown,
  });
  handle("diagnostics:preview", () => diag.preview());
  handle("diagnostics:copy", async (timings) => appClipboard().writeText(await diag.report(timings)));
  handle("diagnostics:save", async (timings) => {
    const w = win();
    // Never into the workspace (it would be committed, maybe published) or the app's data folder: ask again.
    const forbidden = [notesHome(), app.getPath("userData")];
    const real = (p: string) => {
      try {
        return realpathSync.native(p);
      } catch {
        return undefined;
      }
    };
    let title = "Save diagnostic report";
    for (let ask = 0; ask < 3; ask++) {
      const opts: Electron.SaveDialogOptions = { title, defaultPath: join(app.getPath("documents"), reportFileName(Date.now())), filters: [{ name: "Markdown", extensions: ["md"] }], properties: ["showOverwriteConfirmation", "createDirectory"] };
      const r = w ? await dialog.showSaveDialog(w, opts) : await dialog.showSaveDialog(opts);
      if (r.canceled || !r.filePath) return false;
      if (!reportPathAllowed(r.filePath, forbidden, { real })) {
        title = "Choose a folder outside your notes";
        continue;
      }
      await writeFile(r.filePath, await diag.report(timings), "utf8");
      return true;
    }
    return false;
  });
  // Send feedback (QLT-07, D-203): to the project's fixed repository with the signed-in token, which stays here;
  // Continue on GitHub opens the new-issue form, the report only ever on the clipboard (D-140), never in the address.
  const feedback = feedbackMain({
    // Journeys without the fake GitHub never ask the real one.
    client: async () => (journey && !fakeApi ? undefined : (await account.api())?.api),
    report: (timings, use) => diag.report(timings, use),
    system: { version: app.isPackaged ? app.getVersion() : devVersion(), platform: process.platform, release: osRelease(), arch: process.arch },
    copy: (text) => appClipboard().writeText(text),
    open: (url) => shell.openExternal(url),
  });
  // The report's preview is the exact text that's posted: main keeps it, and Send and Continue use that (D-203).
  handle("feedback:preview", (timings) => feedback.preview(timings));
  handle("feedback:send", (input) => feedback.send(input));
  handle("feedback:continue", (input) => feedback.continue(input));
  handle("sync:now", async (reason) => {
    const g = await gitOpening;
    return g ? g.request(reason === "switch" ? "switch" : "save") : NO_GIT;
  });
  // New notes without a private repository (D-158): the held lists, and the writer's answer for one.
  handle("held:list", async () => (await (await heldNotes())?.list()) ?? { waiting: [], local: [] });
  handle("held:answer", async (p, choice) => {
    const path = notePath(p);
    if (choice !== "public" && choice !== "local") throw new Error("Answer public or local");
    const held = await heldNotes();
    if (!held) return { waiting: [], local: [] };
    await held.answer(path, choice);
    // Made public: it's backed up like any change, with the next save.
    if (choice === "public" && existsSync(path)) withGit((g) => g.written(path));
    return held.list();
  });
  handle("sync:status", async () => {
    const g = await gitOpening;
    return g ? g.status() : NO_GIT;
  });
  handle("syncAlert:status", async () => {
    await syncAlert.checkBeforeSync().catch(() => true);
    return syncAlert.status();
  });
  handle("syncAlert:act", async (action) => {
    if (action !== "sync" && action !== "restore" && action !== "removeRemote" && action !== "retry") throw new Error("Unknown sync alert action");
    return syncAlert.act(action);
  });
  // Backup by repository (FIL-14, D-191): what waits in each section's repository, and Back up for one.
  handle("sync:repos", async () => (await gitOpening)?.repos() ?? []);
  handle("sync:backupRepo", async (repo) => {
    if (repo !== "private" && repo !== "public") throw new Error("Back up private or public");
    const g = await gitOpening;
    return g ? g.backupRepo(repo) : NO_GIT;
  });
  handle("setup:status", async () => (await setup()).report());
  handle("setup:cancel", async () => (await setup()).cancel());
  // The folder is the main process's own: the one setup started with, or the one chosen with the dialog (D-98).
  handle("setup:start", async (options, passphrase) => (await setup()).start(checkOptions({ ...(options as object), ...(await setupWhere((options as { instance?: unknown } | undefined)?.instance as string | undefined)) }), passphraseArg(passphrase)));
  // Download somewhere else (D-154): the system's dialog, or the next free folder beside the default. Undefined: cancelled.
  handle("setup:useFolder", async (how) => {
    const folder = how === "choose" ? await chooseFolder("Choose a folder for your notes") : how === "new" ? await freeFor((await setup()).report().options?.instance ?? DEFAULT_SETUP.instance) : undefined;
    if (!folder) return undefined;
    if (how === "choose") targetFolder = folder;
    return (await setup()).useFolder(folder, how === "choose");
  });
  handle("setup:retry", async (id, passphrase) => {
    if (!(SETUP_STEPS as readonly unknown[]).includes(id)) throw new Error("Unknown setup step");
    await setupWhere();
    return (await setup()).retry(id as SetupStepId, passphraseArg(passphrase));
  });
  handle("setup:reset", async () => (await setup()).reset());
  handle("setup:strength", async (p) => passphraseStrength(passphraseArg(p) ?? ""));
  handle("firstRun:git", () => account.gitCheck());
  handle("firstRun:account", async () => ({ ...await account.status(), cleanupPending: await projects.pendingCleanup(), cleanupIssues: await projects.cleanupIssues() }));
  handle("firstRun:useExisting", () => resumeSignedInProject(account.useExisting()));
  handle("firstRun:signIn", (device) => resumeSignedInProject(account.signIn(device === true)));
  handle("firstRun:cancelSignIn", async () => account.cancel());
  handle("firstRun:useToken", async (token) => {
    if (typeof token !== "string" || token.length > 255) throw new Error("Not a token");
    return resumeSignedInProject(account.useToken(token));
  });
  handle("firstRun:signOut", async (options) => {
    const s = await account.signOut({ git: (options as { git?: unknown } | undefined)?.git !== false });
    if (!s.account || s.signedOut) {
      try { await forgetLocal("signOut"); }
      catch (error) { if (!(error instanceof PrivacyCleanupError)) throw error; return { ...s, cleanupPending: [...error.pending], cleanupIssues: [...error.issues] }; }
    }
    return s;
  });
  handle("firstRun:beginSwitch", () => account.beginSwitch());
  handle("firstRun:endSwitch", () => account.endSwitch());
  handle("workspace:removal", () => removal());
  handle("workspace:remove", () => removeLocalWorkspace());
  // Delete project (PRJ-23): reads only, until deleteLocal; GitHub's side is the person's, on GitHub's page (DD-PROJ-12).
  const privateRepo = async () => {
    const priv = join(notesHome(), "private");
    if (!existsSync(join(priv, ".git"))) return undefined;
    const r = await setupRunner({ cwd: priv, args: ["remote", "get-url", "origin"], read: true });
    const ref = r.code === 0 ? remoteRepo(r.stdout.trim(), localRemotes) : undefined;
    return ref ? `${ref.owner}/${ref.name}` : undefined;
  };
  const deletion = async () => {
    if (deletionRefused()) return { kind: "offline" as const, problem: "notProject" as const, name: basename(notesHome()), folder: notesHome(), repo: "", siteRepo: "", privateRepo: "", privateCount: 0, siteNotes: 0, unsynced: [] };
    const readPairing = async () => {
      const fromRuntime = await sharing.pairing().catch(() => undefined);
      if (fromRuntime) return fromRuntime;
      const direct = join(notesHome(), ".focus-notes", "site-pairing.json");
      if (!existsSync(direct)) return undefined;
      try { return JSON.parse(await readFile(direct, "utf8")) as { owner?: string; name?: string; phase?: string }; } catch { return undefined; }
    };
    const [repo, priv, pairing] = await Promise.all([notesRepo().catch(() => undefined), privateRepo().catch(() => undefined), readPairing()]);
    // A separate site repository: New project's paired site, or an old one whose shares moved into the public repository (D-429).
    const moved = pairing && "from" in pairing && typeof pairing.from === "string" ? pairing.from : undefined;
    const siteRepo = moved ?? (pairing && pairing.phase && pairing.phase !== "off" && pairing.owner && pairing.name ? `${pairing.owner}/${pairing.name}` : undefined);
    return deletionCheck(setupRunner, notesHome(), { repo, siteRepo, privateRepo: priv });
  };
  let deletionFolder: { folder: string; identity: Awaited<ReturnType<typeof deletionFolderIdentity>> } | undefined;
  handle("workspace:deletion", async () => {
    const c = await deletion();
    if (!c.problem && (!deletionFolder || deletionFolder.folder !== c.folder)) deletionFolder = { folder: c.folder, identity: await deletionFolderIdentity(c.folder) };
    return c;
  });
  const remoteDeletion = new RemoteProjectDeletion();
  const preservedCopies = new Map<string, { destination: string; bytes: Buffer }>();
  const preservedDeletion = async (c: Awaited<ReturnType<typeof deletion>>) => {
    if (!deletionFolder || deletionFolder.folder !== c.folder || !await sameDeletionFolder(c.folder, deletionFolder.identity)) return false;
    // Saving a copy of unsynced notes is optional (D-413); verify only copies the person chose to save.
    for (const [source, saved] of preservedCopies) {
      if (!existsSync(source) || !existsSync(saved.destination)) return false;
      if (!(await readFile(source)).equals(saved.bytes) || !(await readFile(saved.destination)).equals(saved.bytes)) return false;
    }
    return true;
  };
  let deleteGeneration = 0;
  const deleteIntent = (folder: string, id: number, login: string) => notesHome() === folder && account.account?.id === id && account.account?.login === login;
  const isProjectRepo = (c: Awaited<ReturnType<typeof deletion>>, repo: string) => repo === c.repo || Boolean(c.siteRepo && repo === c.siteRepo) || Boolean(c.privateRepo && repo === c.privateRepo);
  handle("workspace:repoStatus", async (repo: unknown) => {
    if (!isRepoSlug(repo)) throw new Error("Not a repository");
    const c = await deletion();
    // Only this project's own repositories are read.
    if (!isProjectRepo(c, repo)) throw new Error("Not this project's repository");
    const api = await projectGitHub();
    const status = await repoStatus(api, repo);
    if (api && status.state === "exists") await remoteDeletion.prepare(api, repo);
    if (status.state === "gone" && "account" in status) {
      if (!remoteDeletion.confirmGone(repo, status.account)) return { state: "signin" as const };
      return { state: "gone" as const };
    }
    return status;
  });
  handle("workspace:cancelDelete", () => { deleteGeneration++; remoteDeletion.clear(); preservedCopies.clear(); });
  handle("workspace:openRepoSettings", async (repo: unknown) => {
    if (!isRepoSlug(repo)) throw new Error("Not a repository");
    const c = await deletion();
    if (!isProjectRepo(c, repo)) throw new Error("Not this project's repository");
    const url = `https://github.com/${repo}/settings`;
    if (!isWebLink(url)) throw new Error("Invalid repository settings destination");
    // Journeys log it instead of opening a browser over the owner's screen (D-141).
    if (journey) return void process.stdout.write(`[focus-notes] open-external ${url}\n`);
    await shell.openExternal(url);
  });
  handle("workspace:exportUnsynced", async () => {
    const c = await deletion();
    if (c.problem || !c.unsynced.length) return undefined;
    const w = mainWindow;
    const opts = { title: c.name, defaultPath: optionalPlace("documents", () => app.getPath("documents")), properties: ["openDirectory" as const, "createDirectory" as const, "promptToCreate" as const] };
    const picked = w ? await dialog.showOpenDialog(w, opts) : await dialog.showOpenDialog(opts);
    if (picked.canceled || !picked.filePaths[0]) return undefined;
    const parent = resolve(picked.filePaths[0]);
    // A copy inside the project would go to the Recycle Bin with it.
    if (inside(notesHome(), parent) || inside(parent, notesHome())) throw new Error("Choose a folder outside the project");
    const to = join(parent, nextFree(`${c.name} (not on GitHub)`, (n) => existsSync(join(parent, n))));
    for (const rel of c.unsynced) {
      const from = join(notesHome(), rel);
      if (!inside(notesHome(), from)) throw new Error("Invalid preservation path");
      const destination = join(to, rel);
      const bytes = await readFile(from);
      await mkdir(dirname(destination), { recursive: true });
      await copyFile(from, destination);
      if (!(await readFile(destination)).equals(bytes) || !(await readFile(from)).equals(bytes)) throw new Error("The note changed during preservation");
      preservedCopies.set(from, { destination, bytes });
    }
    return to;
  });
  handle("workspace:deleteLocal", async (opts: unknown) => {
    if (!opts || typeof opts !== "object" || !("keepPrivate" in opts) || typeof opts.keepPrivate !== "boolean") throw new Error("Invalid local deletion");
    const scope = "scope" in opts ? opts.scope : undefined;
    if (scope !== undefined && scope !== "both" && scope !== "public" && scope !== "private") throw new Error("Invalid local deletion");
    const c = await deletion();
    if (c.problem) return { state: "refused" as const };
    if (!(await preservedDeletion(c))) return { state: "refused" as const };
    // The local copy goes only once every repository the person chose is confirmed deleted on GitHub (D-413, D-429).
    const chosen = c.kind !== "linked" ? [] : c.privateRepo && scope === "private" ? [c.privateRepo]
      : [c.repo, ...(c.siteRepo ? [c.siteRepo] : []), ...(!opts.keepPrivate && c.privateRepo ? [c.privateRepo] : [])];
    if (scope === "private" && opts.keepPrivate) return { state: "refused" as const };
    if (chosen.some((repo) => !remoteDeletion.confirmed(repo))) return { state: "refused" as const };
    const generation = deleteGeneration;
    const expected = c.kind === "linked" ? remoteDeletion.account(chosen[0]!) : undefined;
    return deleteLocalProject(opts.keepPrivate, async () => await preservedDeletion(await deletion()) && generation === deleteGeneration && notesHome() === c.folder && (!expected || deleteIntent(c.folder, expected.id, expected.login)));
  });
  handle("firstRun:identity", () => account.identity());
  handle("firstRun:setIdentity", async (i, scope) => {
    const id = { name: String(i?.name ?? "").trim(), email: String(i?.email ?? "").trim() };
    if (identityProblem(id)) return false;
    if (scope === "global") return account.setGlobalIdentity(id);
    if (scope !== "workspace") return false;
    workspaceIdentity = id;
    await saveFirstRun();
    return true;
  });
  handle("firstRun:repositories", () => repositories());
  // Where Create my notes will put them, for the name typed (D-155).
  handle("firstRun:folder", async (instance) => (await setupWhere(typeof instance === "string" ? instance : undefined)).folder);
  handle("firstRun:chooseFolder", async () => {
    const folder = await chooseFolder("Choose a folder for your project");
    if (folder) targetFolder = folder;
    return folder;
  });
  handle("firstRun:clone", async (owner, name, where): Promise<WorkspaceResult> => {
    if (typeof owner !== "string" || !/^[A-Za-z0-9-]{1,39}$/.test(owner) || typeof name !== "string" || !isRepoName(name)) throw new Error("Not a repository");
    if (activeFirstClone) throw new Error("A workspace download is already running");
    const control = { requested: false };
    activeFirstClone = control;
    firstCloneReceipt = undefined;
    pendingWorkspace = undefined;
    // Use a new folder (D-154): the next free one beside the default, not the chosen one.
    if (where === "new") targetFolder = undefined;
    try {
      const r = await cloneWorkspace(setupRunner, remoteUrl(owner, name), targetFolder ?? (await freeFor(name)), isTemplateRemote, (p) => firstRunProgress({ op: "clone", ...p }), { cancelled: () => control.requested, ...(journey ? { beforePart: (part) => slowSeam(`firstRun.clone:${part}`) } : {}) });
      if (r.ok) pendingWorkspace = r.folder;
      else if (r.cancelled) firstCloneReceipt = r.folder;
      return r;
    } finally { activeFirstClone = undefined; }
  });
  handle("firstRun:cancelClone", () => { if (activeFirstClone) activeFirstClone.requested = true; });
  handle("firstRun:copies", async (owner, name): Promise<ExistingCopy[]> => {
    if (typeof owner !== "string" || !/^[A-Za-z0-9-]{1,39}$/.test(owner) || typeof name !== "string" || !isRepoName(name)) throw new Error("Not a repository");
    return copiesOf([remoteUrl(owner, name), `https://github.com/${owner}/${name}.git`], name);
  });
  handle("firstRun:useCopy", async (folder): Promise<WorkspaceResult> => {
    if (typeof folder !== "string" || !offeredCopies.includes(folder)) throw new Error("Not a copy that was offered");
    if (activeFirstClone) throw new Error("A workspace download is already running");
    pendingWorkspace = undefined;
    const reused = await reuseCopy(setupRunner, folder);
    logLine(`firstRun.useCopy: ${reused.project}${reused.private ? `, private ${reused.private}` : ""}`);
    const r = await checkWorkspace(setupRunner, folder, isTemplateRemote);
    if (r.ok) pendingWorkspace = folder;
    return r;
  });
  handle("firstRun:resumeClone", async (): Promise<WorkspaceResult> => {
    if (activeFirstClone || !firstCloneReceipt) throw new Error("No stopped workspace download to resume");
    const folder = firstCloneReceipt;
    const control = { requested: false };
    activeFirstClone = control;
    try {
      const r = await checkWorkspace(setupRunner, folder, isTemplateRemote, (p) => firstRunProgress({ op: "clone", ...p }), { cancelled: () => control.requested, ...(journey ? { beforePart: (part) => slowSeam(`firstRun.clone:${part}`) } : {}) });
      if (r.ok) { pendingWorkspace = folder; firstCloneReceipt = undefined; }
      return r.ok || r.cancelled ? r : { ...r, folder };
    } finally { activeFirstClone = undefined; }
  });
  handle("firstRun:openFolder", async (): Promise<WorkspaceResult | undefined> => {
    const folder = await chooseFolder("Open a project folder");
    if (!folder) return undefined;
    const r = await checkWorkspace(setupRunner, folder, isTemplateRemote);
    if (r.ok) pendingWorkspace = folder;
    return r;
  });
  handle("firstRun:openWorkspace", async (): Promise<WorkspaceResult> => {
    const report = (await setup()).report();
    const made = ["clone", "link"].every((id) => report.steps.find((x) => x.id === id)?.state === "done");
    const folder = pendingWorkspace ?? (made ? report.options?.folder : undefined);
    if (!folder) return { ok: false, problem: "failed" };
    const r = await checkWorkspace(setupRunner, folder, isTemplateRemote);
    if (r.ok) await switchWorkspace(folder);
    return r;
  });
  ipcMain.on("firstRun:openPage", (e, page: unknown) => {
    // No page that offers other software when Git came with the app (PKG-13, D-228), whatever asks.
    if (!fromApp(e) || typeof page !== "string" || !pageAllowed(page, Boolean(gitBundle()))) return;
    void shell.openExternal(FIRST_RUN_PAGES[page]);
  });
  // The notes folder is missing (FRE-11, WP-5.14): the recovery view's ways back. Each refuses once the folder is open again.
  const whileMissing = <T>(fn: () => Promise<T>) => async (): Promise<T | RecoverResult> => (folderState === "ok" ? { ok: false, problem: "failed" } : recoverWith(fn));
  handle("recover:status", () => recoverStatus());
  handle("recover:account", () => Promise.race([
    recoverAccount().catch((): RecoverAccount => ({ state: "offline" })),
    new Promise<RecoverAccount>((r) => setTimeout(() => r({ state: "offline" }), RECOVER_ACCOUNT_MS)),
  ]));
  handle("recover:download", whileMissing(async (): Promise<RecoverResult> => {
    const repo = record?.repository ?? recoverRepo;
    if (!repo) return { ok: false, problem: "failed" };
    const [owner, name] = repo.split("/") as [string, string];
    const to = await downloadFolder();
    const r = await cloneWorkspace(setupRunner, remoteUrl(owner, name), to, isTemplateRemote, (p) => sendMain("recover:progress", p satisfies RecoverProgress)).catch(() => ({ ok: false as const, problem: "failed" as const }));
    if (!r.ok) return recoverProblem(r.problem);
    await switchWorkspace(to);
    return { ok: true };
  }));
  handle("recover:useFound", whileMissing(async (): Promise<RecoverResult> => {
    if (!foundFolder || (await checkFolder(foundFolder)) !== "ok") return { ok: false, problem: "failed" };
    await switchWorkspace(foundFolder);
    return { ok: true };
  }));
  handle("recover:find", whileMissing(async (): Promise<RecoverResult | undefined> => {
    const parent = dirname(notesHome());
    const folder = await chooseFolder("Find your notes folder", existsSync(parent) ? parent : documentsDir());
    return folder ? takeFolder(folder) : undefined;
  }));
  handle("recover:useChosen", whileMissing(async (): Promise<RecoverResult> => {
    if (!chosenFolder || (await checkFolder(chosenFolder)) !== "ok") return { ok: false, problem: "failed" };
    await switchWorkspace(chosenFolder);
    return { ok: true };
  }));
  handle("recover:emptyPlace", async (): Promise<RecoverPlace> => {
    const parent = dirname(notesHome());
    emptyParent ??= existsSync(parent) ? parent : documentsDir();
    return placeOf(emptyParent);
  });
  handle("recover:choosePlace", async (): Promise<RecoverPlace | undefined> => {
    const at = await chooseFolder("Choose where to make the folder", emptyParent);
    if (!at) return undefined;
    emptyParent = at;
    return placeOf(at);
  });
  handle("recover:createEmpty", (name) => whileMissing(async (): Promise<RecoverResult> => {
    if (typeof name !== "string" || !folderNameOk(name)) return { ok: false, problem: "name" };
    // A deliberate new local Git project in its own window (FRE-12, G5.3); this project's record, drafts and history stay for later recovery.
    const result = await projects.startEmpty(emptyParent ?? documentsDir(), name);
    if (result.ok) setTimeout(() => app.quit(), 500);
    return result;
  })());
  handle("sync:conflicts", async () => (await gitOpening)?.conflicts() ?? []);
  handle("sync:resolve", async (choices) => {
    const checked = conflictChoices(choices);
    const g = await gitOpening;
    return g ? g.resolve(checked) : NO_GIT;
  });
  handle("history:deleted", async () => (isWorkspace() ? (await gitOpening)?.deleted() ?? [] : []));
  handle("history:restore", (ids, folder) => restoreNotes(ids, folder));
  // D-440: a deleted note opened read-only; only its text from history, nothing touches its old path.
  handle("history:readDeleted", async (id) => {
    const g = isWorkspace() ? await gitOpening : undefined;
    const d = g && typeof id === "string" && id.length < 2048 ? await g.readDeleted(id) : undefined;
    if (!d) throw refuse("notFound");
    return d.text;
  });
  // Note history (FIL-13, D-175): a note in the workspace, its versions read from Git by the main process.
  handle("history:versions", async (p, page) => {
    const o = page && typeof page === "object" ? page as { from?: unknown; limit?: unknown } : {};
    const limit = typeof o.limit === "number" && Number.isFinite(o.limit) ? Math.min(500, Math.max(1, Math.floor(o.limit))) : undefined;
    const f = o.from && typeof o.from === "object" ? o.from as { commit?: unknown; file?: unknown } : undefined;
    const from = f && typeof f.commit === "string" && typeof f.file === "string" ? { commit: f.commit, file: f.file } : undefined;
    return isWorkspace() ? (await gitOpening)?.versions(notePath(p), { ...(from ? { from } : {}), ...(limit ? { limit } : {}) }) ?? [] : [];
  });
  handle("history:version", async (p, commit, file) => (isWorkspace() && typeof commit === "string" && typeof file === "string" ? (await gitOpening)?.readVersion(notePath(p), commit, file) : undefined));
  windowFrame?.registerIpc(fromApp, win);
  // macOS's menu bar (DSK-05): the renderer builds it from its commands; choosing an item runs the command there.
  if (platform === "macos") {
    const menuBar = new AppMenuBar<Electron.Menu>(Menu, (id, byKey) => win()?.webContents.send("menu:run", id, byKey));
    ipcMain.on("menu:set", (e, model: unknown) => {
      if (fromApp(e)) menuBar.set(model);
    });
  }
  // Print (SHR-12, D-230): the system's print dialog for the window that asked, the page laid out as it is
  // now; the printer, paper, pages, copies and Save as PDF are the dialog's. Asynchronous: nothing waits on it here.
  handleFrom("window:print", (e) => new Promise<void>((resolve, reject) => {
    if (printToPdf) return void e.sender.printToPDF({ printBackground: true, preferCSSPageSize: true }).then((pdf) => writeFile(printToPdf, pdf)).then(resolve, reject);
    e.sender.print({ silent: false, printBackground: true }, (ok, reason) => (ok || /cancel/i.test(reason) ? resolve() : reject(new Error(reason))));
  }));
  handle("window:fullScreen", async () => {
    const w = win();
    if (windowFrame?.toggleFullScreen(w)) return;
    if (w) w.setFullScreen(!w.isFullScreen());
  });
  // Crash recovery (QLT-06): drafts kept off the typing path, keyed by draft and owned by the window
  // that keeps them; what the last session left, told once; and Files → Recovered. The store checks
  // each draft ID and path; texts are checked here first.
  const draftId = (v: unknown) => {
    if (typeof v !== "string" || v.length > 64) throw new Error("A draft ID is required");
    return v;
  };
  const seqOf = (v: unknown) => {
    if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) throw new Error("A draft's sequence is a whole number");
    return v;
  };
  const NO_DRAFTS = { matched: [], changed: [], recovered: 0 };
  handleFrom("recovery:keep", async (e, id, seq, p, text) => {
    if (typeof text !== "string") throw new Error("Content must be text");
    await drafts?.keep(e.sender.id, draftId(id), seqOf(seq), notePath(p), text);
  });
  handleFrom("recovery:saved", async (e, id, seq) => drafts?.saved(e.sender.id, draftId(id), seqOf(seq)));
  handleFrom("recovery:discard", async (e, id) => drafts?.discard(e.sender.id, draftId(id)));
  handleFrom("recovery:found", async (e) => (await drafts?.found(e.sender.id)) ?? NO_DRAFTS);
  handle("recovery:recovered", async () => (await drafts?.recovered()) ?? []);
  handle("recovery:text", async (id) => {
    if (!drafts) throw new Error("No such draft");
    return drafts.text(draftId(id));
  });
  handle("recovery:remove", async (id) => drafts?.remove(draftId(id)));
  handle("recovery:count", async () => (await drafts?.count()) ?? 0);
  handle("state:load", async () => {
    try {
      const s = JSON.parse(await readFile(stateFile(), "utf8"));
      if (process.env.FOCUS_NOTES_PROJECT_NOTE) s.lastNotePath = notePath(process.env.FOCUS_NOTES_PROJECT_NOTE);
      else if (s && typeof s.lastNotePath === "string") {
        // A note that can't be checked keeps its path, so opening it fails as an error; it's never dropped for a new note.
        let now: string | undefined | false = false;
        try { now = afterRecovery(s.lastNotePath); } catch { /* kept as it is */ }
        if (now) s.lastNotePath = now;
        else if (now === undefined) delete s.lastNotePath;
      }
      return s && s.version === 1 ? withoutRemovedReferences(await projects.canCache() ? s : withoutPrivacyTraces(s), await projects.removedRoots()) : { version: 1 };
    } catch {
      return { version: 1 };
    }
  });
  // One state file for every window: a window opened for a note keeps the file's note to reopen (DSK-06, D-179).
  ipcMain.handle("state:save", async (e, s: unknown) => {
    if (!fromApp(e)) throw new Error("Refused: request didn't come from the app");
    await slowSeam("state:save");
    if (!s || typeof s !== "object" || (s as { version?: unknown }).version !== 1) throw new Error("Unknown state version");
    const secondary = secondaryPages.has(e.sender.id);
    const onDisk = secondary ? await readFile(stateFile(), "utf8").then((t) => JSON.parse(t) as Record<string, unknown>).catch(() => undefined) : undefined;
    await projects.saveState(stateFromWindow(s as Record<string, unknown>, onDisk, secondary), async content => { await atomicWrite(stateFile(), JSON.stringify(content, null, 2)); });
  });
  // Copying a link's address (EDT-13), a path, or a note's text (D-192). Text only, and never read back: the renderer can't read the clipboard.
  handle("clipboard:write", async (text) => {
    // A note's text can be long (200,000 words at most, about 1.5 million characters).
    if (typeof text !== "string" || text.length > 4_000_000) throw new Error("Only text can be copied");
    // Journeys copy into memory, never the computer's clipboard.
    appClipboard().writeText(text);
  });
  // A link from a note (EDT-13): only http, https, and mailto, and only in the user's browser.
  ipcMain.on("link:open", (e, url: unknown) => {
    if (!fromApp(e) || typeof url !== "string") return;
    openWebLink(url);
  });
  ipcMain.on("app:ready", (e) => {
    if (!fromApp(e)) return;
    // From process start (PRF-02: "desktop start to an editable caret"), including Electron's own startup.
    const ms = Math.round(process.uptime() * 1000);
    process.stdout.write(`[focus-notes] ready-ms=${ms}\n`);
    if (BrowserWindow.fromWebContents(e.sender) === mainWindow) launchLog("ready");
    startGit();
    windowFrame?.ready(BrowserWindow.fromWebContents(e.sender) ?? undefined);
  });
  // A note in a new window (DSK-06, D-179): only a Markdown note path, as reading one.
  ipcMain.handle("window:open", async (e, p: unknown) => {
    if (!fromApp(e)) throw new Error("Refused: request didn't come from the app");
    const path = notePath(p);
    if (!existsSync(path)) throw new Error("That note isn't there");
    openNoteWindow(path, BrowserWindow.fromWebContents(e.sender) ?? undefined);
  });
}

function hardenSession(): void {
  // No network: only the app's own files and DevTools may load (PRV-01, PKG-06).
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    const ok = allowedRequest(details.url);
    if (!ok) process.stdout.write(`[focus-notes] blocked request to ${new URL(details.url).origin}\n`);
    cb({ cancel: !ok });
  });
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
}

/** Paper's and Ink's canvas (`color.canvas`): the native window's background for a theme it doesn't know. */
const CANVAS = { light: themeCanvas("paper", "light"), dark: themeCanvas("ink", "dark") } as const;
/**
 * The theme the page's first frame is drawn in (DSK-09, D-148), resolved before the page loads from
 * this device's appearance (state.json) and the system's scheme, and passed in the page's address so
 * the boot styles paint its canvas from the first frame.
 */
function bootTheme(): { scheme: "light" | "dark"; theme: string } {
  let s: { appearance?: unknown; lightTheme?: unknown; darkTheme?: unknown } = {};
  try {
    s = JSON.parse(readFileSync(stateFile(), "utf8")) as typeof s;
  } catch {
    // A new install: the system's scheme, the default themes.
  }
  const scheme = s.appearance === "light" || s.appearance === "dark" ? s.appearance : nativeTheme.shouldUseDarkColors ? "dark" : "light";
  const chosen = scheme === "dark" ? s.darkTheme : s.lightTheme;
  return { scheme, theme: typeof chosen === "string" && /^[a-z][a-z0-9-]{0,40}$/.test(chosen) ? chosen : scheme === "dark" ? "ink" : "paper" };
}
/** How long the window waits for the page's first themed frame before it shows anyway. */
const FIRST_FRAME_TIMEOUT_MS = 4000;

function createWindow(frame: AppWindowFrame, extra: { note?: string; open?: boolean; placement?: ReturnType<AppWindowFrame["placementFrom"]> } = {}): BrowserWindow {
  const boot = bootTheme();
  const win = new BrowserWindow({
    minWidth: 360,
    minHeight: 320,
    show: false,
    title: "Focus Notes",
    backgroundColor: themeCanvas(boot.theme, boot.scheme),
    // The app icon (build/icon.svg) for the window and the taskbar; macOS takes the bundle's.
    ...(platform === "macos" ? {} : { icon: join(import.meta.dirname, "icon.png") }),
    // Where it was last time, and how it's drawn on this platform.
    ...frame.options(extra.placement),
    ...(journey ? JOURNEY_WINDOW_OPTIONS : {}),
    webPreferences: {
      preload: join(import.meta.dirname, "preload.cjs"),
      ...HARDENED_WEB_PREFERENCES,
      spellcheck: true,
      devTools: !app.isPackaged || process.env.FOCUS_NOTES_DEVTOOLS === "1",
    },
  });
  if (journey) keepOutOfTheWay(win);
  // Shown once the page has drawn its first themed frame with the app's layout (`fn:window.firstFrame`),
  // never on DOM ready alone: a transparent window shows an unpainted page as white or see-through.
  let shown = false;
  let painting = false;
  const show = (on: "first-frame" | "timeout") => {
    if (shown || win.isDestroyed()) return;
    shown = true;
    clearTimeout(fallback);
    ipcMain.removeListener("window:firstFrame", onFirstFrame);
    process.stdout.write(`[focus-notes] window-shown on=${on}\n`);
    if (win === mainWindow) launchLog("shown");
    if (journey) win.showInactive();
    else {
      win.show();
      // The owner's review launch (vq-review only): its own window comes to the front once, as asked; nothing else is touched.
      if (win === mainWindow && process.env.FOCUS_NOTES_REVIEW_FRONT === "1") {
        win.moveTop();
        win.focus();
      }
    }
  };
  const onFirstFrame = (e: IpcMainEvent) => {
    if (e.sender !== win.webContents || !fromApp(e) || painting) return;
    painting = true;
    // Animation frames precede compositing; a readback acknowledges the surface before native show.
    void win.webContents.capturePage(undefined, { stayHidden: true }).then(
      () => show("first-frame"),
      (error: unknown) => process.stderr.write(`[focus-notes] first-frame paint failed: ${error instanceof Error ? error.name : "Error"}\n`),
    );
  };
  ipcMain.on("window:firstFrame", onFirstFrame);
  let fallback: ReturnType<typeof setTimeout> | undefined;
  win.once("ready-to-show", () => (fallback = setTimeout(() => show("timeout"), FIRST_FRAME_TIMEOUT_MS)));
  win.on("closed", () => {
    clearTimeout(fallback);
    ipcMain.removeListener("window:firstFrame", onFirstFrame);
  });
  frame.attach(win, extra.placement);
  windows.add(win);
  const page = win.webContents.id;
  win.on("closed", () => {
    windows.delete(win);
    secondaryPages.delete(page);
    // The first window closed with others open: the next one speaks for the app now.
    if (mainWindow === win) mainWindow = [...windows][0];
  });
  // ⇧⌘V pastes plain text on macOS too (Keyboard shortcuts → Everyday editing), where Chromium binds
  // only ⌥⇧⌘V. The renderer still sees Shift held, so the editor pastes the text as it is (EDT-09).
  if (platform === "macos") {
    win.webContents.on("before-input-event", (_e, input) => {
      if (input.type === "keyDown" && input.meta && input.shift && !input.alt && !input.control && input.key.toLowerCase() === "v") win.webContents.pasteAndMatchStyle();
    });
  }
  // A right-click in text: the OS spell checker's suggestions and the edit actions (D-193). On macOS
  // in the OS's menu, which journeys read from the log: a native menu would open over the owner's
  // screen (D-141). On Windows and Linux the page draws the same items in the theme (D-204, EDT-14).
  // On Windows, Electron underlines a word but doesn't report it (electron/electron#54729), so the
  // preload names the word under the pointer and the OS's spell checker is asked directly.
  // The word the OS spell checker named travels with its menu: a suggestion replaces it, not a word
  // a later right-click named.
  const replaceIn = (osWord: string | undefined) => (s: string) => (osWord ? win.webContents.send("spelling:replace", osWord, s) : win.webContents.replaceMisspelling(s));
  const learn = (w: string) => {
    win.webContents.session.addWordToSpellCheckerDictionary(w);
    osSpelling?.forget(w);
  };
  // The items the system has no role for, on either platform's menu. Journeys log what would open
  // over the owner's screen (the emoji panel, the browser) instead (D-141).
  const textMenuActs = (link: string, osWord: string | undefined) => ({
    replace: replaceIn(osWord), learn,
    lookUp: () => win.webContents.showDefinitionForSelection(),
    run: (command: string) => win.webContents.send("textMenu:run", command),
    emoji: () => (journey ? process.stdout.write("[focus-notes] emoji-panel\n") : app.showEmojiPanel()),
    copyLink: () => appClipboard().writeText(link),
    // The app's guarded link opening (EDT-13): web links only, in the user's browser.
    openLink: () => {
      if (!journey) openWebLink(link);
      else if (isWebLink(link)) process.stdout.write(`[focus-notes] open-link ${link}\n`);
    },
  });
  const drawn = platform === "macos" ? undefined : new DrawnTextMenu((m) => !win.isDestroyed() && win.webContents.send("textMenu:open", m));
  const onTextMenuChoice = (e: IpcMainEvent, id: unknown, item: unknown) => {
    if (!fromApp(e) || e.sender !== win.webContents || win.isDestroyed()) return;
    const chosen = drawn?.choose(id, item);
    if (!chosen) return;
    const { action: a, link, word } = chosen;
    const wc = win.webContents;
    const act = textMenuActs(link, word);
    if (a.kind === "replace") act.replace(a.word);
    else if (a.kind === "learn") act.learn(a.word);
    else if (a.kind === "lookUp") act.lookUp();
    else if (a.kind === "emoji") act.emoji();
    else if (a.kind === "copyLink") act.copyLink();
    else if (a.kind === "openLink") act.openLink();
    else if (a.role === "undo" || a.role === "redo") act.run(a.role === "undo" ? "edit.undo" : "edit.redo");
    else if (a.role === "pasteAsPlainText") wc.pasteAndMatchStyle();
    else wc[a.role]();
  };
  // The page dismissed its menu: it can't be chosen from any more (a newer one stays).
  const onTextMenuClosed = (e: IpcMainEvent, id: unknown) => {
    if (!fromApp(e) || e.sender !== win.webContents) return;
    drawn?.closed(id);
  };
  if (drawn) {
    ipcMain.on("textMenu:choose", onTextMenuChoice);
    ipcMain.on("textMenu:closed", onTextMenuClosed);
    win.on("closed", () => {
      ipcMain.removeListener("textMenu:choose", onTextMenuChoice);
      ipcMain.removeListener("textMenu:closed", onTextMenuClosed);
    });
  }
  // Each right-click is numbered: only the latest one's answers (the OS spell checker's) are used.
  let rightClicks = 0;
  win.webContents.on("context-menu", (_e, params) => {
    // First, before anything is awaited: the menu showing can't be chosen from any more.
    drawn?.close();
    const n = ++rightClicks;
    const latest = () => n === rightClicks && !win.isDestroyed();
    void (async () => {
      const wc = win.webContents;
      // The OS spell checker's answer for the word under the pointer (Windows), when there's one to ask for.
      const ask = osSpelling && params.isEditable && !params.misspelledWord && params.menuSourceType !== "keyboard"
        ? (async () => {
          osSpelling.warm(wc.session.getSpellCheckerLanguages());
          const word = await spellingTarget(wc);
          const check = word ? await osSpelling.check(word, wc.session.getSpellCheckerLanguages()) : undefined;
          return check?.misspelled ? { word, suggestions: check.suggestions } : undefined;
        })()
        : undefined;
      const withWord = (w: { word: string; suggestions: string[] } | undefined): SpellingMenuParams => (w ? { ...params, misspelledWord: w.word, dictionarySuggestions: w.suggestions } : params);
      if (drawn) {
        // The menu shows at once (PRF-14): if the OS spell checker takes longer than a frame, its
        // suggestions fill in when they come (Perceived performance → wait inventory).
        const zoom = wc.getZoomFactor() || 1;
        const quick = ask ? await Promise.race([ask, new Promise<"later">((r) => setTimeout(() => r("later"), FRAME_MS))]) : undefined;
        if (!latest()) return;
        if (quick === "later") {
          const id = drawn.open(params.x / zoom, params.y / zoom, textMenuEntries(params, { platform, checking: true }), params.linkURL);
          const w = await ask!;
          if (latest()) drawn.update(id, textMenuEntries(withWord(w), { platform }), w?.word);
          return;
        }
        const entries = textMenuEntries(withWord(quick), { platform });
        if (entries.length) drawn.open(params.x / zoom, params.y / zoom, entries, params.linkURL, quick?.word);
        return;
      }
      const w = ask ? await ask : undefined;
      if (!latest()) return;
      const items = spellingMenu(withWord(w), textMenuActs(params.linkURL, w?.word), platform);
      if (!items.length) return;
      if (journey) {
        (globalThis as { __focusNotesLastMenu?: unknown }).__focusNotesLastMenu = items;
        process.stdout.write(`[focus-notes] context-menu ${describeMenu(items)}\n`);
      } else Menu.buildFromTemplate(items).popup({ window: win });
    })();
  });
  // The checker starts in the background once the window is up, so the first right-click has its answer.
  if (osSpelling) win.once("show", () => setTimeout(() => osSpelling.warm(win.isDestroyed() ? [] : win.webContents.session.getSpellCheckerLanguages()), 3_000));
  // End-to-end tests turn the warm-up after start off, so their timing stays the same (PRF-10).
  // GPU or software compositing (D-121): in software the note's edges fade without the blur.
  const gpu = compositing();
  // The theme is read again each time, so a page loaded after a crash paints the theme showing now.
  const load = () => {
    const b = bootTheme();
    return win.loadFile(join(import.meta.dirname, "..", "renderer", "index.html"), { query: { platform, compositing: gpu.current(), theme: b.theme, scheme: b.scheme, ...frame.query(win), ...(fileLaunchFailed ? { startupNotice: "file-open" } : previewCarryOverFailed && !extra.note ? { startupNotice: "preview-carry-over" } : {}), ...(process.env.FOCUS_NOTES_LOCAL_NOTES === "1" ? { localNotes: "1" } : {}), ...    (extra.note ? { note: extra.note } : {}), ...(extra.open ? { open: "1" } : {}), ...(devEnv("FOCUS_NOTES_WARMUP") === "0" ? { warmup: "0" } : {}), ...(folderState !== "ok" ? { folder: "missing" } : {}) } });
  };
  void load();
  // The theme's canvas now: the window's cover after a renderer crash is painted in it.
  let canvasNow = themeCanvas(boot.theme, boot.scheme);
  // After a renderer crash, the page is loaded again behind a cover in that canvas (DSK-09, D-148):
  // the window never shows white or see-through while it paints. allow-reload: renderer crash.
  let cover: View | undefined;
  const recovery = new CrashRecovery({
    canvas: () => canvasNow,
    cover: {
      show: (color) => {
        if (win.isDestroyed()) return;
        const v = new View();
        v.setBackgroundColor(color);
        const [width, height] = win.getContentSize();
        const margin = frame.margin(win);
        v.setBounds(coverBounds({ width: width!, height: height! }, margin));
        if (margin) v.setBorderRadius(WINDOW_METRICS.radius);
        win.contentView.addChildView(v);
        cover = v;
      },
      hide: () => {
        if (cover && !win.isDestroyed()) win.contentView.removeChildView(cover);
        cover = undefined;
      },
    },
    // The new page asks what was left unsaved: its drafts are told to it again, matched now (QLT-06).
    restore: async () => {
      drafts?.release(win.webContents.id);
    },
    load: () => void load().catch(() => {}),
    onFirstFrame: (f) => {
      const on = (e: IpcMainEvent) => {
        if (e.sender === win.webContents && fromApp(e)) f();
      };
      ipcMain.on("window:firstFrame", on);
      return () => ipcMain.removeListener("window:firstFrame", on);
    },
    log: logLine,
  });
  win.webContents.on("render-process-gone", (_e, d) => void recovery.gone(d.reason));
  const offCompositing = gpu.onChange((c) => win.webContents.send("compositing:changed", c));
  // Again once loaded: a change while the page loaded would be missed (the app ignores the same value).
  win.webContents.on("did-finish-load", () => win.webContents.send("compositing:changed", gpu.current()));
  win.on("closed", offCompositing);

  // Ask the renderer to save pending changes before the window closes (QLT-03). If saving fails,
  // the person decides; text is never discarded silently.
  let closing = false;
  let allowClose = false;
  win.on("session-end", () => (quitting = true));
  win.on("close", (e) => {
    if (allowClose) return;
    e.preventDefault();
    if (closing) return;
    closing = true;
    // Windows' close to the tray (DSK-11, D-217): the main window goes at once and the app keeps
    // running; its changes are saved and backed up behind it. Quitting closes it for real.
    const toTray = win === mainWindow && !quitting && !!appTray?.closeToTray;
    if (toTray) {
      win.hide();
      appTray?.hidden();
    }
    const decide = async (ok: boolean) => {
      if (ok && toTray && !quitting) {
        closing = false;
        void gitSync?.request("save").catch(() => {});
        return;
      }
      if (ok) {
        allowClose = true;
        win.close();
        return;
      }
      if (toTray) win.show();
      const { response } = await dialog.showMessageBox(win, {
        type: "warning",
        message: "Couldn't save your latest changes",
        detail: "Your text is still in the window. If you close now, the changes since the last save will be lost.",
        buttons: ["Keep the window open", "Close without saving"],
        defaultId: 0,
        cancelId: 0,
        noLink: true,
      });
      closing = false;
      if (response === 1) {
        // The person chose to lose those changes: this window's drafts go, so they aren't brought back.
        await drafts?.discardOwned(win.webContents.id).catch(() => {});
        allowClose = true;
        win.close();
      }
    };
    // This window's answer only: several windows can be closing at once (DSK-06).
    const flushed = (e: IpcMainEvent, ok: unknown) => {
      if (e.sender !== win.webContents) return;
      ipcMain.removeListener("app:flushed", flushed);
      clearTimeout(timer);
      void decide(ok === true);
    };
    const timer = setTimeout(() => {
      ipcMain.removeListener("app:flushed", flushed);
      void decide(false);
    }, 5000);
    ipcMain.on("app:flushed", flushed);
    win.webContents.send("app:flush");
  });

  const onSystemScheme = () => {
    // While macOS's native parts follow the app's own light or dark (D-204), the system's scheme
    // can't be read; it's sent again once the appearance is the system's.
    if (win.isDestroyed() || appThemeSource !== "system") return;
    const d = nativeTheme.shouldUseDarkColors;
    win.webContents.send("scheme:changed", d ? "dark" : "light");
  };
  nativeTheme.on("updated", onSystemScheme);
  // This window's page only: each window has its own canvas (DSK-06).
  const onScheme = (e: IpcMainEvent, scheme: unknown, canvas: unknown, accent: unknown, appearance: unknown) => {
    if (!fromApp(e) || e.sender !== win.webContents || win.isDestroyed() || (scheme !== "light" && scheme !== "dark")) return;
    // macOS's right-click menu (the system's own) is drawn in the app's light or dark (D-204).
    const source = themeSourceFor(platform, appearance);
    // Compared with what the app last set, so it's set only when the appearance changes.
    if (appThemeSource !== source) {
      appThemeSource = source;
      nativeTheme.themeSource = source;
      // Back to the system's: the page hears its scheme now, whatever changed while it couldn't be read.
      if (source === "system") onSystemScheme();
    }
    const color = typeof canvas === "string" && /^#[0-9a-f]{6}$/i.test(canvas) ? canvas : CANVAS[scheme];
    canvasNow = color;
    // The transparent window stays transparent: the page draws the window's canvas inside its shadow margin.
    win.setBackgroundColor(frame.kind === "custom" ? "#00000000" : color);
    frame.setAccent(accent);
  };
  ipcMain.on("window:scheme", onScheme);
  win.on("closed", () => {
    nativeTheme.off("updated", onSystemScheme);
    ipcMain.removeListener("window:scheme", onScheme);
  });
  return win;
}

app.on("web-contents-created", (_e, contents) => {
  // The app never navigates: dropped files, links, and redirects can't replace it (review issue 4).
  contents.on("will-navigate", (e) => e.preventDefault());
  contents.on("will-redirect", (e) => e.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    // Links open in the user's browser, only for https and mailto (Views as data → Security).
    if (/^(https|mailto):/i.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  contents.on("will-attach-webview", (e) => e.preventDefault());
});

/**
 * Watches the workspace for changes made outside the app (Desktop and Git → External changes).
 * Events are batched for 30 ms, checked against the disk, and sent as one report (PRF-11).
 * Git's own files, dot folders, and the app's temporary files aren't reported.
 */
function watchWorkspace(win: () => Iterable<BrowserWindow>): TreeWatcher | undefined {
  const home = notesHome();
  const formatRel = join(".focus-notes", "workspace.json");
  const pending = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const report = async () => {
    timer = undefined;
    // A pull or a conflict being settled rewrites files: they're read once it's over, so the app
    // never sees a half-applied state (a rebase's conflict markers) as a change made outside.
    await gitSync?.writable().catch(() => {});
    if (timer) return; // More changes came meanwhile: they're reported together.
    const rels = [...pending];
    pending.clear();
    const changes: { path: string; kind: "note" | "folder" | "format"; exists: boolean; title?: string }[] = [];
    for (const rel of rels) {
      const p = join(home, rel);
      if (rel === formatRel) {
        changes.push({ path: p, kind: "format", exists: existsSync(p) });
        continue;
      }
      const st = await stat(p).catch(() => undefined);
      if (!st) changes.push({ path: p, kind: isMarkdown(p) || isText(p) ? "note" : "folder", exists: false });
      else if (st.isDirectory()) {
        changes.push({ path: p, kind: "folder", exists: true });
        for (const e of await listTree(p)) changes.push({ ...e, exists: true });
      } else if (isMarkdown(p) || isText(p)) {
        const head = isText(p) ? {} : await readTitle(p);
        changes.push({ path: p, kind: "note", exists: true, ...head });
      }
    }
    if (!changes.length) return;
    // A note renamed outside the app while it runs: its draft follows it, by its file ID (QLT-06).
    const notesGone = changes.filter((c) => c.kind === "note" && !c.exists).map((c) => c.path);
    if (notesGone.length) void drafts?.seen(notesGone, changes.filter((c) => c.kind === "note" && c.exists).map((c) => c.path)).catch(() => {});
    // Anything that changed on disk changes the Git status cache's key (PRF-07).
    gitSync?.changed();
    // Every window: one with the same note open reloads it, or keeps its edits and asks (D-92, DSK-06).
    for (const w of win()) if (!w.isDestroyed()) w.webContents.send("workspace:changed", changes);
    // Counts and times only: note names are private.
    process.stdout.write(`[focus-notes] workspace-changed n=${changes.length} at=${Date.now()}\n`);
  };
  try {
    // The real path: on Windows, a short (8.3) folder name makes the watcher report wrong names.
    return watchTree(realpathSync.native(home), (rel) => {
      const hidden = rel.split(sep).some((part) => part.startsWith(".") || part === "node_modules");
      if ((hidden && rel !== formatRel) || rel.endsWith(".tmp")) return;
      pending.add(rel);
      clearTimeout(timer);
      timer = setTimeout(() => void report(), 30);
    }, { hidden: [".focus-notes"] });
  } catch {
    return undefined; // No watcher (an unsupported file system): the app still works, without live updates.
  }
}

/** The first window: the one setup, the first run, and links speak to, and whose note the app reopens at launch. */
let mainWindow: BrowserWindow | undefined;
/** The notification-area icon on Windows (DSK-11, D-217), and whether the app is quitting for real. */
let appTray: AppTray | undefined;
let quitting = false;
app.on("before-quit", () => (quitting = true));
/** Brings the main window back from the tray, or from being minimized, in front. */
function showMain(): void {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  // Journeys never take the owner's focus (D-141).
  if (journey) {
    if (!mainWindow.isVisible()) mainWindow.showInactive();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}
/** Every window, the first included (DSK-06, D-179). */
const windows = new Set<BrowserWindow>();
/** The pages of windows opened for a note: they never change which note the app reopens (D-179). */
const secondaryPages = new Set<number>();
/** Something every window hears: sync's state, changes on disk. */
function sendAll(channel: string, ...args: unknown[]): void {
  for (const w of windows) if (!w.isDestroyed()) w.webContents.send(channel, ...args);
}
let watcher: TreeWatcher | undefined;

/**
 * A note in a window of its own (DSK-06, D-179), cascaded from the window it was opened from. Like
 * the first, it shows on its first themed frame (DSK-09) and is drawn by the app, draggable and
 * snapping, with its own frame. Each window saves through the same check (DEF-26), so two windows
 * on one note never write over each other: the second to save is told the note changed.
 */
function openNoteWindow(path: string, from: BrowserWindow | undefined): BrowserWindow | undefined {
  if (!windowFrame) return undefined;
  const w = createWindow(windowFrame, { note: path, placement: windowFrame.placementFrom(from) });
  secondaryPages.add(w.webContents.id);
  return w;
}

// ---- deep links (WP-7.3, AGT-06, D-165) ----
// Read-only, and accepted only in their exact shape (`parseDeepLink`). Windows and Linux pass them
// as arguments (at start, or a second instance's); macOS sends open-url. Only a packaged app
// registers the scheme: never development builds or journeys, which mustn't change the computer.
let pendingLink: DeepLink | undefined = process.argv.map(parseDeepLink).find((l): l is DeepLink => l !== undefined);
const linkArrived = (l: DeepLink | undefined) => {
  if (!l) return;
  pendingLink = l;
  mainWindow?.webContents.send("deeplink:arrived");
};
// The Store's package declares the scheme in its manifest, and its folder moves with each version (D-202).
if (app.isPackaged && !journey && primary && !storeBuild && identity.channel === "stable") app.setAsDefaultProtocolClient("focus-notes");
app.on("open-url", (e, url) => {
  e.preventDefault();
  linkArrived(parseDeepLink(url));
});
/**
 * A link's note, only if it's there in the open workspace's roots, under the agents' rules
 * (resolveAgentPath, D-145): every part of the path spelled exactly as on disk, none a symbolic
 * link, a junction, or a short name (its real path is itself), and the note with no second hard
 * link. The path it returns is the root's own path and those same checked names, so the note opened
 * is the one checked; reading it goes through the app's own checks as any note does.
 */
async function resolveDeepLink(l: DeepLink): Promise<ResolvedDeepLink | undefined> {
  if (l.kind === "search") return l;
  const id = agentRootOf(l.path);
  const root = isWorkspace() ? roots().find((r) => r.id === id) : undefined;
  if (!id || !root) return undefined;
  const fold = (p: string) => (process.platform === "win32" || process.platform === "darwin" ? p.toLowerCase() : p);
  const segments = l.path.slice(agentRootDir(id).length + 1).split("/");
  const rootReal = await realpath(root.path).catch(() => undefined);
  if (!rootReal) return undefined;
  let cur = rootReal;
  for (const seg of segments) {
    const next = join(cur, seg);
    const st = await lstat(next).catch(() => undefined);
    if (!st || st.isSymbolicLink()) return undefined;
    if (!(await readdir(cur).catch(() => [] as string[])).includes(seg)) return undefined;
    const real = await realpath(next).catch(() => undefined);
    if (!real || fold(real) !== fold(next)) return undefined;
    cur = next;
  }
  const st = await stat(cur).catch(() => undefined);
  if (!st?.isFile() || st.nlink > 1) return undefined;
  return { kind: "open", path: join(root.path, ...segments), ...(l.heading ? { heading: l.heading } : {}) };
}
app.whenReady().then(async () => {
  record = readRecord();
  chosenHome = record?.folder;
  readFirstRun();
  hardenSession();
  windowFrame = new AppWindowFrame(frameKind, join(app.getPath("userData"), DATA_FILES.window), journey);
  registerIpc(() => BrowserWindow.getFocusedWindow() ?? mainWindow);
  // The notes folder is checked before Git, the watcher, the drafts' matching or any note (FRE-11).
  // Only a folder never recorded is made here; a recorded one that's gone opens the recovery view.
  const folderNow = await checkFolder(notesHome());
  const decision = startDecision(record, folderNow);
  if (decision === "create") await mkdir(notesHome(), { recursive: true }).catch(() => {});
  if (decision === "recover") folderState = folderNow;
  // What a crash left unsaved is matched to notes in the background, writing nothing (QLT-06); the
  // window asks for it once it's up. Only the first instance keeps drafts. With the folder missing, they wait.
  openDrafts();
  mainWindow = createWindow(windowFrame);
  // keybindings.json changes (saved in an editor) apply at once, without a restart (D-170).
  // One small file, polled in this process: the window hears only of a real change (PRF-14).
  watchKeybindings(dataFile(DATA_FILES.keybindings), () => sendAll("keybindings:changed"));
  if (folderState === "ok") watcher = watchWorkspace(() => windows);
  else {
    logLine(`notes-folder: ${folderState}`);
    watchForFolder();
  }
  // A record from before D-212 learns what its folder is: a clone is GitHub (no Git process, no network).
  if (record && !record.kind && folderState === "ok") {
    const was = record;
    void folderFacts(was.folder).then((f) => (f.repository && record === was ? saveRecord(recordFor(was.folder, f, was)) : undefined)).catch(() => {});
  }
  // Never on the path of the first frame: Git answers when it answers (PRF-07).
  // Git opens once the caret is ready, or after 3 s if the note never becomes ready.
  setTimeout(() => (folderState === "ok" && startGit(), windowFrame?.ready()), 3000);
  // Fetching when the window becomes active (Desktop and Git → Save and sync, step 5).
  mainWindow.on("focus", () => gitSync?.focused());
  const tray = trayMode(process.platform, process.env);
  if (primary && tray !== "off") {
    appTray = new AppTray({
      mode: tray,
      file: dataFile(DATA_FILES.tray),
      icon: join(import.meta.dirname, "icon.png"),
      open: showMain,
      quit: () => app.quit(),
      log: logLine,
    });
  }
  app.on("second-instance", (_e, argv) => {
    const noteAt = argv.indexOf("--project-note");
    const link = argv.map(parseDeepLink).find((l): l is DeepLink => l !== undefined);
    const file = argv.find(arg => isAbsolute(arg) && writingFile(arg));
    if (noteAt >= 0 || link || argv.some(arg => /\.(md|markdown|txt)$/i.test(arg))) {
      if (noteAt >= 0 && argv[noteAt + 1]) mainWindow?.webContents.send("projects:note", notePath(argv[noteAt + 1]));
      else if (file) {
        void projectMetadata?.openFilePath(file).then(result => {
          if (result.here) mainWindow?.webContents.send("projects:note", result.file);
        }).catch(error => {
          logLine(`open-file: ${opErrorCode(error)}`);
          mainWindow?.webContents.send("projects:fileError");
        });
      }
      linkArrived(link);
      showMain();
      return;
    }
    if (!windowFrame) throw new Error("The app's window controller is unavailable");
    const window = createWindow(windowFrame, { open: true, placement: windowFrame.placementFrom(mainWindow) });
    secondaryPages.add(window.webContents.id);
  });
});
app.on("window-all-closed", () => {
  watcher?.close();
  appTray?.dispose();
  app.quit();
});
// Quitting waits for writes already under way, so a preference saved just before closing is kept,
// then commits and pushes (D-23) and releases the workspace's lock.
let gitQuit = false;
let draftsSettled = false;
let projectRemembered = false;
const QUIT_GIT_LIMIT_MS = 8_000;
app.on("will-quit", (e) => {
  osSpelling?.dispose();
  if (writeQueues.size === 0 && (gitQuit || !gitSync) && (draftsSettled || !drafts) && projectRemembered) return;
  e.preventDefault();
  void Promise.allSettled([...writeQueues.values()])
    .then(async () => {
      if (gitQuit) return;
      gitQuit = true;
      // Quitting never hangs on the network: the commit is local, and a push that doesn't finish
      // in time is retried at the next start.
      await Promise.race([gitSync?.quit().catch(() => {}), new Promise((r) => setTimeout(r, QUIT_GIT_LIMIT_MS))]);
    })
    // The drafts' last writes land (a draft whose text was saved is gone already).
    .then(async () => {
      if (!draftsSettled) await drafts?.settled().catch(() => {});
      draftsSettled = true;
    })
    .then(async () => {
      if (!projectRemembered) {
        try { await projectMetadata?.closed(); }
        catch { console.error("Could not remember the last project."); }
        projectRemembered = true;
      }
    })
    .then(() => app.quit());
});
