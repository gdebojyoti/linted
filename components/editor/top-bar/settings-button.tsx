import { Settings } from "lucide-react";
import { SettingsDialogContent } from "@/components/editor/settings/settings-dialog-content";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

/**
 * The gear in the editor's top bar, which opens the Settings dialog. The
 * dialog gives focus back to it when it closes.
 */
export function SettingsButton({ disabled }: { disabled: boolean }) {
  return (
    <Dialog>
      <DialogTrigger
        disabled={disabled}
        render={<Button variant="ghost" size="icon-lg" aria-label="Settings" className="text-[#45453f]" />}
      >
        <Settings aria-hidden="true" />
      </DialogTrigger>
      <SettingsDialogContent />
    </Dialog>
  );
}
