/** The Zones Classic draws, top to bottom. */
export const CLASSIC_ZONES = ["header", "main"] as const;

export type ClassicZone = (typeof CLASSIC_ZONES)[number];
