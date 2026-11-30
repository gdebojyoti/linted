import type { ReactNode } from "react";
import { formatDateRange } from "@/lib/format/date-range";
import type { Rendered } from "@/lib/resume/renderable-view";
import type { EducationEntry as StoredEducationEntry } from "@/lib/resume/types";
import { DegreeText } from "./degree-text";
import { EntryBlock } from "./entry-block";
import { EntryLine } from "./entry-line";

/**
 * "University of Manchester, Manchester, UK      2013 – 2017"
 * "BSc in Computer Science                 First-class honours"
 *
 * The college in bold, its location muted after it.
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
  const dates = formatDateRange(entry.dates);

  return (
    <EntryBlock
      heading={heading}
      spaceAfter={spaceAfter}
      lines={
        <>
          {(entry.institution || entry.location || dates) && (
            <EntryLine strong={entry.institution} rest={entry.location} separator=", " meta={dates} />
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
