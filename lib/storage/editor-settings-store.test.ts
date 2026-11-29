import { describe, expect, test } from "vitest";
import { DEFAULT_EDITOR_SETTINGS, EDITOR_SETTINGS_KEY, localStorageEditorSettingsStore } from "./editor-settings-store";
import { fakeStorage } from "./fake-storage";

describe("localStorageEditorSettingsStore", () => {
  test("reads the defaults when nothing is saved", () => {
    expect(localStorageEditorSettingsStore(fakeStorage()).read()).toEqual(DEFAULT_EDITOR_SETTINGS);
  });

  test("arrow buttons are off by default", () => {
    expect(DEFAULT_EDITOR_SETTINGS.arrowButtons).toBe(false);
  });

  test("reads back what it wrote, as JSON under one key", () => {
    const storage = fakeStorage();
    const store = localStorageEditorSettingsStore(storage);

    store.write({ arrowButtons: true });

    expect(store.read()).toEqual({ arrowButtons: true });
    expect(JSON.parse(storage.getItem(EDITOR_SETTINGS_KEY)!)).toEqual({ arrowButtons: true });
  });

  test.each([
    ["not JSON", "{"],
    ["not an object", "true"],
    ["null", "null"],
  ])("reads the defaults when the saved value is %s", (_, saved) => {
    const store = localStorageEditorSettingsStore(fakeStorage({ [EDITOR_SETTINGS_KEY]: saved }));
    expect(store.read()).toEqual(DEFAULT_EDITOR_SETTINGS);
  });

  test("a setting of the wrong type reads as its default", () => {
    const store = localStorageEditorSettingsStore(fakeStorage({ [EDITOR_SETTINGS_KEY]: '{"arrowButtons":"yes"}' }));
    expect(store.read()).toEqual(DEFAULT_EDITOR_SETTINGS);
  });

  test("reads the defaults without localStorage, and a write fails", () => {
    // Node has no window, as on the server or when a browser blocks storage.
    const store = localStorageEditorSettingsStore();
    expect(store.read()).toEqual(DEFAULT_EDITOR_SETTINGS);
    expect(() => store.write({ arrowButtons: true })).toThrow();
  });
});
