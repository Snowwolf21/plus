import { Panel, PanelHeading } from "@/components/ui/panel";
import { useWorkspaceStore } from "@/store/workspace-store";
import { SignupCard } from "./signup-card";

/** People waiting for the CEO to approve them and choose their role. */
export function SignupQueue() {
  const signups = useWorkspaceStore((state) => state.pendingSignups);
  const approve = useWorkspaceStore((state) => state.approveSignup);
  const reject = useWorkspaceStore((state) => state.rejectSignup);

  return (
    <Panel aria-labelledby="signups-heading" className="col-span-full" padded>
      <PanelHeading
        description="People who signed up. They see nothing until you choose a role and approve them."
        id="signups-heading"
        title="Waiting for your approval"
      />
      {signups.length === 0 ? (
        <p className="mb-0 mt-4 text-sm text-muted">No one is waiting.</p>
      ) : (
        <ul className="mt-4 grid list-none gap-3 p-0">
          {signups.map((signup) => (
            <SignupCard key={signup.id} onApprove={approve} onReject={reject} signup={signup} />
          ))}
        </ul>
      )}
    </Panel>
  );
}
