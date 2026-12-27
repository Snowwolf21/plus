import {
  formatCurrency,
  formatPrintSize,
  jobStatusLabels,
  type JobStatus,
  type PrintJob,
  type Role,
} from "@/lib/production";
import { formatDueDate } from "./config";
import { Icon } from "./icon";

export function JobList({
  jobs,
  role,
  onMove,
}: {
  jobs: PrintJob[];
  role: Role;
  onMove: (job: PrintJob, next: JobStatus) => void;
}) {
  if (jobs.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-mark"><Icon name="check" size={22} /></span>
        <h3>No jobs in this view</h3>
        <p>Try another status or search term, or check back after the next handoff.</p>
      </div>
    );
  }

  return (
    <div aria-label="Print jobs" className="job-table" role="table">
      <div className="job-table-head" role="row">
        <span role="columnheader">Task</span>
        <span role="columnheader">Customer</span>
        <span role="columnheader">Due date</span>
        <span role="columnheader">Quantity</span>
        <span role="columnheader">Status</span>
        <span role="columnheader">Next action</span>
      </div>
      {jobs.map((job) => (
        <JobRow job={job} key={job.taskId} onMove={onMove} role={role} />
      ))}
    </div>
  );
}

function JobRow({
  job,
  role,
  onMove,
}: {
  job: PrintJob;
  role: Role;
  onMove: (job: PrintJob, next: JobStatus) => void;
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

  return (
    <div className="job-row" role="row">
      <div className="job-cell job-task" role="cell">
        <span className="task-reference">{job.taskId}</span>
        <strong>{job.product}</strong>
        <small>{formatPrintSize(job)} <span aria-hidden="true">/</span> {job.material}</small>
      </div>
      <div className="job-cell job-customer" role="cell">
        <strong>{job.customer}</strong>
        <small>{job.orderId}</small>
      </div>
      <div className="job-cell job-due" role="cell">
        <span>{formatDueDate(job.dueDate)}</span>
      </div>
      <div className="job-cell job-quantity" role="cell">
        <strong>{job.quantity.toLocaleString("en-US")}</strong>
        <small>{formatCurrency(job.unitPriceCents)} per unit</small>
        <small>Line total {formatCurrency(job.unitPriceCents * job.quantity)}</small>
      </div>
      <div className="job-cell job-status" role="cell">
        <span className={`status-label status-label--${job.status.replaceAll("_", "-")}`}>
          <i aria-hidden="true" />
          {jobStatusLabels[job.status]}
        </span>
      </div>
      <div className={`job-cell job-action${actions.length === 0 ? " job-action--empty" : ""}`} role="cell">
        {actions.length > 0 ? (
          <div className="row-actions">
            {actions.map((action) => (
              <button
                className={`button button--small${action.secondary ? " button--quiet" : " button--outline"}`}
                key={action.next}
                onClick={() => onMove(job, action.next)}
                type="button"
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="no-action">—</span>
        )}
      </div>
    </div>
  );
}
