/**
 * Help's screenshot freshness check (WP-10.4, H6, D-441). Each scene in site/help/media
 * (help-<scene>-<light|dark>.png) is mapped in tools/site/help-scenes.json to the view documents,
 * components, view models and message keys it shows. A shot is stale when any of them changed in a
 * commit after the one that last committed the shot (its capture), or when a message it shows has
 * a different value now. The site check prints stale shots as warnings; capture them again with the
 * Help catalogue (apps/desktop/e2e/help-catalog.spec.ts).
 *
 *   node tools/site/freshness.mjs   (also run by tools/site/build.mjs after the site check)
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

export const MEDIA = "site/help/media";
export const SCENE_MAP = "tools/site/help-scenes.json";
export const MESSAGES = "packages/views/messages/en.json";
const SHOT = /^help-(.+)-(light|dark)\.png$/;

const run = promisify(execFile);
const gitIn = (repo) => async (...args) => (await run("git", args, { cwd: repo, maxBuffer: 64 * 1024 * 1024 })).stdout;

/** Message keys whose value differs between `before` and `now`, or exists in only one, under any of `prefixes`. */
export function changedMessages(before, now, prefixes) {
  const keys = new Set([...Object.keys(before), ...Object.keys(now)]);
  return [...keys].filter((k) => prefixes.some((p) => k.startsWith(p)) && before[k] !== now[k]).sort();
}

/** Problems with the map itself: scenes without an entry, entries without a shot, paths or prefixes that don't exist. */
export async function checkSceneMap({ repo = ".", media = MEDIA, map = SCENE_MAP, messages = MESSAGES } = {}) {
  const scenes = (JSON.parse(await readFile(join(repo, map), "utf8"))).scenes;
  const shots = new Set((await readdir(join(repo, media))).map((f) => SHOT.exec(f)?.[1]).filter(Boolean));
  const keys = Object.keys(JSON.parse(await readFile(join(repo, messages), "utf8")));
  const problems = [];
  for (const s of shots) if (!scenes[s]) problems.push(`help-${s}: no entry in ${map}`);
  for (const [s, e] of Object.entries(scenes)) {
    if (!shots.has(s)) problems.push(`${s}: in ${map} but has no shot in ${media}`);
    if (e.external) continue;
    if (!e.sources?.length && !e.messages?.length) problems.push(`${s}: names no sources or messages`);
    for (const p of e.sources ?? []) if (!existsSync(join(repo, p))) problems.push(`${s}: ${p} doesn't exist`);
    for (const m of e.messages ?? []) if (!keys.some((k) => k.startsWith(m))) problems.push(`${s}: no message key starts with ${m}`);
  }
  return problems;
}

/**
 * The stale shots: [{ scene, captured, changes: [string] }]. `skipped` says why nothing could be
 * compared (no Git, or the shots aren't committed). Shots not committed yet count as fresh.
 */
export async function staleShots({ repo = ".", media = MEDIA, map = SCENE_MAP, messages = MESSAGES, git = gitIn(repo) } = {}) {
  const scenes = (JSON.parse(await readFile(join(repo, map), "utf8"))).scenes;
  // The commit that last changed each shot, newest first in one log.
  let log;
  try {
    if ((await git("rev-parse", "--is-shallow-repository")).trim() === "true") return { stale: [], skipped: "this is a shallow clone, without the history to compare" };
    log = await git("log", "--format=@%H", "--name-only", "--", media);
  } catch (error) { return { stale: [], skipped: `Git isn't available here (${String(error.message ?? error).split("\n")[0]})` }; }
  const last = new Map();
  let commit;
  for (const line of log.split(/\r?\n/)) {
    if (line.startsWith("@")) { commit = line.slice(1); continue; }
    const name = line.trim().split("/").pop();
    if (name && SHOT.test(name) && !last.has(name)) last.set(name, commit);
  }
  if (!last.size) return { stale: [], skipped: "no committed Help shots" };
  const now = JSON.parse(await readFile(join(repo, messages), "utf8"));
  const oldMessages = new Map();
  const messagesAt = async (c) => {
    if (!oldMessages.has(c)) oldMessages.set(c, JSON.parse(await git("show", `${c}:${messages}`).catch(() => "{}")));
    return oldMessages.get(c);
  };
  const stale = [];
  for (const [scene, entry] of Object.entries(scenes)) {
    if (entry.external) continue;
    const commits = ["light", "dark"].map((t) => last.get(`help-${scene}-${t}.png`)).filter(Boolean);
    if (!commits.length) continue;
    // The older of the two captures decides: both themes must be as new as what they show.
    let captured = commits[0];
    if (commits.length === 2 && commits[0] !== commits[1]) {
      const ahead = await git("rev-list", "--count", `${commits[0]}..${commits[1]}`).catch(() => "0");
      captured = Number(ahead) > 0 ? commits[0] : commits[1];
    }
    const changes = [];
    if (entry.sources?.length) {
      const out = await git("log", "--format=%h %s", `${captured}..HEAD`, "--", ...entry.sources).catch(() => "");
      for (const l of out.split(/\r?\n/).filter(Boolean)) changes.push(`changed in ${l.length > 90 ? `${l.slice(0, 89)}…` : l}`);
    }
    if (entry.messages?.length) {
      const keys = changedMessages(await messagesAt(captured), now, entry.messages);
      if (keys.length) changes.push(`message${keys.length > 1 ? "s" : ""} ${keys.slice(0, 4).join(", ")}${keys.length > 4 ? ` and ${keys.length - 4} more` : ""}`);
    }
    if (changes.length) stale.push({ scene, captured: captured.slice(0, 8), changes });
  }
  return { stale };
}

/** Prints the map's problems and the stale shots as warnings; returns how many there were. */
export async function reportFreshness({ repo = ".", log = console.log } = {}) {
  if (!existsSync(join(repo, SCENE_MAP)) || !existsSync(join(repo, MEDIA))) return 0;
  const problems = await checkSceneMap({ repo });
  const { stale, skipped } = await staleShots({ repo });
  for (const p of problems) log(`⚠ ${p}`);
  for (const s of stale) log(`⚠ help-${s.scene} (captured at ${s.captured}) may be stale: ${s.changes.join("; ")}`);
  if (skipped) log(`Help screenshot freshness wasn't checked: ${skipped}.`);
  else if (!problems.length && !stale.length) log("Help screenshots are fresh: nothing they show changed after their capture.");
  else log(`Help screenshots: ${stale.length} may be stale, ${problems.length} map problem(s). Capture them again with the Help catalogue.`);
  return problems.length + stale.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await reportFreshness();
