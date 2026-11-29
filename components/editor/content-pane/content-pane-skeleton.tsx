import { Skeleton } from "@/components/ui/skeleton";
import { LeftPane } from "@/components/editor/left-pane";

/** Chip widths for the six Default Sections every Resume has, then "Add custom section", so the chips look like them. */
const CHIP_WIDTHS = ["w-16", "w-18", "w-22", "w-19", "w-15", "w-21", "w-36"];

/**
 * The Content pane while the Resume is read: a row of chips shaped like the
 * real ones, and the selected Section's heading below them. Screen readers
 * hear "Loading resume…".
 */
export function ContentPaneSkeleton() {
  return (
    <LeftPane>
      <p role="status" className="sr-only">
        Loading resume…
      </p>
      <div aria-hidden="true" className="flex grow flex-col">
        <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-line px-4 py-3">
          {CHIP_WIDTHS.map((width, index) => (
            <Skeleton key={index} className={`h-7 rounded-full ${width}`} />
          ))}
        </div>
        <div className="mt-1 flex min-h-13 items-center gap-3 px-6 pt-2">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4.5 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
          <span className="grow" />
          <Skeleton className="h-5 w-32" />
        </div>
      </div>
    </LeftPane>
  );
}
