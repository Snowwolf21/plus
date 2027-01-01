import { Button } from "@/components/ui/button";
import { MessageScreen } from "@/components/ui/message-screen";

const waiting = {
  pending: {
    title: "Waiting for CEO approval",
    message: "You will see the workspace once the CEO approves you and sets your role.",
  },
  inactive: {
    title: "Your account is turned off",
    message: "Ask your CEO to turn it back on.",
  },
};

/** What someone sees while the workspace is not available to them. */
export function AccountStatus({
  status,
  onRetry,
  onSignOut,
}: {
  status: string;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  if (status === "pending" || status === "inactive") {
    return (
      <MessageScreen {...waiting[status]}>
        <div className="flex gap-3">
          <Button onClick={onRetry} type="button">Check again</Button>
          <Button onClick={onSignOut} type="button" variant="outline">Sign out</Button>
        </div>
      </MessageScreen>
    );
  }
  if (status === "error") {
    return (
      <MessageScreen message="Check your connection and try again." title="The workspace did not load">
        <Button onClick={onRetry} type="button">Try again</Button>
      </MessageScreen>
    );
  }
  return (
    <MessageScreen>
      <p className="m-0 text-sm text-muted" role="status">Loading your workspace…</p>
    </MessageScreen>
  );
}
