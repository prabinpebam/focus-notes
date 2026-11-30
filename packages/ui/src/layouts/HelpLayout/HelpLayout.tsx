import type { ReactNode } from "react";
import "@focus-notes/tokens/tokens.css";
import "@focus-notes/tokens/site-tokens.css";
import "@fontsource/roboto-mono/400.css";
import "@fontsource/roboto-mono/400-italic.css";
import "@fontsource/roboto-mono/700.css";
import "@fontsource/roboto-mono/700-italic.css";
import * as page from "../SitePage/SitePage.css.ts";
import * as s from "./HelpLayout.css.ts";

export interface HelpLayoutProps {
  skipLabel: string;
  navLabel: string;
  /** The menu button that opens the navigation on narrow windows. */
  menuLabel: string;
  header?: ReactNode;
  /** Beside the header's links: the search. */
  search?: ReactNode;
  /** The left navigation (rendered again inside the narrow windows' menu). */
  nav?: ReactNode;
  /** On this page, on wide windows. */
  aside?: ReactNode;
  footer?: ReactNode;
  /** The screenshot viewer, once per page. */
  overlay?: ReactNode;
  id?: string;
  children?: ReactNode;
}

/**
 * Support Help's page (D-443, IA-VIEW-HELP): the site's header with search, then three zones on wide
 * windows (the navigation and On this page each sticky with their own scroll, the article between at
 * about 80 characters); below the wide breakpoint the navigation moves into a menu (a disclosure, no script).
 */
export function HelpLayout({ skipLabel, navLabel, menuLabel, header, search, nav, aside, footer, overlay, id, children }: HelpLayoutProps) {
  return (
    <div id={id} className={page.root}>
      <a className={page.skip} href="#main">{skipLabel}</a>
      <header className={s.header}>
        <div className={s.bar}>
          <nav className={s.links} aria-label={navLabel}>{header}</nav>
          {search ? <div className={s.search}>{search}</div> : null}
        </div>
      </header>
      <div className={s.frame}>
        <aside className={s.side}>{nav}</aside>
        <div className={s.column}>
          <details className={s.drawer}>
            <summary className={s.menu}>{menuLabel}</summary>
            <div className={s.drawerBody}>{nav}</div>
          </details>
          <main id="main" className={s.main} tabIndex={-1}>{children}</main>
        </div>
        <aside className={s.toc}>{aside}</aside>
      </div>
      {footer ? <footer className={`${page.footer} ${s.noPrint}`}>{footer}</footer> : null}
      {overlay}
    </div>
  );
}
