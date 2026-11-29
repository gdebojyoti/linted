import { formatCount } from "@/lib/format/count";
import { isContactShown, renderableView } from "./renderable-view";
import type { Resume, Section } from "./types";

/**
 * How much of a Resume will be shown, for the Library: "4 of 6 sections"
 * counts the Sections the Theme will draw (Enabled and not Empty) out of all
 * of them.
 */
export function sectionSummary(resume: Resume): string {
  const shown = renderableView(resume).sections.length;
  return `${shown} of ${resume.content.sections.length} sections`;
}

/**
 * A Section's count on its chip in the Content pane: "2" for its Entries, or
 * for the Header "4 of 5", the contact items that will be shown (Enabled and
 * not Empty) out of all of them, like sectionSummary does for Sections. It
 * counts them as if the Header itself were Enabled: disabling the Header
 * doesn't change its items' own state.
 */
export function entryCount(section: Section): string {
  const entries = section.entries.length;
  if (section.type !== "header") return String(entries);
  return `${section.entries.filter(isContactShown).length} of ${entries}`;
}

/**
 * The line under a Section's title in the Content pane: "2 entries", the
 * Header's "4 of 5 entries" (counted as entryCount does), or "No entries
 * added yet" when it has none.
 */
export function entrySummary(section: Section): string {
  const entries = section.entries.length;
  if (entries === 0) return "No entries added yet";
  return section.type === "header"
    ? `${entryCount(section)} ${entries === 1 ? "entry" : "entries"}`
    : formatCount(entries, "entry", "entries");
}
