/**
 * Recently deleted review captures (D-440): the list with excerpts (light and dark), a row's ⋯ menu,
 * the hover preview, the loading shimmer, and a deleted note opened read-only. The app's own window
 * (capturePage, never the screen, D-141). Runs only with FOCUS_NOTES_CAPTURE_DELETED=1; files go to
 * FOCUS_NOTES_DELETED_OUT (default test-results/review/recently-deleted).
 */
import { test, expect } from "./fixtures.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, quit } from "./helpers.ts";
import { configure, git, instance } from "./instance.ts";
import { captureWindow } from "./scene-capture.ts";
import { mod, scheme } from "./surfaces.ts";

test.skip(process.env.FOCUS_NOTES_CAPTURE_DELETED !== "1", "Recently deleted captures only");

const OUT = process.env.FOCUS_NOTES_DELETED_OUT ?? join(import.meta.dirname, "..", "..", "..", "test-results", "review", "recently-deleted");

export const DELETED_NOTES: Record<string, string> = {
  "rice-pudding.md": "---\nid: 01J0RICE\n---\n# Rice pudding\n\nSimmer the rice slowly in whole milk with a split vanilla pod and a strip of lemon peel. Stir often so it never catches, and add the sugar only at the end.\n\nServe warm with a spoon of jam, or cold the next morning with a little extra milk stirred through.\n",
  "design-up.md": "# Design review notes\n\n- The **toolbar** feels crowded at small widths; try hiding *Turn into* behind More.\n- Spacing between the Files rows reads uneven when a row wraps.\n- [Prototype link](https://example.com) still points at the old build.\n",
  "untitled-3.md": "# Untitled 3\n",
  "letters.md": "# Letters to a younger writer\n\nYou will not believe this now, but the drafts you are ashamed of are the ones that teach you the most. Keep them. Read them a year later and notice how much you already knew.\n",
};

test("D-440: Recently deleted captures", async () => {
  test.setTimeout(180_000);
  const { dirs } = instance();
  const priv = join(dirs.docs, "private");
  configure(priv);
  mkdirSync(join(priv, "notes"), { recursive: true });
  for (const [name, text] of Object.entries(DELETED_NOTES)) writeFileSync(join(priv, "notes", name), text);
  git(priv, "add", "-A");
  git(priv, "commit", "-q", "-m", "Add notes");
  for (const name of Object.keys(DELETED_NOTES)) {
    git(priv, "rm", "-q", `notes/${name}`);
    git(priv, "commit", "-q", "-m", `Delete notes/${name}`);
  }
  const l = await launch(dirs, { FOCUS_NOTES_IDLE_COMMIT_MS: "600000" });
  const { page } = l;
  const shot = async (name: string, el = page.getByRole("complementary", { name: "Files", exact: true })) => {
    mkdirSync(OUT, { recursive: true });
    await el.screenshot({ path: join(OUT, `${name}.png`), animations: "allow" });
  };
  try {
    await expect(page.getByRole("textbox", { name: "Note", exact: true })).toBeVisible();
    // Listing waits until the test lets it go, so its shimmer can be captured.
    await l.app.evaluate(({ ipcMain }) => {
      const handlers: unknown = Reflect.get(ipcMain, "_invokeHandlers");
      if (!(handlers instanceof Map)) throw new Error("Electron invoke handlers are unavailable");
      const original = handlers.get("history:deleted") as (...a: unknown[]) => unknown;
      let first = true;
      ipcMain.removeHandler("history:deleted");
      ipcMain.handle("history:deleted", async (event, ...args: unknown[]) => {
        if (first) {
          first = false;
          await new Promise((resolve) => { (globalThis as { releaseDeleted?: () => void }).releaseDeleted = () => resolve(undefined); });
        }
        return original(event, ...args);
      });
    });
    await page.keyboard.press(`${mod}+O`);
    const files = page.getByRole("complementary", { name: "Files", exact: true });
    await files.getByRole("button", { name: /^Recently deleted/ }).click();
    await expect(files.locator("[data-shimmer]").first()).toBeVisible();
    await page.waitForTimeout(300);
    await shot("05-loading-shimmer");
    await l.app.evaluate(() => (globalThis as { releaseDeleted?: () => void }).releaseDeleted?.());
    await expect(files.getByText("Rice pudding", { exact: true })).toBeVisible({ timeout: 20_000 });
    await page.mouse.move(1, 1);
    await page.waitForTimeout(400);
    await shot("01-list-light");
    await scheme(page, "dark");
    await page.waitForTimeout(400);
    await shot("01-list-dark");
    await scheme(page, "light");
    // The hover preview beside the list.
    const row = files.locator("div").filter({ has: page.getByText("Letters to a younger writer", { exact: true }) }).last();
    await row.hover();
    const preview = page.getByRole("note", { name: /Preview of “Letters/ });
    await expect(preview).toBeVisible({ timeout: 5_000 });
    await captureWindow(l, OUT, "03-hover-preview", { hover: true });
    // The row's ⋯ menu.
    await row.getByRole("button", { name: /Actions for “Letters/ }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await captureWindow(l, OUT, "02-row-menu", { hover: true });
    await page.keyboard.press("Escape");
    // Open: read-only under the banner.
    await files.getByText("Rice pudding", { exact: true }).click();
    await expect(page.getByText("Deleted note: read only", { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("textbox", { name: "Note", exact: true })).toContainText("Simmer the rice");
    await captureWindow(l, OUT, "04-deleted-note-open");
  } finally {
    await quit(l);
  }
});
