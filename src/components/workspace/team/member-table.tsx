import { Panel, PanelBar, PanelHeading } from "@/components/ui/panel";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { MemberRow } from "./member-row";

export function MemberTable({ me }: { me: TeamMember }) {
  const team = useWorkspaceStore((state) => state.team);
  const requests = useWorkspaceStore((state) => state.teamChangeRequests);
  const changeRole = useWorkspaceStore((state) => state.updateTeamRole);
  const toggleActive = useWorkspaceStore((state) => state.toggleTeamMember);
  const isPending = (memberId: string, kind: "role" | "active") =>
    requests.some(
      (request) => request.memberId === memberId && request.kind === kind && request.status === "pending",
    );

  return (
    <Panel aria-labelledby="team-heading" className="min-w-0 overflow-hidden">
      <PanelBar className="min-h-20 gap-4">
        <PanelHeading
          description={
            me.role === "manager"
              ? "Everyone on the team and their role. Only the CEO can make changes."
              : "Change roles and turn accounts on or off."
          }
          id="team-heading"
          small
          title="Workspace members"
        />
        <span className="shrink-0 text-xs text-muted">{team.length} people</span>
      </PanelBar>
      <div className="overflow-x-auto max-sm:overflow-visible">
        <Table className="min-w-150 max-sm:block max-sm:min-w-0">
          <TableHead className="max-sm:hidden">
            <TableRow className="bg-background">
              <TableHeader scope="col">Person</TableHeader>
              <TableHeader scope="col">Role</TableHeader>
              <TableHeader scope="col">Account</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
            {team.map((member) => (
              <MemberRow
                readOnly={me.role === "manager"}
                key={member.id}
                member={member}
                onRoleChange={changeRole}
                onToggleActive={toggleActive}
                pendingActive={isPending(member.id, "active")}
                pendingRole={isPending(member.id, "role")}
              />
            ))}
          </TableBody>
        </Table>
      </div>
    </Panel>
  );
}
