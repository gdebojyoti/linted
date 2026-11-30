import { describe, expect, test } from "vitest";
import { themeFor } from "./theme-for";

describe("themeFor", () => {
  test("loads Classic", async () => {
    expect((await themeFor("classic")).id).toBe("classic");
  });

  test("loads Ledger, so the preview and Export draw a Resume whose Theme is Ledger", async () => {
    const theme = await themeFor("ledger");

    expect(theme.id).toBe("ledger");
    expect(theme.zones).toEqual(["header", "aside-left", "main"]);
  });

  test("an unknown Theme id falls back to Classic", async () => {
    expect((await themeFor("not-a-theme")).id).toBe("classic");
  });
});
