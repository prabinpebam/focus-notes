/**
 * The preload bridge: the renderer's only door to the system. Sandboxed, typed, and narrow.
 * It exposes the PlatformBridge contract from packages/core as window.focusNotes.
 */
import { contextBridge, ipcRenderer } from "electron";
import { parsePointerZone, pointerMove } from "./window/pointer-report.ts";
import { wordAround } from "./spelling/word.ts";
import type { ProjectCreateProgress, SharingSetupStep } from "@focus-notes/core";
import { preparePrintImages } from "./print-images.ts";

const params = new URLSearchParams(globalThis.location?.search ?? "");
const platform = (params.get("platform") ?? "windows") as "macos" | "windows" | "linux";
const darkQuery = globalThis.matchMedia?.("(prefers-color-scheme: dark)");
/** The app-built window's state when the page loaded (Windows and Linux, D-14); absent on macOS. */
const initialWindow = (() => {
  try {
    const w = JSON.parse(params.get("window") ?? "null") as { frame?: unknown } | null;
    return w && (w.frame === "custom" || w.frame === "opaque") ? w : undefined;
  } catch {
    return undefined;
  }
})();
const listen = (channel: string) => (listener: (...args: unknown[]) => void) => {
  const handler = (_e: unknown, ...args: unknown[]) => listener(...args);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};
/** An AI call whose failure arrives as data (D-438): thrown here as `code [retry-after=N] detail=<encoded words>`, the form the window reads. */
const aiCall = async (channel: string, ...args: unknown[]) => {
  const result = await ipcRenderer.invoke(channel, ...args);
  const failure = result && typeof result === "object" && "aiError" in result ? (result as { aiError: { code?: unknown; retryAfter?: unknown; detail?: unknown } }).aiError : undefined;
  if (!failure) return result;
  const code = typeof failure.code === "string" ? failure.code : "provider-error";
  const wait = typeof failure.retryAfter === "number" ? ` retry-after=${failure.retryAfter}` : "";
  const detail = typeof failure.detail === "string" && failure.detail ? ` detail=${encodeURIComponent(failure.detail)}` : "";
  throw new Error(`${code}${wait}${detail}`);
};
const privacyListeners = new Set<() => void>();
const privacyFilters = new Set<(roots: readonly string[]) => void>();
ipcRenderer.on("privacy:cleared", (_event, id: string) => {
  for (const listener of privacyListeners) listener();
  spellTarget = undefined;
  ipcRenderer.send("privacy:ack", id);
});
ipcRenderer.on("privacy:filtered", (_event, id: string, roots: string[]) => {
  for (const listener of privacyFilters) listener(roots);
  ipcRenderer.send("privacy:ack", id);
});
/** The latest compositing the main process sent (D-121), kept for the app, which listens only once it starts. */
let latestCompositing: unknown;
ipcRenderer.on("compositing:changed", (_e, c: unknown) => (latestCompositing = c));

/**
 * The pointer near the window's edges (Windows and Linux: the click-through margin, D-104) or near
 * the title bar band (macOS: the system's drag region hides the pointer from the page, D-106), and
 * leaving the page. The shell reads where the pointer is itself, so the report carries nothing, and
 * nothing is sent while the pointer is still or elsewhere (PRF-04): at most one report a frame while
 * it moves in that zone, and one more as it leaves it. While the window lets clicks through (the
 * shell says so, `window:passthrough`), every move the system forwards is reported, so the window
 * takes the mouse again wherever the pointer comes back (D-150).
 */
const pointerZone = parsePointerZone(params.get("pointer"));
if (pointerZone) {
  let near = false;
  let passthrough = false;
  ipcRenderer.on("window:passthrough", (_e, on: unknown) => (passthrough = on === true));
  let queued = false;
  const report = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      ipcRenderer.send("window:pointer");
    });
  };
  // Mouse events, which Windows forwards to a window that ignores the mouse.
  addEventListener("mousemove", (e) => {
    const move = pointerMove(pointerZone, near, passthrough, e.clientX, e.clientY, innerWidth, innerHeight);
    near = move.near;
    if (move.report) report();
  }, { capture: true, passive: true });
  addEventListener("mouseout", (e) => {
    if (e.relatedTarget) return;
    near = false;
    report();
  }, { capture: true, passive: true });
}

/**
 * The word under a right-click in the note (D-193), for the shell's spelling menu on Windows, where
 * Electron reports no misspelled word itself. The shell asks for it as the menu opens, and a chosen
 * suggestion replaces it as typed text, so the editor takes it like any typing (and undoes it).
 */
let spellTarget: { node: Text; start: number; end: number; word: string } | undefined;
if (platform === "windows" && typeof document !== "undefined") addEventListener("contextmenu", (e) => {
  spellTarget = undefined;
  const r = document.caretRangeFromPoint(e.clientX, e.clientY);
  const node = r?.startContainer;
  if (!r || !node || node.nodeType !== Node.TEXT_NODE || !node.parentElement?.isContentEditable) return;
  const w = wordAround((node as Text).data, r.startOffset);
  if (!w) return;
  const range = document.createRange();
  range.setStart(node, w.start);
  range.setEnd(node, w.end);
  const b = range.getBoundingClientRect();
  if (e.clientX < b.left - 1 || e.clientX > b.right + 1 || e.clientY < b.top - 1 || e.clientY > b.bottom + 1) return;
  spellTarget = { node: node as Text, ...w };
}, { capture: true, passive: true });
ipcRenderer.on("spelling:target", () => ipcRenderer.send("spelling:target", spellTarget?.word ?? ""));
ipcRenderer.on("spelling:replace", (_e, word: unknown, replacement: unknown) => {
  const t = spellTarget;
  spellTarget = undefined;
  if (!t || typeof replacement !== "string" || word !== t.word || !t.node.isConnected || t.node.data.slice(t.start, t.end) !== t.word) return;
  const range = document.createRange();
  range.setStart(t.node, t.start);
  range.setEnd(t.node, t.end);
  const selection = getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  document.execCommand("insertText", false, replacement);
});

contextBridge.exposeInMainWorld("focusNotes", {
  platform,
  canCache: () => ipcRenderer.invoke("privacy:cache"),
  onPrivacyCleared: (listener: () => void) => { privacyListeners.add(listener); return () => privacyListeners.delete(listener); },
  onPrivacyResumed: listen("privacy:resumed"),
  removedRoots: () => ipcRenderer.invoke("privacy:removedRoots"),
  onPrivacyFiltered: (listener: (roots: readonly string[]) => void) => { privacyFilters.add(listener); return () => privacyFilters.delete(listener); },
  readImage: (note: string, src: string) => ipcRenderer.invoke("image:read", note, src),
  copyImage: (note: string, src: string, alt: string, caption: string) => ipcRenderer.invoke("image:copy", note, src, alt, caption),
  saveImage: (note: string, src: string) => ipcRenderer.invoke("image:save", note, src),
  createImageCopy: (note: string, src: string, data: string, expected: string) => ipcRenderer.invoke("image:createCopy", note, src, data, expected),
  importImages: (note: string, inputs?: readonly { data: string }[], replace?: boolean) => ipcRenderer.invoke("image:import", note, inputs, replace),
  finishImageImport: (batch: string, keep: boolean) => ipcRenderer.invoke("image:finishImport", batch, keep),
  // GPU or software compositing (D-121): the main process reads it, and tells of changes after a GPU crash.
  compositing: {
    initial: params.get("compositing") === "software" ? "software" : "gpu",
    onChange: (listener: (...args: unknown[]) => void) => {
      if (latestCompositing !== undefined) listener(latestCompositing);
      return listen("compositing:changed")(listener);
    },
  },
  // Off only when the main process says so: end-to-end tests (PRF-10).
  warmUp: params.get("warmup") !== "0",
  readNote: async (path: string, acknowledge = true): Promise<string> => {
    const text: string | null = await ipcRenderer.invoke("note:read", path, acknowledge);
    if (text === null) throw new Error("note:missing");
    return text;
  },
  readNoteIfExists: (path: string): Promise<string | null> => ipcRenderer.invoke("note:read", path),
  readNotes: (paths: readonly string[]) => ipcRenderer.invoke("notes:read", paths),
  writeNote: (path: string, content: string, expected?: string) => ipcRenderer.invoke("note:write", path, content, expected),
  chooseNote: () => ipcRenderer.invoke("note:choose"),
  projects: {
    local: params.get("localNotes") === "1",
    localNote: () => ipcRenderer.invoke("projects:localNote"),
    importLocal: (path: string, folder: string, request?: string) => ipcRenderer.invoke("projects:importLocal", path, folder, request),
    upload: () => ipcRenderer.invoke("projects:upload"),
    edited: (path: string) => ipcRenderer.invoke("projects:edited", path),
    pin: (folder: string, path?: string) => ipcRenderer.invoke("projects:pin", folder, path),
    reveal: (folder: string) => ipcRenderer.invoke("projects:reveal", folder),
    stats: (folder: string) => ipcRenderer.invoke("projects:stats", folder),
    openRepo: (folder: string) => ipcRenderer.invoke("projects:openRepo", folder),
    openFile: () => ipcRenderer.invoke("projects:openFile"),
    saveAsMarkdown: (path: string, text: string) => ipcRenderer.invoke("note:saveAsMarkdown", path, text),
    onFileError: listen("projects:fileError"),
    githubRepos: () => ipcRenderer.invoke("projects:githubRepos"),
    openGitHub: (owner: string, name: string, use?: string) => ipcRenderer.invoke("projects:openGitHub", owner, name, use),
    githubCopies: (owner: string, name: string) => ipcRenderer.invoke("projects:githubCopies", owner, name),
    lastNote: () => ipcRenderer.invoke("projects:lastNote"),
    recentNote: () => ipcRenderer.invoke("projects:recentNote"),
    opened: () => ipcRenderer.invoke("projects:opened"),
    rememberOpened: (paths: string[]) => ipcRenderer.invoke("projects:rememberOpened", paths),
    firstNote: (reason?: "history") => ipcRenderer.invoke("projects:firstNote", ...(reason ? [reason] : [])),
    position: (path: string) => ipcRenderer.invoke("projects:position", path),
    remember: (path: string, position?: { from: number; to: number; scroll: number }) => ipcRenderer.invoke("projects:remember", path, position),
    list: () => ipcRenderer.invoke("projects:list"),
    choose: () => ipcRenderer.invoke("projects:choose"),
    parent: () => ipcRenderer.invoke("projects:parent"),
    chooseParent: (parent: string) => ipcRenderer.invoke("projects:chooseParent", parent),
    check: (parent: string, name: string) => ipcRenderer.invoke("projects:check", parent, name),
    repoTaken: (name: string) => ipcRenderer.invoke("projects:repoTaken", name),
    create: (input: { parent: string; name: string; accent: string; logo: string; request?: string; github?: boolean; repo?: string }) => ipcRenderer.invoke("projects:create", input),
    continueCreate: (folder: string, request?: string) => ipcRenderer.invoke("projects:continueCreate", folder, request),
    pendingCreate: () => ipcRenderer.invoke("projects:pendingCreate"),
    cancelCreate: (request: string) => ipcRenderer.invoke("projects:cancelCreate", request),
    onCreateProgress: (listener: (progress: ProjectCreateProgress) => void) => {
      const handler = (_event: unknown, progress: ProjectCreateProgress) => listener(progress);
      ipcRenderer.on("projects:createProgress", handler);
      return () => ipcRenderer.removeListener("projects:createProgress", handler);
    },
    open: (folder: string, note?: string) => ipcRenderer.invoke("projects:open", folder, note),
    onNote: (listener: (path: string) => void) => {
      const handler = (_event: unknown, path: string) => listener(path);
      ipcRenderer.on("projects:note", handler);
      return () => ipcRenderer.removeListener("projects:note", handler);
    },
  },
  newNotePath: (near?: string) => ipcRenderer.invoke("note:newPath", near),
  toggleFullScreen: () => void ipcRenderer.invoke("window:fullScreen"),
  // The page's title is the print job's name, and Save as PDF's file name (D-230).
  preparePrintImages,
  print: async ({ title }: { title: string }) => {
    const before = document.title;
    if (title) document.title = title;
    try {
      await ipcRenderer.invoke("window:print");
    } finally {
      document.title = before;
    }
  },
  // Notes in windows of their own (DSK-06, D-179): this window's note, if it was opened for one.
  windows: {
    open: (path: string) => ipcRenderer.invoke("window:open", path),
    ...(params.get("note") ? { initialNote: params.get("note")! } : {}),
    ...(params.has("open") ? { initialOpen: true } : {}),
    secondary: params.has("note") || params.has("open"),
  },
  defaultNotePath: () => ipcRenderer.invoke("note:default"),
  loadAppState: () => ipcRenderer.invoke("state:load"),
  ...(params.get("startupNotice") === "file-open" ? { startupNotice: "file-open" } : params.get("startupNotice") === "preview-carry-over" ? { startupNotice: "preview-carry-over" } : {}),
  saveAppState: (state: unknown) => ipcRenderer.invoke("state:save", state),
  systemScheme: () => (darkQuery?.matches ? "dark" : "light"),
  onSystemSchemeChange: (listener: (s: "light" | "dark") => void) => {
    const handler = (_e: unknown, s: "light" | "dark") => listener(s);
    ipcRenderer.on("scheme:changed", handler);
    return () => ipcRenderer.removeListener("scheme:changed", handler);
  },
  markReady: () => ipcRenderer.send("app:ready"),
  // Links in notes open in the default browser; the main process checks the address again (EDT-13).
  openLink: (url: string) => ipcRenderer.send("link:open", url),
  copyText: (text: string) => ipcRenderer.invoke("clipboard:write", text),
  // Custom themes (THM-04, D-173): the workspace's theme files, read only.
  themes: { list: () => ipcRenderer.invoke("themes:list"), save: (file: string, text: string) => ipcRenderer.invoke("themes:save", file, text), remove: (file: string) => ipcRenderer.invoke("themes:remove", file), reveal: (file: string) => ipcRenderer.invoke("themes:reveal", file) },
  // The workspace (WP-2.3): its tree, its format, renames that follow titles, and outside changes.
  workspace: {
    info: () => ipcRenderer.invoke("workspace:info"),
    reveal: () => ipcRenderer.invoke("workspace:reveal"),
    revealItem: (path: string) => ipcRenderer.invoke("workspace:revealItem", path),
    openFolder: (path: string) => ipcRenderer.invoke("workspace:openFolder", path),
    copyItems: (paths: string[]) => ipcRenderer.invoke("workspace:copyItems", paths),
    scan: () => ipcRenderer.invoke("workspace:scan"),
    writeFormat: (text: string) => ipcRenderer.invoke("workspace:writeFormat", text),
    renameNote: (from: string, to: string) => ipcRenderer.invoke("workspace:rename", from, to),
    apply: (ops: unknown[]) => ipcRenderer.invoke("workspace:apply", ops),
    // Import notes (FRE-10): the main process shows the open dialog and reads the bundle itself.
    chooseBundle: () => ipcRenderer.invoke("bundle:choose"),
    importBundle: (id: string, to: "private" | "public") => ipcRenderer.invoke("bundle:import", id, to),
    // Import files (FIL-15): the main process shows the open dialog and reads the files.
    chooseImport: () => ipcRenderer.invoke("import:choose"),
    readImport: (id: string) => ipcRenderer.invoke("import:read", id),
    // Recently deleted (FIL-10): found from Git history, put back by the main process.
    deleted: () => ipcRenderer.invoke("history:deleted"),
    restore: (ids: string[], folder?: string) => ipcRenderer.invoke("history:restore", ids, folder),
    readDeleted: (id: string) => ipcRenderer.invoke("history:readDeleted", id),
    // Note history (FIL-13): a note's versions and their text, read from Git by the main process.
    versions: (path: string, page?: { from?: { commit: string; file: string }; limit: number }) => ipcRenderer.invoke("history:versions", path, page),
    version: (path: string, commit: string, file: string) => ipcRenderer.invoke("history:version", path, commit, file),
    // Remove this workspace from this computer (FRE-07): the main process checks everything is on GitHub, twice.
    removal: () => ipcRenderer.invoke("workspace:removal"),
    remove: () => ipcRenderer.invoke("workspace:remove"),
    // Delete project (PRJ-23, D-413): identity and verified remote-gone receipts stay in the main process.
    deletion: () => ipcRenderer.invoke("workspace:deletion"),
    repoStatus: (repo: string) => ipcRenderer.invoke("workspace:repoStatus", repo),
    cancelDelete: () => ipcRenderer.invoke("workspace:cancelDelete"),
    openRepoSettings: (repo: string) => ipcRenderer.invoke("workspace:openRepoSettings", repo),
    exportUnsynced: () => ipcRenderer.invoke("workspace:exportUnsynced"),
    deleteLocal: (opts: { keepPrivate: boolean; scope?: "both" | "public" | "private" }) => ipcRenderer.invoke("workspace:deleteLocal", opts),
    onChange: (listener: (changes: unknown[]) => void) => {
      const handler = (_e: unknown, changes: unknown[]) => listener(changes);
      ipcRenderer.on("workspace:changed", handler);
      return () => ipcRenderer.removeListener("workspace:changed", handler);
    },
  },
  // Crash recovery (QLT-06): unsaved text kept under its draft, what the last session left, and
  // Files → Recovered. The shell writes nothing to the workspace for any of it.
  recovery: {
    keep: (draft: string, seq: number, path: string, text: string) => ipcRenderer.invoke("recovery:keep", draft, seq, path, text),
    saved: (draft: string, seq: number) => ipcRenderer.invoke("recovery:saved", draft, seq),
    discard: (draft: string) => ipcRenderer.invoke("recovery:discard", draft),
    found: () => ipcRenderer.invoke("recovery:found"),
    recovered: () => ipcRenderer.invoke("recovery:recovered"),
    text: (id: string) => ipcRenderer.invoke("recovery:text", id),
    remove: (id: string) => ipcRenderer.invoke("recovery:remove", id),
    count: () => ipcRenderer.invoke("recovery:count"),
  },
  // Synced settings in the private repository (PRV-03): the main process checks what it writes.
  settings: {
    load: () => ipcRenderer.invoke("settings:load"),
    save: (text: string) => ipcRenderer.invoke("settings:save", text),
    remove: () => ipcRenderer.invoke("settings:remove"),
  },
  // Share audiences (WP-5.3, D-134): changes as data; the main process makes the secrets and writes access.json.
  access: {
    people: {
      load: () => ipcRenderer.invoke("sharing:people"),
      invite: (repository: string, login: string, role: string) => ipcRenderer.invoke("sharing:invite", repository, login, role),
      cancel: (repository: string, id: number) => ipcRenderer.invoke("sharing:cancelInvite", repository, id),
      dismiss: (repository: string, login: string) => ipcRenderer.invoke("sharing:dismissInvite", repository, login),
      manage: (repository: string) => ipcRenderer.invoke("sharing:managePeople", repository),
      onStep: (listener: (step: string) => void) => {
        const handler = (_event: unknown, step: unknown) => { if (typeof step === "string") listener(step); };
        ipcRenderer.on("sharing:inviteStep", handler);
        return () => ipcRenderer.removeListener("sharing:inviteStep", handler);
      },
    },
    load: () => ipcRenderer.invoke("access:load"),
    apply: (change: unknown) => ipcRenderer.invoke("access:apply", change),
    redeploy: () => ipcRenderer.invoke("access:redeploy"),
    // D-428/D-429: rebuilds the one public site from the current records, so what's no longer shared or published leaves it.
    takeDown: () => ipcRenderer.invoke("sharing:takeDown"),
    // D-430: the website's look, and a change that rebuilds the site with it.
    siteAppearance: () => ipcRenderer.invoke("sharing:appearance"),
    setSiteAppearance: (look: unknown) => ipcRenderer.invoke("sharing:appearanceSet", look),
    reveal: (id: string) => ipcRenderer.invoke("access:reveal", id),
    prepareWords: (previousId?: string) => ipcRenderer.invoke("access:words", previousId),
    ready: (id: string) => ipcRenderer.invoke("access:ready", id),
    cancelReady: (id: string) => ipcRenderer.invoke("access:cancelReady", id),
    systemShare: (id: string, invite: unknown) => ipcRenderer.invoke("access:systemShare", id, invite),
    setTemplate: (template: string | null) => ipcRenderer.invoke("access:template", template),
    setItemTemplate: (template: string | null) => ipcRenderer.invoke("access:itemTemplate", template),
    setup: {
      describe: () => ipcRenderer.invoke("sharing:setupPreview"),
      enable: (name: string) => ipcRenderer.invoke("sharing:setupEnable", name),
      disable: () => ipcRenderer.invoke("sharing:setupDisable"),
      oldSite: () => ipcRenderer.invoke("sharing:oldSite"),
      openOldSite: () => ipcRenderer.invoke("sharing:oldSiteOpen"),
      checkOldSite: () => ipcRenderer.invoke("sharing:oldSiteCheck"),
      onStep: (listener: (step: SharingSetupStep) => void) => {
        const handler = (_event: unknown, step: SharingSetupStep) => listener(step);
        ipcRenderer.on("sharing:setupStep", handler);
        return () => ipcRenderer.removeListener("sharing:setupStep", handler);
      },
    },
    copy: (id: string, what: string, invite?: unknown, options?: unknown) => ipcRenderer.invoke("access:copy", id, what, invite, options),
  },
  // Publish and Unpublish (G3): the main process stages, seals, leak-checks, pushes and waits for the exact deploy.
  publishing: {
    published: () => ipcRenderer.invoke("sharing:published"),
    publish: (selection: unknown) => ipcRenderer.invoke("sharing:publish", selection),
    unpublish: (paths: unknown) => ipcRenderer.invoke("sharing:unpublish", paths),
    onStep: (listener: (step: string) => void) => {
      const handler = (_event: unknown, step: unknown) => { if (typeof step === "string") listener(step); };
      // The site build's own phases (seal, push, deploy, slow) come on the setup channel (D-427).
      ipcRenderer.on("sharing:publishStep", handler);
      ipcRenderer.on("sharing:setupStep", handler);
      return () => { ipcRenderer.removeListener("sharing:publishStep", handler); ipcRenderer.removeListener("sharing:setupStep", handler); };
    },
    onLive: (listener: (event: { build: string; live: boolean }) => void) => {
      const handler = (_event: unknown, value: unknown) => {
        const v = value as { build?: unknown; live?: unknown } | null;
        if (v && typeof v.build === "string" && typeof v.live === "boolean") listener({ build: v.build, live: v.live });
      };
      ipcRenderer.on("sharing:publishLive", handler);
      return () => ipcRenderer.removeListener("sharing:publishLive", handler);
    },
    followRetry: () => ipcRenderer.invoke("sharing:followRetry"),
    // D-436: published files' live checks on GitHub Pages.
    liveStatus: () => ipcRenderer.invoke("sharing:liveStatus"),
    liveRetry: (root: string, path: string) => ipcRenderer.invoke("sharing:liveRetry", root, path),
    liveOpenGitHub: () => ipcRenderer.invoke("sharing:liveGitHub"),
    onLiveStatus: (listener: (entries: unknown[]) => void) => {
      const handler = (_event: unknown, value: unknown) => { if (Array.isArray(value)) listener(value); };
      ipcRenderer.on("sharing:liveStatus", handler);
      return () => ipcRenderer.removeListener("sharing:liveStatus", handler);
    },
    sharesRetry: () => ipcRenderer.invoke("sharing:sharesRetry"),
    onSharesUpdated: (listener: (event: { status: string; problem?: string }) => void) => {
      const handler = (_event: unknown, value: unknown) => {
        const v = value as { status?: unknown; problem?: unknown } | null;
        if (v && typeof v.status === "string") listener({ status: v.status, ...(typeof v.problem === "string" ? { problem: v.problem } : {}) });
      };
      ipcRenderer.on("sharing:sharesUpdated", handler);
      return () => ipcRenderer.removeListener("sharing:sharesUpdated", handler);
    },
    onRenameFollowed: (listener: (event: { paths: string[]; status: string; build?: string; problem?: string }) => void) => {
      const handler = (_event: unknown, value: unknown) => {
        const v = value as { paths?: unknown; status?: unknown; build?: unknown; problem?: unknown } | null;
        if (!v || !Array.isArray(v.paths) || v.paths.some(p => typeof p !== "string") || typeof v.status !== "string") return;
        listener({ paths: v.paths as string[], status: v.status, ...(typeof v.build === "string" ? { build: v.build } : {}), ...(typeof v.problem === "string" ? { problem: v.problem } : {}) });
      };
      ipcRenderer.on("sharing:renameFollowed", handler);
      return () => ipcRenderer.removeListener("sharing:renameFollowed", handler);
    },
  },
  // Local diagnostics (QLT-04, D-140): the main process builds and redacts the report; the window sends only its timings.
  diagnostics: {
    preview: () => ipcRenderer.invoke("diagnostics:preview"),
    copy: (timings: unknown) => ipcRenderer.invoke("diagnostics:copy", timings),
    save: (timings: unknown) => ipcRenderer.invoke("diagnostics:save", timings),
  },
  // Send feedback (QLT-07, D-203): main posts to the project's fixed repository with the token it keeps; the window gets a number or a problem code.
  // AI Rewrite: main keeps the key and makes the request; the key goes in once and never comes back.
  ai: {
    settings: () => ipcRenderer.invoke("ai:settings"),
    save: (input: unknown) => ipcRenderer.invoke("ai:save", input),
    saveDetail: (input: unknown) => ipcRenderer.invoke("ai:saveDetail", input),
    saveKey: (input: unknown) => aiCall("ai:saveKey", input),
    remove: (id: string) => ipcRenderer.invoke("ai:remove", id),
    writer: (id: string) => ipcRenderer.invoke("ai:writer", id),
    test: (id: string) => aiCall("ai:test", id),
    discover: (input?: { id: string }) => ipcRenderer.invoke("ai:discover", input),
    discoverCancel: (id: string) => ipcRenderer.invoke("ai:discoverCancel", id),
    onDiscoverEvent: (listener: (event: unknown) => void) => {
      const on = (_e: unknown, event: unknown) => listener(event);
      ipcRenderer.on("ai:discoverEvent", on);
      return () => { ipcRenderer.removeListener("ai:discoverEvent", on); };
    },
    models: (input: unknown) => aiCall("ai:models", input),
    rewriteStart: (id: string, input: unknown) => ipcRenderer.invoke("ai:rewriteStart", id, input),
    captionSettings: () => ipcRenderer.invoke("ai:captionSettings"),
    captionStart: (id: string, input: unknown) => ipcRenderer.invoke("ai:captionStart", id, input),
    captionCancel: (id: string) => ipcRenderer.invoke("ai:captionCancel", id),
    onCaptionEvent: (listener: (event: unknown) => void) => {
      const on = (_event: Electron.IpcRendererEvent, data: unknown) => listener(data);
      ipcRenderer.on("ai:captionEvent", on);
      return () => { ipcRenderer.removeListener("ai:captionEvent", on); };
    },
    rewriteCancel: (id: string) => ipcRenderer.invoke("ai:rewriteCancel", id),
    onRewriteEvent: (listener: (event: unknown) => void) => {
      const on = (_e: unknown, event: unknown) => listener(event);
      ipcRenderer.on("ai:rewriteEvent", on);
      return () => { ipcRenderer.removeListener("ai:rewriteEvent", on); };
    },
  },
  feedback: {
    preview: (timings: unknown) => ipcRenderer.invoke("feedback:preview", timings),
    send: (input: unknown) => ipcRenderer.invoke("feedback:send", input),
    continue: (input: unknown) => ipcRenderer.invoke("feedback:continue", input),
  },
  // Save and sync with the user's own Git (WP-3.3): intent-level only, never a Git command.
  // keybindings.json (D-170): the main process reads, makes, and resets it, and says when it changed.
  keybindings: {
    load: () => ipcRenderer.invoke("keybindings:load"),
    edit: () => ipcRenderer.invoke("keybindings:edit"),
    reset: () => ipcRenderer.invoke("keybindings:reset"),
    onChange: (listener: () => void) => {
      const handler = () => listener();
      ipcRenderer.on("keybindings:changed", handler);
      return () => ipcRenderer.removeListener("keybindings:changed", handler);
    },
  },
  // Settings → Agents (D-166): the main process reads and writes agents.json; the window asks by name.
  agents: {
    load: () => ipcRenderer.invoke("agents:load"),
    setSwitches: (s: unknown) => ipcRenderer.invoke("agents:set", s),
    undo: (repo: string, commit: string) => ipcRenderer.invoke("agents:undo", repo, commit),
    installCli: () => ipcRenderer.invoke("agents:installCli"),
  },
  // Read-only deep links (D-165): the main process checks and resolves them; the window only takes them.
  deepLinks: {
    take: () => ipcRenderer.invoke("deeplink:take"),
    onArrive: (listener: () => void) => {
      const handler = () => listener();
      ipcRenderer.on("deeplink:arrived", handler);
      return () => ipcRenderer.removeListener("deeplink:arrived", handler);
    },
  },
  sync: {
    now: (reason: "save" | "switch") => ipcRenderer.invoke("sync:now", reason),
    status: () => ipcRenderer.invoke("sync:status"),
    // The conflict resolver (FIL-12): both versions, and the choices; the main process checks them.
    conflicts: () => ipcRenderer.invoke("sync:conflicts"),
    resolve: (choices: unknown[]) => ipcRenderer.invoke("sync:resolve", choices),
    // New notes without a private repository (D-158): held until the writer answers; the main process checks the answer.
    held: () => ipcRenderer.invoke("held:list"),
    answerHeld: (path: string, choice: "public" | "local") => ipcRenderer.invoke("held:answer", path, choice),
    // Backup by repository (FIL-14, D-191): the main process checks which repository.
    repos: () => ipcRenderer.invoke("sync:repos"),
    backupRepo: (repo: "private" | "public") => ipcRenderer.invoke("sync:backupRepo", repo),
    onStatus: (listener: (report: unknown) => void) => {
      const handler = (_e: unknown, report: unknown) => listener(report);
      ipcRenderer.on("sync:status", handler);
      return () => ipcRenderer.removeListener("sync:status", handler);
    },
  },
  // Account and sync recovery alert while writing carries on (FRE-13, G5.4, D-213).
  syncAlert: {
    status: () => ipcRenderer.invoke("syncAlert:status"),
    act: (action: "sync" | "restore" | "removeRemote" | "retry") => ipcRenderer.invoke("syncAlert:act", action),
    onStatus: (listener: (report: unknown) => void) => {
      const handler = (_e: unknown, report: unknown) => listener(report);
      ipcRenderer.on("syncAlert:status", handler);
      return () => ipcRenderer.removeListener("syncAlert:status", handler);
    },
  },
  // Set up my instance (WP-3.1, FRE-08): intent-level steps; the passphrase is passed only to run the vault step.
  setup: {
    status: () => ipcRenderer.invoke("setup:status"),
    cancel: () => ipcRenderer.invoke("setup:cancel"),
    start: (options: unknown, passphrase?: string) => ipcRenderer.invoke("setup:start", options, passphrase),
    retry: (step: string, passphrase?: string) => ipcRenderer.invoke("setup:retry", step, passphrase),
    reset: () => ipcRenderer.invoke("setup:reset"),
    useFolder: (how: string) => ipcRenderer.invoke("setup:useFolder", how),
    passphraseStrength: (passphrase: string) => ipcRenderer.invoke("setup:strength", passphrase),
    onReport: (listener: (report: unknown) => void) => {
      const handler = (_e: unknown, report: unknown) => listener(report);
      ipcRenderer.on("setup:report", handler);
      return () => ipcRenderer.removeListener("setup:report", handler);
    },
  },
  // The first run (WP-3.2): intent-level only. A pasted token goes to the main process once, which gives it to Git's helper.
  firstRun: {
    git: () => ipcRenderer.invoke("firstRun:git"),
    account: () => ipcRenderer.invoke("firstRun:account"),
    retryCleanup: () => ipcRenderer.invoke("privacy:retry"),
    useExisting: () => ipcRenderer.invoke("firstRun:useExisting"),
    signIn: (device: boolean) => ipcRenderer.invoke("firstRun:signIn", device),
    cancelSignIn: () => ipcRenderer.invoke("firstRun:cancelSignIn"),
    onSignIn: (listener: (p: unknown) => void) => {
      const handler = (_e: unknown, p: unknown) => listener(p);
      ipcRenderer.on("firstRun:signIn", handler);
      return () => ipcRenderer.removeListener("firstRun:signIn", handler);
    },
    onProgress: (listener: (p: unknown) => void) => {
      const handler = (_e: unknown, p: unknown) => listener(p);
      ipcRenderer.on("firstRun:progress", handler);
      return () => ipcRenderer.removeListener("firstRun:progress", handler);
    },
    useToken: (token: string) => ipcRenderer.invoke("firstRun:useToken", token),
    signOut: (options?: { git?: boolean }) => ipcRenderer.invoke("firstRun:signOut", { git: options?.git !== false }),
    // Switch account (FRE-07): the main process takes the credential out of Git's helper, and puts it back if no one signs in.
    beginSwitch: () => ipcRenderer.invoke("firstRun:beginSwitch"),
    endSwitch: () => ipcRenderer.invoke("firstRun:endSwitch"),
    identity: () => ipcRenderer.invoke("firstRun:identity"),
    setIdentity: (identity: unknown, scope: string) => ipcRenderer.invoke("firstRun:setIdentity", identity, scope),
    repositories: () => ipcRenderer.invoke("firstRun:repositories"),
    folder: (instance?: string) => ipcRenderer.invoke("firstRun:folder", instance),
    chooseFolder: () => ipcRenderer.invoke("firstRun:chooseFolder"),
    clone: (owner: string, name: string, where?: string) => ipcRenderer.invoke("firstRun:clone", owner, name, where),
    copies: (owner: string, name: string) => ipcRenderer.invoke("firstRun:copies", owner, name),
    useCopy: (folder: string) => ipcRenderer.invoke("firstRun:useCopy", folder),
    cancelClone: () => ipcRenderer.invoke("firstRun:cancelClone"),
    resumeClone: () => ipcRenderer.invoke("firstRun:resumeClone"),
    openFolder: () => ipcRenderer.invoke("firstRun:openFolder"),
    openWorkspace: () => ipcRenderer.invoke("firstRun:openWorkspace"),
    openPage: (page: string) => ipcRenderer.send("firstRun:openPage", page),
  },
  // The notes folder is missing (WP-5.14, D-212): intent-level only, the main process keeps every path.
  recover: {
    status: () => ipcRenderer.invoke("recover:status"),
    account: () => ipcRenderer.invoke("recover:account"),
    download: () => ipcRenderer.invoke("recover:download"),
    useFound: () => ipcRenderer.invoke("recover:useFound"),
    find: () => ipcRenderer.invoke("recover:find"),
    useChosen: () => ipcRenderer.invoke("recover:useChosen"),
    emptyPlace: () => ipcRenderer.invoke("recover:emptyPlace"),
    choosePlace: () => ipcRenderer.invoke("recover:choosePlace"),
    createEmpty: (name: string) => ipcRenderer.invoke("recover:createEmpty", name),
    onFound: listen("recover:found"),
    onProgress: listen("recover:progress"),
  },
  setWindowScheme: (s: "light" | "dark", canvas?: string, accent?: string, appearance?: string) => ipcRenderer.send("window:scheme", s, canvas, accent, appearance),
  // DSK-09, D-148: the page's first themed frame is drawn (the window shows then), and the workspace
  // changed, so the app starts again in place, never by reloading the page.
  firstFrame: () => ipcRenderer.send("window:firstFrame"),
  onWorkspaceSwitched: listen("workspace:switched"),
  // The window the app draws and manages on Windows and Linux (DSK-03, DSK-08): intent-level only.
  window: initialWindow
    ? {
        initial: initialWindow,
        state: () => ipcRenderer.invoke("window:state"),
        onState: listen("window:state"),
        onMenu: listen("window:menu"),
        minimize: () => ipcRenderer.send("window:minimize"),
        maximize: () => ipcRenderer.send("window:maximize"),
        restore: () => ipcRenderer.send("window:restore"),
    toggleVertical: () => ipcRenderer.send("window:vertical"),
        close: () => ipcRenderer.send("window:close"),
        snap: (zone: string) => ipcRenderer.send("window:snap", zone),
        drag: (phase: string, kind: string, x: number, y: number, shift: boolean) => ipcRenderer.send("window:drag", phase, kind, x, y, shift),
        keyboard: (mode: string) => ipcRenderer.send("window:keyboard", mode),
        key: (key: string, fine: boolean) => ipcRenderer.send("window:key", key, fine),
      }
    : undefined,
  // macOS's native window (DSK-02, DSK-05): the menu bar the renderer builds from its commands, and the traffic lights.
  nativeWindow: platform === "macos"
    ? {
        setMenu: (model: unknown) => ipcRenderer.send("menu:set", model),
        onMenuCommand: listen("menu:run"),
        revealControls: (show: boolean) => ipcRenderer.send("window:reveal", show === true),
      }
    : undefined,
  // The right-click menu in text, drawn by the app on Windows and Linux (D-204, EDT-14); macOS shows the system's.
  // Undo and Redo from either menu come back as the editor's own commands.
  textMenu: {
    drawn: platform !== "macos",
    onOpen: listen("textMenu:open"),
    choose: (id: number, item: string) => ipcRenderer.send("textMenu:choose", id, item),
    closed: (id: number) => ipcRenderer.send("textMenu:closed", id),
    onRun: listen("textMenu:run"),
  },
  onFlushRequest: (listener: () => Promise<boolean>) => {
    ipcRenderer.on("app:flush", () => {
      void listener()
        .catch(() => false)
        .then((ok) => ipcRenderer.send("app:flushed", ok));
    });
  },
});
