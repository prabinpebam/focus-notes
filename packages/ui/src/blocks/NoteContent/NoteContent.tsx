import { Fragment, useId, useState, type ReactNode } from "react";
import * as s from "./NoteContent.css.ts";

/** A note's content as the Markdown bridge parses it (ProseMirror JSON, `@focus-notes/markdown`). */
export interface BlockNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: BlockNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
}

export interface NoteContentProps {
  blocks: readonly BlockNode[];
  id?: string;
  focusMode?: boolean;
  /** note: the note's own content font. help: Support Help's proportional face (D-443). */
  typeface?: "note" | "help";
}

/**
 * The block components (DD-CMP-04): paragraphs, headings, lists and task lists, quotes, code, tables,
 * rules, inline marks, and unknown syntax kept verbatim (EXT-05), read-only. Text is always text: a
 * note's HTML is never parsed, and a link without a safe address (the publisher checks it) is plain text.
 */
export function NoteContent({ blocks, id, focusMode = false, typeface = "note" }: NoteContentProps) {
  const base = useId();
  const [active, setActive] = useState(0);
  return <div id={id} className={typeface === "help" ? `${s.prose} ${s.helpFace}` : s.prose} tabIndex={focusMode ? 0 : undefined}
    onPointerDown={focusMode ? event => {
      let target = event.target instanceof HTMLElement ? event.target : undefined;
      while (target && target.parentElement !== event.currentTarget) target = target.parentElement ?? undefined;
      if (target) setActive(Array.from(event.currentTarget.children).indexOf(target));
    } : undefined}
    onKeyDown={focusMode ? event => {
      if (event.target !== event.currentTarget || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      setActive(index => Math.max(0, Math.min(blocks.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
    } : undefined}
  >{blocks.map((b, i) => <Block key={i} node={b} path={`${base}-${i}`} muted={focusMode && i !== Math.min(active, blocks.length - 1)} />)}</div>;
}

const kids = (node: BlockNode, path: string): ReactNode[] =>
  (node.content ?? []).map((c, i) => <Block key={i} node={c} path={`${path}-${i}`} />);

/** ParagraphBlock, HeadingBlock, ListBlock, QuoteBlock, CodeBlock, TableBlock, DividerBlock, UnknownBlock. */
function Block({ node, path, muted = false }: { node: BlockNode; path: string; muted?: boolean }): ReactNode {
  const focus = { "data-focus-muted": muted || undefined };
  switch (node.type) {
    case "paragraph": return <p dir="auto" {...focus}><Inline nodes={node.content} /></p>;
    case "heading": {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level) || 1));
      const H = `h${level}` as "h1";
      // A help page's heading carries its stable anchor (D-442); a note's headings have none.
      const anchor = typeof node.attrs?.anchor === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(node.attrs.anchor) ? node.attrs.anchor : undefined;
      // A help heading's link to itself (D-443): shown on hover or focus, for copying the address.
      const anchorLabel = anchor && typeof node.attrs?.anchorLabel === "string" ? node.attrs.anchorLabel : undefined;
      return <H dir="auto" id={anchor} {...focus}><Inline nodes={node.content} />{anchorLabel ? <a className={s.anchor} href={`#${anchor}`} aria-label={anchorLabel} data-help-anchor="">#</a> : null}</H>;
    }
    case "bulletList": return <ul {...focus}>{kids(node, path)}</ul>;
    case "orderedList": {
      const start = Number(node.attrs?.start ?? 1);
      return <ol {...focus} {...(start !== 1 ? { start } : {})}>{kids(node, path)}</ol>;
    }
    case "listItem": return <li>{kids(node, path)}</li>;
    case "taskList": return <ul data-type="taskList" {...focus}>{kids(node, path)}</ul>;
    case "taskItem": {
      const checked = node.attrs?.checked === true;
      return (
        <li data-checked={checked}>
          <span><input type="checkbox" checked={checked} disabled aria-labelledby={`${path}-t`} /></span>
          <div id={`${path}-t`}>{kids(node, path)}</div>
        </li>
      );
    }
    case "blockquote": return <blockquote {...focus}>{kids(node, path)}</blockquote>;
    case "codeBlock": {
      const code = (node.content ?? []).map((c) => c.text ?? "").join("");
      // A help article's code or command (D-443): with Copy, whose state the site's script sets.
      if (typeof node.attrs?.copyLabel === "string") {
        return <div className={s.code} data-help-code="">
          <pre tabIndex={0} {...focus}><code>{code}</code></pre>
          <button type="button" className={s.copy} data-help-copy="" data-copied={String(node.attrs.copiedLabel ?? "")} data-failed={String(node.attrs.copyFailedLabel ?? "")}>{node.attrs.copyLabel}</button>
          <span className={s.live} aria-live="polite" data-help-copy-status="" />
        </div>;
      }
      return <pre tabIndex={0} {...focus}><code>{code}</code></pre>;
    }
    case "horizontalRule": return <hr {...focus} />;
    // A page break the note asks for (<!-- pagebreak -->, SHR-12): nothing on screen, a new page on paper.
    case "pageBreak": return <div data-page-break="" aria-hidden="true" />;
    case "table": return <div data-table="" tabIndex={0} {...focus}><table><tbody>{kids(node, path)}</tbody></table></div>;
    case "tableRow": return <tr>{kids(node, path)}</tr>;
    case "tableHeader": return <th scope="col" {...align(node)}>{kids(node, path)}</th>;
    case "tableCell": return <td {...align(node)}>{kids(node, path)}</td>;
    case "image":
      if (node.attrs?.print === true) return <PrintImage node={node} />;
      if (typeof node.attrs?.publicSrc === "string") return <PublicImage node={node} />;
      if (typeof node.attrs?.helpLight === "string") return <HelpImage node={node} />;
      return <pre tabIndex={0} data-raw-markdown="" {...focus}>{String(node.attrs?.source ?? "")}</pre>;
    // UnknownBlock: syntax the editor can't show yet, kept verbatim as text.
    default: return <pre tabIndex={0} data-raw-markdown="" {...focus}>{String(node.attrs?.source ?? (node.content ?? []).map((c) => c.text ?? "").join(""))}</pre>;
  }
}

function PrintImage({ node }: { node: BlockNode }) {
  const [failed, setFailed] = useState(false);
  const attrs = node.attrs ?? {};
  const src = typeof attrs.printSrc === "string" && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(attrs.printSrc) ? attrs.printSrc : "";
  const alt = typeof attrs.alt === "string" ? attrs.alt : "";
  const description = typeof attrs.printDescription === "string" ? attrs.printDescription : alt;
  const caption = typeof attrs.title === "string" ? attrs.title : "";
  const size = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
  return <figure className={s.printImage} data-print-image="" data-image-mode={attrs.mode === "wide" || attrs.mode === "actual" ? attrs.mode : "column"}>
    {src && !failed
      ? <img src={src} alt={alt} width={size(attrs.width)} height={size(attrs.height)} data-rounded={attrs.rounded === true ? "" : undefined} onError={() => setFailed(true)} />
      : <em>{description}</em>}
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}

const align = (node: BlockNode) => (typeof node.attrs?.align === "string" ? { "data-align": node.attrs.align } : {});

/** An image on a published page (G3.3): the site's own copy the publisher resolved, else its description. Never another origin. */
function PublicImage({ node }: { node: BlockNode }) {
  const attrs = node.attrs ?? {};
  const raw = String(attrs.publicSrc);
  const src = /^(?:\.\.\/)*(?:notes|assets\/images)\/[^:\\]+$/.test(raw) ? raw : "";
  const alt = typeof attrs.alt === "string" ? attrs.alt : "";
  const caption = typeof attrs.title === "string" ? attrs.title : "";
  return <figure className={s.printImage} data-image-mode={attrs.mode === "wide" || attrs.mode === "actual" ? attrs.mode : "column"}>
    {src ? <img src={src} alt={alt} data-rounded={attrs.rounded === true ? "" : undefined} /> : <em>{alt}</em>}
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}

/** A help screenshot (D-442): the site's own light and dark captures, picked by the reader's setting. Never another origin. */
function HelpImage({ node }: { node: BlockNode }) {
  const attrs = node.attrs ?? {};
  const own = (v: unknown) => typeof v === "string" && /^(?:\.\.\/)*media\/help-[a-z0-9-]+-(?:light|dark)\.png$/.test(v) ? v : "";
  const light = own(attrs.helpLight);
  const dark = own(attrs.helpDark);
  const alt = typeof attrs.alt === "string" ? attrs.alt : "";
  const caption = typeof attrs.title === "string" ? attrs.title : "";
  const open = typeof attrs.openLabel === "string" ? attrs.openLabel : undefined;
  return <figure className={s.printImage} data-image-mode="column" data-help-figure="">
    {light
      ? <picture>{dark ? <source media="(prefers-color-scheme: dark)" srcSet={dark} /> : null}<img src={light} alt={alt} width={1440} height={900} data-open-label={open} /></picture>
      : <em>{alt}</em>}
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}

/** InlineMarks: bold, italic, strikethrough, inline code, and links. */
function Inline({ nodes }: { nodes: BlockNode[] | undefined }): ReactNode {
  return (nodes ?? []).map((n, i) => {
    if (n.type === "hardBreak") return <br key={i} />;
    let out: ReactNode = n.text ?? "";
    for (const m of [...(n.marks ?? [])].reverse()) {
      if (m.type === "bold") out = <strong>{out}</strong>;
      else if (m.type === "italic") out = <em>{out}</em>;
      else if (m.type === "strike") out = <s>{out}</s>;
      else if (m.type === "code") out = <code>{out}</code>;
      else if (m.type === "link" && typeof m.attrs?.href === "string") out = <a href={m.attrs.href}>{out}</a>;
    }
    return <Fragment key={i}>{out}</Fragment>;
  });
}
