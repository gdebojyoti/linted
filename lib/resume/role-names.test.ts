import { describe, expect, test } from "vitest";
import { addRoleName, deleteRoleName, positionRole, selectRoleName, updateRoleName } from "./role-names";
import { sampleResume } from "./sample-resume";
import type { Position, Resume } from "./types";

const now = new Date("2026-12-16T12:00:00.000Z");

const id = "exp-paystream-position-1";
const first = `${id}-role-1`;

function positionOf(resume: Resume): Position {
  const experience = resume.content.sections.find((s) => s.type === "experience");
  const position = experience?.entries.flatMap((e) => e.positions).find((p) => p.id === id);
  if (!position) throw new Error(`expected Position ${id}`);
  return position;
}

/** The Position's role names in order, the selected one marked: ["*first", "a", "b"]. */
const names = (resume: Resume) =>
  positionOf(resume).roleNames.map((r) => `${r.selected ? "*" : ""}${r.id === first ? "first" : r.id}`);

/** The sample's Paystream Position with role names "a" and "b" added under its first. */
function withThree(): Resume {
  const resume = addRoleName(sampleResume, id, { now, newId: () => "a" });
  return addRoleName(resume, id, { now, newId: () => "b" });
}

describe("addRoleName", () => {
  test("adds an Empty one at the bottom, leaving the selected one selected", () => {
    const updated = addRoleName(sampleResume, id, { now, newId: () => "a" });

    expect(positionOf(updated).roleNames).toEqual([
      { id: first, text: "Senior Backend Engineer", selected: true },
      { id: "a", text: "", selected: false },
    ]);
    expect(positionRole(positionOf(updated))).toBe("Senior Backend Engineer");
    expect(updated.metadata.lastEditedAt).toBe(now.toISOString());
  });

  test("an unknown Position changes nothing", () => {
    expect(addRoleName(sampleResume, "no-such-position", { now })).toBe(sampleResume);
  });
});

describe("updateRoleName", () => {
  test("sets the text exactly as typed, leaving the other names and the rest", () => {
    const updated = updateRoleName(withThree(), id, "a", " Staff Engineer", { now });

    expect(positionOf(updated).roleNames.map((r) => r.text)).toEqual(["Senior Backend Engineer", " Staff Engineer", ""]);
    expect(positionOf(updated).bullets).toEqual(positionOf(sampleResume).bullets);
  });

  test("an unknown Position or role name changes nothing", () => {
    expect(updateRoleName(sampleResume, "no-such-position", first, "x", { now })).toBe(sampleResume);
    expect(updateRoleName(sampleResume, id, "no-such-name", "x", { now })).toBe(sampleResume);
  });
});

describe("selectRoleName", () => {
  test("selects it in place of the one before, keeping the order", () => {
    const updated = selectRoleName(updateRoleName(withThree(), id, "a", "Staff Engineer", { now }), id, "a", { now });

    expect(names(updated)).toEqual(["first", "*a", "b"]);
    expect(positionRole(positionOf(updated))).toBe("Staff Engineer");
  });

  test("an unknown role name changes nothing", () => {
    expect(selectRoleName(sampleResume, id, "no-such-name", { now })).toBe(sampleResume);
  });
});

describe("deleteRoleName", () => {
  test("deleting one that isn't selected leaves the selected one", () => {
    expect(names(deleteRoleName(withThree(), id, "a", { now }))).toEqual(["*first", "b"]);
  });

  test("deleting the selected one selects the one above it", () => {
    const resume = selectRoleName(withThree(), id, "b", { now });

    expect(names(deleteRoleName(resume, id, "b", { now }))).toEqual(["first", "*a"]);
  });

  test("deleting the selected one at the top selects the new first one", () => {
    expect(names(deleteRoleName(withThree(), id, first, { now }))).toEqual(["*a", "b"]);
  });

  test("the last one can't be deleted", () => {
    expect(deleteRoleName(sampleResume, id, first, { now })).toBe(sampleResume);
  });
});
