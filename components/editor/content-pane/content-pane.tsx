import { useRef, useState, type ReactNode } from "react";
import type { CustomSection, ResumeEdit, Section } from "@/lib/resume/types";
import { addCustomSection, deleteSection, hasContent, renameSection, setSectionEnabled } from "@/lib/resume/sections";
import { ConfirmDeleteDialog } from "@/components/common/confirm-delete-dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { CustomEntryCard } from "./custom-entry-card";
import { EducationEntryCard } from "./education-entry-card";
import { EntryCardList } from "./entry-card-list";
import { ExperienceEntryCard } from "./experience-entry-card";
import { HeaderFields } from "./header-fields";
import { ProjectEntryCard } from "./project-entry-card";
import { SectionChips } from "./section-chips";
import { SectionHeading } from "./section-heading";
import { SkillsFields } from "./skills-fields";
import { SummaryFields } from "./summary-fields";

/**
 * The Resume's Sections as tabs: a row of chips pinned to the top of the
 * pane, and below it the selected Section's heading and fields, which
 * scroll. The Header is selected at first. Picking another chip scrolls
 * back to the top. Every Section stays on the page, hidden while another is
 * selected, so nothing typed in it is lost and its open cards stay open.
 *
 * "Add custom section" adds a Custom Section, selects it, and puts its title straight into
 * the rename field. Deleting one selects the Header.
 */
export function ContentPane({
  sections,
  onEdit,
}: {
  sections: Section[];
  onEdit: (edit: ResumeEdit) => void;
}) {
  // Every Resume has a Header.
  const headerId = sections.find((s) => s.type === "header")!.id;
  const [selectedId, setSelectedId] = useState(headerId);
  /** The selected Section, or the Header once that one is gone. */
  const selected = sections.some((s) => s.id === selectedId) ? selectedId : headerId;
  const [addedId, setAddedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const headerChipRef = useRef<HTMLButtonElement>(null);
  const [toDelete, setToDelete] = useState<CustomSection | null>(null);
  const [confirming, setConfirming] = useState(false);
  /** The delete button that asked, and whether the delete went ahead: where focus goes after the dialog. */
  const openerRef = useRef<HTMLElement | null>(null);
  const deletedRef = useRef(false);

  function select(id: string) {
    setSelectedId(id);
    scrollRef.current?.scrollTo({ top: 0 });
  }

  /** Adds a Custom Section, selects it, and puts its title straight into the rename field. */
  function addSection() {
    const id = crypto.randomUUID();
    onEdit((r) => addCustomSection(r, { newId: () => id }));
    setAddedId(id);
    select(id);
  }

  /**
   * Deletes a Custom Section, asking first if anything in it is filled in.
   * The Header is then selected and its chip gets focus; if the user
   * cancels, focus goes back to the delete button.
   */
  function requestDelete(section: CustomSection, opener: HTMLElement) {
    if (!hasContent(section)) {
      onEdit((r) => deleteSection(r, section.id));
      select(headerId);
      headerChipRef.current?.focus();
      return;
    }
    openerRef.current = opener;
    deletedRef.current = false;
    setToDelete(section);
    setConfirming(true);
  }

  function confirmDelete() {
    if (!toDelete) return;
    deletedRef.current = true;
    onEdit((r) => deleteSection(r, toDelete.id));
    select(headerId);
    setConfirming(false);
  }

  function fieldsOf(section: Section): ReactNode {
    switch (section.type) {
      case "header":
        return <HeaderFields header={section} onEdit={onEdit} />;
      case "summary":
        return <SummaryFields section={section} onEdit={onEdit} />;
      case "experience":
        return (
          <EntryCardList
            section={section}
            addLabel="Add company"
            onEdit={onEdit}
            card={(entry, props) => <ExperienceEntryCard entry={entry} onEdit={onEdit} {...props} />}
          />
        );
      case "projects":
        return (
          <EntryCardList
            section={section}
            addLabel="Add project"
            onEdit={onEdit}
            card={(entry, props) => <ProjectEntryCard entry={entry} onEdit={onEdit} {...props} />}
          />
        );
      case "skills":
        return <SkillsFields section={section} onEdit={onEdit} />;
      case "education":
        return (
          <EntryCardList
            section={section}
            addLabel="Add degree"
            onEdit={onEdit}
            card={(entry, props) => <EducationEntryCard entry={entry} onEdit={onEdit} {...props} />}
          />
        );
      case "custom":
        return (
          <EntryCardList
            section={section}
            addLabel="Add entry"
            onEdit={onEdit}
            card={(entry, props) => <CustomEntryCard entry={entry} onEdit={onEdit} {...props} />}
          />
        );
    }
  }

  return (
    <>
      <Tabs value={selected} onValueChange={(value) => select(value as string)} className="min-h-0 grow gap-0">
        <SectionChips
          sections={sections}
          headerChipRef={headerChipRef}
          onAdd={addSection}
        />
        <div ref={scrollRef} className="min-h-0 grow overflow-auto px-6 pt-2 pb-8">
          {sections.map((section) => (
            <TabsContent
              key={section.id}
              value={section.id}
              keepMounted
              className="flex flex-col gap-2 rounded-sm text-base focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <SectionHeading
                section={section}
                onEnabledChange={(enabled) => onEdit((r) => setSectionEnabled(r, section.id, enabled))}
                onRename={
                  section.type === "header" ? undefined : (title) => onEdit((r) => renameSection(r, section.id, title))
                }
                onDelete={section.type === "custom" ? (opener) => requestDelete(section, opener) : undefined}
                isNew={section.id === addedId}
              />
              {fieldsOf(section)}
            </TabsContent>
          ))}
        </div>
      </Tabs>
      <ConfirmDeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        heading="Delete section?"
        message={
          <>
            &ldquo;{toDelete?.title}&rdquo; and everything in it will be deleted. This can&apos;t be undone.
          </>
        }
        action="Delete section"
        onConfirm={confirmDelete}
        returnFocusTo={() => (deletedRef.current ? headerChipRef.current : openerRef.current)}
      />
    </>
  );
}
