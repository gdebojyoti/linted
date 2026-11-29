import { formatCount } from "@/lib/format/count";
import { renderableView, shownEntryCount } from "./renderable-view";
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
 * The line under a Section's title in the Content pane. It counts the
 * Entries (for the Header, its contact items) that will be shown, Enabled
 * and not Empty, out of all of them: "2 of 4 entries", or "4 entries" when
 * every one will be shown, or "No entries added yet" when it has none. It
 * counts them as if the Section itself were Enabled: disabling a Section
 * doesn't change its Entries' own state.
 */
export function entrySummary(section: Section): string {
  const entries = section.entries.length;
  if (entries === 0) return "No entries added yet";
  const all = formatCount(entries, "entry", "entries");
  const shown = shownEntryCount(section);
  return shown === entries ? all : `${shown} of ${all}`;
}
