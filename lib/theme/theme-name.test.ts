import { describe, expect, test } from "vitest";
import { themeName } from "./theme-name";

describe("themeName", () => {
  test("names Classic", () => {
    expect(themeName("classic")).toBe("Classic");
  });

  test("names Ledger", () => {
    expect(themeName("ledger")).toBe("Ledger");
  });

  test("an unknown Theme id falls back to Classic's name", () => {
    expect(themeName("not-a-theme")).toBe("Classic");
  });
});
