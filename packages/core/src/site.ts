/**
 * The product site (WP-10.1, HLP-08, D-167): its addresses, the chrome every page shares, and the view
 * models its pages are rendered from, built from the Markdown in `site/`. Pure: the site's renderer
 * runs it in Node at build time, like the public pages (D-114).
 */
import { parseMarkdown, type PMNode } from "@focus-notes/markdown";
import type { JsonSchema } from "./view-models.ts";
import { BLOCK_LIST_SCHEMA } from "./public-page.ts";

/** The project's repository, the only other site the product site links to (with GitHub's own help). */
export const SITE_REPOSITORY = "https://github.com/prabinpebam/focus-notes";
/** The newest release's installers and checksums: GitHub's stable address, so the site never needs updating for a release. */
export const SITE_RELEASES = `${SITE_REPOSITORY}/releases/latest`;
/** Focus Notes in the Microsoft Store (D-445): the primary download, its product ID 9P8KLFPDMHK3, with no language or market in the address. */
export const SITE_STORE = "https://apps.microsoft.com/detail/9p8klfpdmhk3";
/** The Microsoft Store's web origin: a landing page's `storeUrl` must be an app page there (D-202). */
export const SITE_STORE_ORIGIN = "https://apps.microsoft.com";

/** Help is a section of the Slate docs (D-181): its home, by the docs' hash route. */
export const HELP_DOCS = "documentations/#help/index.md";
/** The product site's address (D-167). */
export const SITE_URL = "https://prabinpebam.github.io/focus-notes/";
/** Support Help's home on the product site (D-442): what Help and docs opens. */
export const HELP_URL = `${SITE_URL}help/`;
/**
 * The Help topics the app links to (WP-10.7, HLP-03; the link map in documentations/product/help-articles.md):
 * `<article>` or `<article>#<anchor>`. A view or a problem names one of these, never an address.
 */
export const HELP_TOPICS = [
  "index",
  "connect-github#sign-in", "connect-github#device-code",
  "start-a-project#where", "start-a-project#look", "start-a-project#if-setup-stops",
  "manage-projects#look", "manage-projects#delete", "turn-on-sharing", "change-your-website", "share-a-private-note", "manage-shares",
  "connect-an-ai-service", "rewrite-with-ai", "connect-an-ai-agent", "change-the-look#themes", "change-the-look#reading",
  "keyboard-shortcuts#custom", "keyboard-shortcuts#conflicts", "settings-explained#file", "settings-explained#about", "report-a-problem",
  "project-setup-stopped", "project-setup-stopped#offline", "couldnt-back-up", "couldnt-back-up#offline", "couldnt-back-up#signed-out",
  "couldnt-back-up#conflict", "couldnt-back-up#locked", "couldnt-back-up#identity", "couldnt-back-up#signing", "couldnt-back-up#hook",
  "couldnt-back-up#template", "couldnt-back-up#unreadable-remote", "couldnt-back-up#other", "cant-sign-in", "ai-service-problem",
  // How to fix this on every problem message with a fix article (the link map's last row): each cause's anchor.
  "cant-sign-in#code-expired", "cant-sign-in#didnt-finish", "cant-sign-in#offline", "cant-sign-in#not-accepted", "cant-sign-in#no-helper",
  "cant-sign-in#helper-off", "cant-sign-in#signed-out",
  "project-setup-stopped#rate-limited", "project-setup-stopped#permission", "project-setup-stopped#name-or-place",
  "project-setup-stopped#name-taken-on-github", "project-setup-stopped#git-step", "project-setup-stopped#starter-missing",
  "project-setup-stopped#other", "project-setup-stopped#open-failed",
  "folder-already-in-use#folder-taken", "folder-already-in-use#not-a-project", "folder-already-in-use#linked-elsewhere",
  "git-missing#bundled-broken", "git-missing#not-installed", "git-missing#too-old",
  "notes-folder-missing", "delete-project-stopped#offline", "delete-project-stopped#sign-in", "delete-project-stopped#not-admin",
  "delete-project-stopped#rate-limited", "delete-project-stopped#window", "delete-project-stopped#partial-local", "delete-project-stopped",
  "sharing-stopped", "sharing-stopped#step-stopped", "sharing-stopped#invitation", "sharing-stopped#share-update",
  "publishing-stopped#other", "file-action-failed#images", "file-action-failed#new-note", "file-action-failed#import-export",
  "file-action-failed#other", "ai-service-problem#caption", "report-a-problem#if-sending-fails", "report-a-problem#something-didnt-finish",
] as const;
const SIGN_IN_HELP: Record<string, HelpTopic> = {
  expired: "cant-sign-in#code-expired", offline: "cant-sign-in#offline", declined: "cant-sign-in#not-accepted", invalid: "cant-sign-in#not-accepted",
  noHelper: "cant-sign-in#no-helper", helperOff: "cant-sign-in#helper-off", failed: "cant-sign-in#didnt-finish",
};
/** The fix for a first-run sign-in problem (`firstRun.signIn.problem.*`): its cause in *Can't sign in*. */
export const signInHelp = (problem: string): HelpTopic => SIGN_IN_HELP[problem] ?? "cant-sign-in";
const SETUP_HELP: Record<string, HelpTopic> = {
  signedOut: "cant-sign-in#signed-out", auth: "cant-sign-in#signed-out",
  offline: "project-setup-stopped#offline", rateLimited: "project-setup-stopped#rate-limited",
  permission: "project-setup-stopped#permission", workflowScope: "project-setup-stopped#permission",
  template: "project-setup-stopped#name-taken-on-github", notInstance: "project-setup-stopped#name-taken-on-github", notPrivate: "project-setup-stopped#name-taken-on-github",
  identity: "project-setup-stopped#git-step", signing: "project-setup-stopped#git-step", hook: "project-setup-stopped#git-step",
  conflict: "project-setup-stopped#git-step", locked: "project-setup-stopped#git-step",
  templateMissing: "project-setup-stopped#starter-missing",
  folderTaken: "folder-already-in-use#folder-taken", linkedElsewhere: "folder-already-in-use#linked-elsewhere",
  notGit: "folder-already-in-use#not-a-project", notWorkspace: "folder-already-in-use#not-a-project",
};
/** The fix for a setup or first-run problem (`setup.problem.*`, `firstRun.workspace.problem.*`): the article and cause that fix it. */
export const setupHelp = (problem: string): HelpTopic => SETUP_HELP[problem] ?? "project-setup-stopped#other";
const SYNC_HELP: Record<string, HelpTopic> = {
  offline: "couldnt-back-up#offline", auth: "couldnt-back-up#signed-out", conflict: "couldnt-back-up#conflict", locked: "couldnt-back-up#locked",
  identity: "couldnt-back-up#identity", signing: "couldnt-back-up#signing", hook: "couldnt-back-up#hook", template: "couldnt-back-up#template",
  unreadableRemote: "couldnt-back-up#unreadable-remote",
};
/** The fix for a backup problem (`SyncProblem`): its cause in *Couldn't back up to GitHub*. */
export const syncHelp = (problem: string): HelpTopic => SYNC_HELP[problem] ?? "couldnt-back-up#other";
export type HelpTopic = (typeof HELP_TOPICS)[number];
/** A Help topic's address on the product site: `help/<article>/#<anchor>`. An unknown topic opens Help's home. */
export function helpUrl(topic?: string): string {
  if (!topic || topic === "index" || !(HELP_TOPICS as readonly string[]).includes(topic)) return HELP_URL;
  const [article, anchor] = topic.split("#");
  return `${HELP_URL}${article}/${anchor ? `#${anchor}` : ""}`;
}
/** A help page's address in the docs, from its file in documentations/help/ ("fix-a-problem.md"), with an optional anchor. */
export const helpDocsPath = (page: string, anchor?: string): string => `documentations/#help/${page}${anchor ? `#${anchor}` : ""}`;
/** Help's install section (Store or GitHub, SmartScreen), linked from the downloads: helpPath("install-focus-notes", "install") (D-442), written out because helpPath is defined below. */
export const HELP_INSTALL = "help/install-focus-notes/#install";

/** The site's addresses (D-167), relative to its root. Downloads are the landing page's last section (D-184). */
export const SITE_PATHS = {
  home: "", help: "help/", demo: "demo/", download: "#download", privacy: "privacy/", app: "app/", notes: "n/", docs: "documentations/",
} as const;

/**
 * The landing page's limits (D-174; 140 words since D-434): visual first, a few words each. The site check also counts the
 * rendered page: at most LANDING_WORDS of visible text outside the navigation and footer, and no
 * text block over LANDING_BLOCK words.
 */
export const LANDING_LIMITS = { headline: 6, line: 14, features: 5, featureHeadline: 5, eyebrow: 2, closing: 8 } as const;
export const LANDING_WORDS = 140;
export const LANDING_BLOCK = 20;

/** The hero's anchor, the closing call to action's, and the downloads' (D-184). */
export const LANDING_HERO = "start";
export const LANDING_CLOSING = "get-focus-notes";
export const LANDING_DOWNLOAD = "download";

export type FrontMatter = Record<string, string | string[]>;

/** A content file's front matter (a small YAML subset: `key: value`, `key: [a, b]`, and `- item` lists) and its body. */
export function splitFrontMatter(markdown: string): { data: FrontMatter; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (!m) return { data: {}, body: markdown };
  const data: FrontMatter = {};
  const unquote = (s: string) => s.trim().replace(/^(["'])(.*)\1$/, "$2");
  let list: string | undefined;
  for (const line of m[1]!.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && list) { (data[list] as string[]).push(unquote(item[1]!)); continue; }
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`Front matter: can't read "${line.trim()}"`);
    const [, key, raw] = kv as unknown as [string, string, string];
    list = undefined;
    if (!raw.trim()) { data[key] = []; list = key; }
    else if (/^\[.*\]$/.test(raw.trim())) data[key] = raw.trim().slice(1, -1).split(",").map(unquote).filter(Boolean);
    else data[key] = unquote(raw);
  }
  return { data, body: markdown.slice(m[0].length) };
}

/** From the page at `from` (a site path like `help/write/`) to `to`, relative, so the site works at any address. */
export function siteHref(from: string, to: string): string {
  const up = "../".repeat(from.split("/").filter(Boolean).length);
  return up + to || "./";
}

/** The chrome every site page shares (`vm.site`): its links, relative to the page, and which one is current. */
export interface SiteChromeModel extends Record<string, unknown> {
  home: string; help: string; demo: string; download: string; privacy: string; app: string; notes: string; docs: string; source: string; releases: string; store: string;
  currentDemo: boolean;
}
export function siteChrome(path: string): SiteChromeModel {
  const to = (p: string) => siteHref(path, p);
  return {
    home: to(SITE_PATHS.home), help: to(SITE_PATHS.help), demo: to(SITE_PATHS.demo), download: to(SITE_PATHS.download), privacy: to(SITE_PATHS.privacy),
    app: to(SITE_PATHS.app), notes: to(SITE_PATHS.notes), docs: to(SITE_PATHS.docs), source: SITE_REPOSITORY, releases: SITE_RELEASES, store: SITE_STORE,
    currentDemo: path.startsWith(SITE_PATHS.demo),
  };
}

const text = (t: string, href?: string): PMNode => ({ type: "text", text: t, ...(href ? { marks: [{ type: "link", attrs: { href } }] } : {}) });
const plain = (nodes: PMNode[] = []): string => nodes.map((n) => n.text ?? plain(n.content)).join("");
const heading = (level: number, t: string, href?: string): PMNode => ({ type: "heading", attrs: { level }, content: [text(t, href)] });
const paragraph = (t: string): PMNode => ({ type: "paragraph", content: [text(t)] });
const linkList = (items: { title: string; href: string }[]): PMNode[] =>
  items.length ? [{ type: "bulletList", content: items.map((i) => ({ type: "listItem", content: [{ type: "paragraph", content: [text(i.title, i.href)] }] })) }] : [];

/** A site content file: its front matter, its title (the first level-1 heading), and the blocks after it. */
export interface SiteContent {
  data: FrontMatter;
  title: PMNode[];
  titleText: string;
  description: string;
  body: PMNode[];
}

// Site content is the project's own, so its links stay as written, except schemes a page must never follow.
const SAFE_LINK = /^(https?:|mailto:|#|\.{0,2}\/|[^:]*$)/i;
export function siteMarkdown(markdown: string): SiteContent {
  const { data, body } = splitFrontMatter(markdown);
  const fix = (n: PMNode): PMNode => {
    const marks = n.marks?.filter((m) => m.type !== "link" || SAFE_LINK.test(String(m.attrs?.href ?? "")));
    return { ...n, ...(n.content ? { content: n.content.map(fix) } : {}), ...(n.marks ? { marks: marks! } : {}) };
  };
  const blocks = (parseMarkdown(body).doc.content ?? []).map(fix);
  const h1 = blocks.findIndex((b) => b.type === "heading" && b.attrs?.level === 1);
  const fallback = typeof data.title === "string" ? data.title : "";
  const titleBlock = h1 === 0 ? blocks.shift()! : heading(1, fallback);
  const firstPara = blocks.find((b) => b.type === "paragraph");
  const summary = typeof data.summary === "string" ? data.summary : "";
  return {
    data,
    title: [titleBlock],
    titleText: plain(titleBlock.content).trim() || fallback,
    description: (summary || plain(firstPara?.content)).replace(/\s+/g, " ").trim().slice(0, 160),
    body: blocks,
  };
}

/** A plain content page (`vm.sitePage`): download, privacy, the demo's placeholder. */
export interface SitePageModel extends Record<string, unknown> { title: PMNode[]; body: PMNode[] }
export const sitePageModel = (c: SiteContent): SitePageModel => ({ title: c.title, body: c.body });

/**
 * Support Help (D-442): the product site's /help/, built from site/help/<id>.md, separate from the
 * team's Slate docs. An article's status (front matter `status`: planned, draft or done) shows only in
 * a review build; a production build never says it.
 */
export type HelpStatus = "planned" | "draft" | "done" | "section";
export const HELP_PATH = "help/";
/** A help page's address on the site, with an optional anchor: help/ for the home, help/<id>/ for the rest. */
export const helpPath = (id: string, anchor?: string): string => `${HELP_PATH}${id === "index" ? "" : `${id}/`}${anchor ? `#${anchor}` : ""}`;
const HELP_SCENE = /^media\/(help-[a-z0-9-]+)-light\.png$/;
const EXPLICIT_ANCHOR = /\s*\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}\s*$/;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export interface HelpPageOptions {
  /** The page's ID: "index", a section's ID, or an article's. */
  id: string;
  /** The section the article is in, for its breadcrumbs. */
  section?: { id: string; title: string };
  /** A review build's status banner (D-442). Never set in a production build. */
  review?: HelpStatus;
  /** The words: the breadcrumbs' first link, and each status's review banner (site.help.* messages). */
  labels: { help: string; separator: string; review: Record<"planned" | "draft" | "done", string> };
  /** Whether a help page is on the site: a link to one that isn't (an article not written yet) keeps its words, unlinked. */
  exists?: (id: string) => boolean;
}
/**
 * A help page's model (`vm.sitePage`): breadcrumbs, the review banner in a review build, and the body,
 * with each heading's anchor (`## Title {#anchor}`, else its words) and each screenshot
 * (`![alt](media/help-<scene>-light.png "caption")`) as its light and dark pair.
 */
/** A help page (`vm.siteHelp`, D-442): its title, breadcrumbs, the review banner and TL;DR as filled bands (never a one-sided rule), and the body. */
export interface HelpPageModel extends Record<string, unknown> {
  title: PMNode[]; crumbs: PMNode[]; hasReview: boolean; review: PMNode[]; hasSummary: boolean; summary: PMNode[]; body: PMNode[];
}
export function helpPageModel(c: SiteContent, o: HelpPageOptions): HelpPageModel {
  const depth = o.id === "index" ? 0 : 1;
  const up = "../".repeat(depth);
  const seen = new Set<string>();
  const anchor = (want: string) => { let a = want || "section", n = 2; while (seen.has(a)) a = `${want}-${n++}`; seen.add(a); return a; };
  const fix = (n: PMNode): PMNode => {
    if (n.type === "heading") {
      const content = [...(n.content ?? [])];
      const last = content[content.length - 1];
      const m = last?.text ? EXPLICIT_ANCHOR.exec(last.text) : null;
      if (m && last) content[content.length - 1] = { ...last, text: last.text!.slice(0, m.index) };
      return { ...n, attrs: { ...n.attrs, anchor: anchor(m?.[1] ?? slug(plain(content))) }, content };
    }
    if (n.type === "image") {
      const scene = HELP_SCENE.exec(String(n.attrs?.src ?? ""))?.[1];
      if (scene) return { ...n, attrs: { ...n.attrs, helpLight: `${up}media/${scene}-light.png`, helpDark: `${up}media/${scene}-dark.png` } };
    }
    if (n.type === "text" && n.marks && o.exists) {
      const marks = n.marks.filter((m) => {
        if (m.type !== "link") return true;
        const target = /^(?:\.\.\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\/(?:#.*)?$/.exec(String(m.attrs?.href ?? ""))?.[1];
        return !target || o.exists!(target);
      });
      return marks.length === n.marks.length ? n : { ...n, marks };
    }
    return n.content ? { ...n, content: n.content.map(fix) } : n;
  };
  const crumbs: PMNode[] = o.id === "index" ? [] : [{
    type: "paragraph",
    content: [text(o.labels.help, up), ...(o.section ? [text(o.labels.separator), text(o.section.title, `${up}${o.section.id}/`)] : [])],
  }];
  const review: PMNode[] = o.review && o.review !== "section" ? [paragraph(o.labels.review[o.review])] : [];
  // The TL;DR: the first quote that starts with it, shown in its own band.
  const body = c.body.map(fix);
  const at = body.findIndex((b) => b.type === "blockquote" && /^TL;DR\./.test(plain(b.content?.[0]?.content).trim()));
  const summary = at >= 0 ? body.splice(at, 1)[0]!.content ?? [] : [];
  return { title: c.title, crumbs, hasReview: review.length > 0, review, hasSummary: summary.length > 0, summary, body };
}

/**
 * A screenshot on the site (D-176): the app's own window, made by
 * tools/site/scenes.py as `media/<scene>-<width>.avif` and `.webp` at each of SCENE_WIDTHS, all
 * SCENE_SIZE: the window alone, its corners kept, with no wallpaper (D-176). Each landing scene has a
 * light and a dark variant (`dark`), shown by the visitor's setting (D-437, amending D-176).
 */
export interface SiteImage { scene: string; dark?: string; alt: string }
export const SCENE_WIDTHS = [720, 1440] as const;
export const SCENE_SIZE = { width: 1440, height: 900 } as const;
/** What a SiteFigure is given: its sources at each width, and its size. */
export interface SiteFigureModel { src: string; srcSet: string; avifSet: string; darkSrcSet: string; darkAvifSet: string; tone: "light" | "dark"; sizes: string; alt: string; width: number; height: number }
const sceneSet = (scene: string, ext: string) => SCENE_WIDTHS.map((w) => `media/${scene}-${w}.${ext} ${w}w`).join(", ");
/** As wide as the page's widest column, or the viewport below it (cmp.siteFigure.maxWidth is 1200 px). */
export const SCENE_SIZES = "(min-width: 1200px) 1200px, 100vw";
export function sceneFigure(i: SiteImage): SiteFigureModel {
  const dark = i.dark ? { darkSrcSet: sceneSet(i.dark, "webp"), darkAvifSet: sceneSet(i.dark, "avif"), tone: "dark" as const } : { darkSrcSet: "", darkAvifSet: "", tone: "light" as const };
  return { src: `media/${i.scene}-${SCENE_WIDTHS[0]}.webp`, srcSet: sceneSet(i.scene, "webp"), avifSet: sceneSet(i.scene, "avif"), ...dark, sizes: SCENE_SIZES, alt: i.alt, ...SCENE_SIZE };
}
export interface SiteThemeEntry { id: string; label: string }
/** One theme in the Themes section's model: its swatch and its screenshot. */
export interface SiteThemeModel extends SiteFigureModel { id: string; label: string; scheme: "light" | "dark" }
/** site/landing.json (D-174): the hero, up to five featured sections, and the closing line. */
export interface LandingContent {
  /** Which work package writes its final words. */
  draft?: string;
  headline: string;
  line: string;
  hero: SiteImage;
  /**
   * `themes`: every built-in theme, light and dark, each shown by its swatch (D-176); its screenshot is
   * the scene `theme-<id>`. A section has an image or themes.
   */
  features: { id: string; eyebrow?: string; headline: string; line: string; image?: SiteImage; themes?: { light: SiteThemeEntry[]; dark: SiteThemeEntry[] } }[];
  closing: string;
  /** The app's Microsoft Store page. Unset, the downloads offer only GitHub; set, the Store button leads (D-202). */
  storeUrl?: string;
}
/** The landing page (`vm.siteLanding`, HLP-01, D-174): the hero, each feature with its anchor, and the closing line. */
export interface LandingModel extends Record<string, unknown> {
  heroAnchor: string;
  headline: string;
  line: string;
  hero: SiteFigureModel;
  features: { key: string; anchor: string; hasEyebrow: boolean; eyebrow: string; headline: string; line: string; image: SiteFigureModel; hasThemes: boolean; themes: SiteThemeModel[] }[];
  closingAnchor: string;
  closing: string;
  downloadAnchor: string;
  hasStore: boolean;
  storeUrl: string;
  /** Microsoft's "Download from the Microsoft Store" badge, served from the site (D-445): the dark artwork on a light page, the light one on a dark page. */
  storeBadge: { src: string; darkSrc: string; width: number; height: number };
  installHelp: string;
}
/** Microsoft's badge artwork, unchanged, in site/media (D-445; never loaded from Microsoft). */
export const STORE_BADGE = { src: "media/store-badge-dark.svg", darkSrc: "media/store-badge-light.svg", width: 161, height: 44 } as const;
/** A Store app page, exactly: https, that host, no userinfo or port, `/detail/<product ID>`, an optional query. */
const STORE_APP_PAGE = /^https:\/\/apps\.microsoft\.com\/detail\/[A-Za-z0-9]+\/?(\?[^\s"'<>#]*)?$/;
export const countWords = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;
const ANCHOR = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The landing page's model, after checking it keeps to D-174's limits; a problem names what's over. */
export function landingModel(c: LandingContent): LandingModel {
  const over: string[] = [];
  const limit = (what: string, text: string | undefined, max: number) => { if (text !== undefined && countWords(text) > max) over.push(`${what} has ${countWords(text)} words (at most ${max})`); };
  const image = (what: string, i: SiteImage, dark = true): SiteFigureModel => {
    if (!i?.scene || !ANCHOR.test(i.scene) || !i.alt?.trim()) over.push(`${what}'s screenshot needs a scene and alt text`);
    else if (dark && (!i.dark || !ANCHOR.test(i.dark))) over.push(`${what}'s screenshot needs a dark scene (D-437)`);
    return sceneFigure({ scene: i?.scene ?? "", ...(dark && i?.dark ? { dark: i.dark } : {}), alt: i?.alt ?? "" });
  };
  limit("The headline", c.headline, LANDING_LIMITS.headline);
  limit("The hero's line", c.line, LANDING_LIMITS.line);
  limit("The closing line", c.closing, LANDING_LIMITS.closing);
  if (c.features.length > LANDING_LIMITS.features) over.push(`${c.features.length} featured sections (at most ${LANDING_LIMITS.features})`);
  const hero = image("The hero", c.hero);
  const features = c.features.map((f) => {
    if (!ANCHOR.test(f.id)) over.push(`"${f.id}" isn't a usable anchor`);
    limit(`${f.id}'s headline`, f.headline, LANDING_LIMITS.featureHeadline);
    limit(`${f.id}'s line`, f.line, LANDING_LIMITS.line);
    limit(`${f.id}'s eyebrow`, f.eyebrow, LANDING_LIMITS.eyebrow);
    const themes: SiteThemeModel[] = (["light", "dark"] as const).flatMap((scheme) => (f.themes?.[scheme] ?? []).map((t) => {
      if (!ANCHOR.test(t.id) || !t.label?.trim()) over.push(`${f.id}'s theme "${t.id}" needs an ID and a name`);
      return { ...image(t.id, { scene: `theme-${t.id}`, alt: `The same note in the ${t.label} theme, ${scheme}.` }, false), id: t.id, label: t.label, scheme };
    }));
    if (themes.length > 16) over.push(`${f.id} has ${themes.length} themes (at most 8 light and 8 dark)`);
    if (!f.image && !themes.length) over.push(`${f.id} needs an image or themes`);
    const shown = f.image ? image(f.id, f.image) : themes[0]!;
    return { key: f.id, anchor: f.id, hasEyebrow: Boolean(f.eyebrow), eyebrow: f.eyebrow ?? "", headline: f.headline, line: f.line, image: shown, hasThemes: themes.length > 0, themes };
  });
  const storeUrl = c.storeUrl?.trim() ?? "";
  if (storeUrl && !STORE_APP_PAGE.test(storeUrl)) over.push(`storeUrl must be an app page on ${SITE_STORE_ORIGIN}`);
  if (over.length) throw new Error(`site/landing.json: ${over.join("; ")} (D-174).`);
  return {
    heroAnchor: LANDING_HERO, headline: c.headline, line: c.line, hero, features, closingAnchor: LANDING_CLOSING, closing: c.closing, downloadAnchor: LANDING_DOWNLOAD,
    hasStore: Boolean(storeUrl), storeUrl, storeBadge: { ...STORE_BADGE }, installHelp: HELP_INSTALL,
  };
}

const BLOCKS = BLOCK_LIST_SCHEMA;
const IMAGE: JsonSchema = { type: "object", properties: Object.fromEntries(["src", "srcSet", "avifSet", "sizes", "alt"].map((k) => [k, { type: "string" } as JsonSchema]).concat([["width", { type: "number" }], ["height", { type: "number" }]])) };
const vm = (id: string, properties: Record<string, JsonSchema>) => ({ id, schema: { type: "object" as const, properties } });
/** A landing scene: its light sources, its dark ones (D-437) and which one it shows by default. */
const LANDING_IMAGE: JsonSchema = { type: "object", properties: { ...IMAGE.properties, darkSrcSet: { type: "string" }, darkAvifSet: { type: "string" }, tone: { type: "string", enum: ["light", "dark"] } } };
/** The site's view models, filled by the site's renderer (WP-10.1), not the app. */
export const SITE_VIEW_MODELS = [
  vm("vm.site", Object.fromEntries([...Object.keys(SITE_PATHS), "source", "releases", "store"].map((k) => [k, { type: "string", description: `The ${k} link, relative to the page.` } as JsonSchema])
    .concat([["currentDemo", { type: "boolean" }]]))),
  vm("vm.sitePage", { title: BLOCKS, body: BLOCKS }),
  vm("vm.siteHelp", { title: BLOCKS, crumbs: BLOCKS, hasReview: { type: "boolean" }, review: BLOCKS, hasSummary: { type: "boolean" }, summary: BLOCKS, body: BLOCKS }),
  vm("vm.siteLanding", {
    heroAnchor: { type: "string" },
    headline: { type: "string" },
    line: { type: "string" },
    hero: LANDING_IMAGE,
    features: { type: "array", items: { type: "object", properties: { key: { type: "string" }, anchor: { type: "string" }, hasEyebrow: { type: "boolean" }, eyebrow: { type: "string" }, headline: { type: "string" }, line: { type: "string" }, image: LANDING_IMAGE, hasThemes: { type: "boolean" }, themes: { type: "array", items: { type: "object", properties: { ...LANDING_IMAGE.properties, id: { type: "string" }, label: { type: "string" }, scheme: { type: "string", enum: ["light", "dark"] } } } } } } },
    closingAnchor: { type: "string" },
    closing: { type: "string" },
    downloadAnchor: { type: "string" },
    hasStore: { type: "boolean" },
    storeUrl: { type: "string" },
    storeBadge: { type: "object", properties: { src: { type: "string" }, darkSrc: { type: "string" }, width: { type: "number" }, height: { type: "number" } } },
    installHelp: { type: "string" },
  }),
] as const;
