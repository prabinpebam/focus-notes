/**
 * The product site's renderer (WP-10.1, HLP-08, D-167): built by vite.site.config.ts into
 * dist-site/render.mjs with its stylesheet and fonts, and run in Node by the site's builder
 * (tools/site/build.mjs) over the Markdown in site/. The public pages' static renderer (D-114): the
 * view documents in packages/views, the components in packages/ui, the tokens' CSS, no script.
 */
import {
  helpLinksIn, helpPageModel, helpPath, helpSearchEntry, type HelpOutline, type HelpSearchEntry, type HelpStatus, landingModel, MessageCatalog, siteChrome, siteHref, siteMarkdown, sitePageModel, SITE_PATHS, type LandingContent,
} from "@focus-notes/core";
import { renderStaticView } from "@focus-notes/ui-runtime/static";
import { renderRedirectDocument, renderSiteDocument, siteContracts, siteRegistry } from "@focus-notes/ui/site";
import { messages, sitePages } from "@focus-notes/views";

export interface SiteAssets {
  /** File names in the site's assets/ folder. */
  css: readonly string[];
  fonts: readonly string[];
  /** Scripts (D-443): Help's own, for search, screenshots and code; the site's other pages have none. */
  js?: readonly string[];
}
export interface SiteSource {
  /** site/landing.json: the landing page (D-174). */
  landing: LandingContent;
  /** Plain pages by their address (`privacy/`), from site/<name>.md. */
  pages: readonly { path: string; markdown: string }[];
  /**
   * Support Help (D-442): site/help/<id>.md, the home ("index"), the eight sections and the articles,
   * rendered at help/ and help/<id>/. Separate from the team's Slate docs.
   */
  help: readonly { id: string; markdown: string }[];
}
export interface SiteOptions {
  /** The site's address (configure-pages' base_url), for canonical links. */
  siteUrl?: string;
  assets: SiteAssets;
  /** A review build (D-442): each article's status as a banner, and planned articles as stubs. Never for production. */
  review?: boolean;
}
export interface SiteFile { file: string; html: string; title: string }

const en = new MessageCatalog("en", messages.en!);

/** Every page of the site, each at `<path>index.html`. */
export function renderSite(src: SiteSource, o: SiteOptions): SiteFile[] {
  const out: SiteFile[] = [];
  const page = (path: string, view: string, vm: string, model: Record<string, unknown>, c: { titleText: string; description: string }, home = false, scripts: readonly string[] = []) => {
    const body = renderStaticView({ views: sitePages, view, registry: siteRegistry, contracts: siteContracts, messages: en, data: { "vm.site": siteChrome(path), [vm]: model } });
    const asset = (name: string) => siteHref(path, `assets/${name}`);
    const title = home ? c.titleText : en.format("site.documentTitle", { title: c.titleText });
    const html = renderSiteDocument({
      title,
      ...(c.description ? { description: c.description } : {}),
      ...(o.siteUrl ? { canonical: new URL(path, o.siteUrl.endsWith("/") ? o.siteUrl : `${o.siteUrl}/`).href } : {}),
      stylesheets: o.assets.css.map(asset),
      ...(scripts.length ? { scripts: scripts.map(asset) } : {}),
      ...(scripts.length && o.siteUrl ? { scriptSources: {
        script: scripts.map((s) => new URL(`assets/${s}`, o.siteUrl!.endsWith("/") ? o.siteUrl! : `${o.siteUrl}/`).href),
        connect: [new URL("help/search-index.json", o.siteUrl!.endsWith("/") ? o.siteUrl! : `${o.siteUrl}/`).href],
      } } : {}),
      // The chrome is in the system's font; the content font's regular latin face is the one the first screen reads (PRF-12).
      // The landing page sets no note text, so it preloads no font (D-174).
      preload: home ? [] : o.assets.fonts.filter((f) => f.endsWith(".woff2") && f.includes("-latin-400-normal")).slice(0, 1).map(asset),
      body,
    });
    out.push({ file: `${path}index.html`, html, title });
  };

  // The landing page's title is the product's name; its description, the hero's line.
  page("", "siteLanding", "vm.siteLanding", landingModel(src.landing), { titleText: `${en.format("site.brand")}: ${src.landing.headline}`, description: src.landing.line }, true);
  for (const p of src.pages) {
    const c = siteMarkdown(p.markdown);
    page(p.path, "sitePage", "vm.sitePage", sitePageModel(c), c);
  }

  // Support Help (D-442): the home, the sections and the articles, through the same page view as the site's other pages.
  const help = src.help.map((h) => ({ id: h.id, content: siteMarkdown(h.markdown) }));
  const titles = new Map(help.map((h) => [h.id, h.content.titleText]));
  const labels = {
    help: en.format("site.help.crumb"), separator: en.format("site.help.crumbSeparator"),
    review: { planned: en.format("site.help.review.planned"), draft: en.format("site.help.review.draft"), done: en.format("site.help.review.done") },
    anchor: en.format("site.help.anchor"), copy: en.format("site.help.copy"), copied: en.format("site.help.copied"), copyFailed: en.format("site.help.copyFailed"),
    openImage: en.format("site.help.openImage"), previous: en.format("site.help.previousArticle"), next: en.format("site.help.nextArticle"),
    allArticles: (count: number) => en.format("site.help.allArticles", { count }),
  };
  const shown = new Set(help.filter((h) => o.review || h.content.data.status !== "planned").map((h) => h.id));
  // The navigation's order (D-443): sections as the home lists them, articles as each section page lists them.
  const markdownOf = new Map(src.help.map((h) => [h.id, h.markdown]));
  const sectionIds = helpLinksIn((markdownOf.get("index") ?? "").split(/\r?\n/).filter((l) => l.startsWith("|")).join("\n")).filter((id, i, all) => all.indexOf(id) === i && markdownOf.has(id) && /status: section/.test(markdownOf.get(id)!));
  const outline: HelpOutline = { sections: sectionIds.map((sid) => ({
    id: sid, title: titles.get(sid) ?? sid,
    articles: helpLinksIn(markdownOf.get(sid) ?? "").filter((id, i, all) => all.indexOf(id) === i && id !== sid && titles.has(id) && shown.has(id)).map((id) => ({ id, title: titles.get(id)! })),
  })) };
  const helpScripts = (o.assets.js ?? []).filter((f) => f.startsWith("help"));
  const index: HelpSearchEntry[] = [];
  for (const { id, content } of help) {
    const status = String(content.data.status ?? "draft") as HelpStatus;
    if (status === "planned" && !o.review) continue;
    const sectionId = typeof content.data.section === "string" ? content.data.section : undefined;
    const section = sectionId ? { id: sectionId, title: titles.get(sectionId) ?? sectionId } : undefined;
    const model = helpPageModel(content, { id, labels, outline, exists: (x) => shown.has(x), ...(section ? { section } : {}), ...(o.review ? { review: status } : {}) });
    page(helpPath(id), "siteHelp", "vm.siteHelp", model, { titleText: content.titleText, description: content.description }, false, helpScripts);
    if (status !== "planned") index.push(helpSearchEntry(id, section?.title ?? "", model));
  }
  if (help.length) out.push({ file: "help/search-index.json", html: JSON.stringify(index), title: "" });

  const redirect = (path: string, to: string, title = en.format("site.nav.help"), label = en.format("site.help.redirect")) => {
    const html = renderRedirectDocument({ to: siteHref(path, to), title, label });
    out.push({ file: `${path}index.html`, html, title });
  };
  // Downloads are the landing page's last section (D-184): the old page's address goes there.
  redirect("download/", SITE_PATHS.download, en.format("site.nav.download"), en.format("site.download.redirect"));
  // The browser demo is retired (D-292): its old address goes to the downloads, never to an editor.
  redirect("demo/", SITE_PATHS.download, en.format("site.nav.download"), en.format("site.download.redirect"));
  return out;
}
