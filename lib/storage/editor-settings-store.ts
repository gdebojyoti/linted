/**
 * How the editor behaves, the same for every Resume in this browser. Not
 * part of any Resume, so it isn't exported, duplicated or versioned with one.
 */
export type EditorSettings = {
  /**
   * Sections, Entries and Bullets are moved with arrow buttons, always
   * visible, and can't be dragged. Off, they're dragged by their grips and
   * have no arrows.
   */
  arrowButtons: boolean;
};

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = { arrowButtons: false };

/** The key the settings are kept under. */
export const EDITOR_SETTINGS_KEY = "linted:settings";

/** The parts of the browser's Storage this store uses. */
type StringStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Keeps the Editor Settings as JSON under one localStorage key, the one
 * other file allowed to touch localStorage (ADR 0008). Unlike Resumes,
 * reading is synchronous, as the editor draws its rows from the settings.
 *
 * Nothing saved, a value that isn't the settings, or a missing or blocked
 * localStorage, all read as the defaults; a setting that's missing or of
 * the wrong type reads as its default. A failed write throws.
 */
export function localStorageEditorSettingsStore(injected?: StringStorage) {
  function storage() {
    return injected ?? window.localStorage;
  }

  return {
    read(): EditorSettings {
      let saved: unknown;
      try {
        saved = JSON.parse(storage().getItem(EDITOR_SETTINGS_KEY) ?? "null");
      } catch {
        return DEFAULT_EDITOR_SETTINGS;
      }
      if (typeof saved !== "object" || saved === null) return DEFAULT_EDITOR_SETTINGS;
      const { arrowButtons } = saved as Partial<Record<keyof EditorSettings, unknown>>;
      return {
        arrowButtons: typeof arrowButtons === "boolean" ? arrowButtons : DEFAULT_EDITOR_SETTINGS.arrowButtons,
      };
    },

    write(settings: EditorSettings): void {
      storage().setItem(EDITOR_SETTINGS_KEY, JSON.stringify(settings));
    },
  };
}
