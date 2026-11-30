import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "HelpSearch",
  tier: "primitive",
  description: "Support Help's search (D-443, HLP-09): a field whose results appear as you type, each article with its section and a snippet, from an index built with the site; no request leaves it. Arrow keys move through the results, Enter opens one at its heading, Escape closes them, and / moves to the field.",
  props: {
    label: { kind: "message", required: true, description: "The field's accessible name." },
    placeholder: { kind: "message", required: true },
    index: { kind: "text", required: true, description: "The search index's address, relative to the page." },
    root: { kind: "text", required: true, description: "The site's root, relative to the page, for the results' links." },
    empty: { kind: "message", required: true, description: "Said when nothing matches." },
    resultsLabel: { kind: "message", required: true, description: "The results list's accessible name." },
    size: { kind: "enum", values: ["m", "l"], default: "m", description: "m: the header's field. l: Help home's search, the column's full width and larger (D-443)." },
  },
  events: {},
  slots: {},
  states: ["rest", "focus"],
  tokens: "cmp.helpSearch.*",
  a11y: { pattern: "combobox", name: "label; results are a listbox; their count is announced politely" },
  uncovered: { focus: GAP.focusVisible },
  fixtures: [{ name: "field", covers: ["rest"], props: { label: { t: "site.help.search" }, placeholder: { t: "site.help.searchPlaceholder" }, index: { get: "vm.gallery.href" }, root: { get: "vm.gallery.href" }, empty: { t: "site.help.searchEmpty" }, resultsLabel: { t: "site.help.searchResults" } } }, { name: "home", covers: ["rest"], props: { label: { t: "site.help.search" }, placeholder: { t: "site.help.searchPlaceholder" }, index: { get: "vm.gallery.href" }, root: { get: "vm.gallery.href" }, empty: { t: "site.help.searchEmpty" }, resultsLabel: { t: "site.help.searchResults" }, size: "l" } }],
});
