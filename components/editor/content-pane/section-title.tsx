import { Pencil } from "lucide-react";
import { useInlineRename } from "@/components/common/use-inline-rename";
import { Button } from "@/components/ui/button";

/**
 * The selected Section's title in its heading, grey while the Section is
 * Disabled. With `onRename`, a pencil button next to it renames it in place
 * (useInlineRename).
 */
export function SectionTitle({
  title,
  enabled,
  onRename,
  renaming = false,
}: {
  title: string;
  enabled: boolean;
  onRename?: (title: string) => void;
  /** Start in the rename field, as a newly added Section does. */
  renaming?: boolean;
}) {
  const { draft, start, buttonRef, inputProps } = useInlineRename(title, (title) => onRename?.(title), { renaming });

  if (draft !== null) {
    return (
      <input
        aria-label="Section title"
        {...inputProps}
        className="h-8 w-64 min-w-0 rounded-md border border-accent bg-surface px-2 text-lg font-semibold tracking-[-0.01em] text-ink ring-3 ring-accent-tint outline-none aria-invalid:border-danger"
      />
    );
  }

  return (
    <span className="flex min-w-0 items-center gap-1">
      <h2
        className={`truncate text-lg font-semibold tracking-[-0.01em] ${enabled ? "text-ink" : "text-ink-disabled"}`}
      >
        {title}
      </h2>
      {onRename && (
        <Button
          ref={buttonRef}
          variant="ghost"
          size="icon-sm"
          aria-label={`Rename ${title}`}
          onClick={start}
          className="text-ink-meta"
        >
          <Pencil aria-hidden="true" className="size-3.5" />
        </Button>
      )}
    </span>
  );
}
