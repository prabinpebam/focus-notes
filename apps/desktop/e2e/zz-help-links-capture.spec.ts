/**
 * Review crops for in-app Help links (WP-10.7, UX sooner): where Learn more and How to fix this appear,
 * light and dark. Capture-only: opt in with FOCUS_NOTES_CAPTURE_HELP_LINKS=1 (and FOCUS_NOTES_E2E=1);
 * FOCUS_NOTES_HELP_LINKS_OUT names the folder; FOCUS_NOTES_SCENE_ROOT keeps people's paths out.
 * Windows are captured with the app's own capturePage; each surface's box is written beside it for cropping.
 */
import { test, expect } from "./fixtures.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locator } from "@playwright/test";
import { mod, settings } from "./surfaces.ts";
import { quit } from "./helpers.ts";
import { captureWindow, startDemo } from "./scene-capture.ts";
import { quit } from "./helpers.ts";

test.skip(process.env.FOCUS_NOTES_CAPTURE_HELP_LINKS !== "1", "Opt in with FOCUS_NOTES_CAPTURE_HELP_LINKS=1");

const OUT = process.env.FOCUS_NOTES_HELP_LINKS_OUT ?? join(process.cwd(), "test-results", "help-links");
const ROOT = process.env.FOCUS_NOTES_SCENE_ROOT;

for (const theme of ["light", "dark"] as const) {
  test(`help links, ${theme}`, async () => {
    test.setTimeout(240_000);
    mkdirSync(OUT, { recursive: true });
    const l = await startDemo({ size: { width: 1120, height: 720 }, theme, args: ["--force-device-scale-factor=2"], ...(ROOT ? { root: ROOT } : {}) });
    const { page } = l;
    const boxes: Record<string, { x: number; y: number; width: number; height: number }> = {};
    const shot = async (name: string, part: Locator) => {
      await page.mouse.move(5, 5);
      const b = await part.boundingBox();
      if (b) boxes[name] = b;
      await captureWindow(l, OUT, `${name}-${theme}`);
    };
    try {
      // Settings sections: Learn more beside the heading.
      for (const section of ["Account", "AI", "Appearance"]) {
        await settings(page, section);
        const dialog = page.getByRole("dialog", { name: "Settings" });
        await expect(dialog.getByRole("button", { name: "Learn more" }).first()).toBeVisible();
        await shot(`settings-${section.toLowerCase()}`, dialog);
        await page.keyboard.press("Escape");
      }
      // The ⋯ menu's Help and docs.
      await page.getByRole("textbox", { name: "Note" }).focus();
      await page.keyboard.press(`${mod}+.`);
      await page.getByRole("button", { name: "More", exact: true }).click();
      const menu = page.getByRole("menu").first();
      await expect(menu.getByRole("menuitem", { name: /Help and docs/ })).toBeVisible();
      await shot("menu-help", menu);
      await page.keyboard.press("Escape");
      // New project: Learn more on Where to keep it; then setup stopped, with How to fix this.
      await l.app.evaluate(({ ipcMain }) => {
        ipcMain.removeHandler("projects:create");
        ipcMain.handle("projects:create", () => { throw new Error("offline"); });
      });
      await page.getByRole("textbox", { name: "Note" }).focus();
      await page.keyboard.press("Control+Alt+O");
      await page.getByRole("dialog", { name: "Open", exact: true }).getByRole("button", { name: "New project…", exact: true }).click();
      const wizard = page.getByRole("dialog", { name: "New project", exact: true });
      await wizard.getByRole("textbox", { name: "Project name", exact: true }).fill("Garden journal");
      await wizard.getByRole("button", { name: "Next", exact: true }).click();
      await expect(wizard.getByRole("button", { name: "Learn more" })).toBeVisible();
      await shot("new-project-where", wizard);
      await wizard.getByRole("radio", { name: "On this computer only", exact: true }).click();
      for (let i = 0; i < 3; i++) {
        const create = wizard.getByRole("button", { name: "Create project", exact: true });
        if (await create.isVisible()) break;
        await wizard.getByRole("button", { name: "Next", exact: true }).click();
      }
      await wizard.getByRole("button", { name: "Create project", exact: true }).last().click();
      await expect(wizard.getByRole("button", { name: "How to fix this" })).toBeVisible({ timeout: 15_000 });
      await shot("new-project-stopped", wizard);
    } finally {
      writeFileSync(join(OUT, `boxes-${theme}.json`), JSON.stringify(boxes, null, 2));
      await quit(l);
    }
  });
}
