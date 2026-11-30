/**
 * The product site's build (WP-10.1, HLP-08, D-167): the builder renders site/ through the site's
 * renderer at the new addresses, places the owner's app at /app/ with the share reader still at /s/,
 * and its check fails on a broken link, a missing anchor, or anything from another origin (PRV-01).
 * The Deploy app workflow builds the site this way.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, rm, writeFile, cp, readdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import yaml from "js-yaml";
import { buildSite, checkSite, LANDING_BLOCK, LANDING_WORDS, placeApp, readContent, visibleText } from "../site/build.mjs";
import { renderSite } from "../../apps/web/site/render.ts";
import { LANDING_CLOSING, LANDING_DOWNLOAD, LANDING_HERO } from "../../packages/core/src/site.ts";

const root = join(import.meta.dirname, "..", "..");
const content = join(root, "site");
let tmp;
beforeAll(async () => { tmp = await mkdtemp(join(tmpdir(), "fn-site-")); });
afterAll(async () => { await rm(tmp, { recursive: true, force: true }); });
const read = (out, file) => readFile(join(out, ...file.split("/")), "utf8");

describe("HLP-08: the product site builds from site/ at its addresses (D-167)", () => {
  let out;
  let help;
  beforeAll(async () => {
    out = join(tmp, "site");
    await buildSite({ content, out, renderer: { renderSite } });
    help = (await readContent(content)).help;
  });

  it("renders the landing page, the demo and privacy; the old download page sends visitors to the landing page's downloads (D-184); support Help is the site's own /help/, never the Slate docs (D-442)", async () => {
    for (const f of ["index.html", "demo/index.html", "download/index.html", "privacy/index.html"]) expect((await read(out, f)).length, f).toBeGreaterThan(0);
    expect(await read(out, "download/index.html")).toMatch(/<meta http-equiv="refresh" content="0; url=\.\.\/#download" \/>/);
    // Every help page is a site page at help/<id>/, with no redirect and no link into the team's docs.
    const ids = help.map((h) => h.id);
    expect(ids).toEqual(expect.arrayContaining(["index", "get-started", "fix-a-problem", "start-a-project", "couldnt-back-up", "ai-service-problem"]));
    for (const id of ids) {
      const html = await read(out, id === "index" ? "help/index.html" : `help/${id}/index.html`);
      // A help page never links into the team's docs, not even from the footer (D-442). Its script is D-443's, tested below.
      expect(html, id).not.toMatch(/http-equiv="refresh"|documentations\//);
      // The TL;DR is a filled band, never a quote with a one-sided rule (the owner's rule).
      expect(html, id).not.toMatch(/<blockquote><p dir="auto"><strong>TL;DR/);
      expect(html.match(/<h1[\s>]/g), id).toHaveLength(1);
    }
    const article = await read(out, "help/start-a-project/index.html");
    // Breadcrumbs to the home and the article's section, a stable anchor, and each screenshot's light and dark pair.
    expect(article).toMatch(/<a href="\.\.\/">Help<\/a> › <a href="\.\.\/get-started\/">Get started<\/a>/);
    expect(article).toMatch(/<h2 dir="auto" id="where">Choose where to keep it<a [^>]*href="#where" aria-label="Link to this section"[^>]*>#<\/a><\/h2>/);
    expect(article).toMatch(/<section class="[^"]*"><div class="[^"]*"><p dir="auto"><strong>TL;DR\.<\/strong>/);
    expect(article).toMatch(/<picture><source media="\(prefers-color-scheme: dark\)" srcSet="\.\.\/media\/help-new-project-where-dark\.png"\/><img src="\.\.\/media\/help-new-project-where-light\.png" alt="[^"]+" width="1440" height="900"\/><\/picture>/i);
    // A production build never shows a review status or a planned stub (D-442).
    for (const id of ids) expect(await read(out, id === "index" ? "help/index.html" : `help/${id}/index.html`), id).not.toMatch(/Review build only/);
    expect(ids.every((id) => !/status: planned/.test(help.find((h) => h.id === id).markdown))).toBe(true);
  });

  it("D-442: a review build adds each article's status and the plan's planned articles as stubs; the production build has neither", async () => {
    const reviewed = join(tmp, "site-review");
    await buildSite({ content, out: reviewed, renderer: { renderSite }, review: true });
    expect(await read(reviewed, "help/start-a-project/index.html")).toMatch(/Review build only · Draft/);
    // A plan row with no article yet becomes a stub, in a review build only.
    const plan = join(tmp, "plan.md");
    await writeFile(plan, '<h3 id="plan-write">Write</h3>\n\n| ID | Article | Type | Status |\n| --- | --- | --- | --- |\n| `not-written-yet` | Not written yet | how-to | Planned |\n');
    const stubs = (await readContent(content, { review: true, plan })).help.filter((h) => /status: planned/.test(h.markdown));
    expect(stubs.map((s) => s.id)).toEqual(["not-written-yet"]);
    const { renderSite: render } = await import("../../apps/web/site/render.ts");
    const files = render({ ...(await readContent(content, { review: true, plan })), help: [...(await readContent(content)).help, ...stubs] }, { assets: { css: [], fonts: [] }, review: true });
    expect(files.find((f) => f.file === "help/not-written-yet/index.html").html).toMatch(/Review build only · Planned/);
    expect(render({ ...(await readContent(content)), help: [...(await readContent(content)).help, ...stubs] }, { assets: { css: [], fonts: [] } }).some((f) => f.file === "help/not-written-yet/index.html")).toBe(false);
  });

  it("D-443: Help pages carry Help's script under a policy scoped to it; the site's other pages carry none; production has no review banner or stubs", async () => {
    const siteUrl = "https://prabinpebam.github.io/focus-notes/";
    const src = await readContent(content);
    const files = renderSite(src, { assets: { css: ["site.css"], fonts: [], js: ["help.js"] }, siteUrl });
    const pages = files.filter((f) => f.file.endsWith(".html"));
    const helpPages = pages.filter((f) => f.file.startsWith("help/"));
    expect(helpPages.length).toBe(help.length);
    for (const { file, html } of helpPages) {
      const up = "../".repeat(file.split("/").length - 1);
      expect(html, file).toContain(`<script type="module" src="${up}assets/help.js"></script>`);
      // On GitHub Pages 'self' is the whole account's origin: the policy names exactly the script and the index.
      expect(html, file).toContain(`script-src ${siteUrl}assets/help.js; connect-src ${siteUrl}help/search-index.json"`);
      expect(html, file).not.toMatch(/Review build only|'unsafe-inline'|<script(?! type="module" src="[./]*assets\/help\.js")/);
    }
    for (const { file, html } of pages.filter((f) => !f.file.startsWith("help/"))) {
      expect(html, file).not.toMatch(/<script|script-src|connect-src/);
    }
    // The search index: every page that isn't planned, at Help's own addresses, with no review words.
    const index = JSON.parse(files.find((f) => f.file === "help/search-index.json").html);
    expect(index.length).toBe(help.length);
    for (const e of index) expect(e.href, e.id).toMatch(/^help\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?$/);
    expect(JSON.stringify(index)).not.toMatch(/Review build only/);
    // Help home: the search first, a card per section with Fix a problem emphasised, and no table (D-443).
    const home = helpPages.find((f) => f.file === "help/index.html").html;
    expect(home.match(/id="help-search"/g)).toHaveLength(1);
    expect(home).not.toMatch(/<table/);
    expect(home).toMatch(/<h2 class="[^"]*">Fix a problem<\/h2>/);
    expect(home).toMatch(/href="fix-a-problem\/"[^>]*>All \d+ articles</);
    // Without the site's address (the review server), the policy falls back to 'self'.
    const local = renderSite(src, { assets: { css: [], fonts: [], js: ["help.js"] }, review: true });
    const reviewed = local.find((f) => f.file === "help/start-a-project/index.html").html;
    expect(reviewed).toContain("script-src 'self'; connect-src 'self'");
    expect(reviewed).toMatch(/Review build only · Draft/);
  });

  it("HLP-01, D-174: the landing page is visual first: the hero, the featured sections and the closing line, 120 words at most, every screenshot sized and described", async () => {
    const html = await read(out, "index.html");
    const landing = JSON.parse(await readFile(join(content, "landing.json"), "utf8"));
    const ids = [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual([LANDING_HERO, ...landing.features.map((f) => f.id), LANDING_CLOSING, LANDING_DOWNLOAD]);
    expect(landing.draft).toBe("WP-10.5");
    expect(html).toMatch(/<h1 class="[^"]*">Write\. Nothing else\.<\/h1>/);
    expect(html).toMatch(/href="#download"[^>]*>Download Focus Notes</);
    // Downloads are the last section (D-184): Windows only until v1 is in the Store (D-211), and the latest release on GitHub.
    expect(html).toMatch(/>Free for Windows\.</);
    expect(html).not.toMatch(/macOS|Linux|\.dmg|AppImage/);
    expect(html).toMatch(/href="https:\/\/github\.com\/prabinpebam\/focus-notes\/releases\/latest"[^>]*>Download from GitHub</);
    // The demo is retired (D-292, WP-10.6): nothing links to it.
    expect(html).not.toMatch(/Try the demo/);
    // Light scenes for everyone (D-176): nothing switches by the visitor's setting; dark is a choice, by radio buttons.
    expect(html).not.toMatch(/prefers-color-scheme/);
    expect(html).toMatch(/<source type="image\/avif" srcSet="media\/note-light-720\.avif 720w, media\/note-light-1440\.avif 1440w" sizes="[^"]+"\/>/i);
    // Every theme (D-176): a swatch each, by its own tokens, in a labelled group per scheme, and its screenshot.
    const themes = [...landing.features.find((f) => f.themes).themes.light.map((t) => ({ ...t, scheme: "light" })), ...landing.features.find((f) => f.themes).themes.dark.map((t) => ({ ...t, scheme: "dark" }))];
    expect(themes).toHaveLength(10);
    expect(html).toMatch(/<legend[^>]*>Show the app in<\/legend><input[^>]*type="radio" id="themes-scheme-light" name="themes-scheme" checked="" value="light"\/>/);
    expect(html).toMatch(/<legend[^>]*>Light themes<\/legend>/);
    expect(html).toMatch(/<legend[^>]*>Dark themes<\/legend>/);
    for (const t of themes) {
      expect(html, t.id).toMatch(new RegExp(`<label[^>]*for="themes-${t.id}" data-theme-sample="${t.id}" title="${t.label}">`));
      expect(html, t.id).toMatch(new RegExp(`srcSet="media/theme-${t.id}-720\\.avif 720w, media/theme-${t.id}-1440\\.avif 1440w"`));
    }
    expect(html).toMatch(/data-tone="dark"/);
    expect(html).toMatch(/fetchPriority="high"/i);
    // D-176: every screenshot is in site/media at both widths, both formats; no wallpaper.
    for (const s of [landing.hero.scene, ...landing.features.filter((f) => f.image).map((f) => f.image.scene), ...themes.map((t) => `theme-${t.id}`)]) {
      for (const f of [`${s}-720.avif`, `${s}-1440.avif`, `${s}-720.webp`, `${s}-1440.webp`]) expect((await readFile(join(out, "media", f))).length, f).toBeGreaterThan(0);
    }
    expect(html).not.toMatch(/Unsplash|wallpaper/i);
    const { words, blocks } = visibleText(html);
    expect(words).toBeLessThanOrEqual(LANDING_WORDS);
    for (const b of blocks) expect(b.split(/\s+/).length, b).toBeLessThanOrEqual(LANDING_BLOCK);
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) expect(img).toMatch(/alt="[^"]+".*width="\d+".*height="\d+"/);
    // Nothing from the help centre's prose is here: no lists, no paragraphs of explanation.
    expect(html).not.toMatch(/<ul(?![^>]*class)|Is it for you|Questions/);
  });

  it("D-174: the site check fails a landing page over its word budget or with a long block", async () => {
    const o = join(tmp, "wordy");
    await mkdir(o, { recursive: true });
    await writeFile(join(o, "index.html"), `<main><p>${"word ".repeat(21)}</p>${"<p>five words in a line</p>".repeat(30)}</main>`);
    const problems = await checkSite(o);
    expect(problems).toEqual(expect.arrayContaining([expect.stringMatching(/a text block of 21 words/), expect.stringMatching(/171 words of visible text \(at most 120/)]));
  });

  it("every page is the design system's document: light and dark by the visitor's setting, no script, one main heading, the site's links", async () => {
    for (const f of ["index.html", "privacy/index.html"]) {
      const html = await read(out, f);
      expect(html, f).toMatch(/<html lang="en" data-theme="auto" data-page="site">/);
      expect(html, f).toMatch(/<meta name="color-scheme" content="light dark" \/>/);
      expect(html, f).toMatch(/Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self';/);
      expect(html, f).not.toMatch(/<script|style="/);
      expect(html.match(/<h1[\s>]/g), f).toHaveLength(1);
      expect(html, f).toMatch(/<nav [^>]*aria-label="Focus Notes site"/);
      expect(html, f).toMatch(/href="[./]*privacy\/"/);
      expect(html, f).toMatch(/href="[./]*app\/"/);
    }
    expect(await read(out, "privacy/index.html")).toMatch(/href="\.\.\/#download"[^>]*>Download</);
    expect(await read(out, "index.html")).toMatch(/href="help\/"[^>]*>Help</);
  });

  it("HLP-03, PRV-01: every link and anchor between help pages resolves, and nothing names another origin but links to GitHub", async () => {
    // The screenshots come from the capture catalogue (WP-10.4); until they're in site/help/media/, they're assumed here.
    expect(await checkSite(out, { assume: ["app/", "help/media/", "documentations/"] })).toEqual([]);
    await rm(join(out, "help", "fix-a-problem", "index.html"));
    expect((await checkSite(out, { assume: ["app/", "help/media/", "documentations/"] })).some((p) => /fix-a-problem\/ doesn't resolve/.test(p))).toBe(true);
  });

});

describe("the site's check fails on what HLP-03 and PRV-01 forbid", () => {
  it("a broken link, a missing anchor, a link to another site, and anything loaded from another origin", async () => {
    const out = join(tmp, "bad-links");
    await mkdir(join(out, "help"), { recursive: true });
    await mkdir(join(out, "assets"), { recursive: true });
    await writeFile(join(out, "index.html"), `<a href="help/">ok</a><a href="nowhere/">x</a><a href="#gone">y</a><a href="help/#missing">z</a><a href="https://example.com/">e</a><a href="https://github.com/prabinpebam/focus-notes">ok</a><img src="https://example.com/a.png"><section id="here"></section><a href="#here">ok</a>`);
    await writeFile(join(out, "help", "index.html"), `<h1 id="top">Help</h1>`);
    await writeFile(join(out, "assets", "site.css"), `@font-face{src:url(https://fonts.example.com/a.woff2)}`);
    const problems = await checkSite(out);
    expect(problems).toEqual(expect.arrayContaining([
      expect.stringMatching(/index\.html: nowhere\/ doesn't resolve/),
      expect.stringMatching(/index\.html: no anchor #gone/),
      expect.stringMatching(/index\.html: help\/#missing has no anchor #missing/),
      expect.stringMatching(/index\.html: links to another origin: https:\/\/example\.com\//),
      expect.stringMatching(/index\.html: loads another origin: https:\/\/example\.com\/a\.png/),
      expect.stringMatching(/assets\/site\.css: loads another origin/),
    ]));
    expect(problems.some((p) => p.includes("github.com"))).toBe(false);
    expect(problems.some((p) => p.includes("#here"))).toBe(false);
  });
});

describe("D-167: the owner's app moves to /app/, and share links keep working at /s/", () => {
  it("places the app at app/ and the share reader at s/, reading the app's assets", async () => {
    const app = join(tmp, "dist");
    await mkdir(join(app, "assets"), { recursive: true });
    await mkdir(join(app, "s"), { recursive: true });
    await writeFile(join(app, "index.html"), `<script type="module" src="./assets/main-1.js"></script>`);
    await writeFile(join(app, "assets", "main-1.js"), "");
    await writeFile(join(app, "s", "index.html"), `<link rel="icon" href="../favicon.svg"><script type="module" crossorigin src="../assets/share-2.js"></script>`);
    const out = join(tmp, "placed");
    await placeApp(app, out);
    expect(await readdir(join(out, "app"))).toEqual(["assets", "index.html"]);
    expect(await read(out, "s/index.html")).toBe(`<link rel="icon" href="../app/favicon.svg"><script type="module" crossorigin src="../app/assets/share-2.js"></script>`);
  });

  it("security review I2: the build fails without the share reader's page, or with a reference the move missed", async () => {
    const app = join(tmp, "dist-no-s");
    await mkdir(app, { recursive: true });
    await writeFile(join(app, "index.html"), "");
    await expect(placeApp(app, join(tmp, "placed-no-s"))).rejects.toThrow(/no s\/index\.html/);
    await mkdir(join(app, "s"), { recursive: true });
    await writeFile(join(app, "s", "index.html"), `<script src="../share/main.js"></script>`);
    await expect(placeApp(app, join(tmp, "placed-left"))).rejects.toThrow(/still has a "\.\.\/" reference/);
  });

  it("security review I1: a help page name that isn't lowercase words joined by hyphens fails before it's used as a path", async () => {
    const bad = join(tmp, "bad-help");
    await mkdir(join(bad, "help"), { recursive: true });
    await cp(join(content, "landing.json"), join(bad, "landing.json"));
    await cp(join(content, "privacy.md"), join(bad, "privacy.md"));
    await writeFile(join(bad, "help", "Bad Name.md"), "# Bad\n");
    await expect(readContent(bad)).rejects.toThrow(/isn't a usable help page name/);
  });

  it("the Deploy app workflow builds the app to read the notes from the site's root, builds the site, then publishes the notes at the root", () => {
    const wf = yaml.load(readFileSync(join(root, ".github", "workflows", "pages.yml"), "utf8"));
    const steps = wf.jobs.build.steps;
    const at = (re) => steps.findIndex((s) => re.test(s.name ?? ""));
    expect(steps[at(/Build the web app/)].run).toBe("pnpm --filter @focus-notes/web run build");
    // The web app's build includes dist-app/: the app built to read the notes from the folder above it.
    expect(JSON.parse(readFileSync(join(root, "apps", "web", "package.json"), "utf8")).scripts.build).toMatch(/vite build --config vite\.config\.ts --mode app/);
    const site = steps[at(/Build the product site/)];
    // Security review L2: only this repository publishes the product site; a fork's app is its whole site.
    expect(site.if).toBe("github.repository == 'prabinpebam/focus-notes'");
    const fork = steps[at(/Put the app at the root/)];
    expect(fork.if).toBe("github.repository != 'prabinpebam/focus-notes'");
    expect(fork.run).toBe("cp -r apps/web/dist/. _site/");
    expect(at(/Copy the docs/)).toBeLessThan(at(/Build the product site/));
    expect(site.run).toMatch(/node tools\/site\/build\.mjs --out _site --app apps\/web\/dist-app /);
    expect(site.run).toMatch(/--site-url "\$SITE_URL\/"/);
    expect(at(/Build the product site/)).toBeGreaterThan(at(/Build the web app/));
    expect(at(/Build the product site/)).toBeGreaterThan(steps.findIndex((s) => s.id === "pages"));
    expect(at(/Publish the notes/)).toBeGreaterThan(at(/Build the product site/));
    expect(steps[at(/Publish the notes/)].run).toMatch(/--site _site /);
  });

  it("the content's folders: the landing page, plain pages, and support Help in site/help/ (D-442)", async () => {
    const c = await readContent(content);
    expect(c.pages.map((p) => p.path)).toEqual(["privacy/"]);
    expect(c.help.length).toBeGreaterThan(30);
  });
});
