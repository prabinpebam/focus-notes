/**
 * Link updates (FIL-09, WP-2.5): when notes and folders are renamed or moved, the relative links
 * that point at them, and the links inside the moved notes themselves, are rewritten so they still
 * reach the same files. Only the characters of a changed destination change; every other byte of
 * the note stays as it was (content-model.md → The Markdown bridge). Planned here, written by the
 * shell in the same all-or-nothing batch as the PathMove (D-94, D-95).
 */
import { imageDestinations, linkDestinations } from "@focus-notes/markdown";
import { rootOf, walk, type WorkspaceTree } from "./workspace.ts";

export interface PathMove { from: string; to: string }

/** A note whose links changed: its path before and after the batch, and its text before and after. */
export interface LinkWrite {
  from: string;
  path: string;
  before: string;
  text: string;
  /** How many destinations changed. */
  links: number;
}

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const PREFIXED = /^(public|private):/;
const fold = (s: string) => s.normalize("NFC").toLowerCase();
const partsOf = (p: string) => p.split(/[\\/]/);
const sepOf = (p: string) => (p.includes("\\") && !p.includes("/") ? "\\" : "/");
/** Parts `..` can't climb above: a drive (`E:`), the file system root, or the instance's `public:` prefix. */
const fixedOf = (parts: readonly string[]) => (parts.length && (parts[0] === "" || /^[A-Za-z]:$/.test(parts[0]!) || PREFIXED.test(parts[0]!)) ? 1 : 0);

const unescape = (s: string) => s.replace(/\\([!-/:-@[-`{-~])/g, "$1");
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
/** A path segment as written in a destination, as the file name it means. */
const valueOf = (written: string) => decode(unescape(written));
/** A segment written new: what a destination can't hold as is becomes a percent escape. Spaces and parentheses may stay in `<…>`. */
const encode = (seg: string, angle: boolean) =>
  seg.replace(/[\u0000-\u0020%#?<>\\()\u007f]/g, (c) => (angle && (c === " " || c === "(" || c === ")") ? c : `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`));

/** Where a path ends up after the moves, matching names as the file systems and stores do: ignoring case and Unicode form. */
function moved(path: string, moves: readonly PathMove[]): string {
  const p = fold(path);
  for (const m of moves) {
    const f = fold(m.from);
    if (p === f) return m.to;
    if (p.startsWith(f) && (p[f.length] === "/" || p[f.length] === "\\")) return m.to + path.slice(m.from.length);
  }
  return path;
}

function resolve(dir: readonly string[], segs: readonly string[]): string[] | undefined {
  const out = [...dir];
  const fixed = fixedOf(dir);
  for (const s of segs) {
    if (s === "" || s === ".") continue;
    if (s === "..") {
      if (out.length <= fixed) return undefined;
      out.pop();
    } else out.push(s);
  }
  return out;
}

/** The segments from a folder to a path, or undefined when no relative link reaches it (another drive or root). */
function relative(dir: readonly string[], target: readonly string[]): string[] | undefined {
  const fixed = fixedOf(dir);
  if (fixedOf(target) !== fixed || (fixed && fold(dir[0]!) !== fold(target[0]!))) return undefined;
  let common = 0;
  while (common < dir.length && common < target.length && fold(dir[common]!) === fold(target[common]!)) common++;
  return [...Array<string>(dir.length - common).fill(".."), ...target.slice(common)];
}

/**
 * A note's text with its relative links rewritten for moves. `from` and `to` are the note's own
 * path before and after (the same when it doesn't PathMove). Absolute URLs, links within the note
 * (`#…`), site-root links (`/…`), and links in code are left alone, and so is a link whose target
 * would be in another root than the note (`sameRoot`, from {@link sameRootOf}).
 */
export function rewriteLinks(text: string, from: string, to: string, moves: readonly PathMove[], sameRoot?: (a: string, b: string) => boolean): { text: string; links: number } {
  const sep = sepOf(from);
  const fromDir = partsOf(from).slice(0, -1);
  const toDir = partsOf(to).slice(0, -1);
  let out = "";
  let at = 0;
  let links = 0;
  for (const d of linkDestinations(text)) {
    const raw = text.slice(d.start, d.end);
    const written = d.encoding === "component" ? decodeURIComponent(raw) : raw;
    if (/^[/#?]/.test(written) || SCHEME.test(unescape(written))) continue;
    const cut = written.search(/[?#]/);
    const pathPart = cut < 0 ? written : written.slice(0, cut);
    const suffix = cut < 0 ? "" : written.slice(cut);
    if (!pathPart) continue;
    const wsegs = pathPart.split("/");
    const vsegs = wsegs.map(valueOf);
    const target = resolve(fromDir, vsegs);
    if (!target) continue;
    const targetPath = target.join(sep);
    const next = moved(targetPath, moves);
    if (next === targetPath && from === to) continue;
    // Never into another root: a public note never names a private one (WP-3.4).
    if (sameRoot && !sameRoot(to, next)) continue;
    const segs = relative(toDir, partsOf(next));
    if (!segs || !segs.length) continue;
    const same = vsegs.filter((s) => s !== "" && s !== ".");
    if (segs.length === same.length && segs.every((s, i) => s === same[i])) continue;
    // Segments that didn't change keep their spelling: escapes, percent-encoding, and all.
    const spelled = new Map(vsegs.map((v, i) => [v, wsegs[i]!]));
    let rewritten = segs.map((s) => (s === ".." ? s : spelled.get(s) ?? encode(s, d.angle))).join("/");
    if (wsegs[0] === "." && segs[0] !== "..") rewritten = `./${rewritten}`;
    if (pathPart.endsWith("/")) rewritten += "/";
    out += text.slice(at, d.start) + (d.encoding === "component" ? encodeURIComponent(rewritten + suffix) : rewritten + suffix);
    at = d.end;
    links++;
  }
  return links ? { text: out + text.slice(at), links } : { text, links: 0 };
}

/**
 * Whether two paths are in the same root of a workspace. Links are rewritten only within a root:
 * one that would reach into the other repository is left as written, so moving a note between
 * Public and Private never writes a private note's name into a public one (FIL-06, D-99).
 */
export const sameRootOf = (tree: WorkspaceTree) => (a: string, b: string): boolean => {
  const r = rootOf(tree, a);
  if (!r) return false;
  if (r === rootOf(tree, b)) return true;
  // Managed media are siblings of notes/, within the same visibility boundary.
  if (r.id === "local" || !/[\\/]notes$/i.test(r.path)) return false;
  const media = fold(r.path.replace(/notes$/i, "assets") + sepOf(r.path) + "images" + sepOf(r.path));
  return fold(b).startsWith(media);
};

/**
 * Where a link written in the note at `from` leads, when it's a note in this project: its path in the
 * tree, or undefined (a web address, a link within the note, a site-root link, a missing note, or one
 * in the other repository, which `sameRootOf` keeps apart). Names are matched as the file systems match
 * them, ignoring case and Unicode form.
 */
export function noteLinkTarget(tree: WorkspaceTree, from: string, href: string): string | undefined {
  const dest = href.trim().replace(/^<(.*)>$/, "$1").split(/[?#]/)[0]!;
  if (!dest || SCHEME.test(dest) || dest.startsWith("/")) return undefined;
  const segs = dest.split("/").map(valueOf);
  if (!/\.(md|markdown)$/i.test(segs[segs.length - 1] ?? "")) return undefined;
  const parts = resolve(partsOf(from).slice(0, -1), segs);
  if (!parts) return undefined;
  const want = fold(parts.join(sepOf(from)));
  const same = sameRootOf(tree);
  for (const { node, path } of walk(tree)) if (node.kind === "note" && fold(path) === want && same(from, path)) return path;
  return undefined;
}

/** A link's address as a person reads it: percent escapes decoded (`Spring%20planting.md` → `Spring planting.md`). */
export const readableLink = (href: string): string => decode(href);

/**
 * The image destinations `after` changed from `before` (the same images in the same order), made
 * in `text` wherever it still names the old one: edits typed meanwhile stay, and so does an image
 * added since.
 */
export function followImages(text: string, before: string, after: string): string {
  const a = imageDestinations(before);
  const b = imageDestinations(after);
  if (a.length !== b.length) return text;
  const changed = new Map<string, string>();
  a.forEach((d, i) => {
    const old = before.slice(d.start, d.end);
    const now = after.slice(b[i]!.start, b[i]!.end);
    if (old !== now) changed.set(old, now);
  });
  if (!changed.size) return text;
  let out = "";
  let at = 0;
  for (const d of imageDestinations(text)) {
    const next = changed.get(text.slice(d.start, d.end));
    if (next === undefined) continue;
    out += text.slice(at, d.start) + next;
    at = d.end;
  }
  return out + text.slice(at);
}

/** Whether a note could link to anything moving: its text names one of them, however it's spelled. */
function mentions(text: string, names: readonly string[]): boolean {
  const plain = fold(unescape(text).replace(/(%[0-9A-Fa-f]{2})+/g, decode));
  return names.some((n) => plain.includes(n));
}

/**
 * Every note in the workspace's writable roots whose links change with these moves, read through
 * `read` (the open note's text comes from the editor). The instance's read-only notes are never
 * read or written. A note that isn't moving is parsed only if its text names something that is:
 * a link into a moved file or folder always spells its name.
 */
export async function planLinkWrites(tree: WorkspaceTree, moves: readonly PathMove[], read: (path: string) => Promise<string>): Promise<LinkWrite[]> {
  if (!moves.length) return [];
  const names = moves.map((m) => fold(partsOf(m.from).at(-1) ?? ""));
  const notes = [...walk(tree)].filter((e) => !e.root.readOnly && e.node.kind === "note").map((e) => e.path);
  const out: LinkWrite[] = [];
  const same = sameRootOf(tree);
  const one = async (path: string) => {
    const before = await read(path).catch(() => undefined);
    if (before === undefined) return;
    const to = moved(path, moves);
    if (to === path && !mentions(before, names)) return;
    const r = rewriteLinks(before, path, to, moves, same);
    if (r.links) out.push({ from: path, path: to, before, text: r.text, links: r.links });
  };
  // A few reads at a time: the desktop reads each over IPC.
  for (let i = 0; i < notes.length; i += 32) await Promise.all(notes.slice(i, i + 32).map(one));
  return out.sort((a, b) => notes.indexOf(a.from) - notes.indexOf(b.from));
}
