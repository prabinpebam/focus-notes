/**
 * The product site's part of the design system (IA-VIEW-SITE, IA-VIEW-HELP, WP-10.1): only the
 * components a site page uses, rendered once at build time through the public pages' static renderer
 * (D-114), so the site's stylesheet carries nothing else (PRF-12, HLP-08).
 */
import type { Contract } from "./contract.ts";
import { Text } from "./primitives/Text/Text.tsx";
import { SiteLink } from "./primitives/SiteLink/SiteLink.tsx";
import { SiteText } from "./primitives/SiteText/SiteText.tsx";
import { SiteFigure } from "./primitives/SiteFigure/SiteFigure.tsx";
import { Icon } from "./primitives/Icon/Icon.tsx";
import { SiteGrid } from "./layouts/SiteGrid/SiteGrid.tsx";
import { SiteThemeShowcase } from "./primitives/SiteThemeShowcase/SiteThemeShowcase.tsx";
import { Stack } from "./layouts/Stack/Stack.tsx";
import { Inline } from "./layouts/Inline/Inline.tsx";
import { SitePage } from "./layouts/SitePage/SitePage.tsx";
import { SiteSection } from "./layouts/SiteSection/SiteSection.tsx";
import { HelpLayout } from "./layouts/HelpLayout/HelpLayout.tsx";
import { HelpNav } from "./primitives/HelpNav/HelpNav.tsx";
import { HelpToc } from "./primitives/HelpToc/HelpToc.tsx";
import { HelpSearch } from "./primitives/HelpSearch/HelpSearch.tsx";
import { HelpLightbox } from "./primitives/HelpLightbox/HelpLightbox.tsx";
import { NoteContent } from "./blocks/NoteContent/NoteContent.tsx";
import { contractByType } from "./contracts.ts";
import { defineRegistry } from "./register.ts";

export const siteRegistry = defineRegistry({ Text, SiteLink, SiteText, SiteFigure, SiteThemeShowcase, Icon, Stack, Inline, SitePage, SiteSection, SiteGrid, NoteContent, HelpLayout, HelpNav, HelpToc, HelpSearch, HelpLightbox });
export const siteContracts: ReadonlyMap<string, Contract> = new Map(Object.keys(siteRegistry).map((type) => [type, contractByType.get(type)!]));

/** No script and no other origin (PRV-01, HLP-08): the site's own styles, fonts and images, nothing else. */
export const SITE_CSP = "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'";

export interface SiteDocument {
  title: string;
  description?: string;
  /** The page's absolute URL, when the site's address is known. */
  canonical?: string;
  /** Relative URLs, from the page. */
  stylesheets: readonly string[];
  /** Font files the first screen uses, preloaded (PRF-12). */
  preload: readonly string[];
  /** The site's own scripts (D-443: Help's search, screenshots and code); the policy then allows them and requests to the site itself. */
  scripts?: readonly string[];
  /**
   * The exact addresses the policy allows for those scripts and their requests (security review, D-443): on GitHub
   * Pages, 'self' is the whole account's origin. Without them (a build with no site address), 'self'.
   */
  scriptSources?: { script: readonly string[]; connect: readonly string[] };
  /** The rendered view document. */
  body: string;
  lang?: string;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A site page's document (Design system → Where HTML and CSS may exist): the head and the rendered
 * view. `data-theme="auto"` follows the visitor's light or dark preference; links to other sites
 * carry no referrer.
 */
export function renderSiteDocument(d: SiteDocument): string {
  const head = [
    `<meta charset="utf-8" />`,
    `<meta http-equiv="Content-Security-Policy" content="${d.scripts?.length ? `${SITE_CSP}; script-src ${d.scriptSources?.script.map(esc).join(" ") || "'self'"}; connect-src ${d.scriptSources?.connect.map(esc).join(" ") || "'self'"}` : SITE_CSP}" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<meta name="color-scheme" content="light dark" />`,
    `<meta name="referrer" content="no-referrer" />`,
    `<title>${esc(d.title)}</title>`,
    ...(d.description ? [`<meta name="description" content="${esc(d.description)}" />`] : []),
    ...(d.canonical ? [`<link rel="canonical" href="${esc(d.canonical)}" />`] : []),
    ...d.preload.map((f) => `<link rel="preload" href="${esc(f)}" as="font" type="font/woff2" crossorigin />`),
    ...d.stylesheets.map((s) => `<link rel="stylesheet" href="${esc(s)}" />`),
    ...(d.scripts ?? []).map((s) => `<script type="module" src="${esc(s)}"></script>`),
  ];
  return `<!doctype html>\n<html lang="${esc(d.lang ?? "en")}" data-theme="auto" data-page="site">\n  <head>\n    ${head.join("\n    ")}\n  </head>\n  <body>${d.body}</body>\n</html>\n`;
}

/**
 * A page that sends the visitor on (D-181): an old address of the help centre, now in the Slate docs.
 * A meta refresh and a plain link, since the site has no script.
 */
export function renderRedirectDocument(d: { to: string; title: string; label: string; lang?: string }): string {
  const to = esc(d.to);
  return `<!doctype html>\n<html lang="${esc(d.lang ?? "en")}" data-theme="auto" data-page="site">\n  <head>\n    <meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${SITE_CSP}" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <meta name="color-scheme" content="light dark" />\n    <meta name="robots" content="noindex" />\n    <meta http-equiv="refresh" content="0; url=${to}" />\n    <title>${esc(d.title)}</title>\n  </head>\n  <body><main><p><a href="${to}">${esc(d.label)}</a></p></main></body>\n</html>\n`;
}
