/**
 * The product site's web scenes (site 1.1, D-434): a published note on a project's own website and the
 * private share page asking for its access code, both built by the real publisher from fixture notes and
 * given a Site appearance (D-430) the way the app gives it: Sepia + Serif for light, Dusk + Serif for dark.
 * Captures, not checks, at the site's scene size (1440 × 900); tools/site/scenes.py's cut makes the media.
 * Runs only with FOCUS_NOTES_CAPTURE_WEBSITE=1; files `<scene>.png` in FOCUS_NOTES_WEBSITE_OUT.
 */
import { test, expect } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { publish } from "../../../packages/seal/src/publish.ts";
import { randomBytes, toB64url } from "../../../packages/seal/src/format.ts";
import { applySiteLookToSite, type SiteLook } from "../../desktop/src/main/share/site-look.ts";

test.skip(process.env.FOCUS_NOTES_CAPTURE_WEBSITE !== "1", "Website scene captures only");
const OUT = process.env.FOCUS_NOTES_WEBSITE_OUT ?? join(import.meta.dirname, "..", "..", "..", "test-results", "site-capture");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json", ".svg": "image/svg+xml" };
const PASSCODE = "orbit maple quiet river";

const ESSAY = `---
id: 01JWEBSITEESSAYAAAAAAAAAAA
excerpt: What a small garden teaches about attention.
---
# Notes from a small garden

Every morning I walk the same six beds before I write. Nothing much changes overnight, and that is the point: the garden only rewards the kind of attention that comes back, day after day, without asking for anything.

## What the beds have taught me

- Water the roots, not the leaves.
- Pull one weed a day and the weeds never win.
- The best tomatoes grow where you forgot to fuss.

> A garden is a slow conversation. You say something in spring and it answers in August.

Writing works the same way. A paragraph a morning, kept in plain files, becomes a season's worth of pages. This one is published straight from my notes, in my own theme and font.

## Next season

1. Move the beans to the sunny corner.
2. Plant garlic before the first frost.
`;
const LETTER = "---\nid: n-letter\n---\n# To Asha\n\nDear Asha, the garden is doing well.\n";

const scenes: { look: SiteLook; scheme: "light" | "dark"; suffix: string }[] = [
  { look: { theme: "sepia", font: "serif" }, scheme: "light", suffix: "light" },
  { look: { theme: "dusk", font: "serif" }, scheme: "dark", suffix: "dark" },
];

let root = "";
const servers: Server[] = [];

async function serve(site: string): Promise<string> {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)).replace(/^([\\/])+/, "");
    let file = join(site, path);
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
    } catch { res.writeHead(404).end(); }
  });
  servers.push(server);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  return `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
}

/** One public site per look, as the app builds it: the share page, the published notes, then the look on every page. */
async function build(look: SiteLook): Promise<string> {
  const dir = join(root, look.theme);
  const site = join(dir, "site");
  await cp(join(import.meta.dirname, "..", "dist"), site, { recursive: true });
  await mkdir(join(dir, "notes", "Garden"), { recursive: true });
  await writeFile(join(dir, "notes", "Garden", "Notes from a small garden.md"), ESSAY);
  await mkdir(join(dir, "private", "notes", "Letters"), { recursive: true });
  await writeFile(join(dir, "private", "notes", "Letters", "To Asha.md"), LETTER);
  const grant = { id: "snoteaaaaaaaaaaab", name: "", shareCode: "K7QM4DRP", salt: toB64url(randomBytes(16)), link: { secret: toB64url(randomBytes(32)) }, passcode: { value: PASSCODE }, scope: { ids: ["n-letter"], notes: [], folders: [] }, item: { path: "Letters/To Asha.md", label: "To Asha", folder: false, includeLater: false }, createdAt: "2026-11-01T00:00:00Z", expiresAt: "2099-01-01T00:00:00Z" };
  await writeFile(join(dir, "private", "access.json"), JSON.stringify({ version: 1, nameSalt: "c2FsdHNhbHRzYWx0c2FsdA", grants: [grant] }));
  await publish({ site, notes: join(dir, "notes"), private: join(dir, "private"), owner: "ada", reader: join(import.meta.dirname, "..", "dist-reader"), siteUrl: "https://ada.github.io/garden/", build: "site" });
  await applySiteLookToSite(site, look);
  return serve(site);
}

test.beforeAll(async () => { root = await mkdtemp(join(tmpdir(), "fn-website-cat-")); });
test.afterAll(async () => {
  for (const s of servers) await new Promise((r) => s.close(r));
  await rm(root, { recursive: true, force: true });
});

for (const { look, scheme, suffix } of scenes) {
  test(`website and share page (${look.theme} + ${look.font}, ${scheme})`, async ({ page }) => {
    test.setTimeout(120_000);
    const origin = await build(look);
    await mkdir(OUT, { recursive: true });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto(origin + "/n/Garden/Notes%20from%20a%20small%20garden/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Notes from a small garden");
    expect(await page.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.contentFont])).toEqual([look.theme, look.font]);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(OUT, `website-${suffix}.png`) });

    await page.goto(origin + "/s/");
    const code = page.getByRole("textbox", { name: "Access code", exact: true });
    await expect(code).toBeVisible();
    await code.fill(`K7QM-4DRP ${PASSCODE}`);
    await code.blur();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(OUT, `share-reader-${suffix}.png`) });
  });
}
