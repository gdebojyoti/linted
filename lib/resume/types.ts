// The shape of a stored Resume. Terms follow CONTEXT.md.
// Everything here is JSON-serialisable: timestamps are ISO strings and
// Empty values are "" or null rather than missing keys.

/** Bump when the stored shape changes, and add a migration (ADR 0002). */
export const SCHEMA_VERSION = 1;

export const DEFAULT_RESUME_TITLE = "Untitled Resume";

/** A new Custom Section's title, until the user renames it. */
export const DEFAULT_CUSTOM_SECTION_TITLE = "Untitled Section";

/** Classic: the Theme of every new Resume, and the one an unknown Theme id falls back to. */
export const DEFAULT_THEME_ID = "classic";

/** The two-column Theme (#105), picked in the Theme tab (#107). */
export const LEDGER_THEME_ID = "ledger";

export type Resume = {
  schemaVersion: typeof SCHEMA_VERSION;
  metadata: Metadata;
  themeSettings: ThemeSettings;
  content: Content;
};

export type Metadata = {
  id: string;
  /** Resume Title: non-empty, need not be unique. */
  title: string;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  lastEditedAt: string;
};

export type ThemeSettings = {
  themeId: string;
  /** null = the Theme's default Layout. Reset to null when the Theme changes. */
  layout: Layout | null;
  options: ThemeOptions;
};

export const ACCENT_IDS = ["pine", "cobalt", "ink", "rust", "plum", "teal", "wine", "slate", "ochre"] as const;
export type AccentId = (typeof ACCENT_IDS)[number];

export const TYPEFACE_IDS = ["serif", "sans"] as const;
export type TypefaceId = (typeof TYPEFACE_IDS)[number];

export const DENSITY_IDS = ["comfortable", "compact"] as const;
export type DensityId = (typeof DENSITY_IDS)[number];

/**
 * The Outer margins Theme Option's choices, Narrow to Wide: the share of the
 * Theme's own page margins to draw all four with. 1 is the Theme's own.
 */
export const OUTER_MARGIN_SCALES = [0.25, 0.4, 0.55, 0.7, 0.85, 1, 1.15] as const;
export type OuterMarginScale = (typeof OUTER_MARGIN_SCALES)[number];

/**
 * The Theme Options picked for this Resume (#89): accent, typeface and density
 * stored by name, Outer margins by its share. null = the Theme's default, and
 * all of them go back to null when the Theme changes. A value the app doesn't
 * know (hand-edited or future data), or a missing one (a Resume saved before
 * that option existed), also means the default.
 */
export type ThemeOptions = {
  accent: AccentId | null;
  typeface: TypefaceId | null;
  density: DensityId | null;
  outerMargins: OuterMarginScale | null;
};

export type ThemeOption = keyof ThemeOptions;

/** No Theme Option picked: every one is the Theme's default. */
export const NO_THEME_OPTIONS_PICKED: ThemeOptions = { accent: null, typeface: null, density: null, outerMargins: null };

/** Every Zone a Theme may define. Each Theme uses some of them. */
export const ZONES = ["header", "aside-left", "main", "aside-right", "footer"] as const;

export type Zone = (typeof ZONES)[number];

/**
 * For each Zone, the ids of its Sections in order (ADR 0005). Not a source of
 * truth for Content: unknown ids are ignored, and Sections missing from it go
 * where the Theme's default Layout puts their type.
 */
export type Layout = Partial<Record<Zone, string[]>>;

export type Content = {
  /** Order is the editor's only; placement on the page is the Layout's (ADR 0005). */
  sections: Section[];
};

// Dates

/** A year, optionally narrowed to a month (1-12) and then a day (1-31). */
export type ResumeDate =
  | { year: number; month: null; day: null }
  | { year: number; month: number; day: number | null };

/**
 * Start and end of an Entry. A Current Entry has no end date, so the two
 * can never contradict each other.
 */
export type DateRange = { start: ResumeDate | null } & (
  | { current: true; end: null }
  | { current: false; end: ResumeDate | null }
);

// Items that can be Enabled or Disabled

type Enableable = {
  id: string;
  enabled: boolean;
};

/**
 * A point of Prose. Bullets go two levels deep: a child Bullet has no
 * children of its own (enforced by the Resume module).
 */
export type Bullet = Enableable & {
  /** Prose, stored as Markdown source (ADR 0004). */
  text: string;
  children: Bullet[];
};

// Entries, per Section type

/** The contact items every Header has exactly one of. Links are the only ones added and deleted. */
export const FIXED_CONTACT_KINDS = ["email", "phone", "location"] as const;

export type FixedContactKind = (typeof FIXED_CONTACT_KINDS)[number];

export type ContactKind = FixedContactKind | "link";

export type ContactEntry = FixedContactEntry | LinkEntry;

export type FixedContactEntry = Enableable & { kind: FixedContactKind; value: string };

export type LinkEntry = Enableable & { kind: "link"; label: string; value: string };

export type SummaryEntry = Enableable & {
  /** Prose, stored as Markdown source (ADR 0004). */
  text: string;
};

/**
 * A company: where the user worked. Each role they held there is a Position,
 * so a promotion doesn't repeat the company. The Entry's own dates are
 * worked out from its Positions (positionsDateRange), never stored.
 */
export type ExperienceEntry = Enableable & {
  company: string;
  location: string;
  /**
   * At least one, in the order the user sees them. Never sorted on its own:
   * only "Sort by date" (sortPositions) reorders them.
   */
  positions: Position[];
};

/** One role at an Experience Entry's company. */
export type Position = Enableable & {
  /** At least one, exactly one of them selected: the role as it's shown (positionRole). */
  roleNames: RoleName[];
  dates: DateRange;
  bullets: Bullet[];
};

/** One of the names a Position's role can go by, e.g. "Senior Software Engineer". */
export type RoleName = {
  id: string;
  text: string;
  selected: boolean;
};

export type ProjectEntry = Enableable & {
  name: string;
  /** What the link reads as, e.g. "Live demo" or "ledgerly.example.com". */
  linkLabel: string;
  /** Empty unless it starts with http://, https:// or mailto: (the link rule). */
  link: string;
  techStack: string;
  dates: DateRange;
  bullets: Bullet[];
};

/** Enabled or Disabled as a whole: its Skills are one line of text, e.g. "Go, Python, SQL". */
export type SkillsEntry = Enableable & {
  label: string;
  skills: string;
};

export type EducationEntry = Enableable & {
  institution: string;
  /** e.g. "BSc"; what it's in goes in fieldOfStudy. */
  degree: string;
  /** e.g. "Computer Science". */
  fieldOfStudy: string;
  location: string;
  dates: DateRange;
  /** GPA or results. */
  results: string;
  bullets: Bullet[];
};

export type CustomEntry = Enableable & {
  title: string;
  subtitle: string;
  dates: DateRange;
  bullets: Bullet[];
};

// Sections

type SectionOf<Type extends string, E> = Enableable & {
  type: Type;
  title: string;
  entries: E[];
};

/** Exactly one per Resume, Pinned first in its Zone, with a fixed title. */
export type HeaderSection = SectionOf<"header", ContactEntry> & {
  title: "Header";
  pinned: true;
  name: string;
  headline: string;
};

export type SummarySection = SectionOf<"summary", SummaryEntry>;
export type ExperienceSection = SectionOf<"experience", ExperienceEntry>;
export type ProjectsSection = SectionOf<"projects", ProjectEntry>;
export type SkillsSection = SectionOf<"skills", SkillsEntry>;
export type EducationSection = SectionOf<"education", EducationEntry>;
export type CustomSection = SectionOf<"custom", CustomEntry>;

export type Section =
  | HeaderSection
  | SummarySection
  | ExperienceSection
  | ProjectsSection
  | SkillsSection
  | EducationSection
  | CustomSection;

export type SectionType = Section["type"];

/** An Entry of any Section type. */
export type Entry = Section["entries"][number];

/** A change to a Resume, made with a Resume module function. */
export type ResumeEdit = (resume: Resume) => Resume;
