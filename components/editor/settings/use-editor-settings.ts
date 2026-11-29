import { useSyncExternalStore } from "react";
import {
  DEFAULT_EDITOR_SETTINGS,
  EDITOR_SETTINGS_KEY,
  localStorageEditorSettingsStore,
  type EditorSettings,
} from "@/lib/storage/editor-settings-store";

const store = localStorageEditorSettingsStore();

/** The settings as last read or changed; read from storage on first use. */
let current: EditorSettings | null = null;
const listeners = new Set<() => void>();

function snapshot(): EditorSettings {
  current ??= store.read();
  return current;
}

function notify() {
  for (const listener of listeners) listener();
}

/** Another tab changed the settings. */
function handleStorage(event: StorageEvent) {
  if (event.key !== EDITOR_SETTINGS_KEY && event.key !== null) return;
  current = store.read();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

/**
 * Changes the settings, at once for every part of the editor that reads
 * them, and saves them. A failed save still changes them for this visit.
 */
export function changeEditorSettings(change: Partial<EditorSettings>) {
  current = { ...snapshot(), ...change };
  try {
    store.write(current);
  } catch (error) {
    console.error("Saving the editor settings failed", error);
  }
  notify();
}

/**
 * The Editor Settings, kept in this browser for every Resume. On the server,
 * and while hydrating, they're the defaults.
 */
export function useEditorSettings(): EditorSettings {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_EDITOR_SETTINGS);
}
