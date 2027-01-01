import { Panel, PanelHeading } from "@/components/ui/panel";
import type { TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { ChangeRequestCard } from "./change-request-card";
import { RecentDecisions } from "./recent-decisions";

/** Role and account changes a manager asked for. The CEO decides them. */
export function ChangeRequests({ me }: { me: TeamMember }) {
  const requests = useWorkspaceStore((state) => state.teamChangeRequests);
  const decisions = useWorkspaceStore((state) => state.teamAdminEvents);
  const team = useWorkspaceStore((state) => state.team);
  const approve = useWorkspaceStore((state) => state.approveTeamChangeRequest);
  const reject = useWorkspaceStore((state) => state.rejectTeamChangeRequest);
  const isCeo = me.role === "ceo";

  const visible = isCeo ? requests : requests.filter((request) => request.requestedById === me.id);
  const pending = visible.filter((request) => request.status === "pending");
  // Every open request, then the last few decided ones.
  const shown = [...pending, ...visible.filter((request) => request.status !== "pending").slice(0, 5)];

  return (
    <Panel aria-labelledby="team-change-requests-heading" className="col-span-full" padded>
      <div className="flex items-start justify-between gap-4">
        <PanelHeading
          description={
            isCeo
              ? "Manager-submitted role and account changes take effect only after your approval."
              : "You administer the team. Role and account changes remain pending until the CEO decides."
          }
          id="team-change-requests-heading"
          title={isCeo ? "Team change approvals" : "Your team change requests"}
        />
        {isCeo && pending.length > 0 && (
          <span className="shrink-0 rounded-full bg-accent-wash px-3 py-1 text-xs font-semibold text-accent-strong">
            {pending.length} pending
          </span>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="mb-0 mt-4 text-sm text-muted">
          {isCeo ? "No team changes are waiting for approval." : "You have no team changes awaiting approval."}
        </p>
      ) : (
        <div className="mt-4 grid gap-3">
          {shown.map((request) => (
            <ChangeRequestCard
              canDecide={isCeo}
              key={request.id}
              memberName={team.find((member) => member.id === request.memberId)?.name}
              onApprove={approve}
              onReject={reject}
              request={request}
            />
          ))}
        </div>
      )}
      {isCeo && decisions.length > 0 && <RecentDecisions events={decisions} />}
    </Panel>
  );
}
