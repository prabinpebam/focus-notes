/**
 * Help's screenshot freshness check (WP-10.4, H6): a shot is stale once a view, component or message
 * it shows changes after its capture commit, and the scene map stays complete and real.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { changedMessages, checkSceneMap, staleShots } from "../site/freshness.mjs";

let repo;
const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
const put = (path, text) => mkdir(join(repo, path, ".."), { recursive: true }).then(() => writeFile(join(repo, path), text));
const commit = (message) => { git("add", "-A"); git("commit", "-q", "-m", message); };
const map = (scenes) => put("tools/site/help-scenes.json", JSON.stringify({ scenes }));

beforeAll(async () => {
  repo = await mkdtemp(join(tmpdir(), "fn-fresh-"));
  git("init", "-q");
  git("config", "user.email", "test@example.invalid");
  git("config", "user.name", "Test");
  await put("packages/views/views/share.view.json", "{}");
  await put("packages/ui/src/primitives/Toast/Toast.ts", "export {};");
  await put("packages/views/messages/en.json", JSON.stringify({ "share.title": "Share", "toast.saved": "Saved" }));
  await map({
    share: { sources: ["packages/views/views/share.view.json"], messages: ["share."] },
    toast: { sources: ["packages/ui/src/primitives/Toast"], messages: ["toast."] },
    store: { external: true },
  });
  for (const s of ["share", "toast", "store"]) for (const t of ["light", "dark"]) await put(`site/help/media/help-${s}-${t}.png`, `${s}${t}`);
  commit("Capture");
});
afterAll(() => rm(repo, { recursive: true, force: true }));

describe("Help screenshot freshness", () => {
  it("counts every shot fresh when nothing it shows changed after its capture", async () => {
    await put("README.md", "unrelated");
    commit("Unrelated");
    expect((await staleShots({ repo })).stale).toEqual([]);
  });

  it("flags a shot whose view changed, and only that one", async () => {
    await put("packages/views/views/share.view.json", '{"changed":true}');
    commit("Share view: new layout");
    const { stale } = await staleShots({ repo });
    expect(stale.map((s) => s.scene)).toEqual(["share"]);
    expect(stale[0].changes[0]).toMatch(/Share view: new layout/);
  });

  it("flags a shot whose message changed value, not one whose messages didn't", async () => {
    await put("packages/views/messages/en.json", JSON.stringify({ "share.title": "Share", "toast.saved": "Saved here" }));
    commit("Words");
    const { stale } = await staleShots({ repo });
    const toast = stale.find((s) => s.scene === "toast");
    expect(toast?.changes).toEqual(["message toast.saved"]);
  });

  it("is fresh again once both themes are captured anew", async () => {
    for (const s of ["share", "toast"]) for (const t of ["light", "dark"]) await put(`site/help/media/help-${s}-${t}.png`, `${s}${t}2`);
    commit("Recapture");
    expect((await staleShots({ repo })).stale).toEqual([]);
  });

  it("goes by the older theme when only one was captured again", async () => {
    await put("packages/views/views/share.view.json", '{"changed":2}');
    commit("Share view again");
    await put("site/help/media/help-share-light.png", "share-light-3");
    commit("Recapture light only");
    expect((await staleShots({ repo })).stale.map((s) => s.scene)).toEqual(["share"]);
  });

  it("reports map problems: a shot with no entry, a missing path, an unknown message prefix", async () => {
    await put("site/help/media/help-new-light.png", "new");
    await map({
      share: { sources: ["packages/views/views/gone.view.json"], messages: ["share."] },
      toast: { sources: ["packages/ui/src/primitives/Toast"], messages: ["nope."] },
      store: { external: true },
    });
    const problems = await checkSceneMap({ repo });
    expect(problems).toEqual(expect.arrayContaining([
      expect.stringMatching(/help-new: no entry/),
      expect.stringMatching(/share: .*gone\.view\.json doesn't exist/),
      expect.stringMatching(/toast: no message key starts with nope\./),
    ]));
  });

  it("the repository's own map covers every Help shot with real paths and keys", async () => {
    expect(await checkSceneMap({ repo: join(import.meta.dirname, "..", "..") })).toEqual([]);
  });

  it("compares messages by prefix, including added and removed keys", () => {
    expect(changedMessages({ "a.x": "1", "a.y": "2", "b.z": "3" }, { "a.x": "1", "a.w": "4", "b.z": "9" }, ["a."])).toEqual(["a.w", "a.y"]);
  });
});
