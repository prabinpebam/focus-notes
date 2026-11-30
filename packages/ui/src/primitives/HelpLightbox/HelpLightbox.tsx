import * as s from "./HelpLightbox.css.ts";

export interface HelpLightboxProps { label: string; closeLabel: string; previousLabel: string; nextLabel: string; actualLabel: string; fitLabel: string }

/**
 * Support Help's screenshot viewer (D-443): a modal dialog the site's script opens from an article's
 * screenshot, full screen, with the picture fitted or at actual size, its caption and its description,
 * and the article's other screenshots before and after. Escape closes it and focus returns to the picture.
 */
export function HelpLightbox({ label, closeLabel, previousLabel, nextLabel, actualLabel, fitLabel }: HelpLightboxProps) {
  return (
    <dialog id="help-lightbox" className={s.root} aria-label={label} data-help-lightbox="" data-actual={actualLabel} data-fit={fitLabel}>
      <div className={s.bar}>
        <button type="button" className={s.button} data-help-lightbox="previous">{previousLabel}</button>
        <button type="button" className={s.button} data-help-lightbox="next">{nextLabel}</button>
        <button type="button" className={s.button} data-help-lightbox="zoom" aria-pressed="false">{actualLabel}</button>
        <span className={s.count} data-help-lightbox="count" />
        <button type="button" className={s.button} data-help-lightbox="close">{closeLabel}</button>
      </div>
      <figure className={s.figure}>
        <div className={s.frame} data-help-lightbox="frame"><img className={s.image} alt={label} width={1440} height={900} data-help-lightbox="image" /></div>
        <figcaption className={s.caption}><span data-help-lightbox="caption" /><span className={s.alt} data-help-lightbox="alt" /></figcaption>
      </figure>
    </dialog>
  );
}
