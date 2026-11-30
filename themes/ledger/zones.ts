/** The Zones Ledger draws: `header` across the page, then the sidebar (`aside-left`) beside `main`. */
export const LEDGER_ZONES = ["header", "aside-left", "main"] as const;

export type LedgerZone = (typeof LEDGER_ZONES)[number];
