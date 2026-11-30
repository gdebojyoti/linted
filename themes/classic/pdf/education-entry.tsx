import type { ReactNode } from "react";
import { formatDateRange } from "@/lib/format/date-range";
import type { Rendered } from "@/lib/resume/renderable-view";
import type { EducationEntry as StoredEducationEntry } from "@/lib/resume/types";
import { joinMeta } from "@/themes/classic/join-meta";
import { DegreeText } from "./degree-text";
import { EntryBlock } from "./entry-block";
import { EntryLine } from "./entry-line";

/**
 * "University of Manchester        Manchester · 2013 – 2017"
 * "BSc in Computer Science         First-class honours"
 */
export function EducationEntry({
  entry,
  heading,
  spaceAfter,
}: {
  entry: Rendered<StoredEducationEntry>;
  heading?: ReactNode;
  spaceAfter: number;
}) {
  const firstLine = joinMeta(entry.location, formatDateRange(entry.dates));

  return (
    <EntryBlock
      heading={heading}
      spaceAfter={spaceAfter}
      lines={
        <>
          {(entry.institution || firstLine) && (
            <EntryLine strong={entry.institution} meta={firstLine} />
          )}
          {(entry.degree || entry.fieldOfStudy || entry.results) && (
            <EntryLine
              strong=""
              rest={
                (entry.degree || entry.fieldOfStudy) && (
                  <DegreeText degree={entry.degree} fieldOfStudy={entry.fieldOfStudy} />
                )
              }
              meta={entry.results}
            />
          )}
        </>
      }
      bullets={entry.bullets}
    />
  );
}
