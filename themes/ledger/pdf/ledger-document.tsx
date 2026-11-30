import { Document, Page } from "@react-pdf/renderer";
import type { ResolvedThemeOptions } from "@/lib/resume/theme-options";
import type { PlacedSections } from "@/lib/theme/place-sections";
import { LEDGER_ZONES } from "@/themes/ledger/zones";
import { registerFonts } from "@/themes/fonts/fonts";
import { LedgerSection } from "./ledger-section";
import { ledgerLook, LedgerLookContext } from "./look";
import { PAGE_BOTTOM_MARGIN, PAGE_SIDE_MARGIN, PAGE_TOP_MARGIN, styles } from "./styles";

registerFonts();

/**
 * Ledger drawn with react-pdf (ADR 0006): an A4 PDF of the Sections it is
 * given, already filtered and placed into its Zones, in the Resume's Theme
 * Options (#89). A long Resume flows onto more pages, each with the same
 * margins: Ledger's own, times the Outer margins option.
 */
export function LedgerDocument({ zones, options }: { zones: PlacedSections; options: ResolvedThemeOptions }) {
  const look = ledgerLook(options);
  const scale = options.outerMargins;
  const margins = {
    paddingTop: PAGE_TOP_MARGIN * scale,
    paddingHorizontal: PAGE_SIDE_MARGIN * scale,
    paddingBottom: PAGE_BOTTOM_MARGIN * scale,
  };
  return (
    <LedgerLookContext value={look}>
      <Document>
        <Page size="A4" style={[styles.page, margins, { fontFamily: look.fontFamily, lineHeight: look.lineHeight }]}>
          {LEDGER_ZONES.flatMap((zone) => zones[zone]).map((section, i) => (
            <LedgerSection
              key={section.id}
              section={section}
              spaceBefore={i === 0 ? 0 : look.spaceBetweenSections}
            />
          ))}
        </Page>
      </Document>
    </LedgerLookContext>
  );
}
