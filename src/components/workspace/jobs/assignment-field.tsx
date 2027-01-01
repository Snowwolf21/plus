import { Select } from "@/components/ui/input";
import { MobileLabel } from "@/components/ui/table";
import { canManageOrders, roleLabels, type PrintJob, type Role, type TeamMember } from "@/lib/production";
import type { AssignmentKind } from "@/lib/types";
import { useWorkspaceStore } from "@/store/workspace-store";

/** Who designs or prints a job. Managers and the CEO can change it. */
export function AssignmentField({
  kind,
  job,
  role,
  team,
  lockedByCeo,
  onAssignMember,
}: {
  kind: AssignmentKind;
  job: PrintJob;
  role: Role;
  team: TeamMember[];
  lockedByCeo: boolean;
  onAssignMember: (jobId: string, kind: AssignmentKind, memberId: string | null) => void;
}) {
  const memberId = kind === "designer" ? job.designerId : job.operatorId;
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  return (
    <div className="grid min-w-0 gap-1">
      <MobileLabel>{roleLabels[kind]}</MobileLabel>
      {canManageOrders(role) ? (
        <Select
          aria-label={`Assign ${kind} for ${job.taskId}`}
          className="min-w-0 px-2 text-xs max-sm:max-w-40"
          disabled={lockedByCeo || isSaving}
          onChange={(event) => onAssignMember(job.taskId, kind, event.target.value || null)}
          value={memberId ?? ""}
        >
          {/* A job always has a designer, but may have no operator yet. */}
          {kind === "operator" && <option value="">Unassigned</option>}
          {team
            .filter((member) => member.role === kind)
            .map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}{member.active ? "" : " (inactive)"}
              </option>
            ))}
        </Select>
      ) : (
        <span>{team.find((member) => member.id === memberId)?.name ?? "Unassigned"}</span>
      )}
      {lockedByCeo && <span className="text-xs text-muted">CEO decision</span>}
    </div>
  );
}
