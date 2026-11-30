import type { HelpLink } from "../HelpNav/HelpNav.tsx";
import * as s from "./HelpToc.css.ts";

export interface HelpTocProps { label: string; links: readonly HelpLink[] }

/** An article's On this page (D-443): its headings, beside it on wide windows. Nothing when it has none. */
export function HelpToc({ label, links }: HelpTocProps) {
  if (!links.length) return null;
  return (
    <nav className={s.root} aria-label={label}>
      <p className={s.title}>{label}</p>
      <ul className={s.list}>
        {links.map((l) => <li key={l.id} className={l.level > 2 ? s.sub : undefined}><a className={s.link} href={l.href}>{l.label}</a></li>)}
      </ul>
    </nav>
  );
}
