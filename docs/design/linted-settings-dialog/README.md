# Linted — Settings dialog (design reference)

Exported from the "Secondary screens" section of the Linted design canvas (board **"D — Settings dialog"**).

This is a design spec, not production code. Build from it; don't import it.

| File | What it is |
|---|---|
| `SettingsDialog.dc.html` | 1440 × 940 board: the editor top bar with the new Settings button, and the Settings dialog open. The left panel and preview are empty placeholders, unchanged from the editor. |

## Reading the file

- Markup is plain HTML with inline styles inside `<x-dc>`.
- `{{name}}` holes are values computed in `renderVals()` at the bottom of the file.
- The switch is live: click it to toggle.
- The top bar is copied from the Content tab. Only the gear button is new.

## Settings button (editor top bar only)

- **Icon:** gear (outline, 16px). Icon-only button placed just **left of Duplicate**.
- **Accessibility:** `aria-label="Settings"`, a "Settings" tooltip, `aria-haspopup="dialog"`, and `aria-expanded` while the dialog is open.
- **Open state:** `#F2F2EE` background.
- **Size:** 34px on the board, to line up with the other top-bar buttons. Build all top-bar buttons at **36px, radius 8**, per the style guide (button md).
- **Placement:** not on the Library screens.

## Dialog

- **Overlay:** `rgba(26, 26, 24, 0.38)`, dialog centred.
- **Box:** 460px wide, white, radius 12, shadow `0 24px 64px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.04)`. Use the same shell as the New resume dialog.
- **Header** (padding `20px 16px 0 24px`): "Settings" (18 / 600, −0.01em) and a close (×) icon button (32px).
- **Body** (padding `16px 24px 24px`, 8px gap):
  - **Group label:** "Editing" (12.5 / 500, `#5F5F58`). Future settings go under group labels like this.
  - **Setting row:** 12px vertical padding, with a 1px `#EFEFEA` line above and below.
    - Label: **"Reorder with arrow buttons"** (14 / 500, `#1A1A18`).
    - Description: **"Bullets and Sections get arrow buttons that are always visible, instead of drag handles."** (12.5px, line height 1.45, `#5F5F58`).
    - Switch on the right, 16px gap.
- **Footer** (padding `14px 24px`, top border `#EFEFEA`, background `#FAFAF8`, bottom radius 12): "Saved in this browser and used for all your resumes." (12.5px, `#5F5F58`). It has no buttons.

## Switch

- **Track:** 34 × 20, fully rounded. Off `#D9D9D3`, on `#17784A` (Pine).
- **Knob:** 16px white, 2px inset, shadow `0 1px 2px rgba(0,0,0,0.2)`.
- **Markup:** `<button role="switch" aria-checked>`, labelled by the setting label (`aria-labelledby`) and described by the description (`aria-describedby`).
- **Default:** **off**, so drag handles show.

## Behaviour

- **Applies straight away.** There's no Save or Cancel. Flipping the switch updates the editor behind the dialog immediately.
- **Closing:** close the dialog with ×, Esc or a click on the overlay.
- **Focus:** trap focus inside while open. On open, focus the first switch (or the dialog). On close, return focus to the gear button.
- **Storage:** save the setting **per browser** (localStorage), applying to **all** resumes. It's not part of a resume's data.

## What the setting does

| Switch | Bullets (Content tab) and Section chips (Layout tab) |
|---|---|
| Off (default) | Drag handles show. Arrow buttons appear on hover or keyboard focus, as today. |
| On | No drag handles. Arrow buttons are always visible. |

Arrow buttons are the existing move controls: up/down for Bullets; up/down/left/right between zones for Layout chips. Use the style guide size, sm 28px.

## Notes

- **Colour:** the app accent in the design is Pine `#17784A`. Production currently uses amethyst. Keep production's accent until you switch.
- **Vocabulary** follows `CONTEXT.md` (Bullet, Section).
