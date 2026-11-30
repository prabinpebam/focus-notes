import { defineContract } from "../../contract.ts";

export const contract = defineContract({
  type: "HelpLayout",
  tier: "layout",
  description: "Support Help's page (D-443, IA-VIEW-HELP): a skip link, the site's header with its links and search, then on wide windows three zones: the navigation and On this page, each sticky with its own scroll, and the article between at about 80 characters. Below the wide breakpoint the navigation is behind a menu button (a disclosure; no script).",
  props: {
    skipLabel: { kind: "message", required: true, description: "The skip link to the content." },
    navLabel: { kind: "message", required: true, description: "The site links' accessible name." },
    menuLabel: { kind: "message", required: true, description: "The menu button for the navigation on narrow windows." },
  },
  events: {},
  slots: { default: { accepts: "any" }, header: { accepts: ["SiteLink"] }, search: { accepts: ["HelpSearch"], max: 1 }, nav: { accepts: ["HelpNav"], max: 1 }, aside: { accepts: ["HelpToc"], max: 1 }, footer: { accepts: "any", max: 1 }, overlay: { accepts: ["HelpLightbox"], max: 1 } },
  states: ["rest"],
  tokens: "cmp.helpLayout.*",
  a11y: { pattern: "landmarks", name: "banner with labelled navigation and search, complementary navigation, main, and contentinfo; the skip link is first." },
  fixtures: [{
    name: "article",
    props: { skipLabel: { t: "site.skip" }, navLabel: { t: "site.nav.label" }, menuLabel: { t: "site.help.menu" } },
    slots: {
      header: [{ type: "SiteLink", props: { label: { t: "site.brand" }, href: { get: "vm.gallery.href" }, variant: "brand" } }],
      nav: [{ type: "HelpNav", props: { label: { t: "site.help.nav" }, links: { get: "vm.gallery.helpLinks" } } }],
      aside: [{ type: "HelpToc", props: { label: { t: "site.help.toc" }, links: { get: "vm.gallery.helpLinks" } } }],
    },
    children: [{ type: "Text", props: { value: { t: "gallery.long" } } }],
  }],
});
