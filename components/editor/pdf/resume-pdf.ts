import type { Resume } from "@/lib/resume/types";
import { themeFor } from "@/themes/theme-for";
import { buildPdf } from "./build-pdf";
import { exportDocument } from "./export-document";

/**
 * The PDF of a Resume that isn't open in the editor, for the Library's
 * Export PDF: the same file the editor's Export saves. Null when there's
 * nothing to export.
 */
export async function resumePdf(resume: Resume): Promise<Blob | null> {
  const pdfDocument = exportDocument(resume, await themeFor(resume.themeSettings.themeId));
  return pdfDocument && buildPdf(pdfDocument);
}
