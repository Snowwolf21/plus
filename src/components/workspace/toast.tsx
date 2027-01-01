import { useEffect } from "react";
import { useWorkspaceStore } from "@/store/workspace-store";

/** The short-lived message after an action. */
export function Toast() {
  const notice = useWorkspaceStore((state) => state.notice);
  const clearNotice = useWorkspaceStore((state) => state.clearNotice);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(clearNotice, 4000);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  if (!notice) return null;
  // Above the order dialog, so save errors stay readable while it is open.
  return (
    <p
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-[min(440px,calc(100vw-40px))] rounded-lg border border-line bg-surface px-4 py-3 text-sm text-foreground shadow-xl max-sm:bottom-3 max-sm:right-3"
    >
      {notice}
    </p>
  );
}
