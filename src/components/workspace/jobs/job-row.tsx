import { MobileLabel, TableCell, TableRow } from "@/components/ui/table";
import { formatDueDate } from "@/lib/format";
import {
  formatCurrency,
  formatPrintSize,
  type JobStatus,
  type PrintJob,
  type Role,
  type TeamMember,
} from "@/lib/production";
import type { AssignmentKind } from "@/lib/types";
import { AssignmentField } from "./assignment-field";
import { JobActions } from "./job-actions";
import { StatusBadge } from "./status-badge";

/** One job: a table row on wide screens, a card on phones. */
export function JobRow({
  job,
  role,
  team,
  designerLocked,
  operatorLocked,
  onMove,
  onAssignMember,
}: {
  job: PrintJob;
  role: Role;
  team: TeamMember[];
  designerLocked: boolean;
  operatorLocked: boolean;
  onMove: (job: PrintJob, next: JobStatus) => void;
  onAssignMember: (jobId: string, kind: AssignmentKind, memberId: string | null) => void;
}) {
  const assignment = { job, role, team, onAssignMember };

  return (
    <TableRow className="align-middle max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:gap-y-2 max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:bg-surface max-sm:p-4">
      <TableCell className="min-w-0 max-sm:col-start-1 max-sm:row-start-1 max-sm:p-0">
        <div className="grid gap-1">
          <span className="font-mono text-xs text-muted">{job.taskId}</span>
          <strong>{job.product}</strong>
          <span className="text-xs text-muted">{formatPrintSize(job)} / {job.material}</span>
        </div>
      </TableCell>
      <TableCell className="min-w-0 max-sm:col-start-1 max-sm:row-start-2 max-sm:p-0">
        <div className="grid gap-1">
          <strong>{job.customer}</strong>
          <span className="text-xs text-muted">{job.orderId}</span>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-2 max-sm:row-start-1 max-sm:justify-self-end max-sm:p-0">
        <span className="text-sm">{formatDueDate(job.dueDate)}</span>
      </TableCell>
      <TableCell className="max-sm:col-start-2 max-sm:row-start-2 max-sm:justify-self-end max-sm:p-0">
        <div className="grid justify-items-end gap-1">
          <MobileLabel>Quantity</MobileLabel>
          <strong>{job.quantity.toLocaleString("en-US")}</strong>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-1 max-sm:row-start-3 max-sm:p-0">
        <div className="grid gap-1">
          <MobileLabel>Unit price</MobileLabel>
          <strong>{formatCurrency(job.unitPriceCents)}</strong>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-2 max-sm:row-start-3 max-sm:justify-self-end max-sm:p-0">
        <div className="grid justify-items-end gap-1">
          <MobileLabel>Line total</MobileLabel>
          <strong>{formatCurrency(job.unitPriceCents * job.quantity)}</strong>
        </div>
      </TableCell>
      <TableCell className="min-w-0 max-sm:col-start-1 max-sm:row-start-4 max-sm:p-0">
        <AssignmentField kind="designer" lockedByCeo={designerLocked} {...assignment} />
      </TableCell>
      <TableCell className="min-w-0 max-sm:col-start-2 max-sm:row-start-4 max-sm:p-0">
        <AssignmentField kind="operator" lockedByCeo={operatorLocked} {...assignment} />
      </TableCell>
      <TableCell className="max-sm:col-span-2 max-sm:row-start-5 max-sm:p-0">
        <StatusBadge status={job.status} />
      </TableCell>
      <TableCell className="max-sm:col-span-2 max-sm:row-start-6 max-sm:p-0">
        <JobActions job={job} onMove={onMove} role={role} />
      </TableCell>
    </TableRow>
  );
}
