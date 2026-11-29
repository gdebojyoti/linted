# Editor Settings kept in localStorage, read synchronously

The editor has settings of its own, chosen in its Settings dialog (`docs/design/linted-settings-dialog/`), the first being "Reorder with arrow buttons". They belong to this browser, not to a Resume, so they aren't saved, exported or duplicated with one. They're kept as JSON under one localStorage key, `linted:settings`, by `lib/storage/editor-settings-store.ts`, the second file allowed to touch localStorage after the Resume store (ADR 0002).

They don't go through the Resume store, and its async interface. Every movable row in the editor is drawn from them (a grip, or arrows), so they're read synchronously on first use; waiting for a promise would draw every row one way and then the other. They're a few bytes, so localStorage's limits don't matter, and **they stay in localStorage when Resumes move to IndexedDB** (#121).

## Consequences

- The lint rule that keeps localStorage to one file (`eslint.config.mjs`) allows these two files. A third user of localStorage needs the same decision made again.
- A missing, blocked or unreadable value reads as the defaults. A failed save is logged, and the change still applies until the page is left.
