import type { ComponentProps } from "react";
import { DragGrip } from "@/components/common/drag/drag-grip";
import { DropMarker } from "@/components/common/drag/drop-marker";
import { MoveArrows } from "@/components/common/drag/move-arrows";
import { useReorderable } from "@/components/common/drag/use-reorderable";
import type { RowReorder } from "@/components/common/drag/row-reorder";
import { useEditorSettings } from "@/components/editor/settings/use-editor-settings";
import { EntryRow } from "./entry-row";
import { movableRowClass } from "@/components/common/drag/movable-row-classes";

/**
 * An EntryRow that can be moved within its Section (a Skills or Summary
 * Entry), one of two ways, as the Editor Settings say: dragged by its grip,
 * with a marker showing where it will land, or, with arrow buttons on, by
 * its arrows, and then it has no grip. The arrows sit before the row's
 * action.
 *
 * A row takes drops over its own half of the gap either side (see
 * movable-row-classes), so no drop between rows is lost.
 */
export function MovableEntryRow({
  reorder,
  action,
  ...props
}: { reorder: RowReorder } & Omit<ComponentProps<typeof EntryRow>, "ref" | "grip" | "className" | "overlay">) {
  const { arrowButtons } = useEditorSettings();
  const { ref, handleRef, dragging, dropSide } = useReorderable<HTMLLIElement>({
    ...reorder,
    draggable: !arrowButtons,
  });

  return (
    <EntryRow
      {...props}
      ref={ref}
      grip={!arrowButtons && <DragGrip ref={handleRef} />}
      className={`${movableRowClass(dragging)} before:inset-x-0 before:-inset-y-[calc(var(--row-gap)/2)]`}
      action={
        <>
          {arrowButtons && <MoveArrows name={props.name} canMove={reorder.canMove} onMove={reorder.onMove} />}
          {action}
        </>
      }
      overlay={dropSide && <DropMarker side={dropSide} outset="var(--row-gap) / 2 + 1px" />}
    />
  );
}
