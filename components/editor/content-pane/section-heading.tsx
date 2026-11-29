import { useRef } from "react";
import type { Section } from "@/lib/resume/types";
import { entrySummary } from "@/lib/resume/section-summary";
import { Badge } from "@/components/common/badge";
import { Switch } from "@/components/ui/switch";
import { DeleteEntryButton } from "./delete-entry-button";
import { SectionTitle } from "./section-title";

/**
 * The selected Section's heading, above its fields: its title, renamed from
 * a pencil next to it (except the Header's), how many Entries it has, and
 * its "Show on resume" switch, which Enables or Disables it at once. While
 * it's Disabled, the title is grey and "Hidden from your resume" follows the
 * count; its fields can still be edited. A Custom Section also has a
 * "Custom" Badge and a delete button, left of the switch.
 */
export function SectionHeading({
  section,
  onEnabledChange,
  onRename,
  onDelete,
  isNew = false,
}: {
  section: Section;
  onEnabledChange: (enabled: boolean) => void;
  /** Left out for the Header, which can't be renamed. */
  onRename?: (title: string) => void;
  /** Only for Custom Sections, the only ones that can be deleted. Gets the delete button, for focus after Cancel. */
  onDelete?: (opener: HTMLElement) => void;
  /** Just added: its title starts in the rename field. */
  isNew?: boolean;
}) {
  const deleteRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="mt-1 flex min-h-13 items-center gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <SectionTitle title={section.title} enabled={section.enabled} onRename={onRename} renaming={isNew} />
          {section.type === "custom" && <Badge>Custom</Badge>}
        </div>
        <div className="flex items-baseline gap-2 text-xs whitespace-nowrap text-ink-meta">
          <span>{entrySummary(section)}</span>
          {!section.enabled && <span>Hidden from your resume</span>}
        </div>
      </div>
      <span className="grow" />
      {onDelete && (
        <DeleteEntryButton ref={deleteRef} label={`Delete ${section.title}`} onClick={() => onDelete(deleteRef.current!)} />
      )}
      <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[13px] text-ink">
        Show on resume
        <Switch
          checked={section.enabled}
          onCheckedChange={(checked) => onEnabledChange(checked)}
          className="data-[size=default]:h-5 data-[size=default]:w-8.5 px-px"
        />
      </label>
    </div>
  );
}
