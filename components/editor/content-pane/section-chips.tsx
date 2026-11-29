import { Plus } from "lucide-react";
import type { Ref } from "react";
import type { Section } from "@/lib/resume/types";
import { Button } from "@/components/ui/button";
import { TabsList } from "@/components/ui/tabs";
import { SectionChip } from "./section-chip";

/**
 * The row of Section chips at the top of the Content pane, the tabs that
 * pick which Section shows below. Arrow keys, Home and End move between
 * them. They wrap onto more lines rather than scroll, and "Add" (a Custom
 * Section) follows the last one. It isn't a tab, so it sits after the tab
 * list; both flow inline, so it wraps with the chips.
 */
export function SectionChips({
  sections,
  selectedId,
  headerChipRef,
  onAdd,
}: {
  sections: Section[];
  selectedId: string;
  /** The Header's chip, which gets focus after a Custom Section is deleted. */
  headerChipRef: Ref<HTMLButtonElement>;
  onAdd: () => void;
}) {
  return (
    // Each chip has 6px below it, so the bottom padding is 6px short of the top's 12px.
    <div className="shrink-0 border-b border-line px-4 pt-3 pb-1.5 leading-none">
      <TabsList
        aria-label="Sections"
        className="inline rounded-none bg-transparent p-0 group-data-horizontal/tabs:h-auto"
      >
        {sections.map((section) => (
          <SectionChip
            key={section.id}
            ref={section.type === "header" ? headerChipRef : undefined}
            section={section}
            selected={section.id === selectedId}
          />
        ))}
      </TabsList>
      <Button
        variant="outline"
        size="sm"
        onClick={onAdd}
        aria-label="Add custom section"
        className="mb-1.5 h-7 rounded-full border-dashed border-line-input bg-transparent px-2.5 align-top text-[12.5px] text-ink-muted"
      >
        <Plus aria-hidden="true" className="size-3" />
        Add
      </Button>
    </div>
  );
}
