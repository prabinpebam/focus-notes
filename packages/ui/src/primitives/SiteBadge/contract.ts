import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "SiteBadge",
  tier: "primitive",
  description: "A store badge on the product site (D-445): the store's own artwork, unchanged and served from the site, as a link to the app's store page. The light page shows `src`, a dark one `darkSrc`, with no script. The badge's words are its accessible name.",
  props: {
    label: { kind: "message", required: true, description: "The badge's words, as its accessible name (\"Download from the Microsoft Store\")." },
    href: { kind: "text", required: true, description: "The app's store page." },
    src: { kind: "text", required: true, description: "The badge for a light page, relative to the page." },
    darkSrc: { kind: "text", description: "The badge for a visitor whose setting is dark." },
    width: { kind: "number", min: 1, description: "Its width in pixels, as the store draws it." },
    height: { kind: "number", min: 1, description: "Its height in pixels." },
  },
  events: {},
  slots: {},
  states: ["rest", "focus"],
  tokens: "cmp.siteBadge.*",
  a11y: { pattern: "link", name: "label" },
  uncovered: { focus: GAP.focusVisible },
  fixtures: [
    { name: "badge", props: { label: { t: "site.download.store" }, href: { get: "vm.gallery.href" }, src: { get: "vm.gallery.href" }, width: 161, height: 44 } },
    { name: "light and dark", props: { label: { t: "site.download.store" }, href: { get: "vm.gallery.href" }, src: { get: "vm.gallery.href" }, darkSrc: { get: "vm.gallery.href" }, width: 161, height: 44 } },
  ],
});
