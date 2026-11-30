import Link from "next/link";

/** The "linted" wordmark with its tick badge, shown at the left of every header. Links to the home page. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="flex size-6 items-center justify-center rounded-sm bg-accent text-white">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12l5 5 9-10" />
        </svg>
      </div>
      <span className="text-[15px] font-semibold tracking-tight">linted</span>
    </Link>
  );
}
