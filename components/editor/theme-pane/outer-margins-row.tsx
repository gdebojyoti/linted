import { RotateCcw } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { OUTER_MARGIN_SCALES, type OuterMarginScale } from "@/lib/resume/types";

/**
 * The Outer margins slider: a dot per choice, Narrow at the left end and Wide
 * at the right (OUTER_MARGIN_SCALES). It never shows the margins' sizes. The
 * reset button is disabled while `canReset` is false, but stays focusable,
 * so focus isn't lost when a reset disables it.
 */
export function OuterMarginsRow({
  value,
  onChange,
  canReset,
  onReset,
}: {
  value: OuterMarginScale;
  onChange: (value: OuterMarginScale) => void;
  canReset: boolean;
  onReset: () => void;
}) {
  const labelId = useId();
  return (
    <div className="flex items-start gap-2 border-b border-line-soft py-2 last:border-b-0">
      <span id={labelId} className="flex h-10 w-35 shrink-0 items-center text-[13px] text-ink-muted">
        Outer margins
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 items-center">
          <Slider
            aria-labelledby={labelId}
            min={0}
            max={OUTER_MARGIN_SCALES.length - 1}
            step={1}
            showStops
            value={[OUTER_MARGIN_SCALES.indexOf(value)]}
            onValueChange={(stops) => {
              const stop = Array.isArray(stops) ? stops[0] : stops;
              const next = stop === undefined ? undefined : OUTER_MARGIN_SCALES[stop];
              if (next !== undefined) onChange(next);
            }}
          />
        </div>
        <div aria-hidden="true" className="flex justify-between text-[11.5px] text-ink-meta">
          <span>Narrow</span>
          <span>Wide</span>
        </div>
      </div>
      <div className="flex h-10 items-center">
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={!canReset}
          focusableWhenDisabled
          aria-label="Reset outer margins"
          onClick={onReset}
          className="text-ink data-disabled:cursor-default data-disabled:opacity-30 data-disabled:hover:bg-transparent"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
