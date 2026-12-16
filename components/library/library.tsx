"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ConfirmDeleteDialog } from "@/components/common/confirm-delete-dialog";
import { Notice } from "@/components/common/notice";
import { CHANGE_LATER_HINT, ResumeTitleDialog } from "@/components/common/title-dialog/resume-title-dialog";
import { resumePdf } from "@/components/editor/pdf/resume-pdf";
import { Button } from "@/components/ui/button";
import { downloadFile } from "@/lib/export/download-file";
import { resumeFileName } from "@/lib/export/resume-file-name";
import { resumeJson } from "@/lib/export/resume-json";
import { browserLibrary as library } from "@/lib/resume/browser-library";
import { copyTitle } from "@/lib/resume/duplicate-resume";
import { renameResume } from "@/lib/resume/rename-resume";
import { DEFAULT_RESUME_TITLE, type Resume } from "@/lib/resume/types";
import { EmptyLibrary } from "./empty-state/empty-library";
import { LibraryHeader } from "./header/library-header";
import { LibraryFooter } from "./library-footer";
import { MobileNewResumeBar } from "./mobile-new-resume-bar";
import { NewResumeButton } from "./new-resume-button";
import { ResumeList } from "./resume-list/resume-list";

type Status =
  | { kind: "loading" }
  | { kind: "failed" }
  | { kind: "ready"; resumes: Resume[]; now: Date };

/** What the title dialog is for. */
type Request = { kind: "new" } | { kind: "duplicate"; resume: Resume } | { kind: "rename"; resume: Resume };

/** The dialog's wording and starting title for each Request. */
function dialogText(request: Request) {
  switch (request.kind) {
    case "new":
      return {
        heading: "New resume",
        submitLabel: "Create resume",
        initialTitle: DEFAULT_RESUME_TITLE,
        footerHint: CHANGE_LATER_HINT,
      };
    case "duplicate":
      return {
        heading: "Duplicate resume",
        submitLabel: "Duplicate",
        initialTitle: copyTitle(request.resume.metadata.title),
        footerHint: CHANGE_LATER_HINT,
      };
    case "rename":
      return { heading: "Rename resume", submitLabel: "Rename", initialTitle: request.resume.metadata.title };
  }
}


/**
 * The Library page. Resumes live in this browser (ADR 0002), so the server
 * renders only "Loading resumes…" and the list is read after hydration.
 * If storage can't be read, Try again reloads the page.
 */
export function Library() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [saving, setSaving] = useState(false);
  const [naming, setNaming] = useState(false);
  /** Kept after the dialog closes, so its wording doesn't change while it fades out. */
  const [request, setRequest] = useState<Request>({ kind: "new" });
  /** The button that opened the dialog, which gets focus back when it closes. */
  const openerRef = useRef<HTMLElement>(null);
  const [confirming, setConfirming] = useState(false);
  /** The Resume the delete confirmation is for, kept while the dialog fades out. */
  const [toDelete, setToDelete] = useState<Resume | null>(null);
  /** Where focus goes when a row's "…" button is gone: after a delete, or a rename the search no longer matches. */
  const newResumeRef = useRef<HTMLButtonElement>(null);
  /** Mobile's New resume, in the bar below the list. */
  const barNewResumeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let current = true;
    library.list().then(
      (resumes) => current && setStatus({ kind: "ready", resumes, now: new Date() }),
      () => current && setStatus({ kind: "failed" }),
    );
    return () => {
      current = false;
    };
  }, []);

  /** Reads the Resumes again and shows them, after a change to the Library. */
  async function refreshList() {
    setStatus({ kind: "ready", resumes: await library.list(), now: new Date() });
  }

  // A new Resume or a Duplicate is saved first, so the editor always opens a
  // Resume that exists; the dialog stays open, its button disabled, until the
  // editor replaces the page. A rename stays in the Library, which is read
  // again so the list shows it (now the most recently edited). A failed save
  // closes the dialog; telling the user properly is #49.
  async function handleSubmit(title: string) {
    setSaving(true);
    try {
      if (request.kind === "rename") {
        const renamed = renameResume(request.resume, title);
        if (renamed !== request.resume) await library.save(renamed);
        await refreshList();
        setSaving(false);
        setNaming(false);
        return;
      }
      const resume =
        request.kind === "duplicate" ? await library.duplicate(request.resume, title) : await library.create(title);
      router.push(`/resume-builder/resumes/${resume.metadata.id}`);
    } catch {
      setSaving(false);
      setNaming(false);
      setStatus({ kind: "failed" });
    }
  }

  function openDialog(opener: HTMLElement, next: Request) {
    openerRef.current = opener;
    setRequest(next);
    setNaming(true);
  }

  const openNew = (opener: HTMLElement) => openDialog(opener, { kind: "new" });

  function openDelete(resume: Resume, opener: HTMLElement) {
    openerRef.current = opener;
    setToDelete(resume);
    setConfirming(true);
  }

  // The list is read again, so the deleted Resume's row goes (or the empty
  // state shows). A failed delete closes the dialog; telling the user
  // properly is #49.
  async function handleDelete() {
    if (!toDelete) return;
    setSaving(true);
    try {
      await library.delete(toDelete.metadata.id);
      await refreshList();
    } catch {
      setStatus({ kind: "failed" });
    }
    setSaving(false);
    setConfirming(false);
  }

  /**
   * Reads a Resume again before it's downloaded, so the file has edits saved
   * in another tab since the list was read. Null if it was deleted there (its
   * row goes) or can't be read; then nothing downloads.
   */
  async function readAgain({ metadata: { id } }: Resume): Promise<Resume | null> {
    try {
      const resume = await library.get(id);
      if (!resume) await refreshList();
      return resume;
    } catch {
      setStatus({ kind: "failed" });
      return null;
    }
  }

  async function handleDownloadJson(listed: Resume) {
    const resume = await readAgain(listed);
    if (!resume) return;
    const file = new Blob([resumeJson(resume)], { type: "application/json" });
    downloadFile(file, resumeFileName(resume.metadata.title, "json"));
  }

  /**
   * Export: the same PDF as the editor's Export PDF. Settles once the
   * download starts, so the row can show it's busy until then. A failed
   * Export is only logged, as in the editor; telling the user is for the same
   * work as #49.
   */
  async function handleExportPdf(listed: Resume) {
    const resume = await readAgain(listed);
    if (!resume) return;
    try {
      const file = await resumePdf(resume);
      if (file) {
        downloadFile(file, resumeFileName(resume.metadata.title, "pdf"));
      } else {
        // Emptied in another tab: the list is read again, which disables its Export PDF.
        await refreshList();
      }
    } catch (error) {
      console.error("Exporting the PDF failed", error);
    }
  }

  /**
   * The button that opened a dialog while it's still on the page, else New
   * resume: the one in the header (or the empty state's), or on mobile the one in the bar.
   */
  const focusAfterClose = () => {
    if (openerRef.current?.isConnected) return openerRef.current;
    const bar = barNewResumeRef.current;
    return bar?.checkVisibility() ? bar : newResumeRef.current;
  };

  const showingList = status.kind === "ready" && status.resumes.length > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <LibraryHeader
        newResume={
          // Only once the Resumes are read; with it comes "Saved in this browser".
          // On mobile it's in the bar below the list, or the empty state's,
          // instead. With no Resumes, focus falls back to the empty state's
          // button, so this one gets `newResumeRef` only beside a list.
          status.kind === "ready" && (
            <NewResumeButton
              ref={showingList ? newResumeRef : undefined}
              disabled={saving}
              onCreate={openNew}
              className="max-md:hidden"
            />
          )
        }
      />
      {status.kind !== "ready" && (
        <main className="flex grow items-center justify-center px-4 pb-14">
          {status.kind === "loading" ? (
            <Notice title="Loading resumes…" />
          ) : (
            <Notice
              role="alert"
              title="Your resumes couldn't be read"
              actions={
                <Button size="lg" onClick={() => window.location.reload()}>
                  Try again
                </Button>
              }
            >
              This browser may be blocking site storage. Allow cookies and site data for this site, then try again.
            </Notice>
          )}
        </main>
      )}
      {status.kind === "ready" &&
        (status.resumes.length === 0 ? (
          <EmptyLibrary disabled={saving} onCreate={openNew} newResumeRef={newResumeRef} />
        ) : (
          <ResumeList
            resumes={status.resumes}
            now={status.now}
            onExportPdf={handleExportPdf}
            onRename={(resume, opener) => openDialog(opener, { kind: "rename", resume })}
            onDuplicate={(resume, opener) => openDialog(opener, { kind: "duplicate", resume })}
            onDownloadJson={handleDownloadJson}
            onDelete={openDelete}
          />
        ))}
      <ConfirmDeleteDialog
        open={confirming}
        onOpenChange={(open) => !saving && setConfirming(open)}
        heading="Delete resume?"
        message={
          <>
            &ldquo;{toDelete?.metadata.title}&rdquo; will be deleted from this browser. This can&apos;t be undone.
          </>
        }
        action="Delete resume"
        deleting={saving}
        onConfirm={handleDelete}
        returnFocusTo={focusAfterClose}
      />
      <ResumeTitleDialog
        {...dialogText(request)}
        open={naming}
        onOpenChange={(open) => !saving && setNaming(open)}
        submitting={saving}
        onSubmit={handleSubmit}
        returnFocusTo={focusAfterClose}
      />

      {/* On mobile the list's footer sits closer to it, and the New resume bar below it. */}
      <LibraryFooter className={`px-4 md:px-6 md:pt-5 md:pb-6 ${showingList ? "pt-6 pb-4" : "pt-4 pb-6"}`} />
      {showingList && (
        <MobileNewResumeBar disabled={saving} onCreate={openNew} newResumeRef={barNewResumeRef} />
      )}
    </div>
  );
}
