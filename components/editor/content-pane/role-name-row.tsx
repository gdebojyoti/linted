import type { KeyboardEvent } from "react";
import { INPUT_CLASS } from "@/components/common/input-class";
import { RadioGroupItem } from "@/components/ui/radio-group";
import type { RoleName } from "@/lib/resume/types";
import { DeleteEntryButton } from "./delete-entry-button";

const CARET_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];

/** Keeps the keys that move the caret in the field: the radio group around it would move focus to a radio button. */
function keepCaretKeys(event: KeyboardEvent) {
  if (CARET_KEYS.includes(event.key)) event.stopPropagation();
}

/**
 * One of a Position's role names, when it has two or more: a radio button
 * that shows it on the resume, its text, and a delete button. It goes inside
 * a RadioGroup whose value is the selected role name's id.
 */
export function RoleNameRow({
  roleName,
  number,
  onTextChange,
  onDelete,
  autoFocus,
}: {
  roleName: RoleName;
  /** Its place in the list, from 1, which names it for screen readers while it's blank. */
  number: number;
  onTextChange: (text: string) => void;
  onDelete: () => void;
  autoFocus?: boolean;
}) {
  const name = roleName.text.trim() || `role name ${number}`;

  return (
    <div className="flex items-center gap-2">
      <RadioGroupItem value={roleName.id} aria-label={`Show ${name}`} />
      <input
        aria-label={`Role name ${number}`}
        value={roleName.text}
        onChange={(event) => onTextChange(event.target.value)}
        onKeyDown={keepCaretKeys}
        placeholder="e.g. Backend Engineer"
        autoFocus={autoFocus}
        className={`${INPUT_CLASS} min-w-0`}
      />
      <DeleteEntryButton label={`Delete ${name}`} onClick={onDelete} />
    </div>
  );
}
