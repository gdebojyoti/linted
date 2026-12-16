import type { DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";

/**
 * The name each build's time is recorded under, to measure rebuilds on real
 * devices (ADR 0006): performance.getEntriesByName("linted:pdf-build").
 */
const BUILD_MEASURE = "linted:pdf-build";

/**
 * Builds the PDF file of a Theme's Document (exportDocument), for the
 * editor's preview and Export, and the Library's Export.
 */
export async function buildPdf(pdfDocument: ReactElement<DocumentProps>): Promise<Blob> {
  // Already loaded with the Theme, so this only hands it over.
  const { pdf } = await import("@react-pdf/renderer");
  const start = performance.now();
  const file = await pdf(pdfDocument).toBlob();
  performance.measure(BUILD_MEASURE, { start, end: performance.now() });
  return file;
}
