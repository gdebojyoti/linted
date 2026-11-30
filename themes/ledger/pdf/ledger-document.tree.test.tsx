import { describe, expect, test } from "vitest";
import { layoutOf } from "@/lib/resume/layout";
import { renderableView } from "@/lib/resume/renderable-view";
import { sampleResume } from "@/lib/resume/sample-resume";
import { setThemeOption, themeOptionsOf } from "@/lib/resume/theme-options";
import type { Resume } from "@/lib/resume/types";
import { placeSections } from "@/lib/theme/place-sections";
import { LEDGER_LAYOUT } from "@/themes/ledger/default-layout";
import { LEDGER_DEFAULT_OPTIONS } from "@/themes/ledger/default-options";
import { findByText, pathTo, primitiveTree, textOf, type Primitive } from "@/themes/testing/primitive-tree";
import { LedgerDocument } from "./ledger-document";
import { colors } from "./styles";

// What reading the PDF back can't show: colours, sizes, widths and what is kept together.

/** The accents' colours, from the design (docs/design/linted-editor-tabs-design/tokens.css). */
const PINE = "#17784a";
const COBALT = "#2456c7";
const MUTED = colors.inkMuted;

function ledgerTree(resume: Resume = sampleResume) {
  const zones = placeSections(renderableView(resume).sections, layoutOf(resume, LEDGER_LAYOUT));
  return primitiveTree(<LedgerDocument zones={zones} options={themeOptionsOf(resume, LEDGER_DEFAULT_OPTIONS)} />);
}

/** The innermost part around `text` that a page never splits. */
function unbreakableAround(text: string): Primitive | undefined {
  return pathTo(ledgerTree(), text).findLast((node) => node.props.wrap === false);
}

/** The column `text` is drawn in: the outermost View around it with a fixed width. */
function columnAround(text: string): Primitive | undefined {
  return pathTo(ledgerTree(), text).find((node) => node.type === "VIEW" && typeof node.style.width === "number");
}

describe("LedgerDocument's look", () => {
  test("draws the name large and bold", () => {
    expect(findByText(ledgerTree(), "Maya Okafor").style).toMatchObject({ fontSize: 22.8, fontWeight: 600 });
  });

  test("draws Section titles as Pine green capitals over a rule", () => {
    expect(findByText(ledgerTree(), "Education").style).toMatchObject({
      color: PINE,
      textTransform: "uppercase",
      fontWeight: 600,
      borderBottomWidth: 0.75,
    });
  });

  test("draws links in Pine green", () => {
    const link = findByText(ledgerTree(), "LinkedIn");

    expect(link.type).toBe("LINK");
    expect(link.style).toMatchObject({ color: PINE });
  });

  test("draws Section titles and links in the accent picked", () => {
    const tree = ledgerTree(setThemeOption(sampleResume, "accent", "cobalt"));

    expect(findByText(tree, "Education").style).toMatchObject({ color: COBALT });
    expect(findByText(tree, "LinkedIn").style).toMatchObject({ color: COBALT });
  });

  test("draws an Entry's dates smaller and muted, on a line that wraps them below when they don't fit", () => {
    const tree = ledgerTree();
    const [line] = pathTo(tree, "London, UK (hybrid) · Mar 2022 – Present").filter(
      (node) => node.style.flexDirection === "row",
    ).slice(-1);

    expect(findByText(tree, "London, UK (hybrid) · Mar 2022 – Present").style).toMatchObject({
      fontSize: 8.75,
      color: MUTED,
    });
    expect(line.style).toMatchObject({ flexWrap: "wrap", justifyContent: "space-between" });
  });

  test("draws the \"in\" between Education's degree and field of study muted", () => {
    expect(findByText(ledgerTree(), " in ").style).toMatchObject({ color: MUTED });
  });

  test("draws Education's place, years and results smaller and muted", () => {
    expect(findByText(ledgerTree(), "Manchester, UK · 2013 – 2017 · First-class honours").style).toMatchObject({
      fontSize: 8.75,
      color: MUTED,
    });
  });

  test("gives the sidebar 164pt and main the rest, pushed to the right so it stays there on later pages", () => {
    const sidebar = columnAround("Languages");
    const main = columnAround("Mentor to four engineers; two promoted to senior.");

    expect(sidebar?.style.width).toBe(164);
    expect(main?.style.width).toBeCloseTo(595.28 - 2 * 48 - 164 - 28, 2);
    expect(main?.style.marginLeft).toBe("auto");
  });

  test("Outer margins scale all four page margins, and widen or narrow both columns in proportion", () => {
    for (const scale of [0.25, 1.15] as const) {
      const tree = ledgerTree(setThemeOption(sampleResume, "outerMargins", scale));
      const page = pathTo(tree, "Languages").find((node) => node.type === "PAGE");
      const column = (text: string) =>
        pathTo(tree, text).find((node) => node.type === "VIEW" && typeof node.style.width === "number");
      const sidebar = column("Languages")?.style.width as number;
      const main = column("Mentor to four engineers; two promoted to senior.")?.style.width as number;

      expect(page?.style).toMatchObject({
        paddingTop: 46 * scale,
        paddingHorizontal: 48 * scale,
        paddingBottom: 42 * scale,
      });
      expect(sidebar + main).toBeCloseTo(595.28 - 2 * 48 * scale - 28, 2);
      expect(sidebar / main).toBeCloseTo(164 / (595.28 - 2 * 48 - 164 - 28), 5);
    }
  });

  test("marks top-level Bullets with a dot and nested ones with a ring, indented", () => {
    const tree = ledgerTree();
    const rowOf = (text: string) => pathTo(tree, text).findLast((node) => node.props.wrap === false);
    const dotOf = (row: Primitive | undefined) => (row?.children[0] as Primitive).children[0] as Primitive;

    const top = rowOf("Mentor to four engineers; two promoted to senior.");
    const nested = rowOf(
      "Designed the rollout: shadow traffic, then per-merchant flags, with zero failed payments during cutover.",
    );

    expect(top?.style.paddingLeft).toBe(0);
    expect(dotOf(top).style.backgroundColor).toBeDefined();
    expect(nested?.style.paddingLeft).toBe(14);
    expect(dotOf(nested).style.backgroundColor).toBeUndefined();
    expect(dotOf(nested).style.borderWidth).toBeGreaterThan(0);
  });

  test("keeps a Section's title, its first Entry's lines and first Bullet together", () => {
    const group = unbreakableAround("University of Manchester");

    expect(group && textOf(group)).toContain("Education");
    expect(group && textOf(group)).toContain("BSc in Computer Science");
    expect(group && textOf(group)).toContain("Dissertation:");
  });

  test("keeps a Skills Section's title with its first Entry, the label above its list", () => {
    const group = unbreakableAround("Languages");
    const entry = pathTo(ledgerTree(), "Languages").at(-2);

    expect(group && textOf(group)).toContain("Skills");
    expect(group && textOf(group)).not.toContain("Infrastructure");
    expect(entry?.style.flexDirection).toBe("column");
  });

  test("keeps a later Entry's lines with its first Bullet, without the Section's title", () => {
    const group = unbreakableAround("Backend Engineer");

    expect(group && textOf(group)).toContain("Built the event ingestion pipeline");
    expect(group && textOf(group)).not.toContain("Professional Experience");
  });
});
