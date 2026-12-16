import type { Resume } from "@/lib/resume/types";

/**
 * The text of the file "Download JSON" saves: the Resume Title and all of the
 * Content, including the Disabled and Empty parts Export leaves out, indented
 * so people can read it.
 *
 * Grouped like a Resume, so Theme Settings could be added beside the Content
 * later without moving anything. Ids are left out at every level: they mean
 * nothing outside this browser. So are the created and last-edited times.
 */
export function resumeJson({ schemaVersion, metadata, content }: Resume): string {
  const file = { schemaVersion, metadata: { title: metadata.title }, content };
  return JSON.stringify(file, (key, value) => (key === "id" ? undefined : value), 2);
}
