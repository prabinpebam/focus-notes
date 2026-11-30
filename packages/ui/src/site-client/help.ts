/**
 * Support Help's script (D-443): the site's only script, on Help pages only, from the site itself.
 * Search (HelpSearch, HLP-09) reads the index built with the site; nothing is sent anywhere.
 */
interface Entry { id: string; title: string; section: string; href: string; headings: { anchor: string; text: string }[]; text: string }

const box = document.querySelector<HTMLElement>("[data-help-search]");
if (box) search(box);
const viewer = document.querySelector<HTMLDialogElement>("dialog[data-help-lightbox]");
if (viewer) lightbox(viewer);
copyButtons();

function search(box: HTMLElement) {
  const input = box.querySelector<HTMLInputElement>("input")!;
  const list = box.querySelector<HTMLUListElement>("[role=listbox]")!;
  const status = box.querySelector<HTMLElement>("[data-help-search-status]")!;
  const root = box.dataset.root ?? "./";
  let entries: Entry[] | undefined;
  let results: { href: string }[] = [];
  let active = -1;
  const load = async () => { entries ??= await fetch(box.dataset.index!).then((r) => r.json() as Promise<Entry[]>).catch(() => []); return entries; };
  // Text nodes only, never markup: the index's words can't become HTML (security review, D-443).
  const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const el = (tag: string, text?: string, part?: string) => {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (part) e.dataset.part = part;
    return e;
  };
  const mark = (into: HTMLElement, s: string, terms: string[]) => {
    const parts = terms.length ? s.split(new RegExp(`\\b(${terms.map(reEsc).join("|")})`, "gi")) : [s];
    parts.forEach((part, i) => into.append(i % 2 ? el("mark", part) : document.createTextNode(part)));
    return into;
  };
  const option = (id?: string) => {
    const li = el("li");
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", "false");
    if (id) li.id = id;
    else li.setAttribute("aria-disabled", "true");
    return li;
  };
  const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); active = -1; };
  const choose = (i: number) => {
    active = i;
    list.querySelectorAll("[role=option]").forEach((o, j) => o.setAttribute("aria-selected", String(j === i)));
    const el = list.children[i] as HTMLElement | undefined;
    if (el) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest" }); }
  };
  // Only the site's own Help addresses, as the index names them (security review, D-443).
  const go = (i: number) => { const r = results[i]; if (r && /^help\/(?:[a-z0-9-]+\/)?(?:#[a-z0-9-]+)?$/.test(r.href)) location.href = root + r.href; };
  const run = async () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { close(); status.textContent = ""; return; }
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = (await load()).map((e) => {
      const title = e.title.toLowerCase(), text = e.text.toLowerCase();
      let score = 0, heading: Entry["headings"][number] | undefined;
      for (const t of terms) {
        const h = e.headings.find((x) => x.text.toLowerCase().includes(t));
        if (title.includes(t)) score += 10;
        else if (h) { score += 5; heading ??= h; }
        else if (text.includes(t)) score += 1;
        else return undefined;
      }
      return { e, score, heading };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x)).sort((a, b) => b.score - a.score).slice(0, 8);
    results = scored.map((s) => ({ href: s.e.href + (s.heading ? `#${s.heading.anchor}` : "") }));
    list.replaceChildren(...scored.map((s, i) => {
      const text = s.e.text, at = text.toLowerCase().indexOf(terms[0]!);
      const snippet = at < 0 ? text.slice(0, 120) : `${at > 40 ? "…" : ""}${text.slice(Math.max(0, at - 40), at + 100)}…`;
      const where = [s.e.section, s.heading?.text].filter(Boolean).join(" › ");
      const li = option(`help-search-${i}`);
      li.append(mark(el("span"), s.e.title, terms));
      if (where) li.append(el("span", where, "where"));
      li.append(mark(el("span", undefined, "snippet"), snippet, terms));
      return li;
    }));
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    status.textContent = scored.length ? `${list.getAttribute("aria-label")}: ${scored.length}` : box.dataset.empty ?? "";
    if (!scored.length) { const li = option(); li.textContent = box.dataset.empty ?? ""; list.replaceChildren(li); }
    choose(scored.length ? 0 : -1);
  };
  input.addEventListener("focus", () => void load());
  input.addEventListener("input", () => void run());
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && results.length) { e.preventDefault(); choose(Math.min(results.length - 1, active + 1)); }
    else if (e.key === "ArrowUp" && results.length) { e.preventDefault(); choose(Math.max(0, active - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); go(active); }
    else if (e.key === "Escape") { if (!list.hidden) { e.preventDefault(); close(); } else input.value = ""; }
  });
  list.addEventListener("mousedown", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("[role=option]");
    if (!li || li.getAttribute("aria-disabled")) return;
    e.preventDefault();
    go([...list.children].indexOf(li));
  });
  input.addEventListener("blur", () => setTimeout(close, 150));
  // "/" moves to search from anywhere but a field.
  document.addEventListener("keydown", (e) => {
    const t = e.target as HTMLElement;
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) { e.preventDefault(); input.focus(); }
  });
}

/** Screenshots open full screen (HelpLightbox): Previous and Next through the article's, Actual size or Fit, Escape closes. */
function lightbox(dialog: HTMLDialogElement) {
  const figures = [...document.querySelectorAll<HTMLElement>("main [data-help-figure]")].filter((f) => f.querySelector("img"));
  const part = <T extends HTMLElement>(name: string) => dialog.querySelector<T>(`[data-help-lightbox="${name}"]`)!;
  const image = part<HTMLImageElement>("image"), frame = part("frame"), zoom = part<HTMLButtonElement>("zoom");
  const previous = part<HTMLButtonElement>("previous"), next = part<HTMLButtonElement>("next");
  let at = 0;
  let opener: HTMLElement | null = null;
  const actual = (on: boolean) => {
    frame.dataset.actual = String(on);
    zoom.setAttribute("aria-pressed", String(on));
    zoom.textContent = (on ? dialog.dataset.fit : dialog.dataset.actual) ?? "";
  };
  const show = (i: number) => {
    at = (i + figures.length) % figures.length;
    const img = figures[at]!.querySelector("img")!;
    image.src = img.currentSrc || img.src;
    image.alt = img.alt;
    part("caption").textContent = figures[at]!.querySelector("figcaption")?.textContent ?? "";
    part("alt").textContent = img.alt;
    part("count").textContent = figures.length > 1 ? `${at + 1} / ${figures.length}` : "";
    previous.disabled = next.disabled = figures.length < 2;
    actual(false);
  };
  figures.forEach((f, i) => {
    const img = f.querySelector("img")!;
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    if (img.dataset.openLabel) img.setAttribute("aria-label", `${img.dataset.openLabel}: ${img.alt}`);
    const open = () => { opener = img; show(i); dialog.showModal(); part<HTMLButtonElement>("close").focus(); };
    img.addEventListener("click", open);
    img.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  part("close").addEventListener("click", () => dialog.close());
  previous.addEventListener("click", () => show(at - 1));
  next.addEventListener("click", () => show(at + 1));
  zoom.addEventListener("click", () => actual(frame.dataset.actual !== "true"));
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
  });
  // A click on the backdrop closes it; focus goes back to the picture that opened it.
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { opener?.focus(); });
}

/** Copy on code blocks, and a heading's link copies its address (D-443). */
function copyButtons() {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-help-copy]")) {
    const block = button.closest("[data-help-code]")!;
    const status = block.querySelector<HTMLElement>("[data-help-copy-status]")!;
    const label = button.textContent ?? "";
    button.addEventListener("click", async () => {
      button.dataset.state = "pending";
      try {
        await navigator.clipboard.writeText(block.querySelector("code")?.textContent ?? "");
        button.dataset.state = "done";
        button.textContent = button.dataset.copied ?? label;
        status.textContent = button.dataset.copied ?? "";
      } catch {
        delete button.dataset.state;
        status.textContent = button.dataset.failed ?? "";
      }
      setTimeout(() => { delete button.dataset.state; button.textContent = label; }, 2000);
    });
  }
  for (const a of document.querySelectorAll<HTMLAnchorElement>("[data-help-anchor]")) {
    a.addEventListener("click", () => { void navigator.clipboard?.writeText(new URL(a.getAttribute("href")!, location.href).href).catch(() => {}); });
  }
}
