import type { ThemeLayout } from "@/lib/resume/layout";
import type { SectionType } from "@/lib/resume/types";
import { CLASSIC_ZONES, type ClassicZone } from "./zones";

/** Typed to Classic's own Zones, so a Section can't be sent to a Zone the page never draws. */
export const CLASSIC_DEFAULT_LAYOUT: Record<SectionType, ClassicZone> = {
  header: "header",
  summary: "main",
  experience: "main",
  projects: "main",
  skills: "main",
  education: "main",
  custom: "main",
};

/** What the Layout rules need to know about Classic. */
export const CLASSIC_LAYOUT: ThemeLayout = {
  zones: CLASSIC_ZONES,
  defaultLayout: CLASSIC_DEFAULT_LAYOUT,
  arrangement: { kind: "one-column" },
};
