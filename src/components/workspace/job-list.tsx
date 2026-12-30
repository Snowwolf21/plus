import {
  formatCurrency,
  formatPrintSize,
  jobStatusLabels,
  type JobStatus,
  type PrintJob,
  type Role,
  type TeamMember,
} from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDueDate } from "./config";
import { Icon } from "./icon";
import type { JobWorkEvent } from "./types";

const statusStyles: Record<JobStatus, string> = {
  awaiting_design: "bg-slate-100 text-slate-700",
  in_design: "bg-accent-wash text-accent-strong",
  needs_clarification: "bg-slate-100 text-slate-800",
  ready_for_print: "bg-emerald-100 text-emerald-900",
  printing: "bg-slate-200 text-slate-800",
  complete: "bg-slate-100 text-slate-700",
};

export function JobList({
  jobs,
  role,
  team,
  jobEvents,
  onMove,
  onAssignMember,
}: {
  jobs: PrintJob[];
  role: Role;
  team: TeamMember[];
  jobEvents: JobWorkEvent[];
  onMove: (job: PrintJob, next: JobStatus) => void;
  onAssignMember: (
    jobId: string,
    kind: "designer" | "operator",
    memberId: string | null,
  ) => void;
}) {
  if (jobs.length === 0) {
    return (
      <div className="grid justify-items-center px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-accent-wash text-accent">
          <Icon name="check" size={22} />
        </span>
        <h3 className="mt-4 text-base font-semibold">No jobs in this view</h3>
        <p className="mt-1 max-w-[42ch] text-sm text-muted">
          Try another status or search term, or check back after the next handoff.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto max-sm:overflow-visible">
      <Table aria-label="Print jobs" className="min-w-300 max-sm:block max-sm:min-w-0">
        <TableHead className="max-sm:hidden">
          <TableRow className="bg-background">
            <TableHeader scope="col" className="w-[15%]">Task</TableHeader>
            <TableHeader scope="col" className="w-[13%]">Customer</TableHeader>
            <TableHeader scope="col" className="w-[7%]">Due date</TableHeader>
            <TableHeader scope="col" className="w-[7%]">Quantity</TableHeader>
            <TableHeader scope="col" className="w-[8%]">Unit price</TableHeader>
            <TableHeader scope="col" className="w-[9%]">Total Price</TableHeader>
            <TableHeader scope="col" className="w-[12%]">Designer</TableHeader>
            <TableHeader scope="col" className="w-[12%]">Operator</TableHeader>
            <TableHeader scope="col" className="w-[9%]">Status</TableHeader>
            <TableHeader scope="col" className="w-[8%]">Next action</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
          {jobs.map((job) => (
            <JobRow
              job={job}
              key={job.taskId}
              onAssignMember={onAssignMember}
              onMove={onMove}
              role={role}
              team={team}
              jobEvents={jobEvents}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function JobRow({
  job,
  role,
  team,
  jobEvents,
  onMove,
  onAssignMember,
}: {
  job: PrintJob;
  role: Role;
  team: TeamMember[];
  jobEvents: JobWorkEvent[];
  onMove: (job: PrintJob, next: JobStatus) => void;
  onAssignMember: (
    jobId: string,
    kind: "designer" | "operator",
    memberId: string | null,
  ) => void;
}) {
  const actions: { label: string; next: JobStatus; secondary?: boolean }[] = [];

  if (role === "designer") {
    if (job.status === "awaiting_design" || job.status === "needs_clarification") {
      actions.push({ label: "Start design", next: "in_design" });
    } else if (job.status === "in_design") {
      actions.push({ label: "Ready for print", next: "ready_for_print" });
      actions.push({ label: "Request changes", next: "needs_clarification", secondary: true });
    }
  } else if (role === "operator") {
    if (job.status === "ready_for_print") {
      actions.push({ label: "Start printing", next: "printing" });
    } else if (job.status === "printing") {
      actions.push({ label: "Mark complete", next: "complete" });
    }
  }

  const canManageAssignments = role === "ceo" || role === "manager";
  const designers = team.filter((member) => member.role === "designer");
  const operators = team.filter((member) => member.role === "operator");
  const designer = team.find((member) => member.id === job.designerId);
  const operator = team.find((member) => member.id === job.operatorId);
  const latestDesignerAssignment = jobEvents.find(
    (event) =>
      event.kind === "assignment" &&
      event.assignment === "designer" &&
      event.jobId === job.taskId,
  );
  const latestOperatorAssignment = jobEvents.find(
    (event) =>
      event.kind === "assignment" &&
      event.assignment === "operator" &&
      event.jobId === job.taskId,
  );
  const designerLockedByCeo =
    role === "manager" && latestDesignerAssignment?.actorRole === "ceo";
  const operatorLockedByCeo =
    role === "manager" && latestOperatorAssignment?.actorRole === "ceo";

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
          <span className="hidden text-xs text-muted max-sm:block">Quantity</span>
          <strong>{job.quantity.toLocaleString("en-US")}</strong>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-1 max-sm:row-start-3 max-sm:p-0">
        <div className="grid gap-1">
          <span className="hidden text-xs text-muted max-sm:block">Unit price</span>
          <strong>{formatCurrency(job.unitPriceCents)}</strong>
        </div>
      </TableCell>
      <TableCell className="max-sm:col-start-2 max-sm:row-start-3 max-sm:justify-self-end max-sm:p-0">
        <div className="grid justify-items-end gap-1">
          <span className="hidden text-xs text-muted max-sm:block">Line total</span>
          <strong>{formatCurrency(job.unitPriceCents * job.quantity)}</strong>
        </div>
      </TableCell>
      <TableCell className="min-w-0 max-sm:col-start-1 max-sm:row-start-4 max-sm:p-0">
        <div className="grid min-w-0 gap-1">
          <span className="hidden text-xs text-muted max-sm:block">Designer</span>
          {canManageAssignments ? (
            <Select
              aria-label={`Assign designer for ${job.taskId}`}
              className="min-w-0 px-2 text-xs max-sm:max-w-40"
              disabled={designerLockedByCeo}
              onChange={(event) =>
                onAssignMember(job.taskId, "designer", event.target.value)
              }
              value={job.designerId}
            >
              {designers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}{member.active ? "" : " (inactive)"}
                </option>
              ))}
            </Select>
          ) : (
            <span>{designer?.name ?? "Unassigned"}</span>
          )}
          {designerLockedByCeo && (
            <span className="text-xs text-muted">CEO decision</span>
          )}
        </div>
      </TableCell>
      <TableCell className="min-w-0 max-sm:col-start-2 max-sm:row-start-4 max-sm:p-0">
        <div className="grid min-w-0 gap-1">
          <span className="hidden text-xs text-muted max-sm:block">Operator</span>
          {canManageAssignments ? (
            <Select
              aria-label={`Assign operator for ${job.taskId}`}
              className="min-w-0 px-2 text-xs max-sm:max-w-40"
              disabled={operatorLockedByCeo}
              onChange={(event) =>
                onAssignMember(
                  job.taskId,
                  "operator",
                  event.target.value || null,
                )
              }
              value={job.operatorId ?? ""}
            >
              <option value="">Unassigned</option>
              {operators.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}{member.active ? "" : " (inactive)"}
                </option>
              ))}
            </Select>
          ) : (
            <span>{operator?.name ?? "Unassigned"}</span>
          )}
          {operatorLockedByCeo && (
            <span className="text-xs text-muted">CEO decision</span>
          )}
        </div>
      </TableCell>
      <TableCell className="max-sm:col-span-2 max-sm:row-start-5 max-sm:p-0">
        <span className={`inline-flex min-h-7 items-center gap-2 rounded-full px-3 text-xs font-medium ${statusStyles[job.status]}`}>
          <i aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {jobStatusLabels[job.status]}
        </span>
      </TableCell>
      <TableCell className="max-sm:col-span-2 max-sm:row-start-6 max-sm:p-0">
        {actions.length > 0 ? (
          <div className="flex flex-wrap justify-end gap-2 max-sm:justify-start">
            {actions.map((action) => (
              <Button
                key={action.next}
                onClick={() => onMove(job, action.next)}
                size="small"
                type="button"
                variant={action.secondary ? "quiet" : "outline"}
              >
                {action.label}
              </Button>
            ))}
          </div>
        ) : (
          <span className="text-muted" aria-hidden="true">—</span>
        )}
      </TableCell>
    </TableRow>
  );
}
