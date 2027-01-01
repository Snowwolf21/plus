import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getWorkload } from "@/lib/jobs";
import { roleLabels, type TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";

type Worker = TeamMember & { role: "designer" | "operator" };

export function WorkloadTable() {
  const jobs = useWorkspaceStore((state) => state.jobs);
  const team = useWorkspaceStore((state) => state.team);
  const selectedMemberId = useWorkspaceStore((state) => state.selectedWorkloadMemberId);
  const selectMember = useWorkspaceStore((state) => state.selectWorkloadMember);
  // Designers first, then operators, each by name.
  const workers = team
    .filter((member): member is Worker => member.role === "designer" || member.role === "operator")
    .sort((first, second) => first.role.localeCompare(second.role) || first.name.localeCompare(second.name));

  return (
    <div className="mt-4 contain-paint overflow-x-auto">
      <Table aria-label="Designer and operator workload" className="min-w-175">
        <TableHead>
          <TableRow className="bg-background">
            <TableHeader scope="col">Team member</TableHeader>
            <TableHeader scope="col">Assigned</TableHeader>
            <TableHeader scope="col">Waiting</TableHeader>
            <TableHeader scope="col">In progress</TableHeader>
            <TableHeader scope="col">Completed</TableHeader>
            <TableHeader scope="col"><span className="sr-only">Jobs</span></TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {workers.map((member) => {
            const assigned = jobs.filter(
              (job) => (member.role === "designer" ? job.designerId : job.operatorId) === member.id,
            );
            const { waiting, inProgress, completed } = getWorkload(member.role, assigned);
            const isSelected = selectedMemberId === member.id;

            return (
              <TableRow className={isSelected ? "bg-accent-wash" : ""} key={member.id}>
                <TableCell>
                  <div className="grid gap-1">
                    <strong>{member.name}</strong>
                    <span className="text-xs text-muted">{roleLabels[member.role]}</span>
                    {!member.active && <span className="text-xs text-muted">Inactive</span>}
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">{assigned.length}</TableCell>
                <TableCell className="tabular-nums">{waiting}</TableCell>
                <TableCell className="tabular-nums">{inProgress}</TableCell>
                <TableCell className="tabular-nums">{completed}</TableCell>
                <TableCell className="text-right">
                  <Button
                    aria-pressed={isSelected}
                    onClick={() => selectMember(isSelected ? null : member.id)}
                    size="small"
                    type="button"
                    variant={isSelected ? "outline" : "quiet"}
                  >
                    {isSelected ? "Showing jobs" : "View jobs"}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
