import { withBase } from "@/lib/basePath";

/**
 * Project writeups live as Markdown in content/writeups/<id>.md and are read
 * at build time by app/work/[slug]/page.tsx. Only a small subset is needed,
 * so it's parsed here rather than pulling in a Markdown library:
 *
 *   ## Heading
 *   A paragraph, with **bold**, *italic*, `code` and [links](https://…).
 *   ![alt text](/assets/projects/x.jpg "Caption under the image")
 *   - list item
 *   > pull quote
 *
 * Blocks are separated by blank lines. A line starting with "<!--" begins a
 * comment that runs to "-->" and is dropped (the writeups keep their sourcing
 * notes there).
 */

export type Inline =
  | { k: "text"; text: string }
  | { k: "b"; text: string }
  | { k: "i"; text: string }
  | { k: "code"; text: string }
  | { k: "a"; text: string; href: string };

export type Block =
  | { t: "h"; text: string }
  | { t: "p"; inl: Inline[] }
  | { t: "img"; src: string; alt: string; caption?: string }
  | { t: "ul"; items: Inline[][] }
  | { t: "quote"; inl: Inline[] };

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of src.matchAll(INLINE)) {
    const tok = m[0];
    const at = m.index ?? 0;
    if (at > last) out.push({ k: "text", text: src.slice(last, at) });
    if (tok.startsWith("**")) out.push({ k: "b", text: tok.slice(2, -2) });
    else if (tok.startsWith("`")) out.push({ k: "code", text: tok.slice(1, -1) });
    else if (tok.startsWith("[")) {
      const mm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      out.push({ k: "a", text: mm[1], href: withBase(mm[2]) });
    } else out.push({ k: "i", text: tok.slice(1, -1) });
    last = at + tok.length;
  }
  if (last < src.length) out.push({ k: "text", text: src.slice(last) });
  return out;
}

export function parseWriteup(md: string): Block[] {
  const text = md.replace(/<!--[\s\S]*?-->/g, "").replace(/\r\n/g, "\n");
  const blocks: Block[] = [];
  for (const raw of text.split(/\n\s*\n/)) {
    const chunk = raw.trim();
    if (!chunk) continue;
    if (chunk.startsWith("# ")) continue; // the page title comes from projects.ts
    if (chunk.startsWith("## ")) {
      blocks.push({ t: "h", text: chunk.slice(3).trim() });
      continue;
    }
    const img = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.exec(chunk);
    if (img) {
      blocks.push({ t: "img", alt: img[1], src: withBase(img[2]), caption: img[3] });
      continue;
    }
    const lines = chunk.split("\n");
    if (lines.every((l) => /^\s*-\s+/.test(l))) {
      blocks.push({ t: "ul", items: lines.map((l) => parseInline(l.replace(/^\s*-\s+/, ""))) });
      continue;
    }
    if (lines.every((l) => l.startsWith(">"))) {
      blocks.push({ t: "quote", inl: parseInline(lines.map((l) => l.replace(/^>\s?/, "")).join(" ")) });
      continue;
    }
    blocks.push({ t: "p", inl: parseInline(lines.join(" ")) });
  }
  return blocks;
}

/** Reading time in whole minutes at 230 words a minute, at least 1. */
export function readingMinutes(blocks: Block[]): number {
  const words = blocks
    .map((b) =>
      b.t === "p" || b.t === "quote"
        ? b.inl.map((i) => i.text).join("")
        : b.t === "ul"
          ? b.items.flat().map((i) => i.text).join(" ")
          : b.t === "h"
            ? b.text
            : ""
    )
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
