import type { ResolvedThemeOptions } from "@/lib/resume/theme-options";

/** Margin's Theme Options when none are picked: Pine, Serif (Source Serif 4), Comfortable and its own page margins, as in the design (#105). */
export const MARGIN_DEFAULT_OPTIONS: ResolvedThemeOptions = {
  accent: "pine",
  typeface: "serif",
  density: "comfortable",
  outerMargins: 1,
};
