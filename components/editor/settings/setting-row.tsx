import { useId } from "react";
import { Switch } from "@/components/ui/switch";

/** One setting in the Settings dialog: its label and description, and its switch on the right. */
export function SettingRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className="flex items-center gap-4 border-y border-line-soft py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span id={labelId} className="text-sm font-medium text-ink">
          {label}
        </span>
        <span id={descriptionId} className="text-[12.5px] leading-[1.45] text-ink-muted">
          {description}
        </span>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value)}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        className="cursor-pointer px-px data-[size=default]:h-5 data-[size=default]:w-8.5"
      />
    </div>
  );
}
