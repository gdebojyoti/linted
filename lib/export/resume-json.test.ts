import { describe, expect, test } from "vitest";
import { sampleResume } from "@/lib/resume/sample-resume";
import type { Resume } from "@/lib/resume/types";
import { resumeJson } from "./resume-json";

/** A small Resume with an id at every level, a Layout, and Disabled and Empty Content. */
const resume: Resume = {
  schemaVersion: 1,
  metadata: {
    id: "resume-1",
    title: "Stripe backend v2",
    createdAt: "2026-08-02T09:15:00.000Z",
    lastEditedAt: "2026-09-21T18:42:00.000Z",
  },
  themeSettings: {
    themeId: "classic",
    layout: { main: ["section-1", "section-2"] },
    options: { accent: "teal", typeface: null, density: null, outerMargins: null },
  },
  content: {
    sections: [
      {
        id: "section-1",
        type: "experience",
        title: "Work",
        enabled: true,
        entries: [
          {
            id: "entry-1",
            enabled: false,
            company: "Acme",
            location: "",
            positions: [
              {
                id: "position-1",
                enabled: true,
                roleNames: [
                  { id: "role-1", text: "Engineer", selected: false },
                  { id: "role-2", text: "Developer", selected: true },
                ],
                dates: { start: { year: 2022, month: 3, day: null }, current: true, end: null },
                bullets: [
                  {
                    id: "bullet-1",
                    enabled: true,
                    text: "Built **it**",
                    children: [{ id: "bullet-2", enabled: false, text: "In Go", children: [] }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { id: "section-2", type: "custom", title: "Talks", enabled: false, entries: [] },
    ],
  },
};

describe("resumeJson", () => {
  test("holds the Metadata and all the Content, Disabled and Empty too, with no ids or Theme Settings", () => {
    expect(JSON.parse(resumeJson(resume))).toEqual({
      schemaVersion: 1,
      metadata: {
        title: "Stripe backend v2",
        createdAt: "2026-08-02T09:15:00.000Z",
        lastEditedAt: "2026-09-21T18:42:00.000Z",
      },
      content: {
        sections: [
          {
            type: "experience",
            title: "Work",
            enabled: true,
            entries: [
              {
                enabled: false,
                company: "Acme",
                location: "",
                positions: [
                  {
                    enabled: true,
                    roleNames: [
                      { text: "Engineer", selected: false },
                      { text: "Developer", selected: true },
                    ],
                    dates: { start: { year: 2022, month: 3, day: null }, current: true, end: null },
                    bullets: [
                      {
                        enabled: true,
                        text: "Built **it**",
                        children: [{ enabled: false, text: "In Go", children: [] }],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          { type: "custom", title: "Talks", enabled: false, entries: [] },
        ],
      },
    });
  });

  test("leaves no id anywhere, whatever the Section type", () => {
    expect(resumeJson(sampleResume)).not.toContain('"id"');
  });

  test("is indented, so people can read it", () => {
    expect(resumeJson(resume)).toMatch(/^\{\n  "schemaVersion": 1,\n  "metadata": \{\n    "title": "Stripe backend v2",\n/);
  });
});
