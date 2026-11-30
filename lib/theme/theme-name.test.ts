import { describe, expect, test } from "vitest";
import { themeName } from "./theme-name";

describe("themeName", () => {
  test("names Classic", () => {
    expect(themeName("classic")).toBe("Classic");
  });

  test("names Margin", () => {
    expect(themeName("margin")).toBe("Margin");
  });

  test("an unknown Theme id falls back to Classic's name", () => {
    expect(themeName("not-a-theme")).toBe("Classic");
  });
});
