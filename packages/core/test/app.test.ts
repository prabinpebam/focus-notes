import { describe, expect, it, vi } from "vitest";
import { createApp, chordMatches, formatChord, FLUSH_EDITOR, SAVE_DELAY_MS, type PlatformBridge, type AppStateFile } from "../src/index.ts";
import en from "../../views/messages/en.json" with { type: "json" };

function fakeBridge(files: Record<string, string> = {}, overrides: Partial<PlatformBridge> = {}) {
  let state: AppStateFile = { version: 1 };
  const writes: [string, string][] = [];
  const bridge: PlatformBridge = {
    platform: "windows",
    readNote: async (p) => {
      if (!(p in files)) throw new Error("missing");
      return files[p]!;
    },
    writeNote: async (p, c) => {
      files[p] = c;
      writes.push([p, c]);
    },
    chooseNote: async () => undefined, newNotePath: async () => "/notes/Untitled.md",
    defaultNotePath: async () => {
      files["/notes/Welcome.md"] ??= "# Welcome\n";
      return "/notes/Welcome.md";
    },
    loadAppState: async () => state,
    saveAppState: async (s) => {
      state = s;
    },
    systemScheme: () => "light",
    onSystemSchemeChange: () => () => {},
    ...overrides,
  };
  return { bridge, files, writes, state: () => state };
}
const messages = { "command.note.open": "Open", "command.note.save": "Save", "command.note.setContent": "Set", "command.appearance.toggle": "Theme", "command.trigger.activate": "Menu", "command.app.ready": "Ready" };

describe("app start", () => {
  it.each([
    { scheme: "dark", theme: "dusk", system: "light" },
    { scheme: "light", theme: "sepia", system: "dark" },
  ] as const)("keeps the shell's $scheme/$theme appearance while device settings load", async ({ scheme, theme, system }) => {
    let release!: (state: AppStateFile) => void;
    const pending = new Promise<AppStateFile>(resolve => { release = resolve; });
    const f = fakeBridge({}, { systemScheme: () => system, loadAppState: () => pending });
    const app = createApp(f.bridge, en, "en", { initialAppearance: { scheme, theme } });
    const appearance = () => app.viewModels.select("vm.app", app.store.state);
    expect(appearance()).toMatchObject({ scheme, theme });
    const starting = app.start();
    expect(appearance()).toMatchObject({ scheme, theme });
    release({ version: 1, appearance: scheme, ...(scheme === "dark" ? { darkTheme: theme } : { lightTheme: theme }) });
    await starting;
    expect(appearance()).toMatchObject({ scheme, theme });
    expect(app.store.state.appearance.system).toBe(system);
  });

  it("returns to system appearance after a boot snapshot when no explicit mode is saved", async () => {
    const f = fakeBridge({}, { systemScheme: () => "dark" });
    const app = createApp(f.bridge, en, "en", { initialAppearance: { scheme: "light", theme: "sepia" } });
    expect(app.viewModels.select("vm.app", app.store.state).scheme).toBe("light");
    await app.start();
    expect(app.store.state.appearance.mode).toBe("system");
    expect(app.viewModels.select("vm.app", app.store.state).scheme).toBe("dark");
    expect(app.store.state.appearance.lightTheme).toBe("paper");
  });

  it("starts normally with one must-read Preview carry-over notice and no persisted error flag", async () => {
    const f = fakeBridge({}, { startupNotice: "preview-carry-over" });
    const app = createApp(f.bridge, en);
    await app.start();
    expect(app.store.state.note.status).toBe("ready");
    expect(app.store.state.ui.toasts).toMatchObject([{
      message: "Couldn't bring over your Preview settings. Focus Notes will try again next time.",
      sticky: true, tone: "warning",
    }]);
    expect(f.state()).not.toHaveProperty("startupNotice");
  });

  it("opens the welcome note on first launch", async () => {
    const { bridge } = fakeBridge();
    const app = createApp(bridge, messages);
    await app.start();
    expect(app.store.state.note).toMatchObject({ path: "/notes/Welcome.md", markdown: "# Welcome\n", status: "ready", saveState: "saved" });
  });
  it("reopens the last note", async () => {
    const f = fakeBridge({ "/a.md": "A" });
    await f.bridge.saveAppState({ version: 1, lastNotePath: "/a.md" });
    const app = createApp(f.bridge, messages);
    await app.start();
    expect(app.store.state.note.path).toBe("/a.md");
  });
  it("falls back to the welcome note when the last note is gone", async () => {
    const f = fakeBridge();
    await f.bridge.saveAppState({ version: 1, lastNotePath: "/gone.md" });
    const app = createApp(f.bridge, messages);
    await app.start();
    expect(app.store.state.note.path).toBe("/notes/Welcome.md");
  });
});

describe("saving (EDT-11 write-to-disk part, QLT-03)", () => {
  it("writes once after typing pauses, and marks saved", async () => {
    vi.useFakeTimers();
    const f = fakeBridge();
    const app = createApp(f.bridge, messages);
    await app.start();
    await app.commands.run("note.setContent", { value: "a" });
    await app.commands.run("note.setContent", { value: "ab" });
    expect(app.store.state.note.saveState).toBe("unsaved");
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS + 10);
    expect(f.writes).toEqual([["/notes/Welcome.md", "ab"]]);
    expect(app.store.state.note.saveState).toBe("saved");
    vi.useRealTimers();
  });
  it("flush writes pending text immediately", async () => {
    const f = fakeBridge();
    const app = createApp(f.bridge, messages);
    await app.start();
    await app.commands.run("note.setContent", { value: "now" });
    await app.flush();
    expect(f.files["/notes/Welcome.md"]).toBe("now");
  });
  it("collects the outgoing editor once before switching and saves its pending text", async () => {
    const f = fakeBridge({ "/other.md": "Other" }, { chooseNote: async () => "/other.md" });
    const app = createApp(f.bridge, messages);
    await app.start();
    let flushes = 0;
    app.onEditorAction(id => {
      if (id !== FLUSH_EDITOR) return;
      flushes++;
      void app.commands.run("note.setContent", { value: "Pending editor text" });
    });
    await app.commands.run("note.open");
    expect(flushes).toBe(1);
    expect(f.writes).toEqual([["/notes/Welcome.md", "Pending editor text"]]);
    expect(app.store.state.note).toMatchObject({ path: "/other.md", markdown: "Other", saveState: "saved" });
  });
  it("shows a save problem when writing fails, and keeps the text", async () => {
    const f = fakeBridge({}, { writeNote: async () => { throw new Error("disk full"); } });
    const app = createApp(f.bridge, en);
    await app.start();
    await app.commands.run("note.setContent", { value: "keep me" });
    expect(await app.flush()).toBe(false);
    expect(app.store.state.note.saveState).toBe("error");
    expect(app.store.state.note.markdown).toBe("keep me");
    expect(app.viewModels.select("vm.canvas", app.store.state).saveProblem).toBe(true);
    await app.commands.run("note.save");
    expect(app.store.state.ui.toasts.at(-1)).toMatchObject({ sticky: true, action: { command: "note.save" } });
  });
  it("retries a failed save on flush, and never switches notes while unsaved (review issue 3)", async () => {
    let fail = true;
    const f = fakeBridge({ "/other.md": "Other" }, {});
    const realWrite = f.bridge.writeNote;
    f.bridge.writeNote = async (p, c) => { if (fail) throw new Error("locked"); await realWrite(p, c); };
    f.bridge.chooseNote = async () => "/other.md";
    const app = createApp(f.bridge, messages);
    await app.start();
    await app.commands.run("note.setContent", { value: "precious" });
    expect(await app.flush()).toBe(false);
    await app.commands.run("note.open");
    expect(app.store.state.note.path).toBe("/notes/Welcome.md");
    expect(app.store.state.note.markdown).toBe("precious");
    fail = false;
    expect(await app.flush()).toBe(true);
    expect(f.files["/notes/Welcome.md"]).toBe("precious");
    await app.commands.run("note.open");
    expect(app.store.state.note.path).toBe("/other.md");
  });
});

describe("appearance", () => {
  it("toggles light and dark and remembers it", async () => {
    const f = fakeBridge();
    const app = createApp(f.bridge, en);
    await app.start();
    expect(app.viewModels.select("vm.app", app.store.state).scheme).toBe("light");
    await app.commands.run("appearance.toggle");
    expect(app.viewModels.select("vm.app", app.store.state).scheme).toBe("dark");
    expect(f.state().appearance).toBe("dark");
  });
  it("keeps every rapid toggle while an earlier one is still saving, and saves the last (DSK-09)", async () => {
    const f = fakeBridge();
    const app = createApp(f.bridge, en);
    await app.start();
    const save = f.bridge.saveAppState;
    let release!: () => void;
    const slow = new Promise<void>((r) => (release = r));
    f.bridge.saveAppState = async (s) => { await slow; return save(s); };
    const first = app.commands.run("appearance.toggle");
    const second = app.commands.run("appearance.toggle");
    const third = app.commands.run("appearance.toggle");
    expect(app.viewModels.select("vm.app", app.store.state).scheme).toBe("dark");
    release();
    await Promise.all([first, second, third]);
    expect(f.state().appearance).toBe("dark");
  });
});

describe("commands and keys (KEY-01, KEY-02)", () => {
  it("matches Mod to Ctrl on Windows and Cmd on macOS", () => {
    const e = { key: "l", ctrlKey: true, metaKey: false, shiftKey: true, altKey: false };
    expect(chordMatches("Mod+Shift+L", e, "windows")).toBe(true);
    expect(chordMatches("Mod+Shift+L", e, "macos")).toBe(false);
    expect(chordMatches("Mod+Shift+L", { ...e, ctrlKey: false, metaKey: true }, "macos")).toBe(true);
    expect(chordMatches("Mod+L", e, "windows")).toBe(false);
  });
  it("formats chords per platform", () => {
    expect(formatChord("Mod+Shift+L", "macos")).toBe("⇧⌘L");
    expect(formatChord("Mod+Shift+L", "windows")).toBe("Ctrl+Shift+L");
  });
  it("describes commands with their shortcut and state", async () => {
    const app = createApp(fakeBridge().bridge, messages);
    await app.start();
    expect(app.commands.describe("appearance.toggle")).toMatchObject({ id: "appearance.toggle", shortcut: "Mod+Shift+L", enabled: true, checked: false });
  });
  it("finds message arguments, including inside select", () => {
    const app = createApp(fakeBridge().bridge, { x: "Press {platform, select, macos {⌘/} other {Ctrl+/}} {count, plural, one {# note} other {# notes}}" });
    expect(app.messages.argumentsOf("x").sort()).toEqual(["count", "platform"]);
  });
});
