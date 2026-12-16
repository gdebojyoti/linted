import { describe, expect, test } from "vitest";
import { newResume } from "@/lib/resume/new-resume";
import { sampleResume } from "@/lib/resume/sample-resume";
import type { EducationEntry, Resume } from "@/lib/resume/types";
import { fakeStorage } from "./fake-storage";
import { localStorageResumeStore } from "./local-storage-resume-store";
import { resumeStoreContract } from "./resume-store-contract";

resumeStoreContract("localStorageResumeStore", () => localStorageResumeStore(fakeStorage()));

describe("localStorageResumeStore", () => {
  test("keeps each Resume as JSON under its own key", async () => {
    const storage = fakeStorage();
    const store = localStorageResumeStore(storage);
    const first = newResume();
    const second = newResume();

    await store.save(first);
    await store.save(second);

    expect(storage.length).toBe(2);
    const stored = JSON.parse(storage.getItem(`linted:resume:${first.metadata.id}`)!);
    expect(stored).toEqual(first);
  });

  test("delete removes the Resume's key", async () => {
    const storage = fakeStorage();
    const store = localStorageResumeStore(storage);
    const resume = newResume();
    await store.save(resume);

    await store.delete(resume.metadata.id);

    expect(storage.getItem(`linted:resume:${resume.metadata.id}`)).toBeNull();
  });

  test("doesn't reach for localStorage until it's used", async () => {
    // Node has no window, as on the server or when a browser blocks storage.
    const store = localStorageResumeStore();

    await expect(store.list()).rejects.toThrow();
  });

  test("a Resume saved before Theme Options existed reads with none picked", async () => {
    const resume = newResume();
    const oldThemeSettings: Partial<Resume["themeSettings"]> = { ...resume.themeSettings };
    delete oldThemeSettings.options;
    const storage = fakeStorage({
      [`linted:resume:${resume.metadata.id}`]: JSON.stringify({ ...resume, themeSettings: oldThemeSettings }),
    });
    const store = localStorageResumeStore(storage);

    expect((await store.get(resume.metadata.id))?.themeSettings.options).toEqual({
      accent: null,
      typeface: null,
      density: null,
      outerMargins: null,
    });
    expect(await store.list()).toEqual([resume]);
  });

  test("a Theme Option value the app doesn't know is read as it was stored, not fixed", async () => {
    const resume = newResume();
    const stored = { ...resume, themeSettings: { ...resume.themeSettings, options: { ...resume.themeSettings.options, outerMargins: 9 } } };
    const storage = fakeStorage({ [`linted:resume:${resume.metadata.id}`]: JSON.stringify(stored) });
    const store = localStorageResumeStore(storage);

    expect((await store.get(resume.metadata.id))?.themeSettings.options.outerMargins).toBe(9);
    expect(storage.getItem(`linted:resume:${resume.metadata.id}`)).toBe(JSON.stringify(stored));
  });

  test("an Experience Entry saved before Positions existed reads as an Entry with one Position", async () => {
    const dates = { start: { year: 2022, month: 3, day: null }, current: true, end: null };
    const bullets = [{ id: "b1", enabled: false, text: "Led the **move**.", children: [] }];
    const oldEntry = { id: "job", enabled: false, company: "Paystream", role: "Engineer", location: "London", dates, bullets };
    const resume = sampleResume;
    const oldSections = resume.content.sections.map((section) =>
      section.type === "experience" ? { ...section, entries: [oldEntry] } : section,
    );
    const storage = fakeStorage({
      [`linted:resume:${resume.metadata.id}`]: JSON.stringify({ ...resume, content: { sections: oldSections } }),
    });
    const store = localStorageResumeStore(storage);

    const read = await store.get(resume.metadata.id);

    const experience = read?.content.sections.find((s) => s.type === "experience");
    expect(experience?.entries).toEqual([
      {
        id: "job",
        enabled: false,
        company: "Paystream",
        location: "London",
        positions: [
          {
            id: "job-position-1",
            enabled: true,
            roleNames: [{ id: "job-position-1-role-1", text: "Engineer", selected: true }],
            dates,
            bullets,
          },
        ],
      },
    ]);
    // Every other Section, and reading it again, are as they were.
    expect(read?.content.sections.filter((s) => s.type !== "experience")).toEqual(
      resume.content.sections.filter((s) => s.type !== "experience"),
    );
    expect(await store.list()).toEqual([read]);
  });

  test("a Position saved before role names existed reads with its role as the only one, selected", async () => {
    const resume = sampleResume;
    const oldSections = resume.content.sections.map((section) =>
      section.type === "experience"
        ? {
            ...section,
            entries: section.entries.map((entry) => ({
              ...entry,
              positions: entry.positions.map(({ roleNames, ...position }) => ({ ...position, role: roleNames[0].text })),
            })),
          }
        : section,
    );
    const storage = fakeStorage({
      [`linted:resume:${resume.metadata.id}`]: JSON.stringify({ ...resume, content: { sections: oldSections } }),
    });

    expect(await localStorageResumeStore(storage).get(resume.metadata.id)).toEqual(resume);
  });

  test("an Education Entry saved before the field of study existed reads with an empty one", async () => {
    const resume = sampleResume;
    const oldSections = resume.content.sections.map((section) =>
      section.type === "education"
        ? {
            ...section,
            entries: section.entries.map((entry) => {
              const old: Partial<EducationEntry> = { ...entry };
              delete old.fieldOfStudy;
              return old;
            }),
          }
        : section,
    );
    const storage = fakeStorage({
      [`linted:resume:${resume.metadata.id}`]: JSON.stringify({ ...resume, content: { sections: oldSections } }),
    });
    const store = localStorageResumeStore(storage);

    const read = await store.get(resume.metadata.id);

    const education = read?.content.sections.find((s) => s.type === "education");
    expect(education?.entries.map((e) => [e.degree, e.fieldOfStudy])).toEqual([["BSc", ""]]);
    expect(read?.content.sections.filter((s) => s.type !== "education")).toEqual(
      resume.content.sections.filter((s) => s.type !== "education"),
    );
  });

  test("a Resume already saved with Positions reads as it was saved", async () => {
    const storage = fakeStorage({ [`linted:resume:${sampleResume.metadata.id}`]: JSON.stringify(sampleResume) });

    expect(await localStorageResumeStore(storage).get(sampleResume.metadata.id)).toEqual(sampleResume);
  });

  test("ignores keys that aren't Resumes", async () => {
    const storage = fakeStorage({ theme: "dark", "linted:other": "{}" });
    const store = localStorageResumeStore(storage);

    expect(await store.list()).toEqual([]);
  });

  describe.each([
    ["invalid JSON", "{not json"],
    ["an unknown schema version", JSON.stringify({ ...newResume(), schemaVersion: 99 })],
    ["no schema version", JSON.stringify({ metadata: { id: "bad" } })],
    ["a non-object", "42"],
    ["an id that doesn't match its key", JSON.stringify(newResume())],
  ])("a stored value with %s", (_, value) => {
    const unreadable = () => fakeStorage({ "linted:resume:bad": value });

    test("is left out of the list", async () => {
      const store = localStorageResumeStore(unreadable());
      const good = newResume();
      await store.save(good);

      expect(await store.list()).toEqual([good]);
    });

    test("is not found", async () => {
      expect(await localStorageResumeStore(unreadable()).get("bad")).toBeNull();
    });

    test("is left in storage untouched", async () => {
      const storage = unreadable();
      const store = localStorageResumeStore(storage);

      await store.list();
      await store.get("bad");

      expect(storage.getItem("linted:resume:bad")).toBe(value);
    });
  });
});
