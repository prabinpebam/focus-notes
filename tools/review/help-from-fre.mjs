/**
 * Help scenes that come from the first-run catalogue (D-441): sign-in and first launch live in its fake GitHub world,
 * so Help copies them instead of staging the first run twice. Run the FRE catalogue first
 * (FOCUS_NOTES_CAPTURE_FRE=1, FOCUS_NOTES_FRE_OUT=<dir>), then:
 *
 *   node tools/review/help-from-fre.mjs <fre dir> [out dir, default site/help/media]
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** FRE state (the `<step>-<state>` in `NN-<step>-<state>.<theme>.default.png`) → Help scene. */
export const FROM_FRE = {
  "connect-code": "sign-in-device-code",
  "connect-problem-expired": "problem-sign-in-expired",
  "connect-problem-nohelper": "problem-helper-off",
  "connect-git-missing": "problem-git-missing",
  "ready-canvas": "first-launch",
  "notes-folder-taken": "problem-folder-taken",
};

const [from, out = join("site", "help", "media")] = process.argv.slice(2);
if (!from || !existsSync(from)) throw new Error("Usage: node tools/review/help-from-fre.mjs <fre dir> [out dir]");
mkdirSync(out, { recursive: true });
const files = readdirSync(from);
let copied = 0;
for (const [state, scene] of Object.entries(FROM_FRE)) {
  for (const theme of ["light", "dark"]) {
    const file = files.find((f) => new RegExp(`^\\d+-${state}\\.${theme}\\.default\\.png$`).test(f));
    if (!file) throw new Error(`No ${state} ${theme} capture in ${from}`);
    copyFileSync(join(from, file), join(out, `help-${scene}-${theme}.png`));
    copied++;
  }
}
console.log(`Copied ${copied} first-run captures into ${out}.`);
