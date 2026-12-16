import type { Resume } from "@/lib/resume/types";

/**
 * The text of the file "Download JSON" saves: the Resume Title, when the
 * Resume was created and last edited, and all of the Content, including the
 * Disabled and Empty parts Export leaves out, indented so people can read it.
 *
 * Grouped like a Resume, so Theme Settings could be added beside the Content
 * later without moving anything. Ids are left out at every level: they mean
 * nothing outside this browser.
 */
export function resumeJson({ schemaVersion, metadata, content }: Resume): string {
  const { title, createdAt, lastEditedAt } = metadata;
  const file = { schemaVersion, metadata: { title, createdAt, lastEditedAt }, content };
  return JSON.stringify(file, (key, value) => (key === "id" ? undefined : value), 2);
}
