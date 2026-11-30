import { Logo } from "@/components/common/logo";
import { Notice } from "@/components/common/notice";

/**
 * Shown in place of every page on screens narrower than 1024px (Tailwind's
 * lg), where the editor's top bar no longer fits. The root layout hides the
 * page itself at the same width, so this can't be closed or got around.
 * The header looks like the Library's, with only the logo.
 */
export function DesktopOnly() {
  return (
    <div className="flex min-h-dvh flex-col lg:hidden">
      <header className="flex h-14 shrink-0 items-center border-b border-line bg-surface px-4 md:px-5">
        <Logo />
      </header>
      <main className="flex grow items-center justify-center px-4 pb-14">
        <Notice title="Linted is desktop only, for now">
          It needs a bigger screen than this one. Open it on a laptop or desktop, or widen this window, to build
          your resume.
        </Notice>
      </main>
    </div>
  );
}
