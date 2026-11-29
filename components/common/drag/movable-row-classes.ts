// Classes shared by the rows that can be moved (Entries, Bullets) and their
// lists, so they drag and drop alike.

/**
 * A list of movable rows. The list also sets `--row-gap`, the space between
 * rows, e.g. `[--row-gap:8px]`; it's `isolate` so each row's drop layer
 * (below) sits behind the rows but above whatever is under the list.
 */
export const movableListClass = "isolate flex flex-col gap-(--row-gap)";

/**
 * A movable row: faded while dragged, with a `before:` drop layer behind it.
 * The caller sets how far the layer reaches: across the row, and into the
 * gap either side (half of `--row-gap`, plus any border), so no drop between
 * rows is lost.
 */
export function movableRowClass(faded: boolean): string {
  return `relative before:absolute before:-z-10 ${faded ? "opacity-40" : ""}`;
}
