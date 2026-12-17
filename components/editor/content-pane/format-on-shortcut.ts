import type { KeyboardEvent } from "react";
import { formatProse, type ProseFormat } from "@/lib/prose/format-prose";

const FORMATS: Record<string, ProseFormat> = { b: "bold", i: "italic", k: "link" };

/**
 * Formats the selected text of a Prose field on Ctrl+B, Ctrl+I and Ctrl+K,
 * or with ⌘ on a Mac, where Ctrl with these keys edits text in other ways.
 *
 * The change goes in as if it were typed, so the field's `onChange` saves it
 * and the browser's own undo can take it back. `execCommand` is deprecated,
 * but nothing else keeps that undo working.
 */
export function formatOnShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const modifier = isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  // On a layout with no Latin letters (e.g. Russian), the key's place on the
  // keyboard says which it is. Elsewhere the letter does, as on Dvorak the
  // key in the place of B is X.
  const letter = /^[a-z]$/i.test(event.key) ? event.key : event.code.replace("Key", "");
  const format = FORMATS[letter.toLowerCase()];
  if (!format || !modifier || event.shiftKey || event.altKey) return;

  // Holding the keys down shouldn't switch the formatting on and off, but
  // the browser shouldn't act on them either.
  event.preventDefault();
  if (event.repeat) return;

  const field = event.currentTarget;
  const edit = formatProse(field.value, field.selectionStart, field.selectionEnd, format);
  if (!edit) return;
  field.setSelectionRange(edit.start, edit.end);
  // Some edits only move the caret, and "delete" with nothing selected would
  // delete the character before it.
  if (edit.insert !== "") document.execCommand("insertText", false, edit.insert);
  else if (edit.start < edit.end) document.execCommand("delete");
  field.setSelectionRange(edit.selectionStart, edit.selectionEnd);
}
