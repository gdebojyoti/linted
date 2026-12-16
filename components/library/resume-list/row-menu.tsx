import { Copy, Download, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreIcon } from "./more-icon";

/** Menu items as in the Library design, with the app's grey highlight rather than shadcn's accent. */
const ITEM = "h-8.5 gap-2 rounded-[5px] px-2.5 text-[13px] text-ink focus:bg-subtle focus:text-ink [&_svg]:size-3.5";

/**
 * A Resume row's "…" menu: Export PDF, Rename, Duplicate and, after a
 * divider, Download JSON and Delete in red. Each action that opens a dialog
 * gets the "…" button, so focus can return to it when the dialog closes.
 */
export function RowMenu({
  title,
  exporting,
  canExport,
  onExportPdf,
  onRename,
  onDuplicate,
  onDownloadJson,
  onDelete,
}: {
  title: string;
  /** A PDF is being built; the "…" button shows a spinner, and Export PDF says so. */
  exporting: boolean;
  /** False while exporting, and when there's nothing to export. */
  canExport: boolean;
  onExportPdf: () => void;
  onRename: (opener: HTMLElement) => void;
  onDuplicate: (opener: HTMLElement) => void;
  onDownloadJson: () => void;
  onDelete: (opener: HTMLElement) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const trigger = () => triggerRef.current!;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button ref={triggerRef} variant="ghost" size="icon" aria-label={`More actions for ${title}`} aria-busy={exporting}>
            <MoreIcon busy={exporting} />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        className="w-50 rounded-lg p-1 shadow-[0_8px_24px_rgb(0_0_0/0.12)] ring-1 ring-line-input"
      >
        <DropdownMenuItem className={ITEM} disabled={!canExport} onClick={onExportPdf}>
          <Download aria-hidden="true" />
          {exporting ? "Exporting…" : "Export PDF"}
        </DropdownMenuItem>
        <DropdownMenuItem className={ITEM} onClick={() => onRename(trigger())}>
          <Pencil aria-hidden="true" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem className={ITEM} onClick={() => onDuplicate(trigger())}>
          <Copy aria-hidden="true" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-line-soft" />
        <DropdownMenuItem className={ITEM} onClick={onDownloadJson}>
          <Download aria-hidden="true" />
          Download JSON
        </DropdownMenuItem>
        <DropdownMenuItem className={cn(ITEM, "text-danger focus:text-danger")} onClick={() => onDelete(trigger())}>
          <Trash2 aria-hidden="true" />
          Delete resume
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
