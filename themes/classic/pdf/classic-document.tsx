import { Document, Page } from "@react-pdf/renderer";
import type { ResolvedThemeOptions } from "@/lib/resume/theme-options";
import type { PlacedSections } from "@/lib/theme/place-sections";
import { CLASSIC_ZONES } from "@/themes/classic/zones";
import { registerFonts } from "@/themes/fonts/fonts";
import { ClassicSection } from "./classic-section";
import { classicLook, ClassicLookContext } from "./look";
import { PAGE_BOTTOM_MARGIN, PAGE_SIDE_MARGIN, PAGE_TOP_MARGIN, styles } from "./styles";

registerFonts();

/**
 * Classic drawn with react-pdf (ADR 0006): an A4 PDF of the Sections it is
 * given, already filtered and placed into its Zones, in the Resume's Theme
 * Options (#89). A long Resume flows onto more pages, each with the same
 * margins: Classic's own, times the Outer margins option.
 */
export function ClassicDocument({ zones, options }: { zones: PlacedSections; options: ResolvedThemeOptions }) {
  const look = classicLook(options);
  const scale = options.outerMargins;
  const margins = {
    paddingTop: PAGE_TOP_MARGIN * scale,
    paddingHorizontal: PAGE_SIDE_MARGIN * scale,
    paddingBottom: PAGE_BOTTOM_MARGIN * scale,
  };
  return (
    <ClassicLookContext value={look}>
      <Document>
        <Page size="A4" style={[styles.page, margins, { fontFamily: look.fontFamily, lineHeight: look.lineHeight }]}>
          {CLASSIC_ZONES.flatMap((zone) => zones[zone]).map((section, i) => (
            <ClassicSection
              key={section.id}
              section={section}
              spaceBefore={i === 0 ? 0 : look.spaceBetweenSections}
            />
          ))}
        </Page>
      </Document>
    </ClassicLookContext>
  );
}
