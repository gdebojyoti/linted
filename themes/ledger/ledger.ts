import { LEDGER_THEME_ID } from "@/lib/resume/types";
import type { Theme } from "@/themes/theme";
import { LEDGER_LAYOUT } from "./default-layout";
import { LEDGER_DEFAULT_OPTIONS } from "./default-options";
import { LedgerDocument } from "./pdf/ledger-document";

/** The two-column Theme: the Header on top, then a sidebar beside the main column (#105). */
export const ledger: Theme = {
  id: LEDGER_THEME_ID,
  ...LEDGER_LAYOUT,
  defaultOptions: LEDGER_DEFAULT_OPTIONS,
  Document: LedgerDocument,
};
