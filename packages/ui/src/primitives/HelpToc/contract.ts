import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "HelpToc",
  tier: "primitive",
  description: "An article's On this page (D-443): links to its headings, beside the article on wide windows; nothing when it has no headings.",
  props: {
    label: { kind: "message", required: true, description: "Its title and accessible name." },
    links: { kind: "list", of: "helpLinks", required: true, description: "The article's headings (level 2, and 3 indented)." },
  },
  events: {},
  slots: {},
  states: ["rest", "hover", "focus"],
  tokens: "cmp.helpToc.*",
  a11y: { pattern: "navigation", name: "label" },
  uncovered: { hover: GAP.hover, focus: GAP.focusVisible },
  fixtures: [{ name: "headings", covers: ["rest"], props: { label: { t: "site.help.toc" }, links: { get: "vm.gallery.helpLinks" } } }],
});
