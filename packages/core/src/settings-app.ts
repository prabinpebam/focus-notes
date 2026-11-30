/**
 * Settings (IA-VIEW-SETTINGS) on the desktop: a dialog whose categories are a list on the left. As
 * built it has Account, Workspace (FRE-07, PRV-02), and Appearance (a summary that opens the theme
 * manager, the interface size, and Sync appearance, DD-SET-02); the other categories join with the
 * work packages that build them (Agents, Sharing). Changes apply at
 * once (DD-SET-01). The shell does the work: Git's helpers for the account (`bridge.firstRun`), Git
 * for the workspace (`bridge.workspace.removal` and `remove`); signing in again, switching account,
 * and Run setup again show the first run's card (first-run-app.ts).
 */
import type { AppStateFile, CleanupIssue, PlatformBridge, RemovalCheck } from "./bridge.ts";
import type { CommandRegistry } from "./commands.ts";
import type { AccountStatus } from "./first-run.ts";
import type { AccountState } from "./first-run-app.ts";
import { RECENT_STATE_KEYS } from "./inventory.ts";
import type { MessageCatalog } from "./messages.ts";
import type { Store } from "./store.ts";
import type { SyncState } from "./sync-app.ts";
import type { ViewModelRegistry } from "./view-models.ts";
import type { TaskTracker, TaskView, CommitView } from "./tasks.ts";
import { UI_SCALES, themeById } from "./themes.ts";
import { customOf } from "./theme-manager-app.ts";
import { DIAGNOSTICS_IDLE, registerDiagnostics, type DiagnosticsState } from "./diagnostics-app.ts";
import { sharingAvailable, type ShareManageState } from "./share-manage.ts";

/** Settings' categories, in order, as built so far. Where the project is kept is part of Project: one concept (owner, 5 November). A standalone file's window shows This file instead. */
// Sharing only where the shell keeps access.json (the desktop, WP-5.3); About only where it builds diagnostics (WP-5.7).
export const SETTINGS_SECTIONS = ["account", "project", "file", "sharing", "agents", "ai", "appearance", "keyboard", "about"] as const;
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export interface SettingsState {
  open: boolean;
  section: SettingsSection;
  /** The account as the shell found it when Settings opened, or after a change. */
  account?: AccountStatus;
  checking: boolean;
  /** Sign out of GitHub?, and whether Git's sign-in goes too (FRE-07). */
  signOut: { open: boolean; git: boolean; busy: boolean; drafts?: number; cleanupPending?: string[]; cleanupIssues?: CleanupIssue[] };
  /** Remove this workspace from this computer (FRE-07, PRV-02). */
  remove: { open: boolean; busy: boolean; check?: RemovalCheck; drafts?: number; /** The pressed control while busy (D-356). */ pending?: "remove" | "cleanup" | "sync" };
  /** About's diagnostics: the report's preview (QLT-04). */
  diagnostics: DiagnosticsState;
  /** What takes focus when Settings opens: its categories, or Send feedback when that dialog closes back to it (D-203). */
  focus?: "feedback";
}
export const SETTINGS_CLOSED: SettingsState = {
  open: false, section: "account", checking: false,
  signOut: { open: false, git: true, busy: false },
  remove: { open: false, busy: false },
  diagnostics: DIAGNOSTICS_IDLE,
};

interface S {
  note: { path?: string };
  ui: { settings: SettingsState; toolbarOpen: boolean; share: ShareManageState; files?: { label: "words" | "name" } };
  account: AccountState;
  sync: SyncState;
  workspace: { folder?: string; repo?: string };
  firstRun: { active: boolean };
  appearance: { mode: "system" | "light" | "dark"; lightTheme: string; darkTheme: string; fontSize: number; contentFont: string; uiScale: number; customThemes?: import("./custom-themes.ts").CustomTheme[] };
  settingsSync: "unavailable" | "off" | "on";
  tasks: TaskView[];
  commits: CommitView[];
}

interface Ctx<St extends S> {
  store: Store<St>;
  bridge: PlatformBridge;
  catalog: MessageCatalog;
  commands: CommandRegistry<St>;
  viewModels: ViewModelRegistry<St>;
  toast: (message: string, opts?: { tone?: "info" | "error" }) => unknown;
  persistAppState: (patch: Partial<AppStateFile>) => Promise<void>;
  /** The app state as last loaded or persisted, for putting it back if removing fails. */
  appState: () => AppStateFile;
  /** Writes pending edits. False if the note couldn't be saved. */
  flush: () => Promise<boolean>;
  /** Shows the first run's card again: Run setup again, the Connect step alone, or Your notes alone (D-124). */
  again: (scope: "setup" | "account" | "workspace", opts?: { other?: boolean }) => Promise<boolean>;
  /** Signing out and removing the workspace are named waits (PRF-13, D-149). */
  tracker?: TaskTracker;
  /** Prefetch on intent: Project is open, so opening another project from GitHub is likely (PRF-13). */
  prefetchRepos?: () => void;
}

export function registerSettings<St extends S>({ store, bridge, catalog, commands, viewModels, toast, persistAppState, appState, flush, again, tracker, prefetchRepos }: Ctx<St>) {

  const fr = bridge.firstRun;
  const ws = bridge.workspace;
  const state = () => store.state.ui.settings;
  const set = (patch: Partial<SettingsState>) => store.update((s) => ({ ...s, ui: { ...s.ui, settings: { ...s.ui.settings, ...patch } } }));
  const setSignOut = (patch: Partial<SettingsState["signOut"]>) => set({ signOut: { ...state().signOut, ...patch } });
  const setRemove = (patch: Partial<SettingsState["remove"]>) => set({ remove: { ...state().remove, ...patch } });
  /** Signing out and removing the workspace delete the crash drafts on this computer too: the confirm says how many (QLT-06, D-221). */
  const countDrafts = async (into: (patch: { drafts: number }) => void) => {
    const n = await bridge.recovery?.count().catch(() => 0);
    if (n) into({ drafts: n });
  };
  const setLogin = (login: string) => { if (store.state.account.login !== login) store.update((s) => ({ ...s, account: { login } })); };
  const available = () => Boolean(fr);
  const reg = <A extends Record<string, unknown> = Record<string, never>>(id: string, run: (a: A) => unknown, enabled?: (s: St) => boolean) =>
    commands.register<A>({ id, title: `command.${id}`, ...(enabled ? { enabled } : {}), run: async (a) => { await run(a); } });
  const value = (a: { value?: unknown }) => (typeof a.value === "string" ? a.value : "");

  /** Asks the shell where the account stands (Git's helper, checked with the API). */
  const checkAccount = async () => {
    if (!fr) return;
    set({ checking: true });
    const a = await fr.account().catch(() => undefined);
    set({ checking: false, ...(a ? { account: a } : {}) });
    if (a?.cleanupPending?.length) setSignOut({ open: true, cleanupPending: a.cleanupPending, cleanupIssues: a.cleanupIssues });
    // The pill says what Settings found, in any folder, not only a Git one (DEF-33, FRE-13).
    if (a && (a.account || !a.problem)) setLogin(a.account && !a.signedOut ? a.account.login : "");
  };

  // ---- the dialog ----
  commands.register({
    id: "settings.open", title: "command.settings.open", icon: "settings",
    shortcut: { default: "Mod+," }, layer: "basic", group: "app",
    // Where there's no account to manage (the browser), it isn't in the cheat sheet either.
    ...(fr ? {} : { planned: true }),
    enabled: available,
    disabledReason: "command.settings.open.reason",
    run: async (args?: { focus?: "feedback" }) => {
      const focus = args?.focus === "feedback" ? "feedback" as const : undefined;
      store.update((s) => ({ ...s, ui: { ...s.ui, toolbarOpen: false, settings: { ...s.ui.settings, open: true, focus, section: sections().includes(s.ui.settings.section) ? s.ui.settings.section : "account" } } }));
      await checkAccount();
    },
  });
  reg<{ open: boolean }>("settings.setOpen", ({ open }) => { if (!open) set({ open: false }); });
  // Item sharing starts at the note, never at a recipient or visibility interstitial.
  commands.register({
    id: "note.share", title: "command.note.share", icon: "share",
    // Every note, private or published (D-424): the dialog guides when a prerequisite is missing.
    enabled: (s) => Boolean(bridge.access && s.note.path),
    disabledReason: "command.note.share.reason",
    run: async () => {
      await commands.run("share.item.open");
    },
  });
  // A standalone file's window (bridge.projects.local) has This file instead of Project, and nothing a project shares.
  const standalone = () => Boolean(bridge.projects?.local);
  const sections = () => SETTINGS_SECTIONS.filter((id) => (standalone() ? !["project", "sharing", "agents"].includes(id) : id !== "file") && (id !== "sharing" || bridge.access) && (id !== "agents" || bridge.agents) && (id !== "keyboard" || bridge.keybindings) && (id !== "about" || bridge.diagnostics));
  reg<{ value: string }>("settings.setSection", async (a) => {
    const v = value(a);
    if (!sections().includes(v as SettingsSection)) return;
    set({ section: v as SettingsSection });
    if (v === "sharing") await commands.run("share.manage.load");
    if (v === "about") await commands.run("diagnostics.load");
    if (v === "agents") await commands.run("agents.load");
    if (v === "ai") await commands.run("ai.load");
    if (v === "project") {
      prefetchRepos?.();
      await commands.run("sharing.peopleLoad");
    }
  });
  registerDiagnostics({ store, bridge, catalog, commands, viewModels, toast });

  // ---- Account (FRE-07) ----
  reg("account.openGitHub", () => fr?.openPage(state().account?.via === "helper" ? "tokens" : "authorizations"));
  // Sign out asks first: Git's sign-in goes too unless the person keeps it for the terminal.
  commands.register({
    id: "account.signOut", title: "command.account.signOut", icon: "dismiss",
    enabled: (s) => Boolean(s.account.login),
    run: () => {
      set({ open: false, signOut: { open: true, git: true, busy: false } });
      void countDrafts(setSignOut);
    },
  });
  reg<{ open: boolean }>("account.setSignOutOpen", ({ open }) => { if (!open && !state().signOut.busy) setSignOut({ open: false }); });
  reg<{ value: string }>("account.setSignOutGit", (a) => { if (a.value === "remove" || a.value === "keep") setSignOut({ git: a.value === "remove" }); });
  reg("account.signOutNow", async () => {
    if (state().signOut.cleanupPending?.length) return;
    const { git, busy } = state().signOut;
    if (!fr || busy) return;
    setSignOut({ busy: true });
    const before = store.state.account.login || state().account?.account?.login || "";
    const r = await (tracker ? tracker.run("account.signOut", "task.signingOut", () => fr.signOut({ git }), undefined, "fn:auth.signOut") : fr.signOut({ git })).catch(() => undefined);
    setSignOut({ busy: false });
    if (r?.cleanupPending?.length) {
      setSignOut({ cleanupPending: r.cleanupPending, cleanupIssues: r.cleanupIssues });
      set({ account: r });
      setLogin("");
      return;
    }
    if (!r || (r.account && !r.signedOut)) return void toast(catalog.format("toast.signOutFailed"), { tone: "error" });
    setSignOut({ open: false });
    set({ account: r });
    setLogin("");
    // The recent note goes with the account (PRV-02); the shell deletes its own files.
    await persistAppState(Object.fromEntries(RECENT_STATE_KEYS.map((k) => [k, undefined])) as Partial<AppStateFile>);
    toast(git ? catalog.format("toast.signedOut") : catalog.format("toast.signedOutApp", { login: `@${r.account?.login ?? before}` }));
  }, available);
  reg("account.retryCleanup", async () => {
    if (!fr?.retryCleanup || state().signOut.busy || state().remove.busy) return;
    setSignOut({ busy: true });
    if (state().remove.open) setRemove({ busy: true, pending: "cleanup" });
    try {
      const status = await (tracker ? tracker.run("account.signOut", "task.cleanup", () => fr.retryCleanup!(), undefined, "fn:auth.signOut") : fr.retryCleanup());
      const pending = status.cleanupPending;
      setSignOut({ busy: false, ...status, open: !state().remove.open && pending.length > 0 });
      const removal = state().remove.check;
      if (removal) setRemove({ busy: false, pending: undefined, check: { ...removal, ...status } });
      if (pending.length) return;
      setRemove({ open: false, busy: false, pending: undefined });
      await checkAccount();
      toast(catalog.format("toast.cleanupCleared"));
    } catch {
      setSignOut({ busy: false });
      setRemove({ busy: false, pending: undefined });
      toast(catalog.format("toast.cleanupFailed"), { tone: "error" });
    }
  });
  /** Sign in again: the Sign in step alone, which offers the account Git still has. */
  reg("account.signIn", async () => {
    set({ open: false });
    await again("account");
  }, available);
  /** Switch account: the shell takes the current credential out of Git's helper, then the Sign in step signs in as someone else. */
  reg("account.switch", async () => {
    if (!fr?.beginSwitch) return;
    set({ open: false });
    if (!(await flush())) return void toast(catalog.format("toast.saveFailed"), { tone: "error" });
    const a = await fr.beginSwitch().catch(() => undefined);
    if (a) set({ account: a });
    setLogin("");
    if (!(await again("account", { other: true }))) await fr.endSwitch?.().then((r) => setLogin(r.account && !r.signedOut ? r.account.login : ""), () => {});
  }, (s) => available() && Boolean(s.account.login));

  // ---- Workspace (FRE-07, PRV-02) ----
  reg("setup.runAgain", async () => {
    if (!bridge.setup) return;
    set({ open: false });
    if (!(await again("setup"))) return;
    // Forgets setup's progress: new names, a new folder, or publishing turned on later (D-98).
    await bridge.setup.reset().then((report) => store.update((s) => ({ ...s, setup: { available: true, report } })), () => {});
  }, () => Boolean(bridge.setup));
  /** Open another workspace from GitHub: the first run's Your notes step alone, for a signed-in person (D-124). */
  reg("workspace.openFromGitHub", async () => {
    set({ open: false });
    await again("workspace");
  }, (s) => available() && Boolean(s.account.login));
  const check = async () => {
    if (!ws?.removal) return;
    setRemove({ busy: true });
    const c = await ws.removal().catch((): RemovalCheck => ({ state: "failed", waiting: 0, folder: store.state.workspace.folder ?? "", repositories: [] }));
    setRemove({ busy: false, pending: undefined, check: c });
  };
  reg("workspace.remove", async () => {
    set({ open: false, remove: { open: true, busy: true } });
    void countDrafts(setRemove);
    // What's typed is written first, so it counts as a change not on GitHub yet.
    await flush();
    await check();
  }, () => Boolean(ws?.removal));
  reg<{ open: boolean }>("workspace.setRemoveOpen", ({ open }) => { if (!open && !state().remove.busy) setRemove({ open: false }); });
  reg("workspace.removeSync", async () => {
    setRemove({ busy: true, pending: "sync" });
    await commands.run("sync.now");
    await check();
  });
  reg("workspace.removeConfirm", async () => {
    const r = state().remove;
    if (!ws?.remove || r.busy || r.check?.state !== "ready") return;
    setRemove({ busy: true, pending: "remove" });
    // The app's own part first: the recent note, and the first run at Your notes when the window starts again.
    const before = appState();
    await persistAppState({ firstRun: "notes", ...(Object.fromEntries(RECENT_STATE_KEYS.map((k) => [k, undefined])) as Partial<AppStateFile>) });
    const done = await (tracker ? tracker.run("workspace.remove", "task.removing", () => ws.remove!(), undefined, "fn:workspace.remove") : ws.remove()).catch((): RemovalCheck => ({ ...r.check!, state: "failed" }));
    if (done.state === "removed") return; // The window starts again.
    if (!done.cleanupPending?.length) await persistAppState({ firstRun: before.firstRun, ...Object.fromEntries(RECENT_STATE_KEYS.map((k) => [k, before[k]])) });
    setRemove({ busy: false, pending: undefined, check: done });
  });

  // ---- view models ----
  const OPTION = { type: "object" as const, properties: { id: { type: "string" as const }, label: { type: "string" as const } } };
  viewModels.register({
    id: "vm.settings",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" }, title: { type: "string" }, section: { type: "string", enum: [...SETTINGS_SECTIONS] }, sections: { type: "array", items: OPTION },
        focusTabs: { type: "boolean" }, focusFeedback: { type: "boolean" },
        account: {
          type: "object",
          properties: {
            state: { type: "string", enum: ["checking", "signedIn", "signedOut"] }, signedIn: { type: "boolean" }, signedOut: { type: "boolean" }, checking: { type: "boolean" },
            login: { type: "string" }, name: { type: "string" }, via: { type: "string" }, gitLogin: { type: "string" }, hasGitLogin: { type: "boolean" }, canSwitch: { type: "boolean" },
          },
        },
        workspace: {
          type: "object",
          properties: {
            folder: { type: "string" }, folderText: { type: "string" }, git: { type: "boolean" }, canRemove: { type: "boolean" }, canRunSetup: { type: "boolean" }, gitNote: { type: "string" },
            setupLabel: { type: "string" }, canOpenOther: { type: "boolean" },
            linked: { type: "boolean" }, offline: { type: "boolean" }, repo: { type: "string" }, offlineDetail: { type: "string" },
            canLink: { type: "boolean" }, removeBlocked: { type: "boolean" }, canDelete: { type: "boolean" }, deleteNote: { type: "string" },
          },
        },
        file: { type: "object", properties: { path: { type: "string" }, plainText: { type: "boolean" } } },
        appearance: {
          type: "object",
          properties: { summary: { type: "string" }, scale: { type: "string" }, scales: { type: "array", items: OPTION }, filesLabel: { type: "string" }, filesLabels: { type: "array", items: OPTION }, canSync: { type: "boolean" }, syncOn: { type: "boolean" }, syncCommit: { type: "string", enum: ["rest", "pending", "confirmed", "failed"] } },
        },
      },
    },
    setters: { section: "settings.setSection", "appearance.scale": "ui.setScale", "appearance.filesLabel": "files.setLabel" },
    commits: ["appearance.scale", "appearance.filesLabel"],
    reads: ["ui.settings", "ui.files.label", "account", "sync.git", "workspace.folder", "workspace.repo", "note.path", "appearance", "settingsSync", "commits"],
    select: (s) => {
      const st = s.ui.settings;
      const a = st.account;
      const signedIn = Boolean(a?.account && !a.signedOut && s.account.login);
      const astate = signedIn ? "signedIn" : st.checking && !a ? "checking" : "signedOut";
      const via = a?.via ?? (a?.gcm ? "gcm" : "helper");
      const folder = s.workspace.folder ?? "";
      const repo = s.workspace.repo ?? "";
      // Linked: a Git project whose origin is on GitHub. Anything else is kept on this computer only.
      const linked = s.sync.git && Boolean(repo);
      return {
        open: st.open, title: catalog.format("settings.title"), section: st.section,
        focusTabs: st.focus !== "feedback", focusFeedback: st.focus === "feedback",
        sections: sections().map((id) => ({ id, label: catalog.format(`settings.section.${id}`) })),
        account: {
          state: astate, signedIn: astate === "signedIn", signedOut: astate === "signedOut", checking: astate === "checking",
          login: signedIn ? `@${a!.account!.login}` : "", name: signedIn ? a!.account!.name || a!.account!.login : "",
          via: signedIn ? catalog.format(`settings.account.via.${via}`) : "",
          gitLogin: a?.signedOut && a.account ? `@${a.account.login}` : "", hasGitLogin: Boolean(a?.signedOut && a.account),
          canSwitch: signedIn && Boolean(fr?.beginSwitch),
        },
        workspace: {
          folder, folderText: catalog.format("settings.workspace.folder", { folder }), git: s.sync.git,
          canRemove: linked && Boolean(ws?.remove), canRunSetup: Boolean(bridge.setup),
          linked, offline: !linked, repo,
          offlineDetail: catalog.format(s.sync.git ? "project.home.offline.detail" : "project.home.offline.noGit"),
          canLink: !linked && Boolean(ws?.link), removeBlocked: !linked && Boolean(ws?.remove),
          // Delete project (PRJ-23): a Git project, linked or on this computer only (DD-PROJ-09).
          canDelete: s.sync.git && Boolean(folder && ws?.deletion && ws.deleteLocal),
          deleteNote: catalog.format(linked ? "project.delete.entryNote" : "project.delete.entryNoteOffline"),
          gitNote: catalog.format(s.sync.git ? "settings.workspace.git" : "settings.workspace.local"),
          // A folder used on this computer only connects to GitHub through the same setup (D-124).
          setupLabel: catalog.format(s.sync.git ? "command.setup.runAgain" : "settings.workspace.connect"),
          canOpenOther: available() && Boolean(s.account.login),
        },
        file: { path: s.note.path ?? "", plainText: /\.txt$/i.test(s.note.path ?? "") },
        // A summary that opens the theme manager: theme choice has one home (DD-SET-02).
        appearance: {
          summary: catalog.format("settings.appearance.summary", {
            mode: catalog.format(`command.appearance.${s.appearance.mode}`),
            light: customOf(s.appearance, s.appearance.lightTheme)?.name ?? catalog.format(themeById(s.appearance.lightTheme)?.title ?? "theme.paper"),
            dark: customOf(s.appearance, s.appearance.darkTheme)?.name ?? catalog.format(themeById(s.appearance.darkTheme)?.title ?? "theme.ink"),
            size: s.appearance.fontSize, font: catalog.format(`font.${s.appearance.contentFont}`),
          }),
          scale: String(s.appearance.uiScale),
          scales: UI_SCALES.map((v) => ({ id: String(v), label: catalog.format("settings.appearance.percent", { value: Math.round(v * 100) }) })),
          // How Files names a note (vq-files-label); hovering a row shows the other.
          filesLabel: s.ui.files?.label ?? "words",
          filesLabels: (["words", "name"] as const).map((id) => ({ id, label: catalog.format(`settings.appearance.filesLabel.${id}`) })),
          canSync: s.settingsSync !== "unavailable", syncOn: s.settingsSync === "on",
          syncCommit: s.commits.find(c => c.target === "settings.sync")?.phase ?? "rest",
        },
      };
    },
  });
  /** A button's words while its wait shows (PRF-13): "Signing out…", then the seconds past wait.elapsedDelay; otherwise its own label. */
  const waitLabel = (s: St, target: string, label: string) => {
    const t = s.tasks.find((x) => x.target === target && x.phase === "on");
    if (!t) return catalog.format(label);
    const words = catalog.format(t.message);
    return t.elapsed ? catalog.format("task.elapsed", { words, seconds: t.elapsed }) : words;
  };
  const dropsDrafts = (n: number | undefined, show: boolean) => (n && show ? { drafts: catalog.format("recovery.dropDrafts", { count: n }), hasDrafts: true } : { drafts: "", hasDrafts: false });
  const cleanupMessage = (pending: string[] | undefined, issues: CleanupIssue[] | undefined) => {
    if (!pending?.length || !issues?.length || pending.some(scope => !issues.some(issue => issue.scope === scope))) return catalog.format("cleanup.pending");
    const reasons = new Set(issues.map(issue => issue.reason));
    for (const reason of ["notify", "watch", "window-ack"] as const) if (reasons.has(reason)) return catalog.format(`cleanup.${reason}`);
    return catalog.format(reasons.size === 1 ? `cleanup.${issues[0]!.reason}` : "cleanup.pending");
  };
  viewModels.register({
    id: "vm.signOut",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" }, git: { type: "string", enum: ["remove", "keep"] }, gitOptions: { type: "array", items: OPTION }, busy: { type: "boolean" }, gitNote: { type: "string" }, label: { type: "string" },
        drafts: { type: "string" }, hasDrafts: { type: "boolean" }, canSignOut: { type: "boolean" },
        cleanupFailed: { type: "boolean" }, cleanupMessage: { type: "string" }, cleanupScopes: { type: "string" },
      },
    },
    setters: { git: "account.setSignOutGit" },
    reads: ["ui.settings.signOut", "tasks"],
    select: (s) => {
      const o = s.ui.settings.signOut;
      return {
        open: o.open, git: o.git ? "remove" : "keep", busy: o.busy, label: waitLabel(s, "account.signOut", "command.account.signOutNow"),
        gitOptions: ["remove", "keep"].map((id) => ({ id, label: catalog.format(`signOut.git.${id}`) })),
        gitNote: catalog.format(o.git ? "signOut.git.removeNote" : "signOut.git.keepNote"),
        canSignOut: !o.cleanupPending?.length, cleanupFailed: Boolean(o.cleanupPending?.length), cleanupMessage: cleanupMessage(o.cleanupPending, o.cleanupIssues), cleanupScopes: o.cleanupPending?.join(", ") ?? "",
        ...dropsDrafts(o.drafts, true),
      };
    },
  });
  viewModels.register({
    id: "vm.removeWorkspace",
    schema: {
      type: "object",
      properties: {
        open: { type: "boolean" }, busy: { type: "boolean" }, removeBusy: { type: "boolean" }, cleanupBusy: { type: "boolean" }, syncBusy: { type: "boolean" }, state: { type: "string", enum: ["checking", "ready", "unpushed", "notGit", "notWorkspace", "failed", "removed"] },
        message: { type: "string" }, canRemove: { type: "boolean" }, canSync: { type: "boolean" }, checking: { type: "boolean" }, label: { type: "string" },
        drafts: { type: "string" }, hasDrafts: { type: "boolean" },
        cleanupFailed: { type: "boolean" }, cleanupMessage: { type: "string" }, cleanupScopes: { type: "string" },
      },
    },
    reads: ["ui.settings.remove", "tasks"],
    select: (s) => {
      const r = s.ui.settings.remove;
      const c = r.check;
      const st = !c || (r.busy && c.state !== "ready" && c.state !== "unpushed") ? "checking" : c.state;
      const repos = c?.repositories ?? [];
      const message = st === "checking" ? catalog.format("remove.checking")
        : st === "unpushed" ? catalog.format("remove.unpushed", { count: c!.waiting })
          : st === "ready" ? catalog.format("remove.ready", { repos: repos.length > 1 ? catalog.format("remove.repos", { first: repos[0]!, second: repos[1]! }) : repos[0] ?? "", folder: c!.folder })
            : catalog.format(`remove.${st}`);
      return {
        open: r.open, busy: r.busy, removeBusy: r.busy && r.pending === "remove", cleanupBusy: r.busy && r.pending === "cleanup", syncBusy: r.busy && r.pending === "sync", state: st, message, canRemove: st === "ready", canSync: st === "unpushed", checking: st === "checking", label: waitLabel(s, "workspace.remove", "command.workspace.removeConfirm"),
        cleanupFailed: Boolean(c?.cleanupPending?.length), cleanupMessage: cleanupMessage(c?.cleanupPending, c?.cleanupIssues), cleanupScopes: c?.cleanupPending?.join(", ") ?? "",
        // Said once it can be removed: then it's part of what Remove deletes.
        ...dropsDrafts(r.drafts, st === "ready"),
      };
    },
  });
}
