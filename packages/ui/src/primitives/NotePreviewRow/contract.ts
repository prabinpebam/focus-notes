import { defineContract, GAP } from "../../contract.ts";

export const contract = defineContract({
  type: "NotePreviewRow",
  tier: "primitive",
  description: "A note shown by its words, to open (owner, 29 November; D-440): its title, the first two lines of its text and a quiet meta line. The whole row opens it; its ⋯ menu shows only on hover or focus, and right-click opens the same menu. On hover, or keyboard focus after a short delay, a larger preview of its first words shows beside the list in the popover panel's frosted card. Used by Recently deleted.",
  props: {
    title: { kind: "message", required: true, description: "The note's title: the person's own words." },
    excerpt: { kind: "message", description: "The first lines of its text, as plain text, clamped to two lines." },
    excerptMuted: { kind: "boolean", default: false, description: "The excerpt says something about the note (Empty note), in muted text." },
    excerptBusy: { kind: "boolean", default: false, description: "The excerpt is on its way: two shimmer lines hold its place." },
    meta: { kind: "message", description: "Where and when, small and muted." },
    preview: { kind: "message", description: "The hover and focus preview's text; empty, no preview." },
    previewLabel: { kind: "message", description: "The preview's accessible name." },
    menuLabel: { kind: "message", required: true, description: "The ⋯ menu's name: Actions for “Ideas”." },
    sections: { kind: "list", of: "menuSections", required: true },
    label: { kind: "message", description: "The open action's accessible name, when the title alone doesn't say it." },
  },
  events: { press: {}, action: { payload: { id: "text" } } },
  slots: {},
  states: ["rest", "hover", "focusVisible", "menuOpen", "previewOpen", "loading"],
  tokens: "cmp.notePreviewRow.*",
  a11y: { pattern: "button with a menu button", name: "title" },
  uncovered: { hover: GAP.hover, focusVisible: GAP.focusVisible, menuOpen: GAP.open, previewOpen: GAP.open },
  fixtures: [
    { name: "excerpt", covers: ["rest"], props: { title: { t: "gallery.sample" }, excerpt: { t: "gallery.long" }, meta: { t: "gallery.sample" }, preview: { t: "gallery.long" }, menuLabel: { t: "gallery.action" }, sections: { get: "vm.gallery.menu" } } },
    { name: "empty note", props: { title: { t: "gallery.sample" }, excerpt: { t: "deleted.emptyNote" }, excerptMuted: true, meta: { t: "gallery.sample" }, menuLabel: { t: "gallery.action" }, sections: { get: "vm.gallery.menu" } } },
    { name: "loading", covers: ["loading"], props: { title: { t: "gallery.sample" }, excerptBusy: true, meta: { t: "gallery.sample" }, menuLabel: { t: "gallery.action" }, sections: { get: "vm.gallery.menu" } } },
  ],
});
