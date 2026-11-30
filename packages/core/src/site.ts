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

/** Help is a section of the Slate docs (D-181): its home, by the docs' hash route. */
export const HELP_DOCS = "documentations/#help/index.md";
export const HELP_URL = `https://prabinpebam.github.io/focus-notes/${HELP_DOCS}`;
/** A help page's address in the docs, from its file in documentations/help/ ("fix-a-problem.md"), with an optional anchor. */
export const helpDocsPath = (page: string, anchor?: string): string => `documentations/#help/${page}${anchor ? `#${anchor}` : ""}`;

/** The site's addresses (D-167), relative to its root. Downloads are the landing page's last section (D-184). */
export const SITE_PATHS = {
  home: "", help: "help/", demo: "demo/", download: "#download", privacy: "privacy/", app: "app/", notes: "n/", docs: "documentations/",
} as const;

/**
 * The landing page's limits (D-174): visual first, a few words each. The site check also counts the
 * rendered page: at most LANDING_WORDS of visible text outside the navigation and footer, and no
 * text block over LANDING_BLOCK words.
 */
export const LANDING_LIMITS = { headline: 6, line: 14, features: 5, featureHeadline: 5, eyebrow: 2, closing: 8 } as const;
export const LANDING_WORDS = 120;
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
  home: string; help: string; demo: string; download: string; privacy: string; app: string; notes: string; docs: string; source: string; releases: string;
  currentDemo: boolean;
}
export function siteChrome(path: string): SiteChromeModel {
  const to = (p: string) => siteHref(path, p);
  return {
    home: to(SITE_PATHS.home), help: to(SITE_PATHS.help), demo: to(SITE_PATHS.demo), download: to(SITE_PATHS.download), privacy: to(SITE_PATHS.privacy),
    app: to(SITE_PATHS.app), notes: to(SITE_PATHS.notes), docs: to(SITE_PATHS.docs), source: SITE_REPOSITORY, releases: SITE_RELEASES,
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
  labels: {
    help: string; separator: string; review: Record<"planned" | "draft" | "done", string>;
    /** D-443: a heading's link to itself, a code block's Copy and its states, a screenshot's full-size viewer, and previous/next. */
    anchor?: string; copy?: string; copied?: string; copyFailed?: string; openImage?: string; previous?: string; next?: string;
    /** The home's cards (D-443): the link to a whole section, by its number of articles. */
    allArticles?: (count: number) => string;
  };
  /** Whether a help page is on the site: a link to one that isn't (an article not written yet) keeps its words, unlinked. */
  exists?: (id: string) => boolean;
  /** Help's sections and articles, for the navigation. */
  outline?: HelpOutline;
}
/**
 * A help page's model (`vm.sitePage`): breadcrumbs, the review banner in a review build, and the body,
 * with each heading's anchor (`## Title {#anchor}`, else its words) and each screenshot
 * (`![alt](media/help-<scene>-light.png "caption")`) as its light and dark pair.
 */
/** A help page (`vm.siteHelp`, D-442): its title, breadcrumbs, the review banner and TL;DR as filled bands (never a one-sided rule), and the body. */
export interface HelpPageModel extends Record<string, unknown> {
  title: PMNode[]; crumbs: PMNode[]; hasReview: boolean; review: string; hasSummary: boolean; summary: PMNode[]; body: PMNode[]; pager: PMNode[];
  /** The navigation (sections at level 0, their articles at 1) and On this page (headings at 2 and 3), D-443. */
  nav: HelpLinkModel[]; toc: HelpLinkModel[];
  /** The search index and the site's root, relative to the page. */
  searchIndex: string; root: string;
  /** Help home (D-443): the search as the page's first action, then a card per section instead of the home's table. */
  isHome: boolean; intro: PMNode[]; cards: HelpCardModel[];
}
/** A section's card on Help home: its title, its one line (the home table's second column), its first three articles, and a link to all of them. */
export interface HelpCardModel { id: string; title: string; line: string; href: string; tone: "tile" | "tileEmphasis"; articles: { id: string; label: string; href: string }[]; all: string }
/** The section a reader most often comes for, emphasised on Help home. */
const HELP_EMPHASIS = "fix-a-problem";
export interface HelpLinkModel { id: string; label: string; href: string; level: number; current?: boolean; open?: boolean }
/** Help's sections in order, each with its articles in order (D-443): from the home's and the section pages' links. */
export interface HelpOutline { sections: { id: string; title: string; articles: { id: string; title: string }[] }[] }
/** The IDs a help page's Markdown links to, in order (`](../<id>/)` or `](<id>/)`). */
export const helpLinksIn = (markdown: string): string[] => [...markdown.matchAll(/\]\((?:\.\.\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\/(?:#[^)]*)?\)/g)].map((m) => m[1]!);
/** One entry of Help's search index (HLP-09, D-443): built with the site, read by the site's script. */
export interface HelpSearchEntry { id: string; title: string; section: string; href: string; headings: { anchor: string; text: string }[]; text: string }
/** A page's words for the index: a space between blocks (list items, cells, paragraphs), none inside a run of text. */
const indexText = (nodes: PMNode[]): string => nodes.map((n) => n.type === "text" ? n.text ?? "" : n.type === "hardBreak" ? " " : ` ${indexText(n.content ?? [])} `).join("");
export function helpSearchEntry(id: string, sectionTitle: string, m: HelpPageModel): HelpSearchEntry {
  const headings = m.toc.map((h) => ({ anchor: h.href.slice(1), text: h.label }));
  const text = indexText([...m.summary, ...m.body]).replace(/\s+/g, " ").trim().slice(0, 6000);
  return { id, title: plain(m.title[0]?.content).trim(), section: sectionTitle, href: helpPath(id), headings, text };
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
      return { ...n, attrs: { ...n.attrs, anchor: anchor(m?.[1] ?? slug(plain(content))), ...(o.labels.anchor ? { anchorLabel: o.labels.anchor } : {}) }, content };
    }
    if (n.type === "codeBlock" && o.labels.copy) {
      return { ...n, attrs: { ...n.attrs, copyLabel: o.labels.copy, copiedLabel: o.labels.copied ?? "", copyFailedLabel: o.labels.copyFailed ?? "" } };
    }
    if (n.type === "image") {
      const scene = HELP_SCENE.exec(String(n.attrs?.src ?? ""))?.[1];
      if (scene) return { ...n, attrs: { ...n.attrs, helpLight: `${up}media/${scene}-light.png`, helpDark: `${up}media/${scene}-dark.png`, ...(o.labels.openImage ? { openLabel: o.labels.openImage } : {}) } };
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
  const review = o.review && o.review !== "section" ? o.labels.review[o.review] : "";
  // The TL;DR: the first quote that starts with it, shown in its own band.
  const body = c.body.map(fix);
  const at = body.findIndex((b) => b.type === "blockquote" && /^TL;DR\./.test(plain(b.content?.[0]?.content).trim()));
  const summary = at >= 0 ? body.splice(at, 1)[0]!.content ?? [] : [];
  // Help home (D-443): its table of sections becomes the cards; each row's second cell is its card's line.
  const isHome = o.id === "index" && (o.outline?.sections.length ?? 0) > 0;
  const lines = new Map<string, string>();
  let intro: PMNode[] = [];
  if (isHome) {
    const t = body.findIndex((b) => b.type === "table");
    if (t >= 0) {
      intro = body.splice(0, t);
      for (const row of body[0]!.content ?? []) {
        const [first, second] = row.content ?? [];
        const href = JSON.stringify(first ?? {}).match(/"href":"(?:\.\.\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\//)?.[1];
        if (href && second) lines.set(href, plain(second.content?.flatMap((p) => p.content ?? []) ?? []).trim());
      }
      body.splice(0, 1);
    }
  }
  const rel = (id: string) => `${up}${id === "index" ? "" : `${id}/`}`;
  const nav: HelpLinkModel[] = (o.outline?.sections ?? []).flatMap((sec) => {
    const open = sec.id === o.id || sec.articles.some((a) => a.id === o.id);
    return [
      { id: sec.id, label: sec.title, href: rel(sec.id), level: 0, ...(sec.id === o.id ? { current: true } : {}), ...(open ? { open: true } : {}) },
      ...sec.articles.filter((a) => !o.exists || o.exists(a.id)).map((a) => ({ id: a.id, label: a.title, href: rel(a.id), level: 1, ...(a.id === o.id ? { current: true } : {}) })),
    ];
  });
  const toc: HelpLinkModel[] = body.filter((b) => b.type === "heading" && (b.attrs?.level === 2 || b.attrs?.level === 3) && typeof b.attrs?.anchor === "string")
    .map((b) => ({ id: String(b.attrs!.anchor), label: plain(b.content).trim(), href: `#${String(b.attrs!.anchor)}`, level: Number(b.attrs!.level) }));
  // Previous and next, in the navigation's order (D-443).
  const order = nav.filter((l) => l.level === 1 || l.id === o.id);
  const here = order.findIndex((l) => l.id === o.id);
  const pager: PMNode[] = here < 0 || o.id === "index" ? [] : [
    ...(here > 0 && o.labels.previous ? [{ type: "paragraph", content: [text(`${o.labels.previous}: `), text(order[here - 1]!.label, order[here - 1]!.href)] }] : []),
    ...(here < order.length - 1 && o.labels.next ? [{ type: "paragraph", content: [text(`${o.labels.next}: `), text(order[here + 1]!.label, order[here + 1]!.href)] }] : []),
  ];
  const cards: HelpCardModel[] = isHome ? o.outline!.sections.map((sec) => {
    const articles = sec.articles.filter((a) => !o.exists || o.exists(a.id));
    return {
      id: sec.id, title: sec.title, line: lines.get(sec.id) ?? "", href: rel(sec.id), tone: sec.id === HELP_EMPHASIS ? "tileEmphasis" : "tile",
      articles: articles.slice(0, 3).map((a) => ({ id: a.id, label: a.title, href: rel(a.id) })),
      all: o.labels.allArticles?.(articles.length) ?? String(articles.length),
    };
  }) : [];
  return {
    title: c.title, crumbs, hasReview: review.length > 0, review, hasSummary: summary.length > 0 && !isHome, summary, body, pager, nav, toc,
    searchIndex: `${up}search-index.json`, root: `${up}../`, isHome, intro, cards,
  };
}

/**
 * A screenshot on the site (D-176): the app's own window, made by
 * tools/site/scenes.py as `media/<scene>-<width>.avif` and `.webp` at each of SCENE_WIDTHS, all
 * SCENE_SIZE: the window alone, its corners kept, with no wallpaper (D-176). Light mode unless a
 * section shows the themes.
 */
export interface SiteImage { scene: string; alt: string }
export const SCENE_WIDTHS = [720, 1440] as const;
export const SCENE_SIZE = { width: 1440, height: 900 } as const;
/** What a SiteFigure is given: its sources at each width, and its size. */
export interface SiteFigureModel { src: string; srcSet: string; avifSet: string; sizes: string; alt: string; width: number; height: number }
const sceneSet = (scene: string, ext: string) => SCENE_WIDTHS.map((w) => `media/${scene}-${w}.${ext} ${w}w`).join(", ");
/** As wide as the page's widest column, or the viewport below it (cmp.siteFigure.maxWidth is 1200 px). */
export const SCENE_SIZES = "(min-width: 1200px) 1200px, 100vw";
export function sceneFigure(i: SiteImage): SiteFigureModel {
  return { src: `media/${i.scene}-${SCENE_WIDTHS[0]}.webp`, srcSet: sceneSet(i.scene, "webp"), avifSet: sceneSet(i.scene, "avif"), sizes: SCENE_SIZES, alt: i.alt, ...SCENE_SIZE };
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
}
export const countWords = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;
const ANCHOR = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The landing page's model, after checking it keeps to D-174's limits; a problem names what's over. */
export function landingModel(c: LandingContent): LandingModel {
  const over: string[] = [];
  const limit = (what: string, text: string | undefined, max: number) => { if (text !== undefined && countWords(text) > max) over.push(`${what} has ${countWords(text)} words (at most ${max})`); };
  const image = (what: string, i: SiteImage): SiteFigureModel => {
    if (!i?.scene || !ANCHOR.test(i.scene) || !i.alt?.trim()) over.push(`${what}'s screenshot needs a scene and alt text`);
    return sceneFigure({ scene: i?.scene ?? "", alt: i?.alt ?? "" });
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
      return { ...image(t.id, { scene: `theme-${t.id}`, alt: `The same note in the ${t.label} theme, ${scheme}.` }), id: t.id, label: t.label, scheme };
    }));
    if (themes.length > 16) over.push(`${f.id} has ${themes.length} themes (at most 8 light and 8 dark)`);
    if (!f.image && !themes.length) over.push(`${f.id} needs an image or themes`);
    const shown = f.image ? image(f.id, f.image) : themes[0]!;
    return { key: f.id, anchor: f.id, hasEyebrow: Boolean(f.eyebrow), eyebrow: f.eyebrow ?? "", headline: f.headline, line: f.line, image: shown, hasThemes: themes.length > 0, themes };
  });
  if (over.length) throw new Error(`site/landing.json: ${over.join("; ")} (D-174).`);
  return { heroAnchor: LANDING_HERO, headline: c.headline, line: c.line, hero, features, closingAnchor: LANDING_CLOSING, closing: c.closing, downloadAnchor: LANDING_DOWNLOAD };
}

const BLOCKS = BLOCK_LIST_SCHEMA;
const IMAGE: JsonSchema = { type: "object", properties: Object.fromEntries(["src", "srcSet", "avifSet", "sizes", "alt"].map((k) => [k, { type: "string" } as JsonSchema]).concat([["width", { type: "number" }], ["height", { type: "number" }]])) };
const HELP_LINKS: JsonSchema = { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, href: { type: "string" }, level: { type: "number" }, current: { type: "boolean" }, open: { type: "boolean" } } } };
const vm = (id: string, properties: Record<string, JsonSchema>) => ({ id, schema: { type: "object" as const, properties } });
/** The site's view models, filled by the site's renderer (WP-10.1), not the app. */
export const SITE_VIEW_MODELS = [
  vm("vm.site", Object.fromEntries([...Object.keys(SITE_PATHS), "source", "releases"].map((k) => [k, { type: "string", description: `The ${k} link, relative to the page.` } as JsonSchema])
    .concat([["currentDemo", { type: "boolean" }]]))),
  vm("vm.sitePage", { title: BLOCKS, body: BLOCKS }),
  vm("vm.siteHelp", {
    title: BLOCKS, crumbs: BLOCKS, hasReview: { type: "boolean" }, review: { type: "string" }, hasSummary: { type: "boolean" }, summary: BLOCKS, body: BLOCKS, pager: BLOCKS,
    nav: HELP_LINKS, toc: HELP_LINKS, searchIndex: { type: "string" }, root: { type: "string" }, isHome: { type: "boolean" }, intro: BLOCKS,
    cards: { type: "array", items: { type: "object", properties: {
      id: { type: "string" }, title: { type: "string" }, line: { type: "string" }, href: { type: "string" }, tone: { type: "string", enum: ["tile", "tileEmphasis"] }, all: { type: "string" },
      articles: { type: "array", items: { type: "object", properties: { id: { type: "string" }, label: { type: "string" }, href: { type: "string" } } } },
    } } },
  }),
  vm("vm.siteLanding", {
    heroAnchor: { type: "string" },
    headline: { type: "string" },
    line: { type: "string" },
    hero: IMAGE,
    features: { type: "array", items: { type: "object", properties: { key: { type: "string" }, anchor: { type: "string" }, hasEyebrow: { type: "boolean" }, eyebrow: { type: "string" }, headline: { type: "string" }, line: { type: "string" }, image: IMAGE, hasThemes: { type: "boolean" }, themes: { type: "array", items: { type: "object", properties: { ...IMAGE.properties, id: { type: "string" }, label: { type: "string" }, scheme: { type: "string", enum: ["light", "dark"] } } } } } } },
    closingAnchor: { type: "string" },
    closing: { type: "string" },
    downloadAnchor: { type: "string" },
  }),
] as const;
