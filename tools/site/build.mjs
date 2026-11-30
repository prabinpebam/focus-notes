/**
 * The product site's builder (WP-10.1, HLP-08, D-167). Reads the content in site/ (the landing page,
 * plain pages, and support Help in site/help/, D-442), renders every page through the site's
 * renderer (apps/web/site/render.ts, built to apps/web/dist-site/), and assembles the site:
 *
 *   /            the landing page            /help/…     support Help, from site/help/ (D-442)
 *   /privacy/    the privacy statement       /download/ and the retired /demo/ redirect to /#download (D-184, D-292)
 *   /app/        the owner's Focus Notes, which / served before D-167
 *   /s/          the share reader, where share links have always pointed
 *
 * The publisher (packages/seal) then adds /n/, the notes and the sealed files at the root, where the
 * share reader and /app/ read them (the web app's dist-app/, built with `--mode app`).
 *
 *   node tools/site/build.mjs --out _site [--content site] [--renderer apps/web/dist-site]
 *     [--app apps/web/dist-app] [--site-url https://…/] [--assume documentations/ …] [--review]
 *
 * --review is for the owner's review server only: each help article's status as a banner, and the
 * plan's planned articles as stubs (D-442). A production build never has either.
 *
 * It fails when a page links to an address the site doesn't have, or loads anything from another origin.
 */
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

/** Plain pages: site/<name>.md at /<name>/. */
export const SITE_PAGES = ["privacy"];
/** The only other origin a site page may link to (help-writing.md → Links); nothing may be loaded from one. */
export const LINK_ORIGINS = ["https://github.com"];

/** Help category and article IDs (help-writing.md → Every article). */
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const exists = (p) => stat(p).then(() => true, () => false);
const isDir = (p) => stat(p).then((s) => s.isDirectory(), () => false);

/** The Help plan (D-441): its article rows, for a review build's stubs of articles not written yet. */
export const HELP_PLAN = "documentations/product/help-articles.md";
const PLAN_SECTIONS = { "plan-get-started": "get-started", "plan-write": "write", "plan-organize": "organize", "plan-save": "save-and-back-up", "plan-share": "private-and-sharing", "plan-fix": "fix-a-problem", "plan-reference": "reference" };
/** The plan's rows: { id, title, status, section }, from its article tables. */
export function planRows(markdown) {
  const rows = [];
  let section, cols;
  for (const line of markdown.split(/\r?\n/)) {
    const h = /<h3 id="(plan-[a-z-]+)">/.exec(line);
    if (h) { section = PLAN_SECTIONS[h[1]]; cols = undefined; continue; }
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (cells[0] === "ID") { cols = { title: cells.indexOf("Article"), status: cells.indexOf("Status") }; continue; }
    const id = /^`([a-z0-9-]+)`$/.exec(cells[0] ?? "")?.[1];
    if (id && cols && section) rows.push({ id, title: cells[cols.title], status: /^planned/i.test(cells[cols.status]) ? "planned" : "draft", section });
  }
  return rows;
}

/**
 * The site's content, read from its folder: the landing page, plain pages, and support Help
 * (site/help/<id>.md, D-442). With `review`, the plan's planned articles that have no file yet are
 * added as stubs.
 */
export async function readContent(dir, { review = false, plan = HELP_PLAN } = {}) {
  const landing = JSON.parse(await readFile(join(dir, "landing.json"), "utf8"));
  const pages = [];
  for (const name of SITE_PAGES) pages.push({ path: `${name}/`, markdown: await readFile(join(dir, `${name}.md`), "utf8") });
  const help = [];
  if (await isDir(join(dir, "help"))) {
    for (const f of (await readdir(join(dir, "help"))).filter((f) => f.endsWith(".md")).sort()) {
      const id = f.slice(0, -3);
      // A page's name becomes an address: lowercase words joined by hyphens, nothing else.
      if (!ID.test(id)) throw new Error(`site/help/${f} isn't a usable help page name (lowercase words joined by hyphens)`);
      help.push({ id, markdown: await readFile(join(dir, "help", f), "utf8") });
    }
  }
  if (review && (await exists(plan))) {
    const have = new Set(help.map((h) => h.id));
    for (const r of planRows(await readFile(plan, "utf8"))) if (r.status === "planned" && !have.has(r.id)) help.push({ id: r.id, markdown: `---\nstatus: planned\nsection: ${r.section}\n---\n# ${r.title}\n` });
  }
  return { landing, pages, help };
}

/**
 * Builds the site into `out`. `renderer` is the built module's folder (render.mjs and assets/), or,
 * in tests, `{ renderSite }` itself with no assets.
 */
export async function buildSite({ content = "site", out, renderer = "apps/web/dist-site", app, siteUrl, review = false, log = () => {} }) {
  const built = typeof renderer === "string";
  const render = built ? await import(pathToFileURL(resolve(renderer, "render.mjs")).href) : renderer;
  const assetFiles = built ? await readdir(join(renderer, "assets")) : [];
  await mkdir(out, { recursive: true });
  if (built) await cp(join(renderer, "assets"), join(out, "assets"), { recursive: true });
  const assets = { css: assetFiles.filter((f) => f.endsWith(".css")), fonts: assetFiles.filter((f) => /\.woff2?$/.test(f)), js: assetFiles.filter((f) => f.endsWith(".js")) };

  const files = render.renderSite(await readContent(content, { review }), { assets, ...(siteUrl ? { siteUrl } : {}), ...(review ? { review: true } : {}) });
  for (const f of files) {
    const target = join(out, ...f.file.split("/"));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, f.html);
  }
  if (await isDir(join(content, "media"))) await cp(join(content, "media"), join(out, "media"), { recursive: true, filter: (p) => !p.endsWith(".gitkeep") && relative(join(content, "media"), p).split(sep)[0] !== "source" });
  if (await isDir(join(content, "help", "media"))) await cp(join(content, "help", "media"), join(out, "help", "media"), { recursive: true, filter: (p) => !p.endsWith(".gitkeep") });
  if (app) await placeApp(app, out);
  log(`Built ${files.length} site pages${app ? ", with the app at app/" : ""}.`);
  return files;
}

/**
 * The web app at /app/ (D-167), and its share reader at /s/, where share links have always pointed:
 * the same page, with its scripts and styles read from the app's assets.
 */
export async function placeApp(app, out) {
  await cp(app, join(out, "app"), { recursive: true, filter: (p) => relative(app, p).split(sep)[0] !== "s" });
  // Share links have always pointed at /s/: without its page, or with a reference the rewrite missed, they'd break.
  if (!(await exists(join(app, "s", "index.html")))) throw new Error(`${app}: there's no s/index.html, the share reader that share links open`);
  const page = (await readFile(join(app, "s", "index.html"), "utf8")).replace(/(["'])\.\.\/(assets\/|favicon\.svg)/g, "$1../app/$2");
  if (/["'(]\.\.\/(?!app\/)/.test(page)) throw new Error(`${app}: s/index.html still has a "../" reference outside app/ after the move`);
  await mkdir(join(out, "s"), { recursive: true });
  await writeFile(join(out, "s", "index.html"), page);
}

const HTML_REF = /\s(href|src|srcset)="([^"]*)"/gi;
/** The landing page's word budget and its longest block (D-174; packages/core/src/site.ts says the same). */
export const LANDING_WORDS = 120;
export const LANDING_BLOCK = 20;
const count = (s) => s.split(/\s+/).filter(Boolean).length;
/**
 * The visible text of a page's main landmark, outside the navigation and footer: its word count, and
 * each block's text (an element's own text, by the elements that end a block).
 */
export function visibleText(html) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? "";
  const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const blocks = main
    .replace(/<(svg|script|style)\b[\s\S]*?<\/\1>/g, " ")
    // Text only a screen reader hears (data-sr-only: a group's name, a swatch's theme) isn't on the page.
    .replace(/<(legend|span)\b[^>]*data-sr-only[^>]*>[\s\S]*?<\/\1>/g, " ")
    .split(/<\/?(?:p|h[1-6]|li|a|section|div|ul|ol|blockquote|figure|picture|td|th|fieldset|legend|label)\b[^>]*>/)
    .map((b) => decode(b.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return { words: blocks.reduce((n, b) => n + count(b), 0), blocks };
}
const CSS_REF = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
const ANY_URL = /(?:https?:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s"'<>)]*/gi;
const ROOT_PAGES = new Set(["index.html", "download/index.html", "demo/index.html", ...SITE_PAGES.map((p) => `${p}/index.html`)]);

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}
/** The site's own pages and stylesheets: the landing page, plain pages, the help centre, and the assets' CSS. */
export async function siteFiles(out) {
  const found = [];
  for await (const p of walk(out)) {
    const rel = relative(out, p).split(sep).join("/");
    if (ROOT_PAGES.has(rel) || (rel.startsWith("help/") && rel.endsWith(".html")) || (rel.startsWith("assets/") && (rel.endsWith(".css") || rel.endsWith(".js"))) || (rel.startsWith("help/") && rel.endsWith(".json"))) found.push(rel);
  }
  return found.sort();
}

/**
 * Every link and reference on the site's pages resolves to a file in `out`, or to an address another
 * step adds (`assume`, like documentations/); links to other origins go only to LINK_ORIGINS, and
 * nothing is loaded from another origin (PRV-01, HLP-03, HLP-08). Returns the problems.
 */
export async function checkSite(out, { assume = [], siteUrl } = {}) {
  const problems = [];
  for (const rel of await siteFiles(out)) {
    const body = await readFile(join(out, rel), "utf8");
    const css = rel.endsWith(".css");
    // Help's script and search index (D-443): only scanned for other origins; they have no links to resolve.
    const data = rel.endsWith(".js") || rel.endsWith(".json");
    const refs = data ? [] : css
      ? [...body.matchAll(CSS_REF)].map((m) => ({ attr: "src", url: m[1] }))
      : [...body.matchAll(HTML_REF)].flatMap((m) => m[1].toLowerCase() === "srcset" ? m[2].split(",").map((c) => ({ attr: "src", url: c.trim().split(/\s+/)[0] })) : [{ attr: m[1], url: m[2].replace(/&amp;/g, "&") }]);
    const canonical = css ? undefined : /<link rel="canonical" href="([^"]*)"/.exec(body)?.[1];
    for (const { attr, url } of refs) {
      if (url === canonical) continue;
      if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//")) {
        let origin;
        try { origin = new URL(url, "https://site.invalid/").origin; } catch { problems.push(`${rel}: an address that can't be read: ${url}`); continue; }
        if (attr === "src" || !LINK_ORIGINS.includes(origin)) problems.push(`${rel}: ${attr === "src" ? "loads" : "links to"} another origin: ${url}`);
        continue;
      }
      if (url.startsWith("#")) {
        if (url.length > 1 && !body.includes(`id="${decodeURIComponent(url.slice(1))}"`)) problems.push(`${rel}: no anchor ${url}`);
        continue;
      }
      const target = new URL(url, `https://site.invalid/${rel}`);
      const path = decodeURIComponent(target.pathname.slice(1));
      if (assume.some((a) => path.startsWith(a))) continue;
      // The Slate docs route by the fragment (documentations/#help/index.md, D-181): the page it names must exist.
      if (path === "documentations/" && target.hash.length > 1) {
        const page = decodeURIComponent(target.hash.slice(1)).split("#")[0];
        if (!(await exists(join(out, "documentations", ...page.split("/"))))) problems.push(`${rel}: ${url} names a docs page that isn't there (documentations/${page})`);
        continue;
      }
      const file = path === "" || path.endsWith("/") ? `${path}index.html` : path;
      if (!(await exists(join(out, ...file.split("/"))))) { problems.push(`${rel}: ${url} doesn't resolve (${file})`); continue; }
      if (target.hash.length > 1 && file.endsWith(".html")) {
        const other = await readFile(join(out, ...file.split("/")), "utf8");
        if (!other.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`)) problems.push(`${rel}: ${url} has no anchor ${target.hash}`);
      }
    }
    // Any other address in a page's or stylesheet's text: nothing may name another origin outside a link to one it may.
    const linked = new Set(refs.filter((r) => r.attr === "href").map((r) => r.url));
    // An SVG's namespace names the W3C, but nothing is requested from it.
    // Text in <code> is an address the reader types (a help article's http://localhost), never a reference.
    for (const [url] of body.replace(/\sxmlns(:\w+)?="[^"]*"/g, "").replace(/<code>[\s\S]*?<\/code>/g, "").matchAll(ANY_URL)) {
      if (url === canonical || (siteUrl && url.startsWith(siteUrl.replace(/\/$/, "")))) continue;
      let origin;
      try { origin = new URL(url, "https://site.invalid/").origin; } catch { origin = undefined; }
      if (linked.has(url) && origin && LINK_ORIGINS.includes(origin)) continue;
      // The search index quotes articles' text: an address a reader types for a server on their own computer isn't a request.
      if (data && origin && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) continue;
      problems.push(`${rel}: names another origin: ${url}`);
    }
    if (css || data) continue;
    // Every image says what it shows and its size, so nothing shifts as it loads (D-174, PRF-12).
    for (const [img] of body.matchAll(/<img\b[^>]*>/g)) {
      if (!/\salt="[^"]+"/.test(img)) problems.push(`${rel}: an image has no alt text: ${img.slice(0, 80)}`);
      if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) problems.push(`${rel}: an image has no width and height: ${img.slice(0, 80)}`);
    }
    // The landing page is visual first (D-174): few words in all, and no block of text over the limit.
    if (rel === "index.html") {
      const { words, blocks } = visibleText(body);
      if (words > LANDING_WORDS) problems.push(`index.html: ${words} words of visible text (at most ${LANDING_WORDS}, D-174)`);
      for (const b of blocks) if (count(b) > LANDING_BLOCK) problems.push(`index.html: a text block of ${count(b)} words (at most ${LANDING_BLOCK}, D-174): "${b.slice(0, 60)}…"`);
    }
  }
  return problems;
}

function parseArgs(argv) {
  const o = { assume: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, "");
    if (k === "assume") o.assume.push(argv[++i]);
    else if (k === "clean") o.clean = true;
    else if (k === "review") o.review = true;
    else o[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = argv[++i];
  }
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const o = parseArgs(process.argv.slice(2));
  if (!o.out) {
    console.error("Usage: node tools/site/build.mjs --out <folder> [--clean] [--content site] [--renderer apps/web/dist-site] [--app apps/web/dist-app] [--site-url <url>] [--assume <path>]… [--review]");
    process.exit(2);
  }
  if (o.clean) await rm(o.out, { recursive: true, force: true });
  await buildSite({ ...o, log: console.log });
  const problems = await checkSite(o.out, { assume: o.assume, siteUrl: o.siteUrl });
  for (const p of problems) console.error(`✗ ${p}`);
  if (problems.length) { console.error(`The site check failed: ${problems.length} problem(s).`); process.exit(1); }
  console.log("The site check passed: every link resolves, and nothing loads from another origin.");
}
