import { Panel, PanelHeading } from "@/components/ui/panel";
import { useWorkspaceStore } from "@/store/workspace-store";
import { ChangeRequestCard } from "./change-request-card";
import { RecentDecisions } from "./recent-decisions";

/** Role and account changes managers asked for before they became read-only. The CEO decides them. */
export function ChangeRequests() {
  const requests = useWorkspaceStore((state) => state.teamChangeRequests);
  const decisions = useWorkspaceStore((state) => state.teamAdminEvents);
  const team = useWorkspaceStore((state) => state.team);
  const approve = useWorkspaceStore((state) => state.approveTeamChangeRequest);
  const reject = useWorkspaceStore((state) => state.rejectTeamChangeRequest);

  const pending = requests.filter((request) => request.status === "pending");
  // Every open request, then the last few decided ones.
  const shown = [...pending, ...requests.filter((request) => request.status !== "pending").slice(0, 5)];

  return (
    <Panel aria-labelledby="team-change-requests-heading" className="col-span-full" padded>
      <div className="flex items-start justify-between gap-4">
        <PanelHeading
          description="Approvals and changes to the team. Only you can change roles and accounts."
          id="team-change-requests-heading"
          title="Team changes"
        />
        {pending.length > 0 && (
          <span className="shrink-0 rounded-full bg-accent-wash px-3 py-1 text-xs font-semibold text-accent-strong">
            {pending.length} pending
          </span>
        )}
      </div>
      {requests.length === 0 ? (
        <p className="mb-0 mt-4 text-sm text-muted">No team changes are waiting for approval.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {shown.map((request) => (
            <ChangeRequestCard
              canDecide
              key={request.id}
              memberName={team.find((member) => member.id === request.memberId)?.name}
              onApprove={approve}
              onReject={reject}
              request={request}
            />
          ))}
        </div>
      )}
      {decisions.length > 0 && <RecentDecisions events={decisions} />}
    </Panel>
  );
}
