import type { MoveDirection } from "@/lib/resume/layout";
import { MoveButton } from "./move-button";

/** A row's up and down arrows, for moving it without dragging. */
export function MoveArrows({
  name,
  canMove,
  onMove,
}: {
  name: string;
  canMove: (direction: MoveDirection) => boolean;
  onMove: (direction: MoveDirection) => void;
}) {
  return (
    <div className="relative flex shrink-0 gap-px">
      <MoveButton direction="up" name={name} enabled={canMove("up")} onMove={onMove} />
      <MoveButton direction="down" name={name} enabled={canMove("down")} onMove={onMove} />
    </div>
  );
}
