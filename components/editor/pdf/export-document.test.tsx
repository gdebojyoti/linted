import { describe, expect, test } from "vitest";
import { moveSection } from "@/lib/resume/layout";
import { sampleResume } from "@/lib/resume/sample-resume";
import { setThemeOption } from "@/lib/resume/theme-options";
import type { Resume } from "@/lib/resume/types";
import { ACCENTS } from "@/lib/theme/theme-option-choices";
import { classic } from "@/themes/classic/classic";
import { ledger } from "@/themes/ledger/ledger";
import { findByText, primitiveTree } from "@/themes/testing/primitive-tree";
import { pageText, readPdf, type PdfPage } from "@/themes/testing/read-pdf";
import { exportDocument } from "./export-document";

async function exportedText(resume: Resume): Promise<string> {
  const pdfDocument = exportDocument(resume, classic);
  if (!pdfDocument) throw new Error("Nothing was exported");
  const pages = await readPdf(pdfDocument);
  return pages.map(pageText).join("");
}

describe("exportDocument", () => {
  test("draws only Enabled, non-Empty Content", async () => {
    const text = await exportedText(sampleResume);

    expect(text).toContain("Maya Okafor");
    expect(text).toContain("Paystream");
    expect(text).not.toContain("+44 7700 900123");
    expect(text).not.toContain("Brightside Web Studio");
    expect(text).not.toContain("VOLUNTEERING");
  });

  test("places Sections by the Theme's Layout, with the Header first wherever it is in the Content", async () => {
    const [header, ...rest] = sampleResume.content.sections;
    const text = await exportedText({ ...sampleResume, content: { sections: [...rest, header] } });

    expect(text.indexOf("Maya Okafor")).toBe(0);
  });

  test("follows the saved Layout", async () => {
    const defaultText = await exportedText(sampleResume);
    const movedText = await exportedText(moveSection(sampleResume, classic, "summary", "down"));

    expect(defaultText.indexOf("Backend engineer with 8 years")).toBeLessThan(defaultText.indexOf("Paystream"));
    expect(movedText.indexOf("Paystream")).toBeLessThan(movedText.indexOf("Backend engineer with 8 years"));
  });

  test("keeps links clickable", async () => {
    const pdfDocument = exportDocument(sampleResume, classic);
    if (!pdfDocument) throw new Error("Nothing was exported");
    const [page] = await readPdf(pdfDocument);

    expect(page.links.map((link) => link.url)).toContain("https://github.com/example-maya");
  });

  test("draws the Theme it's given, such as Ledger with its default Layout", async () => {
    const pdfDocument = exportDocument(sampleResume, ledger);
    if (!pdfDocument) throw new Error("Nothing was exported");
    const [page] = await readPdf(pdfDocument);
    const xOf = (text: string) => page.text.find((run) => run.text.startsWith(text))?.x;

    const leftMargin = 48;
    const sidebarWidth = 164;

    // Skills in the sidebar at the left margin, Experience in main beside it.
    expect(xOf("Languages")).toBeCloseTo(leftMargin, 0);
    expect(xOf("Mentor to four engineers")).toBeGreaterThan(leftMargin + sidebarWidth);
  });

  describe("follows the saved Theme Options", () => {
    async function exportedPage(resume: Resume) {
      const pdfDocument = exportDocument(resume, classic);
      if (!pdfDocument) throw new Error("Nothing was exported");
      const [page] = await readPdf(pdfDocument);
      return page;
    }
    const runOf = (page: PdfPage, text: string) => page.text.find((run) => run.text.startsWith(text));

    test("the accent", () => {
      const pdfDocument = exportDocument(setThemeOption(sampleResume, "accent", "cobalt"), classic);
      if (!pdfDocument) throw new Error("Nothing was exported");

      expect(findByText(primitiveTree(pdfDocument), "Education").style).toMatchObject({ color: ACCENTS.cobalt.hex });
    });

    test("the typeface", async () => {
      const page = await exportedPage(setThemeOption(sampleResume, "typeface", "sans"));

      expect(runOf(page, "Maya Okafor")?.font).toMatch(/^IBMPlexSans-/);
    });

    test("the density", async () => {
      const comfortable = await exportedPage(sampleResume);
      const compact = await exportedPage(setThemeOption(sampleResume, "density", "compact"));

      // The Summary's second line sits closer to the top in Compact.
      expect(runOf(compact, "observable systems")!.y).toBeLessThan(runOf(comfortable, "observable systems")!.y);
    });

    test("Outer margins", async () => {
      for (const scale of [0.25, 1, 1.15] as const) {
        const page = await exportedPage(setThemeOption(sampleResume, "outerMargins", scale));

        // Classic's left margin is 48pt at its own margins.
        expect(runOf(page, "Maya Okafor")?.x).toBeCloseTo(48 * scale, 0);
      }
    });
  });

  test("gives nothing to export when no Content is Enabled and filled in", () => {
    const disabled = sampleResume.content.sections.map((section) => ({ ...section, enabled: false }));

    expect(exportDocument({ ...sampleResume, content: { sections: disabled } }, classic)).toBeNull();
  });
});
