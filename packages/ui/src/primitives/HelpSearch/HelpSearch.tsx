import * as s from "./HelpSearch.css.ts";

export interface HelpSearchProps {
  label: string;
  placeholder: string;
  /** The search index's address, relative to the page (the site's script reads it). */
  index: string;
  /** The site's root, relative to the page, for the results' links. */
  root: string;
  empty: string;
  resultsLabel: string;
  /** m: in the header. l: the home's search, the page's first action. */
  size?: "m" | "l";
}

/**
 * Support Help's search (D-443, HLP-09): a combobox whose results the site's own script lists as you
 * type, from an index built with the site; no other site is asked. "/" moves to it.
 */
export function HelpSearch({ label, placeholder, index, root, empty, resultsLabel, size = "m" }: HelpSearchProps) {
  return (
    <div className={`${s.root} ${s.size[size]}`} role="search" data-help-search="" data-index={index} data-root={root} data-empty={empty}>
      <input
        id="help-search" className={s.field} type="search" role="combobox" aria-label={label} placeholder={placeholder}
        aria-autocomplete="list" aria-expanded="false" aria-controls="help-search-results" autoComplete="off" spellCheck={false}
      />
      <ul id="help-search-results" className={s.results} role="listbox" aria-label={resultsLabel} hidden />
      <p className={s.status} aria-live="polite" data-help-search-status="" />
    </div>
  );
}
