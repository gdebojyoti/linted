import { Ellipsis, LoaderCircle } from "lucide-react";

/** The icon of a Resume row's "…" button: a spinner while its PDF is built. */
export function MoreIcon({ busy }: { busy: boolean }) {
  return busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Ellipsis aria-hidden="true" />;
}
