import * as s from "./SiteBadge.css.ts";

export interface SiteBadgeProps {
  label: string;
  href: string;
  src: string;
  darkSrc?: string;
  width?: number;
  height?: number;
}

/** A store badge (D-445): the store's artwork as a link, light or dark by the visitor's setting. Never sends a referrer (PRV-01). */
export function SiteBadge({ label, href, src, darkSrc, width, height }: SiteBadgeProps) {
  const external = /^https?:/i.test(href);
  return (
    <a className={s.root} href={href} {...(external ? { rel: "noreferrer" } : {})}>
      <picture>
        {darkSrc ? <source srcSet={darkSrc} media="(prefers-color-scheme: dark)" /> : null}
        <img className={s.image} src={src} alt={label} width={width} height={height} decoding="async" />
      </picture>
    </a>
  );
}
