import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "HelpNav",
  tier: "primitive",
  description: "Support Help's navigation (D-443, IA-VIEW-HELP): sections that open and close, with their articles; the section holding the current article starts open, and the current article is a fill. Disclosures and links only: it works with no script, from the keyboard.",
  props: {
    label: { kind: "message", required: true, description: "The navigation's accessible name." },
    links: { kind: "list", of: "helpLinks", required: true, description: "Each section (level 0) followed by its articles (level 1)." },
  },
  events: {},
  slots: {},
  states: ["rest", "hover", "focus", "current"],
  tokens: "cmp.helpNav.*",
  a11y: { pattern: "navigation", name: "label; the current article has aria-current=page" },
  uncovered: { hover: GAP.hover, focus: GAP.focusVisible },
  fixtures: [{ name: "sections", covers: ["rest", "current"], props: { label: { t: "site.help.nav" }, links: { get: "vm.gallery.helpLinks" } } }],
});
