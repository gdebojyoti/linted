import type { Ref } from "react";
import type { Section } from "@/lib/resume/types";
import { entryCount } from "@/lib/resume/section-summary";
import { TabsTrigger } from "@/components/ui/tabs";

/**
 * One Section's chip in the Content pane: a tab with its title and its
 * count (entryCount). The selected chip is outlined and tinted in the
 * accent. A Disabled Section's title is grey, selected or not; an Empty
 * Section's chip looks like any other.
 */
export function SectionChip({
  ref,
  section,
  selected,
}: {
  ref?: Ref<HTMLButtonElement>;
  section: Section;
  selected: boolean;
}) {
  const titleColour = section.enabled
    ? "text-ink hover:text-ink data-active:text-ink"
    : "text-ink-disabled hover:text-ink-disabled data-active:text-ink-disabled";

  return (
    <TabsTrigger
      ref={ref}
      value={section.id}
      className={`mr-1.5 mb-1.5 h-7 flex-none rounded-full border-line bg-surface px-2.5 align-top text-[12.5px] font-medium data-active:border-accent data-active:bg-accent-tint data-active:font-semibold group-data-[variant=default]/tabs-list:data-active:shadow-none ${titleColour}`}
    >
      {section.title}
      <span className={`text-[11px] ${selected ? "text-accent-strong" : "text-ink-meta"}`}>
        {entryCount(section)}
      </span>
    </TabsTrigger>
  );
}
