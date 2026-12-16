import { editPosition, editSections, type EditOptions } from "./edit-sections";
import type { AddOptions } from "./entries";
import type { Position, Resume, RoleName } from "./types";

// Role name operations: the names a Position's role can go by. A Position
// always has at least one, and exactly one of them is selected.

/** The role names of a Position that goes by just one. Its id comes from the Position's. */
export function onlyRoleName(positionId: string, text: string): RoleName[] {
  return [{ id: `${positionId}-role-1`, text, selected: true }];
}

/** A Position's role as it's shown: its selected role name, as typed. */
export function positionRole(position: Position): string {
  return position.roleNames.find((r) => r.selected)?.text ?? "";
}

/** The Resume with an Empty role name added at the bottom of the Position's. It isn't selected. */
export function addRoleName(
  resume: Resume,
  positionId: string,
  { newId = () => crypto.randomUUID(), ...options }: AddOptions = {},
): Resume {
  return editRoleNames(
    resume,
    positionId,
    (roleNames) => [...roleNames, { id: newId(), text: "", selected: false }],
    options,
  );
}

/** The Resume with a role name's text changed, stored exactly as typed. */
export function updateRoleName(
  resume: Resume,
  positionId: string,
  roleNameId: string,
  text: string,
  options: EditOptions = {},
): Resume {
  return editRoleNames(
    resume,
    positionId,
    (roleNames) =>
      has(roleNames, roleNameId) ? roleNames.map((r) => (r.id === roleNameId ? { ...r, text } : r)) : roleNames,
    options,
  );
}

/** The Resume with this role name selected, and the Position's others not. */
export function selectRoleName(
  resume: Resume,
  positionId: string,
  roleNameId: string,
  options: EditOptions = {},
): Resume {
  return editRoleNames(
    resume,
    positionId,
    (roleNames) => (has(roleNames, roleNameId) ? withSelected(roleNames, roleNameId) : roleNames),
    options,
  );
}

/**
 * The Resume without the role name. Deleting the selected one selects the one
 * above it, or the new first one when it was at the top. A Position's last
 * role name can't be deleted: the given Resume comes back unchanged.
 */
export function deleteRoleName(
  resume: Resume,
  positionId: string,
  roleNameId: string,
  options: EditOptions = {},
): Resume {
  return editRoleNames(
    resume,
    positionId,
    (roleNames) => {
      const index = roleNames.findIndex((r) => r.id === roleNameId);
      if (index === -1 || roleNames.length === 1) return roleNames;
      const left = roleNames.filter((r) => r.id !== roleNameId);
      return roleNames[index].selected ? withSelected(left, left[Math.max(index - 1, 0)].id) : left;
    },
    options,
  );
}

function has(roleNames: RoleName[], id: string): boolean {
  return roleNames.some((r) => r.id === id);
}

function withSelected(roleNames: RoleName[], id: string): RoleName[] {
  return roleNames.map((r) => ({ ...r, selected: r.id === id }));
}

/** `edit` returns the same list when there's nothing to change, and then the given Resume comes back. */
function editRoleNames(
  resume: Resume,
  positionId: string,
  edit: (roleNames: RoleName[]) => RoleName[],
  options: EditOptions,
): Resume {
  return editSections(
    resume,
    (section) => {
      if (section.type !== "experience") return section;
      const position = section.entries.flatMap((e) => e.positions).find((p) => p.id === positionId);
      if (!position) return section;
      const roleNames = edit(position.roleNames);
      return roleNames === position.roleNames ? section : editPosition(section, positionId, (p) => ({ ...p, roleNames }));
    },
    options,
  );
}
