/**
 * Help's screenshots (D-441, the Help article DoD's H3 and H4): the scenes documentations/product/help-articles.md
 * names, over the showcase dataset (showcase.ts), each light and dark as `help-<scene>-<light|dark>.png`. A scene is
 * the window or one region of it (captureRegion), at rest, at twice the scale.
 *
 * Opt in with `FOCUS_NOTES_CAPTURE_HELP=1` (and `FOCUS_NOTES_E2E=1`); `FOCUS_NOTES_HELP_OUT` names the folder
 * (documentations/help/media when committed); `FOCUS_NOTES_HELP_ONLY` narrows to tests whose title has one of its
 * comma-separated words; `FOCUS_NOTES_SCENE_ROOT` keeps people's paths out of the pictures; `FOCUS_NOTES_HELP_SCALE`
 * sets the scale (2). Fakes only: no network, no real GitHub; captures are the app's own window (D-141).
 */
import { test, expect } from "./fixtures.ts";
import { chmodSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import type { Locator } from "@playwright/test";
import { DATA_FILES } from "@focus-notes/core/inventory";
import { launch, quit, tempDirs, type Launched } from "./helpers.ts";
import { files, mod, sendFeedback, settings } from "./surfaces.ts";
import { repoRoot, world } from "./github-world.ts";
import { captureRegion, captureWindow, fullNote, openNote } from "./scene-capture.ts";
import { sharedRow, startSharedProject, type SharedProject } from "./scene-sharing.ts";
import { HISTORY_NOTE, picture, PROBLEMS, PUBLISHED, RICH, SCENE_SITE, SHOWCASE_ACCOUNT } from "./showcase.ts";
import messages from "../../../packages/views/messages/en.json" with { type: "json" };

test.skip(process.env.FOCUS_NOTES_CAPTURE_HELP !== "1", "Opt in with FOCUS_NOTES_CAPTURE_HELP=1");

const WINDOW = { width: 1120, height: 720 };
const SCALE = Number(process.env.FOCUS_NOTES_HELP_SCALE ?? 2);
const ARGS = [`--force-device-scale-factor=${SCALE}`];
const OUT = process.env.FOCUS_NOTES_HELP_OUT ?? join(repoRoot, "test-results", "help-capture");
const ONLY = (process.env.FOCUS_NOTES_HELP_ONLY ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const say = (key: string) => (messages as Record<string, string>)[key]!;
const problem = (id: (typeof PROBLEMS)[number]["id"]) => say(PROBLEMS.find((p) => p.id === id)!.message);

type Scene = SharedProject & { theme: "light" | "dark"; window: (scene: string) => Promise<void>; region: (scene: string, parts: Locator[], pad?: number) => Promise<void> };

/** The showcase project, in `theme`, with the helpers that name a scene's file. */
async function scene(theme: "light" | "dark", opts: Parameters<typeof startSharedProject>[0] extends infer O ? Omit<O & object, "theme" | "size" | "args"> : never = {}): Promise<Scene> {
  const s = await startSharedProject({ theme, size: WINDOW, args: ARGS, ...opts });
  const rest = () => s.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  return {
    ...s, theme,
    window: async (name) => { await rest(); await captureWindow(s.l, OUT, `help-${name}-${theme}`); },
    region: async (name, parts, pad) => captureRegion(s.l, OUT, `help-${name}-${theme}`, parts, { pad, hover: true }),
  };
}

const backupCard = (s: Scene) => s.page.getByRole("dialog", { name: "Backup", exact: true });
const saveIcon = (s: Scene) => s.page.locator("#saveState");
/** The backup card open from the save icon, as hovering it opens it, with the icon in the picture. */
async function backupDetails(s: Scene, name: string) {
  await s.page.mouse.move(600, 300);
  await saveIcon(s).hover();
  await expect(backupCard(s)).toBeVisible();
  await s.region(name, [saveIcon(s), backupCard(s).locator("xpath=ancestor::*[@data-surface='popover'][1]")]);
}
/** Types `text` at the end of the open note. */
async function typeAtEnd(s: Scene, text: string) {
  const editor = s.page.getByRole("textbox", { name: "Note" });
  await editor.click();
  await s.page.keyboard.press(`${mod}+End`);
  await s.page.keyboard.type(text);
}
const toast = (s: Scene, text: string) => s.page.locator("#toasts").getByText(text);

const want = (title: string) => !ONLY.length || ONLY.some((w) => title.includes(w));
/** FOCUS_NOTES_HELP_SCENES: comma-separated scene names; within a batch, only these run. */
const SCENES = (process.env.FOCUS_NOTES_HELP_SCENES ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const skipScene = (name: string) => SCENES.length > 0 && !SCENES.includes(name);

for (const theme of ["light", "dark"] as const) {
  const t = (title: string, body: () => Promise<void>) => (want(title) ? test : test.skip)(`${title}, ${theme}`, async () => { test.setTimeout(300_000); await body(); });

  // Save and back up, history and recovery: how-saving-works, back-up-now, work-offline, see-earlier-versions,
  // restore-a-deleted-note.
  t("backup and history", async () => {
    const s = await scene(theme, { deleted: true });
    try {
      // Backed up: everything on GitHub.
      await fullNote(s.page);
      await expect(saveIcon(s)).toHaveAttribute("data-state", "synced", { timeout: 15_000 });
      await backupDetails(s, "status-backed-up");
      await s.page.mouse.move(600, 300);

      // Saved here, three changes waiting: three notes changed and saved, not yet backed up.
      for (const [title, line] of [["Reading list", "\n"], ["Garden log", "\nThe peas need taller sticks."], ["Lentil soup", "\nA bay leaf, too."]] as const) {
        await openNote(s.page, title);
        if (line === "\n") { await typeAtEnd(s, ""); await s.page.keyboard.press("Enter"); await s.page.keyboard.type("Pilgrim at Tinker Creek"); }
        else { await typeAtEnd(s, ""); await s.page.keyboard.press("Enter"); await s.page.keyboard.type(line.slice(1)); }
      }
      await expect.poll(() => saveIcon(s).getAttribute("data-state"), { timeout: 15_000 }).toBe("pending");
      await backupDetails(s, "status-waiting");

      // Note history: the journal entry's six versions, then one compared with the note now.
      await openNote(s.page, HISTORY_NOTE.split("/").pop()!.replace(/\.md$/, ""));
      await s.page.keyboard.press(`${mod}+/`);
      const spotlight = s.page.getByRole("dialog", { name: "Actions", exact: true });
      await spotlight.getByRole("combobox").fill("Show note history");
      await expect(spotlight.getByRole("option", { name: /^Show note history/, selected: true, disabled: false })).toBeVisible();
      await s.page.keyboard.press("Enter");
      const sheet = s.page.getByRole("complementary", { name: "Note history" });
      const list = sheet.getByRole("listbox", { name: "Versions" });
      await expect(list.getByRole("option")).toHaveCount(6, { timeout: 15_000 });
      await s.window("history-list");
      await list.getByRole("option").nth(3).click();
      await expect(sheet.getByRole("region", { name: /^Viewing the version from / })).toBeVisible({ timeout: 15_000 });
      await s.window("history-compare");
      await sheet.getByRole("button", { name: /^Close/ }).first().click();
      await expect(sheet).toBeHidden();

      // Backing up: the backup on its way to GitHub (held, so the picture can be taken mid-way).
      await s.l.app.evaluate(({ BrowserWindow }) => {
        const win = BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes("index.html"))!;
        win.webContents.send("sync:status", { git: true, state: "syncing", waiting: 3, remote: true });
      });
      await expect(saveIcon(s)).toHaveAttribute("data-state", "syncing");
      await backupDetails(s, "status-backing-up");
      await s.page.mouse.move(600, 300);

      // Offline: GitHub can't be reached; the changes stay on this computer.
      renameSync(s.privateRemote, `${s.privateRemote}.away`);
      await s.page.keyboard.press(`${mod}+Shift+S`);
      await expect(toast(s, problem("sync-offline"))).toBeVisible({ timeout: 20_000 });
      await s.window("problem-offline");
      await expect.poll(() => saveIcon(s).getAttribute("data-state"), { timeout: 15_000 }).toBe("offline");
      await s.page.keyboard.press("Escape");
      await backupDetails(s, "status-offline");
      await s.page.mouse.move(600, 300);
      renameSync(`${s.privateRemote}.away`, s.privateRemote);
      await s.page.locator("#toasts").getByRole("button", { name: "Retry" }).click();
      await expect(toast(s, problem("sync-offline"))).toBeHidden({ timeout: 20_000 });

      // Recently deleted: two notes deleted yesterday.
      await files(s.page);
      await s.page.getByRole("button", { name: /^Recently deleted/ }).click();
      await expect(s.page.getByText("Opening paragraph").first()).toBeVisible({ timeout: 15_000 });
      await s.window("recently-deleted");
    } finally {
      await s.close();
    }
  });

  // couldnt-back-up: another program holds the project's Git lock.
  t("problem backup locked", async () => {
    const s = await scene(theme, { before: ({ root }) => writeFileSync(join(root, ".git", "modules", "private", "index.lock"), "") });
    try {
      await openNote(s.page, "Reading list");
      await typeAtEnd(s, "");
      await s.page.keyboard.press("Enter");
      await s.page.keyboard.type("Pilgrim at Tinker Creek");
      await s.page.keyboard.press(`${mod}+S`);
      await expect(toast(s, problem("sync-locked"))).toBeVisible({ timeout: 20_000 });
      await s.window("problem-backup-locked");
    } finally {
      await s.close();
    }
  });

  // couldnt-save: the note's file can't be written (read-only).
  t("problem save failed", async () => {
    let note = "";
    const s = await scene(theme, { before: ({ priv }) => { note = join(priv, "notes", "Reading list.md"); chmodSync(note, 0o444); } });
    try {
      await openNote(s.page, "Reading list");
      await typeAtEnd(s, "");
      await s.page.keyboard.press("Enter");
      await s.page.keyboard.type("Pilgrim at Tinker Creek");
      await s.page.keyboard.press(`${mod}+S`);
      await expect(toast(s, problem("save-failed"))).toBeVisible({ timeout: 20_000 });
      await s.window("problem-save-failed");
    } finally {
      if (note) chmodSync(note, 0o644);
      await s.close();
    }
  });

  // Batch 1 (Get started, Write, Organize, Sharing): each scene soft, so one that fails leaves the rest; the test
  // fails at the end naming them.
  t("batch one writing and files", async () => {
    const s = await scene(theme);
    const { page } = s;
    const missed: string[] = [];
    const soft = async (name: string, fn: () => Promise<void>) => {
      if (skipScene(name)) return;
      try { await fn(); } catch (error) {
        missed.push(`${name}: ${String(error).split("\n")[0]} @ ${(error as Error).stack?.split("\n").find((l) => l.includes("help-catalog.spec.ts"))?.trim()}`);
        for (let i = 0; i < 3; i++) await page.keyboard.press("Escape");
        await page.getByRole("textbox", { name: "Note" }).focus().catch(() => {});
      }
    };
    const editor = page.getByRole("textbox", { name: "Note" });
    const actions = page.getByRole("dialog", { name: "Actions", exact: true });
    try {
      await soft("hero-note", async () => {
        await fullNote(page);
        await page.getByText("So I keep the screen quiet").click();
        await page.keyboard.press("End");
        await page.keyboard.press("F8");
        await expect.poll(() => page.evaluate(() => document.documentElement.dataset.focus !== undefined)).toBe(true);
        await s.window("hero-note");
        await page.keyboard.press("F8");
      });
      await soft("find-in-note", async () => {
        await openNote(page, RICH);
        await editor.focus();
        await page.keyboard.press(`${mod}+F`);
        await page.keyboard.type("shelves");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(400);
        await s.window("find-in-note");
        await page.keyboard.press("Escape");
      });
      await soft("find-all-notes", async () => {
        await page.keyboard.press(`${mod}+Shift+F`);
        const panel = page.getByRole("complementary", { name: "Find in all notes" });
        await panel.getByRole("combobox", { name: "Search all notes" }).fill("peas");
        await expect(panel.getByRole("status").first()).toHaveText(/matches? in \d+ notes?/);
        await s.window("find-all-notes");
        await panel.getByRole("button", { name: "Close find in all notes", exact: true }).click();
      });
      await soft("actions-search", async () => {
        await editor.focus();
        await page.keyboard.press(`${mod}+P`);
        await actions.getByRole("combobox").fill("gar");
        await expect(actions.getByRole("option").first()).toBeVisible();
        await s.window("actions-search");
        await page.keyboard.press("Escape");
      });
      const seedlings = page.locator("img[alt^='Rows of green seedlings']");
      await soft("image-in-note", async () => {
        await openNote(page, "Garden log");
        await fullNote(page);
        await expect.poll(() => seedlings.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        await s.window("image-in-note");
      });
      await soft("image-menu", async () => {
        await seedlings.click({ button: "right" });
        await expect(page.getByRole("menu").first()).toBeVisible();
        await s.window("image-menu");
        await page.keyboard.press("Escape");
      });
      await soft("image-edit", async () => {
        await seedlings.click();
        await page.waitForTimeout(400);
        await s.window("image-edit");
        await page.keyboard.press("Escape");
      });
      await soft("open-dialog", async () => {
        await editor.focus();
        await page.keyboard.press("Control+Alt+O");
        const open = page.getByRole("dialog", { name: "Open", exact: true });
        await expect(open.getByText("Garden club", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
        await s.window("open-dialog");
        await open.getByRole("button", { name: "Pin Notebook", exact: true }).click();
        await open.getByRole("button", { name: "Pin Reading list", exact: true }).click().catch(() => open.getByRole("button", { name: /^Pin / }).nth(1).click());
        await page.waitForTimeout(800);
        await s.window("open-dialog-pinned");
        await page.keyboard.press("Escape");
      });
      await soft("files-panel", async () => {
        await editor.focus();
        await files(page);
        await page.getByRole("treeitem", { name: "Recipes", exact: true }).click();
        await page.keyboard.press("ArrowRight");
        await s.region("files-panel", [page.getByRole("complementary", { name: "Files" })]);
      });
      await soft("files-shared-icons", async () => {
        await sharedRow(page).locator("[data-site-marks]").hover();
        await expect(page.getByRole("tooltip")).toBeVisible();
        await s.region("files-shared-icons", [page.getByRole("complementary", { name: "Files" }), page.getByRole("tooltip")]);
        await page.keyboard.press("Escape");
      });
      await soft("settings-project", async () => {
        await editor.focus();
        await settings(page, "Project");
        await s.window("settings-project");
      });
      await soft("settings-account", async () => {
        await settings(page, "Account");
        await s.window("settings-account-signed-out");
        await page.keyboard.press("Escape");
      });
      await soft("share-details", async () => {
        await editor.focus();
        await page.keyboard.press(`${mod}+Shift+E`);
        await sharedRow(page).click({ button: "right" });
        await page.getByRole("menuitem", { name: "Share details…", exact: true }).click();
        const details = page.getByRole("dialog", { name: "Share details", exact: true });
        await expect(details.getByRole("button", { name: "Withdraw", exact: true })).toBeVisible();
        await s.window("share-details");
        await page.keyboard.press("Escape");
      });
      await soft("share-review", async () => {
        await editor.focus();
        await page.keyboard.press(`${mod}+Shift+E`);
        await page.getByRole("treeitem", { name: /^Recipes\b/ }).click({ button: "right" });
        await page.getByRole("menuitem", { name: "Share…", exact: true }).click();
        const share = page.getByRole("dialog", { name: /^Share “Recipes/ });
        await expect(share).toBeVisible();
        await s.window("share-review");
        await share.getByText("Access code", { exact: true }).click();
        await expect(share.getByRole("switch", { name: "Access code", exact: true })).toBeChecked();
        await s.window("share-ways-in");
        await share.getByRole("button", { name: "Copy share information", exact: true }).click();
        await expect(share.getByText("Share information copied.", { exact: true })).toBeVisible({ timeout: 90_000 });
        await s.window("share-copied");
        await page.keyboard.press("Escape");
      });
    } finally {
      await s.close();
    }
    expect(missed, missed.join("\n")).toEqual([]);
  });

  // Batch 1, the rest: Actions' help, New note in, share copied, a new project's steps and the signed-in account.
  t("batch one setup and account", async () => {
    const s = await scene(theme, { before: ({ userData }) => writeFileSync(join(userData, "avatar.json"), JSON.stringify({ version: 1, id: SHOWCASE_ACCOUNT.id, data: picture() })) });
    const { page } = s;
    const missed: string[] = [];
    const soft = async (name: string, fn: () => Promise<void>) => {
      if (skipScene(name)) return;
      try { await fn(); } catch (error) {
        missed.push(`${name}: ${String(error).split("\n")[0]} @ ${(error as Error).stack?.split("\n").find((l) => l.includes("help-catalog.spec.ts"))?.trim()}`);
        await captureWindow(s.l, join(OUT, "failed"), `${name}-${theme}`).catch(() => {});
        for (let i = 0; i < 3; i++) await page.keyboard.press("Escape");
      }
    };
    const editor = page.getByRole("textbox", { name: "Note" });
    const actions = page.getByRole("dialog", { name: "Actions", exact: true });
    // Signed in as the showcase's person, through Git Credential Manager (the fake account; no network).
    await s.l.app.evaluate(({ ipcMain }, account) => {
      ipcMain.removeHandler("firstRun:account");
      ipcMain.handle("firstRun:account", () => ({ account, gcm: true, gh: false }));
      ipcMain.removeHandler("projects:repoTaken");
      ipcMain.handle("projects:repoTaken", () => false);
    }, SHOWCASE_ACCOUNT);
    try {
      await soft("actions-help-mode", async () => {
        // Help lists the prefixes and filters in Actions' everything mode (Ctrl+/); Ctrl+P is notes only.
        await editor.click();
        await page.keyboard.press(`${mod}+/`);
        await expect(actions.getByRole("combobox")).toBeFocused();
        await page.keyboard.type("?");
        await expect(actions.getByText(say("spotlight.help.isPrivate")).first()).toBeVisible({ timeout: 10_000 });
        await s.window("actions-help-mode");
        await page.keyboard.press("Escape");
        if (await actions.isVisible()) await page.keyboard.press("Escape");
        await expect(actions).toBeHidden();
      });
      await soft("new-note-in", async () => {
        await editor.focus();
        await page.keyboard.press(`${mod}+Shift+N`);
        const picker = page.getByRole("dialog", { name: "New note in…" });
        await expect(picker).toBeVisible();
        await picker.getByRole("treeitem", { name: "Recipes", exact: true }).click();
        await expect(picker.getByRole("treeitem", { name: "Recipes", exact: true })).toHaveAttribute("aria-selected", "true");
        await s.window("new-note-in");
        await picker.getByRole("button", { name: "Cancel", exact: true }).click();
      });
      await soft("settings-account-signed-in", async () => {
        await editor.click();
        await settings(page, "Account");
        await expect(page.getByRole("dialog", { name: "Settings" })).toContainText(SHOWCASE_ACCOUNT.login, { timeout: 15_000 });
        await s.window("settings-account-signed-in");
        await page.keyboard.press("Escape");
      });
      await soft("new-project", async () => {
        // Creating is held mid-way: the folder, history and profile ticked, the repository made, backing up running.
        await s.l.app.evaluate(({ ipcMain }) => {
          ipcMain.removeHandler("projects:create");
          ipcMain.handle("projects:create", (event, input: { request?: string }) => {
            const steps = ["check", "folder", "history", "profile", "repository", "push"];
            for (const step of steps.slice(0, 5)) for (const done of [false, true]) event.sender.send("projects:createProgress", { steps, step, done, request: input.request });
            event.sender.send("projects:createProgress", { steps, step: "push", done: false, request: input.request });
            return new Promise(() => {});
          });
        });
        await editor.click();
        await page.keyboard.press("Control+Alt+O");
        const open = page.getByRole("dialog", { name: "Open", exact: true });
        await open.getByRole("button", { name: "New project…", exact: true }).click();
        const wizard = page.getByRole("dialog", { name: "New project", exact: true });
        await wizard.getByRole("textbox", { name: "Project name", exact: true }).fill("Garden journal");
        await s.window("new-project-name");
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        await expect(wizard).toContainText("Where to keep it");
        await wizard.getByRole("radio", { name: "On GitHub", exact: true }).click();
        await expect(wizard.getByRole("textbox", { name: "Repository name", exact: true })).toHaveValue("garden-journal");
        await expect(wizard.getByRole("button", { name: "Next", exact: true })).toBeEnabled({ timeout: 15_000 });
        await s.window("new-project-where");
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        await wizard.getByRole("button", { name: "Green", exact: true }).click();
        await wizard.getByRole("button", { name: "Leaf", exact: true }).click();
        await s.window("new-project-look");
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        await expect(wizard.getByRole("button", { name: "Create project", exact: true })).toBeVisible();
        await s.window("new-project-review");
        const create = wizard.getByRole("button", { name: "Create project", exact: true }).last();
        await create.focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(800);
        await s.window("new-project-progress");
      });
    } finally {
      await s.close();
    }
    expect(missed, missed.join("\n")).toEqual([]);
  });

  // Batch 2 and the rest of batch 1 that the showcase project reaches: a backup refused, a name taken, a project's
  // setup stopped, sharing copied, and feedback sent.
  t("batch two problems", async () => {
    const s = await scene(theme);
    const { page } = s;
    const missed: string[] = [];
    const soft = async (name: string, fn: () => Promise<void>) => {
      if (skipScene(name)) return;
      try { await fn(); } catch (error) {
        missed.push(`${name}: ${String(error).split("\n")[0]} @ ${(error as Error).stack?.split("\n").find((l) => l.includes("help-catalog.spec.ts"))?.trim()}`);
        await captureWindow(s.l, join(OUT, "failed"), `${name}-${theme}`).catch(() => {});
        for (let i = 0; i < 3; i++) await page.keyboard.press("Escape");
      }
    };
    const editor = page.getByRole("textbox", { name: "Note" });
    try {
      await soft("problem-backup-auth", async () => {
        // GitHub refused the sign-in on the last backup, with three changes waiting.
        await s.l.app.evaluate(({ BrowserWindow }) => {
          const win = BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes("index.html"))!;
          win.webContents.send("sync:status", { git: true, state: "problem", problem: "auth", waiting: 3, remote: true });
        });
        await expect(saveIcon(s)).not.toHaveAttribute("data-state", "synced");
        // The notification says it first; the card, opened from the status, says it with what's waiting.
        await expect(toast(s, say("sync.problem.auth")).first()).toBeVisible({ timeout: 15_000 }).catch(() => {});
        await page.locator("#toasts").getByRole("button", { name: /^(Close|Dismiss)/ }).first().click().catch(() => {});
        await page.mouse.move(600, 300);
        await saveIcon(s).hover();
        const card = page.getByRole("dialog").filter({ hasText: /sign-in/ }).first();
        await expect(card).toBeVisible({ timeout: 10_000 });
        await s.region("problem-backup-auth", [saveIcon(s), card.locator("xpath=ancestor-or-self::*[@data-surface='popover'][1]")]);
        await page.mouse.move(600, 300);
      });
      // problem-name-taken waits for the Files change (D-444): a note renamed to a taken name is a toast
      // (files.renameFailed with files.reason.taken) over the Files panel.
      await soft("share-copied", async () => {
        await editor.focus();
        await page.keyboard.press(`${mod}+Shift+E`);
        // An existing share copies at once, here and offline (D-433): Lisbon trip's, from Share details.
        await sharedRow(page).click({ button: "right" });
        await page.getByRole("menuitem", { name: "Share details…", exact: true }).click();
        const details = page.getByRole("dialog", { name: "Share details", exact: true });
        await details.getByRole("button", { name: "Copy", exact: true }).click();
        await page.getByRole("menuitem", { name: /^Copy share information/ }).click();
        await expect(details.getByText(/Copied/).first()).toBeVisible({ timeout: 10_000 });
        await s.window("share-copied");
        await page.keyboard.press("Escape");
      });
      await soft("feedback", async () => {
        await s.l.app.evaluate(({ ipcMain }, account) => {
          ipcMain.removeHandler("firstRun:account");
          ipcMain.handle("firstRun:account", () => ({ account, gcm: true, gh: false }));
          ipcMain.removeHandler("feedback:send");
          ipcMain.handle("feedback:send", () => ({ number: 128, url: "https://github.com/prabinpebam/focus-notes/issues/128" }));
        }, SHOWCASE_ACCOUNT);
        await editor.focus();
        await sendFeedback(page, "Problem");
        const dialog = page.getByRole("dialog", { name: "Send feedback" });
        await dialog.getByRole("textbox", { name: "Title" }).fill("The garden log picture shows twice after undo");
        await dialog.getByRole("textbox", { name: "Details" }).fill("I pasted a photo into Garden log, pressed Ctrl+Z, then Ctrl+Y. The picture showed twice until I closed the note.");
        const attach = dialog.getByRole("switch", { name: "Attach diagnostic report" });
        if (!(await attach.isChecked())) await attach.click();
        await expect(dialog.getByRole("textbox", { name: "Diagnostic report, as it will be posted" })).toBeVisible({ timeout: 15_000 });
        await s.window("feedback-problem");
        const send = dialog.getByRole("button", { name: "Send", exact: true });
        await expect(send).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
        await send.click();
        await expect(dialog.getByText("Feedback sent")).toBeVisible({ timeout: 20_000 });
        await expect(dialog.getByText("Issue #128")).toBeVisible();
        await s.window("feedback-sent");
        await page.keyboard.press("Escape");
      });
      await soft("problem-setup-stopped", async () => {
        await s.l.app.evaluate(({ ipcMain }, account) => {
          ipcMain.removeHandler("firstRun:account");
          ipcMain.handle("firstRun:account", () => ({ account, gcm: true, gh: false }));
          ipcMain.removeHandler("projects:repoTaken");
          ipcMain.handle("projects:repoTaken", () => false);
          ipcMain.removeHandler("projects:create");
          ipcMain.handle("projects:create", (event, input: { request?: string }) => {
            const steps = ["check", "folder", "history", "profile", "repository", "push"];
            for (const step of steps.slice(0, 2)) for (const done of [false, true]) event.sender.send("projects:createProgress", { steps, step, done, request: input.request });
            event.sender.send("projects:createProgress", { steps, step: "history", done: false, request: input.request });
            throw new Error("offline");
          });
        }, SHOWCASE_ACCOUNT);
        await editor.focus();
        await page.keyboard.press("Control+Alt+O");
        await page.getByRole("dialog", { name: "Open", exact: true }).getByRole("button", { name: "New project…", exact: true }).click();
        const wizard = page.getByRole("dialog", { name: "New project", exact: true });
        await wizard.getByRole("textbox", { name: "Project name", exact: true }).fill("Garden journal");
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        await wizard.getByRole("radio", { name: "On GitHub", exact: true }).click();
        await expect(wizard.getByRole("button", { name: "Next", exact: true })).toBeEnabled({ timeout: 15_000 });
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        await wizard.getByRole("button", { name: "Green", exact: true }).click();
        await wizard.getByRole("button", { name: "Leaf", exact: true }).click();
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
        const create = wizard.getByRole("button", { name: "Create project", exact: true }).last();
        await create.focus();
        await page.keyboard.press("Enter");
        // Stopped before anything was made: project.new.failed, with Change… (recovery "folder"); Retry is only for a made project that didn't open.
        await expect(wizard.getByText(say("project.new.failed"))).toBeVisible({ timeout: 15_000 });
        await expect(wizard.getByRole("button", { name: say("project.new.change"), exact: true })).toBeVisible();
        await s.window("problem-setup-stopped");
        await page.keyboard.press("Escape");
      });
    } finally {
      await s.close();
    }
    expect(missed, missed.join("\n")).toEqual([]);
  });

  // Batch 3: writing (focus mode, formatting, the slash menu, tables, a link's card), and the problems the showcase
  // project reaches with one answer faked (Delete project refused, an AI service refusing its key).
  t("batch three writing and problems", async () => {
    const s = await scene(theme, {
      before: ({ userData }) => writeFileSync(join(userData, DATA_FILES.ai), JSON.stringify({
        version: 2, writer: "openai",
        connections: [{ id: "openai", provider: "openai", name: "OpenAI", endpoint: "https://api.openai.com/v1", model: "gpt-4o-mini" }],
      })),
    });
    const { page } = s;
    const missed: string[] = [];
    const soft = async (name: string, fn: () => Promise<void>) => {
      if (skipScene(name)) return;
      try { await fn(); } catch (error) {
        missed.push(`${name}: ${String(error).split("\n")[0]} @ ${(error as Error).stack?.split("\n").find((l) => l.includes("help-catalog.spec.ts"))?.trim()}`);
        await captureWindow(s.l, join(OUT, "failed"), `${name}-${theme}`).catch(() => {});
        for (let i = 0; i < 3; i++) await page.keyboard.press("Escape");
      }
    };
    const editor = page.getByRole("textbox", { name: "Note" });
    const focusOn = () => page.evaluate(() => document.documentElement.dataset.focus !== undefined);
    /** The window as it is, the caret and any open menu or card kept (s.window blurs first). */
    const caret = (name: string) => captureWindow(s.l, OUT, `help-${name}-${theme}`);
    try {
      await soft("focus-mode", async () => {
        await openNote(page, PUBLISHED);
        await page.getByText("So I keep the screen quiet").click();
        await page.keyboard.press("F8");
        await expect.poll(focusOn).toBe(true);
        await page.waitForTimeout(600);
        await s.window("focus-mode-on");
        await page.keyboard.press("F8");
        await expect.poll(focusOn).toBe(false);
        await page.waitForTimeout(600);
        await s.window("focus-mode-off");
      });
      await soft("toolbar-format", async () => {
        await openNote(page, RICH);
        await page.getByText("Build the shelves").click();
        await page.waitForTimeout(400);
        await caret("toolbar-format");
      });
      await soft("slash-menu", async () => {
        await openNote(page, "Compost notes");
        await typeAtEnd(s, "");
        await page.keyboard.press("Enter");
        await page.keyboard.type("/");
        await expect(page.getByRole("listbox", { name: "Insert a block" })).toBeVisible();
        await page.waitForTimeout(300);
        await caret("slash-menu");
        await page.keyboard.press("Escape");
        await page.keyboard.press(`${mod}+Z`);
        await page.keyboard.press(`${mod}+Z`);
      });
      await soft("table-edit", async () => {
        await openNote(page, "Spring planting");
        await page.getByRole("cell", { name: "Tomatoes" }).click();
        await page.waitForTimeout(400);
        await caret("table-edit");
      });
      await soft("table-menu", async () => {
        await page.getByRole("cell", { name: "Tomatoes" }).click({ button: "right" });
        await expect(page.getByRole("menu").first()).toBeVisible();
        await s.window("table-menu");
        await page.keyboard.press("Escape");
      });
      await soft("link-card", async () => {
        await openNote(page, "Garden log");
        await fullNote(page);
        // The caret in a link shows its card.
        await page.getByText("See the plan in").click();
        await page.keyboard.press("End");
        await page.keyboard.press("ArrowLeft");
        await page.keyboard.press("ArrowLeft");
        const card = page.getByRole("region", { name: "Link", exact: true });
        await expect(card).toBeVisible({ timeout: 10_000 });
        await page.waitForTimeout(300);
        await caret("link-card");
        await page.keyboard.press("Escape");
      });
      await soft("problem-delete-not-admin", async () => {
        // GitHub says the signed-in account isn't an admin of the project's repository.
        await s.l.app.evaluate(({ ipcMain }, account) => {
          ipcMain.removeHandler("firstRun:account");
          ipcMain.handle("firstRun:account", () => ({ account, gcm: true, gh: false }));
          ipcMain.removeHandler("workspace:repoStatus");
          ipcMain.handle("workspace:repoStatus", () => ({ state: "exists", admin: false, owner: "garden-club" }));
        }, SHOWCASE_ACCOUNT);
        await editor.focus();
        await settings(page, "Project");
        await page.getByRole("button", { name: say("project.delete.entry"), exact: true }).click();
        await expect(page.getByText(say("project.delete.problem.notAdmin")).first()).toBeVisible({ timeout: 15_000 });
        await s.window("problem-delete-not-admin");
        await page.keyboard.press("Escape");
        await page.keyboard.press("Escape");
      });
      await soft("problem-ai-test-failed", async () => {
        await s.l.app.evaluate(({ ipcMain }) => {
          ipcMain.removeHandler("ai:test");
          ipcMain.handle("ai:test", () => ({ aiError: { code: "unauthorized", detail: "Incorrect API key provided." } }));
        });
        await editor.focus();
        await settings(page, "AI");
        const dialog = page.getByRole("dialog", { name: "Settings" });
        await dialog.getByRole("button", { name: /^Test/ }).first().click();
        await expect(dialog.getByText(/^Test failed:/).first()).toBeVisible({ timeout: 15_000 });
        await s.window("problem-ai-test-failed");
        await page.keyboard.press("Escape");
      });
      await soft("image-caption-ai", async () => {
        // A vision model on this computer (faked) writes the seedlings' caption; it's ready to review.
        await s.l.app.evaluate(({ ipcMain }) => {
          ipcMain.removeHandler("ai:captionSettings");
          ipcMain.handle("ai:captionSettings", () => ({ writer: "local", connections: [{ id: "local", provider: "ollama", name: "Ollama", endpoint: "http://127.0.0.1:11434", model: "llava", imageCapable: true }] }));
          ipcMain.removeHandler("ai:captionStart");
          ipcMain.handle("ai:captionStart", (event, id: string) => {
            const words = ["Pea and tomato ", "seedlings in a tray ", "on a sunny windowsill."];
            void (async () => {
              for (const text of words) { await new Promise((r) => setTimeout(r, 80)); event.sender.send("ai:captionEvent", { id, type: "delta", text }); }
              event.sender.send("ai:captionEvent", { id, type: "done" });
            })();
          });
        });
        await openNote(page, "Garden log");
        await fullNote(page);
        const seedlings = page.locator("img[alt^='Rows of green seedlings']");
        await seedlings.click({ button: "right" });
        await page.getByRole("menuitem", { name: say("image.ai.menu"), exact: true }).click();
        const dialog = page.getByRole("dialog").filter({ has: page.getByRole("button", { name: say("image.ai.generate"), exact: true }) });
        const generate = dialog.getByRole("button", { name: say("image.ai.generate"), exact: true });
        await expect(generate).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
        await generate.click();
        await expect(dialog.getByText("on a sunny windowsill.").first().or(dialog.locator("textarea").filter({ hasText: "windowsill" }))).toBeVisible({ timeout: 15_000 });
        await page.waitForTimeout(400);
        await caret("image-caption-ai");
        await page.keyboard.press("Escape");
      });
      await soft("problem-sharing-setup", async () => {
        // Sharing off on this project; turning it on, GitHub asks to wait while the site uploads.
        await s.l.app.evaluate(({ ipcMain }, site) => {
          ipcMain.removeHandler("access:load");
          ipcMain.handle("access:load", () => ({ available: true, configured: false, vault: false, setupAvailable: true, site: "", grants: [] }));
          ipcMain.removeHandler("sharing:setupPreview");
          ipcMain.handle("sharing:setupPreview", () => ({ owner: "maya-chen", name: "notebook", site, existing: true }));
          ipcMain.removeHandler("sharing:setupEnable");
          ipcMain.handle("sharing:setupEnable", async (event) => {
            for (const step of ["check", "create", "prepare", "push"]) { event.sender.send("sharing:setupStep", step); await new Promise((r) => setTimeout(r, 120)); }
            throw new Error("sharing:ratelimited");
          });
        }, SCENE_SITE);
        // A fresh window reads the faked listing.
        await page.reload();
        await expect(editor).toBeVisible({ timeout: 20_000 });
        await settings(page, "Sharing");
        const dialog = page.getByRole("dialog", { name: "Settings" });
        await dialog.getByRole("button", { name: "Turn on sharing…", exact: true }).click();
        const confirmation = page.getByRole("dialog", { name: /^Turn on sharing for/ });
        await confirmation.getByRole("button", { name: "Turn on sharing", exact: true }).click();
        await expect(confirmation.getByText(say("sharing.setup.problem.ratelimited"), { exact: false })).toBeVisible({ timeout: 15_000 });
        await s.window("problem-sharing-setup");
        await page.keyboard.press("Escape");
      });
    } finally {
      await s.close();
    }
    expect(missed, missed.join("\n")).toEqual([]);
  });

  // Outside a project: a quick note in Local notes (create-notes-and-folders) and a text file on its own
  // (open-a-project-or-file), each in a disposable folder under the scene root.
  t("outside a project", async () => {
    const parent = process.env.FOCUS_NOTES_SCENE_ROOT || tempDirs().docs;
    const home = join(parent, "Local notes"), loose = join(parent, "Garden");
    for (const dir of [home, loose]) if (existsSync(dir)) throw new Error(`${dir} exists: not a fixture folder`);
    mkdirSync(home); mkdirSync(loose);
    const pids: number[] = [];
    try {
      const run = async (scene: string, opts: { note: string; text: string; args?: string[] }, act: (l: Launched) => Promise<void>) => {
        const dirs = tempDirs();
        writeFileSync(opts.note, opts.text);
        writeFileSync(join(dirs.userData, DATA_FILES.state), JSON.stringify({ version: 1, firstRun: "done", localNotes: true, projectIntroSeen: true, focusMode: false, appearance: theme, lastNotePath: opts.note }));
        writeFileSync(join(dirs.userData, "window.json"), JSON.stringify({ version: 1, bounds: { x: 40, y: 40, ...WINDOW } }));
        const l = await launch({ ...dirs, docs: home }, { FOCUS_NOTES_LOCAL_NOTES: "1", FOCUS_NOTES_LOCAL_NOTES_HOME: home }, { args: [...ARGS, ...(opts.args ?? [])] });
        pids.push(l.pid);
        try {
          await expect(l.page.getByRole("textbox", { name: "Note", exact: true })).toBeVisible({ timeout: 20_000 });
          await act(l);
          await captureWindow(l, OUT, `help-${scene}-${theme}`);
        } finally { await quit(l); }
      };
      if (!skipScene("quick-note")) await run("quick-note", { note: join(home, "Groceries.md"), text: "# Groceries\n\n- Lemons\n- Red lentils\n- Sandpaper, fine\n" }, async (l) => {
        await l.page.waitForTimeout(800);
        await l.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      });
      const seeds = join(loose, "Seed order.txt");
      if (!skipScene("file-on-its-own")) await run("file-on-its-own", { note: seeds, text: "Seed order\n\nPeas, Kelvedon Wonder: 2 packets\nTomato, Gardener's Delight: 1 packet\nBasil, Genovese: 1 packet\n", args: [seeds] }, async (l) => {
        await l.page.keyboard.press(`${mod}+,`);
        const dialog = l.page.getByRole("dialog", { name: "Settings", exact: true });
        await dialog.getByRole("tab", { name: "This file", exact: true }).click();
        await expect(dialog.getByText(say("file.settings.outside")).first()).toBeVisible();
        await l.page.waitForTimeout(400);
      });
    } finally {
      if (process.platform === "win32" && pids.length) execFileSync("pwsh", ["-NoProfile", "-File", join(repoRoot, "tools", "dev", "close-test-apps.ps1"), "-OnlyPid", pids.join(",")], { stdio: "inherit" });
      for (const dir of [home, loose]) rmSync(dir, { recursive: true, force: true });
    }
  });
  // notes-folder-missing: a project kept on GitHub whose folder was moved away, backed up yesterday; recovery offers
  // Find the folder, Download your notes again and Start with an empty folder.
  t("problem folder missing", async () => {
    test.setTimeout(120_000);
    const w = await world({ gcm: true });
    w.gh.login = SHOWCASE_ACCOUNT.login;
    w.gh.add({ owner: SHOWCASE_ACCOUNT.login, name: "garden-journal", files: [".focus-notes/workspace.json", "notes/Garden log.md"] }).pushedAt = new Date(Date.now() - 86_400_000).toISOString();
    w.fakes.store(w.gh.token);
    const parent = process.env.FOCUS_NOTES_SCENE_ROOT || w.root;
    const folder = join(parent, "Garden journal");
    w.dirs.docs = folder;
    writeFileSync(join(w.dirs.userData, DATA_FILES.workspace), JSON.stringify({ version: 1, folder, kind: "github", repository: `${SHOWCASE_ACCOUNT.login}/garden-journal`, account: SHOWCASE_ACCOUNT.login }));
    writeFileSync(join(w.dirs.userData, DATA_FILES.state), JSON.stringify({ version: 1, firstRun: "done", appearance: theme, lastNotePath: join(folder, "notes", "Garden log.md") }));
    writeFileSync(join(w.dirs.userData, "window.json"), JSON.stringify({ version: 1, bounds: { x: 40, y: 40, width: WINDOW.width, height: 940 } }));
    const l = await launch(w.dirs, w.env, { firstRun: false, args: ARGS });
    try {
      await l.app.evaluate(({ shell }) => { shell.openExternal = async () => {}; });
      // Tall enough for all three ways back.
      await l.app.evaluate(({ BrowserWindow }, w) => BrowserWindow.getAllWindows()[0]!.setContentSize(w, 940), WINDOW.width);
      await expect(l.page.getByRole("heading", { name: say("recover.title"), exact: true })).toBeVisible({ timeout: 20_000 });
      await expect(l.page.getByRole("button", { name: /^Download your notes again/ })).toBeVisible({ timeout: 20_000 });
      await l.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await captureWindow(l, OUT, `help-problem-folder-missing-${theme}`);
    } finally {
      await quit(l);
      if (process.platform === "win32") execFileSync("pwsh", ["-NoProfile", "-File", join(repoRoot, "tools", "dev", "close-test-apps.ps1"), "-OnlyPid", String(l.pid)], { stdio: "inherit" });
      if (w.server.listening) w.server.close();
    }
  });
}
