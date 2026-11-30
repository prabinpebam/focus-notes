import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { sharingLayout } from "../src/main/share/layout.ts";
import { DEMO_NOTES, DEMO_PICTURES, PROBLEMS, PUBLISHED, SCENE_NOTES, SHARED } from "../e2e/showcase.ts";
import messages from "../../../packages/views/messages/en.json" with { type: "json" };

const e2e = join(import.meta.dirname, "..", "e2e");
const webE2e = join(import.meta.dirname, "..", "..", "web", "e2e");
/** Every file that builds a Store or site screenshot fixture. */
const fixtureFiles = [
  ...readdirSync(e2e).filter((f) => /^(store|site|showcase)-catalog\.spec\.ts$|^scene-.*\.ts$|^showcase\.ts$/.test(f)).map((f) => join(e2e, f)),
  ...readdirSync(webE2e).filter((f) => /^website-catalog\.spec\.ts$/.test(f)).map((f) => join(webE2e, f)),
];

// Main, 27 November 19:13: no Store or site image shows a published or live globe under Private.
describe("Store and site screenshot fixtures", () => {
  it("keep every published note in a project with a public root, and the shared note private", () => {
    const layout = sharingLayout("C:/Notebook", { workspace: true, legacyPair: true, privateCheckout: true });
    expect(layout.roots.map((r) => r.id)).toEqual(["private", "public"]);
    expect(Object.keys(SCENE_NOTES.public)).toEqual([`${PUBLISHED}.md`]);
    expect(Object.keys(SCENE_NOTES.private)).toContain(`${SHARED}.md`);
    expect(Object.keys(SCENE_NOTES.private)).not.toContain(`${PUBLISHED}.md`);
  });

  it("never mark a note published in a private-only project", () => {
    expect(fixtureFiles.map((f) => f.replace(/\\/g, "/").split("/").pop())).toEqual(expect.arrayContaining(["store-catalog.spec.ts", "site-catalog.spec.ts", "scene-sharing.ts"]));
    // published.json is how a private-only project's note is published (its globe under Private); no fixture writes it.
    for (const file of fixtureFiles) expect(readFileSync(file, "utf8"), file).not.toMatch(/published\.json/);
  });

  it("check the globe in the picture itself wherever Files shows the shared project", () => {
    for (const name of ["store-catalog.spec.ts", "site-catalog.spec.ts", "showcase-catalog.spec.ts", "scene-sharing.ts"]) {
      const text = readFileSync(join(e2e, name), "utf8");
      if (/startSharedProject\(/.test(text)) expect(text, name).toMatch(/expectNoGlobeUnderPrivate\(page\)/);
    }
  });
});

// D-441: the showcase dataset is the one source the catalogues read; its links and problems must stay real.
describe("Showcase dataset", () => {
  it("links only to notes and pictures it has", () => {
    const files = new Set([...Object.keys(DEMO_NOTES), ...Object.keys(DEMO_PICTURES)]);
    for (const [path, text] of Object.entries(DEMO_NOTES)) {
      for (const [, target] of text.matchAll(/\]\(([^)\s]+)/g)) {
        if (/^[a-z]+:/.test(target!)) continue;
        const resolved = new URL(decodeURI(target!), `file:///n/${path}`).pathname.slice(3);
        expect(files, `${path} → ${target}`).toContain(decodeURI(resolved));
      }
    }
  });

  it("names a message the app really shows for every problem", () => {
    const keys = messages as Record<string, string>;
    for (const p of PROBLEMS) {
      expect(keys[p.message], p.id).toBeTruthy();
      if ("icon" in p) expect(keys[p.icon], p.id).toBeTruthy();
    }
  });
});
