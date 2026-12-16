import { useId, useRef, useState } from "react";
import { TextField } from "@/components/common/text-field";
import { RadioGroup } from "@/components/ui/radio-group";
import { addRoleName, deleteRoleName, selectRoleName, updateRoleName } from "@/lib/resume/role-names";
import type { Position, ResumeEdit } from "@/lib/resume/types";
import { AddEntryButton } from "./add-entry-button";
import { RoleNameRow } from "./role-name-row";

/**
 * A Position's role: the names it can go by. With one, it's a plain "Role"
 * field. With more, they're a list with a radio button each, and only the
 * selected one is shown on the resume.
 *
 * Adding one puts it at the bottom with focus, without selecting it, so the
 * resume keeps its role while the new name is typed. After a delete, focus
 * moves to the add button.
 */
export function RoleNamesFields({
  position,
  autoFocus,
  onEdit,
}: {
  position: Position;
  /** Whether Role takes focus when it first appears, for a new Position. */
  autoFocus?: boolean;
  onEdit: (edit: ResumeEdit) => void;
}) {
  const labelId = useId();
  const [addedId, setAddedId] = useState<string | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const { id: positionId, roleNames } = position;

  function add() {
    const id = crypto.randomUUID();
    onEdit((r) => addRoleName(r, positionId, { newId: () => id }));
    setAddedId(id);
  }

  function remove(roleNameId: string) {
    onEdit((r) => deleteRoleName(r, positionId, roleNameId));
    addButtonRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-2">
      {roleNames.length === 1 ? (
        <TextField
          label="Role"
          placeholder="e.g. Backend Engineer"
          value={roleNames[0].text}
          onChange={(text) => onEdit((r) => updateRoleName(r, positionId, roleNames[0].id, text))}
          // Once names have been added, this field is back because of a delete, which puts focus on the add button.
          autoFocus={autoFocus && addedId === null}
        />
      ) : (
        <div className="flex flex-col gap-1.5">
          <span id={labelId} className="text-xs font-medium text-ink-muted">
            Role
          </span>
          <RadioGroup
            aria-labelledby={labelId}
            value={roleNames.find((r) => r.selected)?.id ?? null}
            onValueChange={(id: string | null) => id && onEdit((r) => selectRoleName(r, positionId, id))}
          >
            {roleNames.map((roleName, index) => (
              <RoleNameRow
                key={roleName.id}
                roleName={roleName}
                number={index + 1}
                onTextChange={(text) => onEdit((r) => updateRoleName(r, positionId, roleName.id, text))}
                onDelete={() => remove(roleName.id)}
                autoFocus={roleName.id === addedId}
              />
            ))}
          </RadioGroup>
        </div>
      )}
      <AddEntryButton ref={addButtonRef} onClick={add}>
        Add alternate role name
      </AddEntryButton>
    </div>
  );
}
