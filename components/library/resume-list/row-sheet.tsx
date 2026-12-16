import { Copy, Download, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { MoreIcon } from "./more-icon";

/** A row of the sheet, as in the mobile Library design. */
const ACTION =
  "flex h-13 w-full cursor-pointer items-center gap-3 px-4 text-left text-[15px] text-ink outline-none focus-visible:bg-subtle active:bg-subtle disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4.5 [&_svg]:shrink-0";

/**
 * On mobile, a Resume row's "…" button opens this sheet from the bottom of
 * the screen: the Resume Title and when it was edited, then Export PDF,
 * Rename, Duplicate and, after a divider, Download JSON and Delete in red, as
 * in the desktop menu. Every action closes the sheet. One that opens a dialog
 * passes the "…" button along, so focus can return to it when the dialog closes.
 * Tapping the scrim, swiping down, Esc or Cancel closes the sheet too.
 */
export function RowSheet({
  title,
  exporting,
  canExport,
  onExportPdf,
  edited,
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
  edited: string;
  onRename: (opener: HTMLElement) => void;
  onDuplicate: (opener: HTMLElement) => void;
  onDownloadJson: () => void;
  onDelete: (opener: HTMLElement) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  /** Set when an action opens a dialog, so the closing sheet leaves focus in that dialog. */
  const handedOff = useRef(false);

  function act(action: (opener: HTMLElement) => void) {
    handedOff.current = true;
    setOpen(false);
    action(triggerRef.current!);
  }

  /** Opens no dialog, so focus goes back to the "…" button as the sheet closes. */
  function download(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (next) handedOff.current = false;
        setOpen(next);
      }}
    >
      <DrawerTrigger
        render={
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon"
            aria-label={`More actions for ${title}`}
            aria-busy={exporting}
            // A 44px tap target, as in the design.
            className="size-11 text-ink-muted [&_svg]:size-4.5"
          >
            <MoreIcon busy={exporting} />
          </Button>
        }
      />
      <DrawerContent
        overlayClassName="bg-[rgb(26_26_24/0.38)] supports-backdrop-filter:backdrop-blur-none"
        className="bg-surface pt-2 pb-4 text-ink shadow-[0_-8px_30px_rgb(0_0_0/0.12)] data-[swipe-direction=down]:rounded-t-2xl data-[swipe-direction=down]:border-t-0"
        finalFocus={() => !handedOff.current}
      >
        <span aria-hidden="true" className="mb-2 h-1 w-9 shrink-0 self-center rounded-xs bg-line-input" />
        <div className="mb-2 flex flex-col gap-0.75 border-b border-line-soft px-4 pb-4">
          <DrawerTitle className="truncate text-[15px] font-semibold text-ink">{title}</DrawerTitle>
          <DrawerDescription className="text-[12.5px] text-ink-muted">{edited}</DrawerDescription>
        </div>
        <button type="button" className={ACTION} disabled={!canExport} onClick={() => download(onExportPdf)}>
          <Download aria-hidden="true" />
          {exporting ? "Exporting…" : "Export PDF"}
        </button>
        <button type="button" className={ACTION} onClick={() => act(onRename)}>
          <Pencil aria-hidden="true" />
          Rename
        </button>
        <button type="button" className={ACTION} onClick={() => act(onDuplicate)}>
          <Copy aria-hidden="true" />
          Duplicate
        </button>
        <div role="separator" className="my-2 h-px shrink-0 bg-line-soft" />
        <button type="button" className={ACTION} onClick={() => download(onDownloadJson)}>
          <Download aria-hidden="true" />
          Download JSON
        </button>
        <button type="button" className={cn(ACTION, "text-danger")} onClick={() => act(onDelete)}>
          <Trash2 aria-hidden="true" />
          Delete resume
        </button>
        <DrawerClose
          render={
            <Button
              variant="outline"
              size="xl"
              className="mx-4 mt-4 cursor-pointer border-line-input bg-surface text-ink hover:bg-subtle"
            >
              Cancel
            </Button>
          }
        />
      </DrawerContent>
    </Drawer>
  );
}
