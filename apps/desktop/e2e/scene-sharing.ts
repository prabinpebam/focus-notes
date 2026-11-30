/**
 * The site's and the Store's 1.1 scenes of a project in use (D-437): a named Private + Public project window in its
 * colour, the demo notes as private notes but one, which is public and so published (its globe mark, under Public),
 * and one private note shared with a link (its share mark), so Files, Opened files and Share details show what a
 * project looks like once it's shared (showcase.ts has the notes, D-441). Fakes only: no network, no real GitHub,
 * and an in-memory clipboard.
 */
import { expect, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { DATA_FILES } from "../../../packages/core/src/inventory.ts";
import { FakeGitHub } from "../../../packages/github/test/fake-github.ts";
import { serveFakeGitHub } from "../test/fake-pages.ts";
import { accessStore } from "../src/main/share/access.ts";
import { launch, quit, tempDirs, type Launched } from "./helpers.ts";
import { configure, configureSharing, git, write } from "./instance.ts";
import { repoRoot } from "./github-world.ts";
import { scheme, mod } from "./surfaces.ts";
import type { Size } from "./scene-capture.ts";
import { DELETED_NOTES, DEMO_PICTURES, HISTORY_NOTE, NOTE_VERSIONS, OTHER_PROJECTS, PUBLISHED, SCENE_ACCOUNT as ACCOUNT, SHOWCASE_ACCOUNT, SCENE_NOTES, SCENE_PROJECT, SCENE_SITE, SHARED } from "./showcase.ts";

export { PUBLISHED, SCENE_PROJECT, SHARED };

/** The folders a compact project leaves out. */
const COMPACT_LEAVES_OUT = /^(Projects|Recipes)\//;

/** `privateRemote` is the private notes' bare remote: move it away for the offline problem (PROBLEMS in showcase.ts). */
export type SharedProject = { l: Launched; page: Page; close: () => Promise<void>; privateRemote: string; root: string; priv: string };

/** Commits as the showcase's person (Note history names who saved each version). */
const person = (dir: string) => { git(dir, "config", "user.name", SHOWCASE_ACCOUNT.name); git(dir, "config", "user.email", `${SHOWCASE_ACCOUNT.login}@users.noreply.github.com`); };
/** Runs `fn` with Git's author and committer dates at `when`, so a commit's time reads the same every run. */
function dated<T>(when: Date, fn: () => T): T {
  process.env.GIT_AUTHOR_DATE = process.env.GIT_COMMITTER_DATE = when.toISOString();
  try { return fn(); } finally { delete process.env.GIT_AUTHOR_DATE; delete process.env.GIT_COMMITTER_DATE; }
}
/** `days` before today at `hours`:`minutes`, local time. */
function daysAgo(days: number, hours: number, minutes = 0) {
  const when = new Date();
  when.setDate(when.getDate() - days);
  when.setHours(hours, minutes, 0, 0);
  return when;
}

/**
 * Where the project folders go: FOCUS_NOTES_SCENE_ROOT when set (a plain folder such as C:\Users\Public\Documents,
 * so a Projects card's path reads like a person's), else a temporary folder. Each folder made there carries MARKER
 * and is removed after the run; a folder of the same name without it is someone's own, and the run stops untouched.
 */
const MARKER = ".focus-notes-scene-fixture";
function fixtureFolders(parent: string, names: readonly string[]) {
  const folders = names.map((name) => join(parent, name));
  for (const folder of folders) {
    if (existsSync(folder) && !existsSync(join(folder, MARKER))) throw new Error(`${folder} exists and isn't a scene fixture: not touching it`);
  }
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, MARKER), "Made by apps/desktop/e2e/scene-sharing.ts; removed after each capture run.\n");
  }
  return () => { for (const folder of folders) if (existsSync(join(folder, MARKER))) rmSync(folder, { recursive: true, force: true }); };
}

function otherProjects(dirs: { docs: string; userData: string }, root: string) {
  for (const p of OTHER_PROJECTS) {
    const folder = join(root, p.name);
    write(join(folder, ".focus-notes", "workspace.json"), '{ "formatVersion": 1 }\n');
    for (const [file, text] of Object.entries(p.notes)) write(join(folder, "notes", file), text);
    git(folder, "init", "-q", "-b", "main");
    if (p.github) git(folder, "remote", "add", "origin", `https://github.com/${p.github}.git`);
    const profile = join(dirs.userData, "project-profiles", p.name.toLowerCase().replace(/\s+/g, "-"));
    write(join(profile, "project-folder.txt"), folder);
    write(join(profile, "workspace.json"), JSON.stringify({ version: 1, folder, kind: "local" }));
    // Each card in its own colour and logo, as the project's window would be (keyed by the folder's real path).
    write(join(profile, "state.json"), JSON.stringify({ version: 1, firstRun: "done", lastNotePath: "", projectIntroSeen: true, projectSettings: { [realpathSync(folder)]: { name: p.name, accent: p.accent, logo: p.logo, watermark: "off", font: "app", theme: "app" } } }));
  }
}

/**
 * The project open on `first` (a title in SCENE_NOTES), in `theme`: a Private + Public project (public `notes/` with
 * `private/` as a submodule, each a local bare remote behind FakeGitHub), so PUBLISHED sits under Public with its
 * globe and SHARED under Private, shared by link and access code (made the way the app makes it). `size` is the
 * window's outer bounds; `args` go to Electron; `compact` leaves two folders out, so a small window's Files shows
 * Opened files, Private and Public without scrolling; `deleted` adds DELETED_NOTES to Recently deleted. `before` runs
 * once the project is made and pushed, before the app starts: where a scene sets up its state (changes waiting, a lock).
 * HISTORY_NOTE always has NOTE_VERSIONS behind it, for Note history.
 */
export async function startSharedProject(opts: { theme: "light" | "dark"; size: Size; args?: string[]; first?: string; compact?: boolean; deleted?: boolean; before?: (p: { root: string; priv: string; userData: string }) => void }): Promise<SharedProject> {
  const temp = tempDirs();
  const parent = process.env.FOCUS_NOTES_SCENE_ROOT || temp.docs;
  const removeFolders = fixtureFolders(parent, [SCENE_PROJECT.name, ...OTHER_PROJECTS.map((p) => p.name)]);
  const root = join(parent, SCENE_PROJECT.name);
  const priv = join(root, "private");
  const dirs = { ...temp, docs: root };
  const url = (repo: string) => `https://github.com/${ACCOUNT}/${repo}.git`;
  const bare = (repo: string) => join(dirs.userData, `${repo}.git`).replace(/\\/g, "/");
  const insteadOf = ["notebook", "notebook-private"].flatMap((repo) => ["-c", `url.${bare(repo)}.insteadOf=${url(repo)}`]);
  for (const repo of ["notebook", "notebook-private"]) git(dirs.userData, "init", "-q", "--bare", "-b", "main", bare(repo));
  // The private notes, pushed first: the public repository records them as its `private` submodule.
  const seed = join(dirs.userData, "seed-private");
  for (const [path, text] of Object.entries(SCENE_NOTES.private)) if (!opts.compact || !COMPACT_LEAVES_OUT.test(path)) write(join(seed, "notes", ...path.split("/")), text);
  for (const [path, make] of Object.entries(DEMO_PICTURES)) if (!opts.compact || !COMPACT_LEAVES_OUT.test(path)) { mkdirSync(join(seed, "notes", ...path.split("/"), ".."), { recursive: true }); writeFileSync(join(seed, "notes", ...path.split("/")), make()); }
  git(seed, "init", "-q", "-b", "main");
  configure(seed);
  person(seed);
  const history = join(seed, "notes", ...HISTORY_NOTE.split("/"));
  const now = readFileSync(history, "utf8");
  for (const v of NOTE_VERSIONS) {
    write(history, v.text);
    git(seed, "add", "-A", "--", `notes/${HISTORY_NOTE}`);
    dated(daysAgo(v.daysAgo, 9, 30), () => git(seed, "commit", "-qm", `Update notes/${HISTORY_NOTE}`));
  }
  write(history, now);
  git(seed, "add", "-A");
  git(seed, "commit", "-qm", "Start");
  if (opts.deleted) {
    for (const [path, text] of Object.entries(DELETED_NOTES)) write(join(seed, "notes", ...path.split("/")), text);
    git(seed, "add", "-A");
    git(seed, "commit", "-qm", "Add drafts");
    git(seed, "rm", "-q", "-r", ...Object.keys(DELETED_NOTES).map((path) => `notes/${path}`));
    // Deleted yesterday at 16:20, so Recently deleted reads the same every run (inside its 30 days).
    dated(daysAgo(1, 16, 20), () => git(seed, "commit", "-qm", "Delete drafts"));
  }
  git(seed, ...insteadOf, "push", "-q", url("notebook-private"), "main");
  git(root, "init", "-q", "-b", "main");
  configure(root);
  person(root);
  for (const repo of ["notebook", "notebook-private"]) git(root, "config", `url.${bare(repo)}.insteadOf`, url(repo));
  git(root, "remote", "add", "origin", url("notebook"));
  write(join(root, ".focus-notes", "workspace.json"), '{"formatVersion":1}\n');
  for (const [path, text] of Object.entries(SCENE_NOTES.public)) write(join(root, "notes", ...path.split("/")), text);
  git(root, ...insteadOf, "submodule", "add", "-q", "-b", "main", url("notebook-private"), "private");
  configure(priv);
  person(priv);
  for (const repo of ["notebook", "notebook-private"]) git(priv, "config", `url.${bare(repo)}.insteadOf`, url(repo));
  git(priv, "checkout", "-q", "main");
  await configureSharing(dirs, SCENE_SITE);
  await accessStore({
    dir: () => priv, site: async () => SCENE_SITE,
    write: async (file, text) => writeFileSync(file, text), written: () => {},
    // Shares are matched by path; the note keeps no id front matter, which the editor would show in the picture.
    writeNoteId: async () => {},
  }).apply({ op: "createItem", item: { path: `${SHARED}.md`, label: SHARED, folder: false, includeLater: false }, notes: [`${SHARED}.md`], link: true, passcode: { generate: true },
    expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString() });
  git(priv, "add", "-A");
  git(priv, "commit", "-qm", "Share Lisbon trip");
  git(priv, "push", "-q", "origin", "main");
  git(root, "add", "-A");
  git(root, "commit", "-qm", "Start");
  git(root, "push", "-q", "-u", "origin", "main");
  const title = opts.first ?? PUBLISHED;
  const first = `${title}.md` in SCENE_NOTES.public ? join(root, "notes", `${title}.md`) : join(priv, "notes", ...`${title}.md`.split("/"));
  write(join(dirs.userData, DATA_FILES.state), JSON.stringify({
    version: 1, firstRun: "done", projectIntroSeen: true, appearance: opts.theme, focusMode: false, lastNotePath: first,
    projectSettings: { [root]: { name: SCENE_PROJECT.name, accent: SCENE_PROJECT.accent, logo: SCENE_PROJECT.logo, watermark: "off", font: "app", theme: "app" } },
  }));
  write(join(dirs.userData, "window.json"), JSON.stringify({ version: 1, bounds: { x: 40, y: 40, width: opts.size.width, height: opts.size.height } }));
  otherProjects(dirs, parent);
  opts.before?.({ root, priv, userData: dirs.userData });
  const github = new FakeGitHub("focus-notes-local-candidate");
  github.add({ owner: ACCOUNT, name: "notebook", files: [".focus-notes/workspace.json", `notes/${PUBLISHED}.md`, ".github/workflows/pages.yml"] });
  github.add({ owner: ACCOUNT, name: "notebook-private", private: true, files: ["notes/Reading list.md"] });
  const fake = await serveFakeGitHub(github);

  let l: Launched;
  try {
    l = await launch(dirs, { FOCUS_NOTES_CANDIDATE_GITHUB_API: fake.origin, FOCUS_NOTES_CANDIDATE_SITE: "", FOCUS_NOTES_MEMORY_CLIPBOARD: "1", FOCUS_NOTES_IDLE_COMMIT_MS: "600000" }, { args: opts.args });
  } catch (error) {
    await fake.close();
    removeFolders();
    throw error;
  }
  const close = async () => {
    try { await quit(l); } finally {
      if (process.platform === "win32") execFileSync("pwsh", ["-NoProfile", "-File", join(repoRoot, "tools", "dev", "close-test-apps.ps1"), "-OnlyPid", String(l.pid)], { stdio: "inherit" });
      await fake.close();
      removeFolders();
    }
  };
  try {
    const { page } = l;
    await l.app.evaluate(({ shell }, fixture) => {
      shell.openExternal = async () => {};
      const nativeFetch = globalThis.fetch;
      globalThis.fetch = (input, init) => {
        const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
        return url.hostname.endsWith(".github.io") ? nativeFetch(`${fixture.origin}/pages/${url.hostname}${url.pathname}`, init) : nativeFetch(input, init);
      };
    }, { origin: fake.origin });
    await expect(page.getByRole("textbox", { name: "Note" })).toBeVisible();
    await scheme(page, opts.theme);
    await page.keyboard.press(`${mod}+Shift+E`);
    await expect(sharedRow(page)).toBeVisible({ timeout: 15_000 });
    await expect(publishedRow(page).locator('[data-badge="published"]')).toBeVisible({ timeout: 15_000 });
    await expectNoGlobeUnderPrivate(page);
    await page.keyboard.press("Escape");
    return { l, page, close, privateRemote: bare("notebook-private"), root, priv };
  } catch (error) {
    await close();
    throw error;
  }
}
/** The shared note's and the published note's rows in Files. */
export const sharedRow = (page: Page) => page.getByRole("treeitem", { name: new RegExp(`^${SHARED}, Shared\\b`) });
export const publishedRow = (page: Page) => page.getByRole("treeitem", { name: new RegExp(`^${PUBLISHED}\\b`) });

/**
 * The guard in the picture itself (main, 27 November 19:13): every Files row with the published globe is under the
 * Public root, none under Private; and there is one, so the guard can't pass on an empty tree.
 */
export async function expectNoGlobeUnderPrivate(page: Page) {
  const rows = await page.getByRole("tree", { name: "Notes and folders" }).evaluate((tree) => {
    let root = "";
    const out: { root: string; name: string }[] = [];
    for (const row of tree.querySelectorAll<HTMLElement>('[role="treeitem"]')) {
      if (row.getAttribute("aria-level") === "1") root = row.textContent?.trim() ?? "";
      if (row.querySelector('[data-badge="published"]')) out.push({ root, name: row.textContent?.trim() ?? "" });
    }
    return out;
  });
  expect(rows.length, "a published row in Files").toBeGreaterThan(0);
  for (const row of rows) expect(row.root, `“${row.name}” has the published globe`).toMatch(/^Public/);
}