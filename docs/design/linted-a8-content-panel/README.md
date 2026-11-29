# Linted — A8: Content panel with Sections as tabs on top (design reference)

Exported from the "Content Panel - Selections" section of the Linted design canvas. This is the chosen direction for the editor's **Content** tab. It replaces the accordion of Section cards in the earlier `linted-editor-tabs-design` export.

These are design specs, not production code. Build from them; don't import them.

| File | What it is |
|---|---|
| `DeclutterA8.dc.html` | Board "A8 — Content panel: Sections as tabs on top", 1440 × 1190. It has the top bar and the left Content panel. The preview area is an empty grey placeholder (the preview is unchanged from the previous export). |

## Reading the file

- Markup is plain HTML with inline styles inside `<x-dc>`.
- `{{name}}` holes are values computed in `renderVals()` at the bottom of the file.
- `<sc-if value>` = conditional render.
- The checkboxes are live: unticking a parent greys out everything nested under it.
- Sample content (Asha Rao, Parcelwise, Kitefin) is placeholder data.

## Layout

1. **Top bar (56px)**, the same as the editor tabs export:
   - Left: logo · breadcrumb "Resumes / Resume Title" with a rename button.
   - Centre: the Content · Layout · Theme segmented control.
   - Right: Duplicate (secondary) and Export PDF (primary). There is no "Saved" status.
2. **Left pane (640px, white, right border):**
   1. **Section chips (T3).** One rounded chip per Section, with its Entry count in mono: Header 4 of 5 · Summary 1 · Experience 2 · Projects 0 · Skills 3 · Education 1 · Talks 1, then a dashed "+ Add" chip that adds a custom Section.
      - The selected chip has a Pine border, a `#E8F3ED` fill and weight 600.
      - A Disabled Section's chip text is faint (`#8F8F88`).
      - Chips wrap onto a second line instead of scrolling. Use `role="tablist"` / `role="tab"`, with arrow-key navigation.
   2. **Section heading (H2)** for the selected Section:
      - Title (18 / 600), rename pencil, and "2 entries" in mono below it.
      - A **"Show on resume" switch** on the right. Turning it off greys the title and adds "Hidden from your resume" after the count.
      - The Header Section has no pencil.
   3. **The selected Section's content.** Only one Section shows at a time. Here it's Experience with multiple **Positions per Entry**:
      - **Entry row (collapsed):** handle · checkbox · Company (600) + latest Role (muted) + "+N" · Current tag or dates (mono) · delete · expand.
      - **Entry body:** Company + Location, then "Positions · newest first", then "Add position".
      - **Position card** (`#FCFCFA`): checkbox · Role · Current tag or dates · delete · expand. Expanded, it shows Role, Start, End (disabled while Current), "I currently work here" and Bullets.
      - **Bullets:** handle · checkbox · single-line Markdown input · indent/outdent · delete. Two levels of nesting. The Markdown hint shows top-right.
      - "Add bullet", "Add entry" and "Add position" are small outlined buttons.
3. **Right:** the preview area. It's an empty `#EDEDE9` placeholder on this board. Build the preview as in the previous export.

## Rules

- **Switch vs checkbox:** a switch for showing or hiding a whole Section (it applies straight away). Checkboxes for everything nested: Entries, Positions, Bullets and contact fields.
- **Save Positions in display order:**
  - Sort Positions newest first **when saving** (on add, and whenever dates change), not only when rendering.
  - That way, adding manual drag-reordering later won't change existing resumes.
  - If manual order is added later, use an optional per-Entry `positionsOrder: "auto" | "manual"` flag, where a missing flag means `"auto"`.
- **Entry date range** comes from its Positions. **Location** belongs to the Entry (the company).
- **One Position** = the plain form (Company, Role, Location, dates, Bullets) plus "Add position".

## Sizes: use the style guide values

The board was drawn before the style guide existed, so a few sizes differ from it. Build with the **style guide** value:

| Element | On the board | Build with |
|---|---|---|
| Section chips | 30px tall, radius 15 | 28px tall, fully rounded |
| Entry rows | 46px | 48px |
| Position rows | 44px | 40px |
| Add bullet / entry / position / link buttons | 32px | 28px (sm) |
| Row icon buttons (delete, expand, indent) | 32px | 28px (sm) |
| Top-bar buttons | 34px, radius 7 | 36px, radius 8 (md) |
| Text inputs | 36px, radius 6 | unchanged |

**Button scale:** sm 28 / md 36 / lg 48px (44px icon buttons on mobile).

## Colours and type used

- **Greys:**
  - Backgrounds: app `#F6F6F3` · surface `#FFFFFF` · subtle `#F2F2EE` · raised `#FCFCFA` · segment track `#EFEFEB`.
  - Lines: `#E3E3DE` · soft `#EFEFEA` · input `#D9D9D3` · dashed `#C9C9C2`.
- **Text:** `#1A1A18` · body `#45453F` · muted `#5F5F58` · meta `#6B6B64` · faint `#8F8F88` · drag handle `#A3A39C`.
- **Accent (Pine):** `#17784A` · strong `#0F5E39` · tint `#E8F3ED`.
- **Danger:** `#B42318`.
- **Fonts:** Geist (UI) and Geist Mono (counts, dates, tags, hints).
- **Type scale:** 18 title · 15 section · 14 body · 13 UI · 12.5 label · 12 mono meta · 11 mono tag.

Vocabulary follows `CONTEXT.md` (Section, Entry, Position, Bullet, Current, Enabled). "Position" is new: add it to `CONTEXT.md`.
