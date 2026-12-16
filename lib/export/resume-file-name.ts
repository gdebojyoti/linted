/** Characters Windows, macOS or Linux don't allow in a file name. */
const FORBIDDEN = /[/\\:*?"<>|]/g;

/** Spaces and dots at either end: Windows drops them at the end, and a leading dot hides the file elsewhere. */
const ENDS = /^[\s.]+|[\s.]+$/g;

/**
 * The name of a file downloaded from a Resume, a PDF or JSON: the Resume
 * Title, without the characters file systems forbid, so every browser saves
 * it under the same name. A title with nothing left becomes "Resume".
 */
export function resumeFileName(title: string, extension: "pdf" | "json"): string {
  const name = title.replace(FORBIDDEN, "").replace(ENDS, "");
  return `${name || "Resume"}.${extension}`;
}
