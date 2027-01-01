import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Role, TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { RoleSelect } from "./role-select";

const awaitingNote = <span className="mt-1 block text-xs text-muted">Awaiting CEO approval</span>;

export function MemberRow({
  member,
  isManager,
  pendingRole,
  pendingActive,
  onRoleChange,
  onToggleActive,
}: {
  member: TeamMember;
  isManager: boolean;
  pendingRole: boolean;
  pendingActive: boolean;
  onRoleChange: (id: string, role: Role) => void;
  onToggleActive: (id: string) => void;
}) {
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  return (
    <TableRow className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-3 max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:p-3">
      <TableCell className="min-w-52 max-sm:col-span-2 max-sm:block max-sm:p-0">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar aria-hidden="true" className="shrink-0 text-xs" name={member.name} />
          <span className="grid min-w-0 gap-0.5">
            <strong className="truncate font-semibold">{member.name}</strong>
            <span className="truncate text-xs text-muted">{member.email}</span>
          </span>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-1 max-sm:row-start-2 max-sm:p-0">
        <label className="block">
          <span className="sr-only">Role for {member.name}</span>
          <RoleSelect
            className="px-2 text-xs"
            disabled={isSaving || (isManager && pendingRole)}
            onChange={(role) => onRoleChange(member.id, role)}
            value={member.role}
          />
        </label>
        {pendingRole && awaitingNote}
      </TableCell>
      <TableCell className="max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0">
        <Button
          aria-label={`${member.active ? "Deactivate" : "Activate"} ${member.name}`}
          className={`w-full justify-start px-2 text-xs ${member.active ? "text-success" : "text-muted"}`}
          disabled={isSaving || (isManager && pendingActive)}
          onClick={() => onToggleActive(member.id)}
          type="button"
          variant="quiet"
        >
          <span aria-hidden="true" className={`size-2 rounded-full ${member.active ? "bg-success" : "bg-slate-400"}`} />
          {member.active ? "Active" : "Inactive"}
        </Button>
        {pendingActive && awaitingNote}
      </TableCell>
    </TableRow>
  );
}
