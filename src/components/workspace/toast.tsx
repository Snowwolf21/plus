import { useEffect } from "react";
import { useWorkspaceStore } from "@/store/workspace-store";

/** Short-lived messages: the result of an action, and approval news. */
export function Toast() {
  const notice = useWorkspaceStore((state) => state.notice);
  const clearNotice = useWorkspaceStore((state) => state.clearNotice);
  const approvalMessage = useWorkspaceStore((state) => state.approvalMessage);
  const clearApprovalMessage = useWorkspaceStore((state) => state.clearApprovalMessage);

  // Above the order dialog, so save errors stay readable while it is open.
  return (
    <div className="fixed bottom-5 right-5 z-50 grid max-w-[min(440px,calc(100vw-40px))] justify-items-end gap-2 max-sm:bottom-3 max-sm:right-3">
      <Message duration={8000} onDone={clearApprovalMessage} text={approvalMessage} />
      <Message duration={4000} onDone={clearNotice} text={notice} />
    </div>
  );
}

function Message({ text, duration, onDone }: { text: string; duration: number; onDone: () => void }) {
  useEffect(() => {
    if (!text) return;
    const timeout = window.setTimeout(onDone, duration);
    return () => window.clearTimeout(timeout);
  }, [duration, onDone, text]);

  // The live region stays mounted so screen readers hear a message when it arrives.
  return (
    <div aria-live="polite">
      {text && (
        <p className="m-0 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-foreground shadow-xl">
          {text}
        </p>
      )}
    </div>
  );
}
