import * as s from "./HelpNav.css.ts";

/** One link in Support Help's navigation or On this page (D-443): a section (level 0) and its articles (level 1), or an article's headings (2, 3). */
export interface HelpLink { id: string; label: string; href: string; level: number; current?: boolean; open?: boolean }

export interface HelpNavProps {
  label: string;
  links: readonly HelpLink[];
}

/**
 * Support Help's navigation (D-443): each section opens and closes (a disclosure, no script), with its
 * articles under it; the section with the current article starts open, and the current article is a fill.
 */
export function HelpNav({ label, links }: HelpNavProps) {
  const sections: { head: HelpLink; items: HelpLink[] }[] = [];
  for (const l of links) {
    if (l.level === 0 || !sections.length) sections.push({ head: l, items: [] });
    else sections[sections.length - 1]!.items.push(l);
  }
  return (
    <nav className={s.root} aria-label={label}>
      <ul className={s.sections}>
        {sections.map(({ head, items }) => (
          <li key={head.id}>
            <details className={s.section} open={head.open || items.some((i) => i.current) || undefined}>
              <summary className={s.summary}>{head.label}</summary>
              <ul className={s.items}>
                <li><a className={s.link} href={head.href} aria-current={head.current ? "page" : undefined}>{head.label}</a></li>
                {items.map((i) => (
                  <li key={i.id}><a className={s.link} href={i.href} aria-current={i.current ? "page" : undefined}>{i.label}</a></li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
    </nav>
  );
}
