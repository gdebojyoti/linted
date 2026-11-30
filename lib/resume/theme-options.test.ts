import { describe, expect, test } from "vitest";
import { sampleResume } from "./sample-resume";
import { setThemeOption, themeOptionsOf } from "./theme-options";
import type { Resume } from "./types";

const now = new Date("2026-11-12T12:00:00.000Z");

describe("setThemeOption", () => {
  test("picks a Theme Option, keeps the others and the Layout, and updates last-edited-at", () => {
    const edited = setThemeOption(sampleResume, "accent", "cobalt", { now });

    expect(edited.themeSettings).toEqual({
      ...sampleResume.themeSettings,
      options: { accent: "cobalt", typeface: null, density: null, outerMargins: null },
    });
    expect(edited.metadata.lastEditedAt).toBe("2026-11-12T12:00:00.000Z");
    expect(edited.content).toBe(sampleResume.content);
  });

  test("picking the option already picked isn't an edit", () => {
    const compact = setThemeOption(sampleResume, "density", "compact", { now });

    expect(setThemeOption(compact, "density", "compact", { now })).toBe(compact);
  });

  test("picks Outer margins by its share, and null puts it back to none picked", () => {
    const narrow = setThemeOption(sampleResume, "outerMargins", 0.55, { now });

    expect(narrow.themeSettings.options.outerMargins).toBe(0.55);
    expect(setThemeOption(narrow, "outerMargins", null, { now }).themeSettings.options).toEqual(
      sampleResume.themeSettings.options,
    );
  });
});

describe("themeOptionsOf", () => {
  const classicDefaults = { accent: "pine", typeface: "serif", density: "comfortable", outerMargins: 1 } as const;

  test("gives each option picked, and the Theme's default for each one not picked", () => {
    const resume = setThemeOption(sampleResume, "typeface", "sans", { now });

    expect(themeOptionsOf(resume, classicDefaults)).toEqual({ accent: "pine", typeface: "sans", density: "comfortable", outerMargins: 1 });
  });

  test("a name it doesn't know, from hand-edited or future data, means the default", () => {
    const resume = {
      ...sampleResume,
      themeSettings: {
        ...sampleResume.themeSettings,
        options: { accent: "neon", typeface: "comic", density: "cosy", outerMargins: 0.3 },
      },
    } as unknown as Resume;

    expect(themeOptionsOf(resume, classicDefaults)).toEqual(classicDefaults);
  });

  test("Outer margins is one of its seven shares, or the default", () => {
    const withOuterMargins = (outerMargins: unknown) =>
      ({
        ...sampleResume,
        themeSettings: { ...sampleResume.themeSettings, options: { ...sampleResume.themeSettings.options, outerMargins } },
      }) as unknown as Resume;

    for (const scale of [0.25, 0.4, 0.55, 0.7, 0.85, 1, 1.15]) {
      expect(themeOptionsOf(withOuterMargins(scale), classicDefaults).outerMargins).toBe(scale);
    }
    for (const bad of [0, 0.3, 1.5, -1, 5, "1", "wide", true, [1], {}, Number.NaN]) {
      expect(themeOptionsOf(withOuterMargins(bad), classicDefaults).outerMargins).toBe(1);
    }
  });

  test("a Resume saved before Outer margins existed draws the default", () => {
    const older: Partial<Resume["themeSettings"]["options"]> = { ...sampleResume.themeSettings.options };
    delete older.outerMargins;
    const resume = { ...sampleResume, themeSettings: { ...sampleResume.themeSettings, options: older } } as Resume;

    expect(themeOptionsOf(resume, classicDefaults).outerMargins).toBe(1);
  });
});
