import type { ThemeLayout } from "@/lib/resume/layout";
import type { SectionType } from "@/lib/resume/types";
import { LEDGER_ZONES, type LedgerZone } from "./zones";

/**
 * Typed to Ledger's own Zones, so a Section can't be sent to a Zone the page
 * never draws. As in the design (docs/design/NOTES.md, #105).
 */
export const LEDGER_DEFAULT_LAYOUT: Record<SectionType, LedgerZone> = {
  header: "header",
  summary: "header",
  skills: "aside-left",
  education: "aside-left",
  experience: "main",
  projects: "main",
  custom: "main",
};

/** What the Layout rules need to know about Ledger. */
export const LEDGER_LAYOUT: ThemeLayout = {
  zones: LEDGER_ZONES,
  defaultLayout: LEDGER_DEFAULT_LAYOUT,
  arrangement: { kind: "top-sidebar-main", top: "header", sidebar: "aside-left", main: "main" },
};
