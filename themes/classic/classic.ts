import { DEFAULT_THEME_ID } from "@/lib/resume/types";
import type { Theme } from "@/themes/theme";
import { CLASSIC_LAYOUT } from "./default-layout";
import { CLASSIC_DEFAULT_OPTIONS } from "./default-options";
import { ClassicDocument } from "./pdf/classic-document";

/** The v1 Theme: the Header on top and every other Section below it. */
export const classic: Theme = {
  id: DEFAULT_THEME_ID,
  ...CLASSIC_LAYOUT,
  defaultOptions: CLASSIC_DEFAULT_OPTIONS,
  Document: ClassicDocument,
};
