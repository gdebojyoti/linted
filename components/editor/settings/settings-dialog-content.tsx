import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SettingRow } from "./setting-row";
import { changeEditorSettings, useEditorSettings } from "./use-editor-settings";

/**
 * The Settings dialog: the Editor Settings, grouped under labels. Each
 * change applies at once and is saved, so there's no Save or Cancel. Esc,
 * the close button and a click outside close it.
 *
 * The close button comes after the settings in the page, so the first
 * switch is the first thing focused; it's placed in the header's corner.
 */
export function SettingsDialogContent() {
  const { arrowButtons } = useEditorSettings();

  return (
    <DialogContent
      showCloseButton={false}
      className="block w-115 max-w-[calc(100%-2rem)] gap-0 rounded-2xl p-0 text-ink shadow-dialog ring-0 sm:max-w-115"
    >
      <DialogTitle className="px-6 pt-5 text-lg leading-8 font-semibold tracking-[-0.01em]">Settings</DialogTitle>
      <div className="flex flex-col gap-2 px-6 pt-4 pb-6">
        <span className="text-[12.5px] font-medium text-ink-muted">Editing</span>
        <SettingRow
          label="Reorder with arrow buttons"
          description="Move Sections, Entries and Bullets with arrow buttons instead of dragging them."
          checked={arrowButtons}
          onCheckedChange={(checked) => changeEditorSettings({ arrowButtons: checked })}
        />
      </div>
      <p className="rounded-b-2xl border-t border-line-soft bg-surface-soft px-6 py-3.5 text-[12.5px] text-ink-muted">
        Saved in this browser and used for all your resumes.
      </p>
      <DialogClose render={<Button variant="ghost" size="icon" className="absolute top-5 right-4 size-8 text-ink-muted" />}>
        <X aria-hidden="true" />
        <span className="sr-only">Close settings</span>
      </DialogClose>
    </DialogContent>
  );
}
