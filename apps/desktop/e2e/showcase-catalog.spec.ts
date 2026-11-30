/**
 * The showcase catalogue (D-441): the showcase dataset (showcase.ts) in the app, scene by scene, light and dark, for
 * Help articles, the product site and review. Scenes are named `<scene>-<theme>.png`; Help's are `help-<scene>-…`
 * as they're added (documentations/architecture/showcase-data.md says how to add one).
 *
 * Opt in with `FOCUS_NOTES_CAPTURE_SHOWCASE=1` (and `FOCUS_NOTES_E2E=1`); `FOCUS_NOTES_SHOWCASE_OUT` names the
 * folder; `FOCUS_NOTES_SCENE_ROOT` (C:\Users\Public\Documents, say) keeps people's paths out of the pictures.
 * Fakes only: no network, no real GitHub; captures are the app's own window (D-141).
 */
import { test, expect } from "./fixtures.ts";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { files, mod } from "./surfaces.ts";
import { repoRoot } from "./github-world.ts";
import { captureWindow, fullNote, openNote, openThemes } from "./scene-capture.ts";
import { expectNoGlobeUnderPrivate, startSharedProject } from "./scene-sharing.ts";
import { OTHER_PROJECTS, PROBLEMS, PUBLISHED, RICH, SHARED } from "./showcase.ts";
import messages from "../../../packages/views/messages/en.json" with { type: "json" };

test.skip(process.env.FOCUS_NOTES_CAPTURE_SHOWCASE !== "1", "Opt in with FOCUS_NOTES_CAPTURE_SHOWCASE=1");

const WINDOW = { width: 1280, height: 800 };
const OUT = process.env.FOCUS_NOTES_SHOWCASE_OUT ?? join(repoRoot, "test-results", "showcase-capture");
const say = (key: string) => (messages as Record<string, string>)[key]!;

for (const theme of ["light", "dark"] as const) {
  test(`D-441: the showcase, ${theme}`, async () => {
    test.setTimeout(300_000);
    const { l, page, close, privateRemote } = await startSharedProject({ theme, size: WINDOW, deleted: true });
    const capture = (name: string) => captureWindow(l, OUT, `${name}-${theme}`);
    const blur = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    const editor = page.getByRole("textbox", { name: "Note" });
    try {
      await openNote(page, RICH);
      // A rich note: headings, a picture with its caption, lists, tasks, a table, a quote, code and links.
      await fullNote(page);
      await expect(editor.locator("h1").first()).toHaveText(RICH);
      const plan = page.locator("img[alt^='Floor plan of the reading room']");
      await expect.poll(() => plan.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await capture("rich-note");
      await editor.locator("table").scrollIntoViewIfNeeded();
      await capture("rich-note-more");

      // Files: several notes in folders, opened files, the shared and published marks.
      for (const title of ["Reading list", SHARED, PUBLISHED]) await openNote(page, title);
      await files(page);
      await expectNoGlobeUnderPrivate(page);
      for (const folder of ["Garden", "Projects"]) {
        await page.getByRole("treeitem", { name: folder, exact: true }).click();
        await page.keyboard.press("ArrowRight");
      }
      await expect(page.getByRole("treeitem", { name: /^Garden log\b/ })).toBeVisible();
      await blur();
      await capture("files");

      // Recently deleted: two notes the project deleted.
      await page.getByRole("button", { name: /^Recently deleted/ }).click();
      await expect(page.getByText("Opening paragraph").first()).toBeVisible({ timeout: 15_000 });
      await blur();
      await capture("recently-deleted");
      await page.keyboard.press("Escape");
      await editor.focus();

      // Projects: this one and the others on this computer, each in its own colour and logo.
      await page.keyboard.press("Control+Alt+O");
      const open = page.getByRole("dialog", { name: "Open", exact: true });
      await expect(open).toBeVisible();
      for (const { name } of OTHER_PROJECTS) await expect(open.getByText(name, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
      await blur();
      await capture("projects");
      await page.keyboard.press("Escape");
      await expect(open).toBeHidden();

      // Themes.
      await editor.focus();
      await openThemes(page);
      await capture("themes");
      await page.keyboard.press("Escape");

      // A problem: backing up while offline. The changes stay on this computer; the icon says offline.
      const offline = PROBLEMS.find((p) => p.id === "sync-offline")!;
      await openNote(page, PUBLISHED);
      await fullNote(page);
      renameSync(privateRemote, `${privateRemote}.away`);
      await openNote(page, "Reading list");
      await editor.click();
      await page.keyboard.press(`${mod}+End`);
      await page.keyboard.press("Enter");
      await page.keyboard.type("Pilgrim at Tinker Creek");
      await page.keyboard.press(`${mod}+Shift+S`);
      await expect(page.getByText(say(offline.message))).toBeVisible({ timeout: 20_000 });
      await capture("problem-offline");
      renameSync(`${privateRemote}.away`, privateRemote);
    } finally {
      await close();
    }
  });
}
