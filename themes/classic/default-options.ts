import type { ResolvedThemeOptions } from "@/lib/resume/theme-options";

/** Classic's Theme Options when none are picked (#89): Pine, Serif (Source Serif 4), Comfortable and its own page margins, its look before Theme Options. */
export const CLASSIC_DEFAULT_OPTIONS: ResolvedThemeOptions = {
  accent: "pine",
  typeface: "serif",
  density: "comfortable",
  outerMargins: 1,
};
