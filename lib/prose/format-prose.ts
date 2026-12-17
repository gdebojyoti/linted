import { proseSpans, type ProseSpan } from "./parse-prose";

export type ProseFormat = ProseSpan["type"];

/**
 * A change to Prose's source: the text from `start` to `end` becomes
 * `insert`, then `selectionStart` to `selectionEnd` is selected.
 */
export type ProseEdit = {
  start: number;
  end: number;
  insert: string;
  selectionStart: number;
  selectionEnd: number;
};

type Range = { start: number; end: number };
type Emphasis = Exclude<ProseFormat, "link">;

const MARKERS = { bold: "**", italic: "*" };
const NEW_URL = "https://";

/**
 * Formats the selected part of Prose (`start` to `end`), or places empty
 * markers around the caret when nothing is selected. Null when there's
 * nothing to change.
 *
 * Bold and italic are removed from text that already has them, except that a
 * caret right before the closing markers moves past them, to carry on typing
 * without the formatting. Links are
 * only added: a selection with a link in it, or inside one, is left alone.
 */
export function formatProse(source: string, start: number, end: number, format: ProseFormat): ProseEdit | null {
  // Spaces stay outside the markers, as "**word **" isn't bold.
  const selection = keepEscapesWhole(source, trimRange(source, { start, end }));
  return format === "link" ? addLink(source, selection) : toggleEmphasis(source, selection, format);
}

function toggleEmphasis(source: string, selection: Range, format: Emphasis): ProseEdit {
  const marker = MARKERS[format];
  const spans = proseSpans(source);
  const sameFormat = spans.filter((span) => span.type === format);

  if (selection.start === selection.end) {
    const past = pastClosingMarkers(source, selection.start, spans, format);
    if (past !== null) return { start: past, end: past, insert: "", selectionStart: past, selectionEnd: past };
  }

  const around = sameFormat.findLast((span) => isInside(source, selection, span));
  if (around) return removeMarkers(source, around, selection);

  if (selection.start === selection.end) return toggleEmptyMarkers(source, selection.start, format);

  // Markers can't overlap, so the selection grows to take in what it cuts
  // through, and joins up with the same formatting in it or beside it.
  const whole = growToWholeSpans(selection, spans, format);
  const inside = sameFormat.filter((span) => span.start >= whole.start && span.end <= whole.end);
  const before = extraBackslash(source.slice(0, whole.start));
  const text = withoutMarkers(source, whole, inside);
  const content = text + extraBackslash(text);
  const selectionStart = whole.start + before.length + marker.length;
  return {
    ...whole,
    insert: before + marker + content + marker,
    selectionStart,
    selectionEnd: selectionStart + content.length,
  };
}

function addLink(source: string, selection: Range): ProseEdit | null {
  const spans = proseSpans(source);
  const { start, end } = growToWholeSpans(selection, spans);
  if (spans.some((span) => span.type === "link" && overlaps({ start, end }, span))) return null;

  // A "]" would end the label early, unless it's escaped already.
  const escaped = source.slice(start, end).replace(/\\.|\]/g, (match) => (match === "]" ? "\\]" : match));
  const label = escaped + extraBackslash(escaped);
  const before = extraBackslash(source.slice(0, start));
  const labelStart = start + before.length + 1;
  const urlStart = labelStart + label.length + 2;
  const insert = `${before}[${label}](${NEW_URL})`;
  return label === ""
    ? { start, end, insert, selectionStart: labelStart, selectionEnd: labelStart }
    : { start, end, insert, selectionStart: urlStart, selectionEnd: urlStart + NEW_URL.length };
}

/** The range without the spaces at its ends. A range of only spaces becomes a caret at its start. */
function trimRange(source: string, { start, end }: Range): Range {
  const text = source.slice(start, end);
  if (text.trim() === "") return { start, end: start };
  return { start: end - text.trimStart().length, end: start + text.trimEnd().length };
}

/** The range grown so that neither end comes between a backslash and the character it escapes. */
function keepEscapesWhole(source: string, { start, end }: Range): Range {
  const splitsEscape = (i: number) => /^[*[\]\\]/.test(source.slice(i)) && extraBackslash(source.slice(0, i)) !== "";
  const grownStart = splitsEscape(start) ? start - 1 : start;
  if (start === end) return { start: grownStart, end: grownStart };
  return { start: grownStart, end: splitsEscape(end) ? end + 1 : end };
}

/**
 * The backslash to add after `text` so that it doesn't escape a marker put
 * there: `\\` shows as one "\". Empty when none is needed.
 */
function extraBackslash(text: string): string {
  const backslashes = text.length - text.replace(/\\+$/, "").length;
  return backslashes % 2 === 1 ? "\\" : "";
}

/** Whether the range and the span share any text, or the span has the caret in it. */
function overlaps({ start, end }: Range, span: ProseSpan): boolean {
  return start === end ? span.start < start && start < span.end : span.start < end && start < span.end;
}

/** Whether the selection is in the span, not counting asterisks at the selection's ends. */
function isInside(source: string, { start, end }: Range, span: ProseSpan): boolean {
  if (start === end) return overlaps({ start, end }, span);
  while (start < end && source[start] === "*") start++;
  while (end > start && source[end - 1] === "*") end--;
  return start < end && span.start <= start && end <= span.end;
}

/**
 * Where the caret goes to leave the formatting it's at the end of, or null
 * when it isn't right before the closing markers.
 */
function pastClosingMarkers(source: string, caret: number, spans: ProseSpan[], format: Emphasis): number | null {
  // In `***both***` either can close first: `***both** more*` is as good as
  // `***both* more**`. It's parsed as italic inside bold, so bold closing
  // first, and italic closing after it, are found here.
  for (const bold of spans.filter((span) => span.type === "bold")) {
    const italic = spans.find(
      (span) => span.type === "italic" && span.start === bold.contentStart && span.end === bold.contentEnd,
    );
    if (!italic) continue;
    if (format === "bold" && caret === italic.contentEnd) return caret + MARKERS.bold.length;
    if (format === "italic" && caret === bold.end - MARKERS.italic.length) return bold.end;
  }

  // Only the markers of formatting inside it may be in between, and there has
  // to be text before the caret: `***|***` is empty markers.
  const closing = spans.findLast(
    (span) =>
      span.type === format &&
      /[^*]/.test(source.slice(span.contentStart, caret)) &&
      caret <= span.contentEnd &&
      /^\**$/.test(source.slice(caret, span.contentEnd)),
  );
  return closing ? closing.end : null;
}

/** Removes the span's markers, and keeps the same text selected. */
function removeMarkers(source: string, span: ProseSpan, selection: Range): ProseEdit {
  const content = source.slice(span.contentStart, span.contentEnd);
  const moved = (i: number) => span.start + Math.min(Math.max(i - span.contentStart, 0), content.length);
  return {
    start: span.start,
    end: span.end,
    insert: content,
    selectionStart: Math.min(selection.start, moved(selection.start)),
    selectionEnd: moved(selection.end) + Math.max(selection.end - span.end, 0),
  };
}

/** Adds markers around the caret, or removes them when it's already between empty ones. */
function toggleEmptyMarkers(source: string, caret: number, format: Emphasis): ProseEdit {
  const { length } = MARKERS[format];
  let asterisks = 0;
  while (source[caret - asterisks - 1] === "*" && source[caret + asterisks] === "*") asterisks++;
  // One asterisk each side is italic, two are bold, and three are both.
  const hasFormat = format === "bold" ? asterisks >= 2 : asterisks === 1 || asterisks >= 3;
  if (hasFormat) {
    const start = caret - length;
    return { start, end: caret + length, insert: "", selectionStart: start, selectionEnd: start };
  }
  const before = extraBackslash(source.slice(0, caret));
  const inner = caret + before.length + length;
  return {
    start: caret,
    end: caret,
    insert: before + MARKERS[format].repeat(2),
    selectionStart: inner,
    selectionEnd: inner,
  };
}

/**
 * Grows the range until it cuts through no span: each one is wholly in it,
 * wholly outside it, or has it in its content. Spans of the `joining` format
 * right beside the range are taken in too.
 */
function growToWholeSpans(range: Range, spans: ProseSpan[], joining?: Emphasis): Range {
  let { start, end } = range;
  if (start === end) return range;
  for (let grown = true; grown; ) {
    grown = false;
    for (const span of spans) {
      const beside = span.type === joining && (span.start === end || span.end === start);
      const inContent = span.contentStart <= start && end <= span.contentEnd;
      const contained = start <= span.start && span.end <= end;
      if (!(beside || overlaps({ start, end }, span)) || inContent || contained) continue;
      start = Math.min(start, span.start);
      end = Math.max(end, span.end);
      grown = true;
    }
  }
  return { start, end };
}

/** The range's text without the markers of the spans given, which are all in it. */
function withoutMarkers(source: string, range: Range, spans: ProseSpan[]): string {
  const isMarker = (i: number) =>
    spans.some((s) => (i >= s.start && i < s.contentStart) || (i >= s.contentEnd && i < s.end));
  let text = "";
  for (let i = range.start; i < range.end; i++) if (!isMarker(i)) text += source[i];
  return text;
}
