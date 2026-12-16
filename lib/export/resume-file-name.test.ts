import { describe, expect, test } from "vitest";
import { resumeFileName } from "./resume-file-name";

describe("resumeFileName", () => {
  test("names the file after the Resume Title, with the extension it's given", () => {
    expect(resumeFileName("Stripe backend v2", "pdf")).toBe("Stripe backend v2.pdf");
    expect(resumeFileName("Stripe backend v2", "json")).toBe("Stripe backend v2.json");
  });

  test("removes the characters file systems forbid", () => {
    expect(resumeFileName('Stripe / v2: "final" <a|b>?*\\', "pdf")).toBe("Stripe  v2 final ab.pdf");
  });

  test("trims spaces and dots left at the ends, which Windows doesn't allow", () => {
    expect(resumeFileName(" / Stripe v2. / ", "pdf")).toBe("Stripe v2.pdf");
  });

  test('falls back to "Resume" when nothing is left of the title', () => {
    expect(resumeFileName("// ?", "pdf")).toBe("Resume.pdf");
  });
});
