import { describe, expect, test } from "vitest";
import { formatProse, type ProseFormat } from "./format-prose";

/**
 * Formats Prose written with its selection in it: "a |word| b", or "a | b"
 * for a caret. Returns the result written the same way.
 */
function format(marked: string, as: ProseFormat): string {
  const start = marked.indexOf("|");
  const end = Math.max(marked.lastIndexOf("|") - 1, start);
  const source = marked.replaceAll("|", "");
  const edit = formatProse(source, start, end, as);
  if (!edit) return marked;
  const text = source.slice(0, edit.start) + edit.insert + source.slice(edit.end);
  const { selectionStart: from, selectionEnd: to } = edit;
  return from === to
    ? `${text.slice(0, from)}|${text.slice(from)}`
    : `${text.slice(0, from)}|${text.slice(from, to)}|${text.slice(to)}`;
}

describe("formatProse", () => {
  describe("bold and italic", () => {
    test("surround the selected text, which stays selected", () => {
      expect(format("Cut |latency| by half", "bold")).toBe("Cut **|latency|** by half");
      expect(format("Cut |latency| by half", "italic")).toBe("Cut *|latency|* by half");
    });

    test("are removed from text that has them", () => {
      expect(format("Cut **|latency|** by half", "bold")).toBe("Cut |latency| by half");
      expect(format("Cut *|latency|* by half", "italic")).toBe("Cut |latency| by half");
    });

    test("are removed when the markers are selected too", () => {
      expect(format("Cut |**latency**| by half", "bold")).toBe("Cut |latency| by half");
      expect(format("|***both***|", "italic")).toBe("|**both**|");
    });

    test("are removed from the whole formatted text when part of it is selected", () => {
      expect(format("**one |two| three**", "bold")).toBe("one |two| three");
    });

    test("leave spaces at the ends of the selection outside the markers", () => {
      expect(format("Cut| latency |by half", "bold")).toBe("Cut **|latency|** by half");
    });

    test("work together", () => {
      expect(format("**|text|**", "italic")).toBe("***|text|***");
      expect(format("*|text|*", "bold")).toBe("***|text|***");
      expect(format("***|text|***", "bold")).toBe("*|text|*");
      expect(format("***|text|***", "italic")).toBe("**|text|**");
      expect(format("*|one| two*", "bold")).toBe("***|one|** two*");
      expect(format("***|one|** two*", "bold")).toBe("*|one| two*");
    });

    test("join up with the same formatting already in, or beside, the selection", () => {
      expect(format("|**one** and **two**|", "bold")).toBe("**|one and two|**");
      expect(format("**one |two** three|", "bold")).toBe("**|one two three|**");
      expect(format("**one**|two|", "bold")).toBe("**|onetwo|**");
    });

    test("take in the whole of other formatting the selection cuts through", () => {
      expect(format("**one |two** three|", "italic")).toBe("*|**one two** three|*");
      expect(format("see [my |notes](https://a.example) now|", "bold")).toBe(
        "see **|[my notes](https://a.example) now|**",
      );
    });

    test("go inside a link's label", () => {
      expect(format("[my |notes|](https://a.example)", "bold")).toBe("[my **|notes|**](https://a.example)");
    });
  });

  describe("bold and italic with nothing selected", () => {
    test("insert markers around the caret, and remove them again", () => {
      expect(format("Cut | by half", "bold")).toBe("Cut **|** by half");
      expect(format("Cut **|** by half", "bold")).toBe("Cut | by half");
      expect(format("|", "italic")).toBe("*|*");
      expect(format("*|*", "italic")).toBe("|");
    });

    test("work together", () => {
      expect(format("**|**", "italic")).toBe("***|***");
      expect(format("***|***", "bold")).toBe("*|*");
      expect(format("***|***", "italic")).toBe("**|**");
    });

    test("are removed from the formatted text the caret is in", () => {
      expect(format("Cut **late|ncy**", "bold")).toBe("Cut late|ncy");
    });

    test("are finished when the caret is right before the closing markers, which it moves past", () => {
      expect(format("Cut **latency|**", "bold")).toBe("Cut **latency**|");
      expect(format("Cut *latency|* now", "italic")).toBe("Cut *latency*| now");
    });

    test("are finished one at a time when text has both", () => {
      expect(format("***both|***", "bold")).toBe("***both**|*");
      expect(format("***both**|*", "italic")).toBe("***both***|");
      expect(format("***both|***", "italic")).toBe("***both*|**");
      expect(format("***both*|**", "bold")).toBe("***both***|");
    });

    test("finishing the outer one finishes the one inside it too", () => {
      expect(format("**one *two|***", "bold")).toBe("**one *two***|");
      expect(format("*one **two|***", "italic")).toBe("*one **two***|");
      expect(format("**one *two|***", "italic")).toBe("**one *two*|**");
    });

    test("selected spaces count as nothing selected", () => {
      expect(format("a| |b", "bold")).toBe("a**|** b");
    });
  });

  describe("backslashes beside the new markers", () => {
    test("at the end of the selected text are doubled, so they don't escape the markers", () => {
      expect(format("In |C:\\tmp\\| now", "bold")).toBe("In **|C:\\tmp\\\\|** now");
      expect(format("In |C:\\tmp\\| now", "italic")).toBe("In *|C:\\tmp\\\\|* now");
      expect(format("In |C:\\tmp\\| now", "link")).toBe("In [C:\\tmp\\\\](|https://|) now");
    });

    test("before the selected text or the caret are doubled too", () => {
      expect(format("a\\|word|", "bold")).toBe("a\\\\**|word|**");
      expect(format("a\\|word|", "link")).toBe("a\\\\[word](|https://|)");
      expect(format("a\\|", "bold")).toBe("a\\\\**|**");
    });

    test("already doubled are left alone", () => {
      expect(format("|a\\\\|", "bold")).toBe("**|a\\\\|**");
      expect(format("a\\\\|word|", "bold")).toBe("a\\\\**|word|**");
    });

    test("that escape a character stay with it", () => {
      expect(format("\\|*word|", "bold")).toBe("**|\\*word|**");
      expect(format("|word\\|* more", "bold")).toBe("**|word\\*|** more");
    });

    test("don't stop the formatting being removed again", () => {
      expect(format("In **|C:\\tmp\\\\|** now", "bold")).toBe("In |C:\\tmp\\\\| now");
    });
  });

  describe("links", () => {
    test("the selected text becomes the label, and https:// is selected", () => {
      expect(format("See |my notes |here", "link")).toBe("See [my notes](|https://|) here");
      expect(format("|**notes**|", "link")).toBe("[**notes**](|https://|)");
    });

    test("with nothing selected, the caret goes in the label", () => {
      expect(format("See |", "link")).toBe("See [|](https://)");
    });

    test("square brackets in the selected text don't end the label", () => {
      expect(format("Fixed |arr[0]|", "link")).toBe("Fixed [arr[0\\]](|https://|)");
      expect(format("|a\\]|", "link")).toBe("[a\\]](|https://|)");
    });

    test("a link isn't put inside another", () => {
      expect(format("[|notes|](https://a.example)", "link")).toBe("[|notes|](https://a.example)");
      expect(format("[notes](|https://|)", "link")).toBe("[notes](|https://|)");
      expect(format("[no|tes](https://a.example)", "link")).toBe("[no|tes](https://a.example)");
      expect(format("|see [notes](https://a.example)|", "link")).toBe("|see [notes](https://a.example)|");
    });
  });
});
