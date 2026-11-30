import { Monitor } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/common/logo";

/**
 * The Library's header bar: the logo and the page name (no page name on
 * mobile). Once the Resumes have been read, the Library passes `newResume`,
 * the New resume button, and the bar shows "Saved in this browser" with the
 * button at the far right. Neither shows while loading or when the Resumes
 * can't be read, when that claim may not be true. Kept separate from the
 * editor's TopBar, although they look alike, because the two headers are
 * expected to differ more over time.
 */
export function LibraryHeader({ newResume }: { newResume?: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-surface px-4 md:px-5">
      <Logo />
      {/* On mobile, no divider or page name. */}
      <div className="h-5 w-px bg-line max-md:hidden" />
      <span className="text-[13px] font-semibold max-md:hidden">Library</span>
      <div className="grow" />
      {newResume && (
        <>
          <span className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Monitor className="size-3.5" aria-hidden="true" />
            Saved in this browser
          </span>
          {newResume}
        </>
      )}
    </header>
  );
}
