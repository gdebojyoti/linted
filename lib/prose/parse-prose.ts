import { linkHref } from "@/lib/format/link-href";

/**
 * Prose as a Theme draws it (ADR 0004): plain text, bold, italic and links.
 * A tree, never HTML, so nothing the user types can become markup.
 */
export type ProseNode =
  | { type: "text"; text: string }
  | { type: "bold"; children: ProseNode[] }
  | { type: "italic"; children: ProseNode[] }
  /** `href` is always http(s) or mailto (linkHref). */
  | { type: "link"; href: string; children: ProseNode[] };

/** Characters a backslash turns into plain text: `\*` shows "*", `\\` shows "\". */
const ESCAPABLE = new Set(["*", "[", "]", "\\"]);

/**
 * Where a piece of formatting sits in the source: `start` to `end` with its
 * markers, `contentStart` to `contentEnd` without them (a link's content is
 * its label).
 */
export type ProseSpan = {
  type: "bold" | "italic" | "link";
  start: number;
  end: number;
  contentStart: number;
  contentEnd: number;
};

type Parsed = { nodes: ProseNode[]; brokenLinks: string[]; spans: ProseSpan[] };

/**
 * Turns Prose's Markdown source into the nodes a Theme draws. Only
 * `**bold**`, `*italic*` and `[label](url)` mean anything; all other text,
 * underscores, headings, lists and HTML included, stays as typed.
 *
 * A link whose URL isn't http(s) or mailto shows as its whole source, so the
 * user can see it didn't work (see brokenLinks).
 */
export function parseProse(source: string): ProseNode[] {
  return parse(source).nodes;
}

/**
 * The source of each `[label](url)` in the Prose whose URL can't become a
 * link, e.g. "[GitHub](github.com/maya)", for the editor to point out.
 * These are still saved as typed.
 */
export function brokenLinks(source: string): string[] {
  return parse(source).brokenLinks;
}

/**
 * Every bold, italic and link in the Prose, outer ones before those inside
 * them, for the editor to change. Links with a broken URL count too.
 */
export function proseSpans(source: string): ProseSpan[] {
  return parse(source).spans;
}

function parse(source: string): Parsed {
  const brokenLinks: string[] = [];
  const spans: ProseSpan[] = [];
  const nodes = parseInline(source, { allowLinks: true, offset: 0, brokenLinks, spans });
  return { nodes, brokenLinks, spans };
}

type Context = {
  allowLinks: boolean;
  /** Where the text being parsed starts in the whole source. */
  offset: number;
  brokenLinks: string[];
  spans: ProseSpan[];
};

function parseInline(source: string, context: Context): ProseNode[] {
  const nodes: ProseNode[] = [];
  let text = "";

  function push(node: ProseNode) {
    if (text !== "") nodes.push({ type: "text", text });
    text = "";
    nodes.push(node);
  }

  /** Notes a span at `from` in `source`, and returns where its content starts in the whole source. */
  function addSpan(type: ProseSpan["type"], from: number, end: number, markerLength: number, content: string) {
    const start = context.offset + from;
    const contentStart = start + markerLength;
    const contentEnd = contentStart + content.length;
    context.spans.push({ type, start, end: context.offset + end, contentStart, contentEnd });
    return contentStart;
  }

  let i = 0;
  while (i < source.length) {
    const char = source[i];

    if (char === "\\" && ESCAPABLE.has(source[i + 1])) {
      text += source[i + 1];
      i += 2;
      continue;
    }

    if (char === "[" && context.allowLinks) {
      const link = matchLink(source, i);
      if (link) {
        const offset = addSpan("link", i, link.end, 1, link.label);
        const children = parseInline(link.label, { ...context, allowLinks: false, offset });
        const href = linkHref(link.url);
        if (href) {
          push({ type: "link", href, children });
        } else {
          text += link.source;
          context.brokenLinks.push(link.source);
        }
        i = link.end;
        continue;
      }
    }

    if (char === "*") {
      const emphasis = matchOutermostEmphasis(source, i);
      if (emphasis) {
        const type = emphasis.length === 2 ? "bold" : "italic";
        const offset = addSpan(type, i, emphasis.end, emphasis.length, emphasis.content);
        push({ type, children: parseInline(emphasis.content, { ...context, offset }) });
        i = emphasis.end;
        continue;
      }
    }

    text += char;
    i++;
  }

  if (text !== "") nodes.push({ type: "text", text });
  return nodes;
}

/** The index just past a backslash escape at `i`, or `i` itself when there isn't one. */
function skipEscape(source: string, i: number): number {
  return source[i] === "\\" && ESCAPABLE.has(source[i + 1]) ? i + 2 : i;
}

/**
 * `[label](url)` starting at `start`: a non-empty label up to the first
 * unescaped "]", then "(" straight after it, then the URL up to its matching ")".
 */
function matchLink(source: string, start: number) {
  let i = start + 1;
  while (i < source.length && source[i] !== "]") {
    const next = skipEscape(source, i);
    i = next > i ? next : i + 1;
  }
  const label = source.slice(start + 1, i);
  if (i >= source.length || label === "" || source[i + 1] !== "(") return null;

  // The URL may hold balanced brackets, as in ".../Go_(programming_language)".
  let close = i + 2;
  for (let depth = 0; close < source.length; close++) {
    if (source[close] === "(") depth++;
    if (source[close] === ")") {
      if (depth === 0) break;
      depth--;
    }
  }
  if (close >= source.length) return null;

  return { label, url: source.slice(i + 2, close), source: source.slice(start, close + 1), end: close + 1 };
}

/**
 * The emphasis opening at `start`: bold where it can be, except that
 * `***a** b*` is italic with bold inside it, since its bold closes first.
 */
function matchOutermostEmphasis(source: string, start: number) {
  const bold = matchEmphasis(source, start, 2);
  if (bold && (!bold.content.startsWith("*") || matchEmphasis(bold.content, 0, 1))) return bold;
  return matchEmphasis(source, start, 1) ?? bold;
}

/**
 * Emphasis of `length` asterisks (2 = bold, 1 = italic) opening at `start`.
 * It closes at the next run of asterisks that can close it: a run of two or
 * more for bold (its last two), or any run but exactly two for italic (its
 * last one), so `***both***` and `*a **b** c*` nest. The content can't be
 * empty or start or end with a space, so "5 * 3 * 2" stays as typed; and
 * italic content can't start with "*", which belongs to a longer run, unless
 * that run opens bold inside it.
 */
function matchEmphasis(source: string, start: number, length: 1 | 2) {
  if (source.slice(start, start + length) !== "*".repeat(length)) return null;

  let i = start + length;
  while (i < source.length) {
    const next = skipEscape(source, i);
    if (next > i) {
      i = next;
      continue;
    }
    if (source[i] !== "*") {
      i++;
      continue;
    }

    let run = 1;
    while (source[i + run] === "*") run++;
    const closes = length === 2 ? run >= 2 : run !== 2;
    if (closes) {
      const close = i + run - length;
      const content = source.slice(start + length, close);
      const fits =
        content !== "" &&
        content.trim() === content &&
        !(length === 1 && content.startsWith("*") && !matchEmphasis(content, 0, 2));
      if (fits) return { length, content, end: close + length };
    }
    i += run;
  }
  return null;
}
