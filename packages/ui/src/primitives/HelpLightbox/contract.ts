import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "HelpLightbox",
  tier: "primitive",
  description: "Support Help's screenshot viewer (D-443): a full-screen modal dialog the site's script opens from an article's screenshot, with Previous and Next through the article's screenshots, Actual size or Fit, the caption and the picture's description. Escape closes it, focus stays inside while it's open and returns to the picture after; nothing moves for people who reduce motion.",
  props: {
    label: { kind: "message", required: true, description: "The dialog's accessible name." },
    closeLabel: { kind: "message", required: true },
    previousLabel: { kind: "message", required: true },
    nextLabel: { kind: "message", required: true },
    actualLabel: { kind: "message", required: true, description: "Shows the picture at its actual size." },
    fitLabel: { kind: "message", required: true, description: "Fits the picture to the window again." },
  },
  events: {},
  slots: {},
  states: ["rest", "open"],
  tokens: "cmp.helpLightbox.*",
  a11y: { pattern: "dialog", name: "label; a modal dialog with its own buttons" },
  uncovered: { open: "Opened by the site's script from a screenshot; a static fixture shows it closed." },
  fixtures: [{ name: "closed", covers: ["rest"], props: { label: { t: "site.help.lightbox" }, closeLabel: { t: "site.help.close" }, previousLabel: { t: "site.help.previousImage" }, nextLabel: { t: "site.help.nextImage" }, actualLabel: { t: "site.help.actualSize" }, fitLabel: { t: "site.help.fit" } } }],
});
