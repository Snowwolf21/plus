// The .ts extension lets `node --test` load this file without a build step.
import {
  isInOperatorQueue,
  type JobStatus,
  type PrintJob,
  type Role,
  type WorkspaceSection,
} from "./production.ts";
import type { CustomerSummary, FilterStatus, WorkflowCounts } from "./types";

export function countJobs(jobs: PrintJob[]): WorkflowCounts {
  const count = (status: JobStatus) => jobs.filter((job) => job.status === status).length;
  return {
    active: jobs.length - count("complete"),
    awaitingDesign: count("awaiting_design"),
    designing: count("in_design"),
    needsClarification: count("needs_clarification"),
    readyToPrint: count("ready_for_print"),
    printing: count("printing"),
    complete: count("complete"),
  };
}

type JobView = {
  role: Role;
  userId: string;
  section: WorkspaceSection;
  selectedMemberId: string | null;
  status: FilterStatus;
  search: string;
};

// Which jobs belong on the current screen, before the user's own filters.
function isInView(job: PrintJob, { role, userId, section, selectedMemberId }: JobView) {
  if (section === "orders") return job.status !== "complete";
  if (role === "designer") return job.designerId === userId && job.status !== "complete";
  if (role === "operator") return isInOperatorQueue(job, userId);
  if (section === "workload") {
    return (
      !selectedMemberId ||
      job.designerId === selectedMemberId ||
      job.operatorId === selectedMemberId
    );
  }
  if (section === "overview" || section === "production") return job.status !== "complete";
  return true;
}

export function filterJobs(jobs: PrintJob[], view: JobView): PrintJob[] {
  const query = view.search.trim().toLowerCase();
  return jobs.filter(
    (job) =>
      isInView(job, view) &&
      (view.status === "all" || job.status === view.status) &&
      (!query ||
        [job.taskId, job.orderId, job.customer, job.product]
          .join(" ")
          .toLowerCase()
          .includes(query)),
  );
}

export type JobAction = { label: string; next: JobStatus; secondary?: boolean };

/** The buttons a role is offered. The database has the final say on each move. */
export function getJobActions(role: Role, status: JobStatus): JobAction[] {
  if (role === "designer") {
    if (status === "awaiting_design" || status === "needs_clarification") {
      return [{ label: "Start design", next: "in_design" }];
    }
    if (status === "in_design") {
      return [
        { label: "Ready for print", next: "ready_for_print" },
        { label: "Request changes", next: "needs_clarification", secondary: true },
      ];
    }
  }
  if (role === "operator") {
    if (status === "ready_for_print") return [{ label: "Start printing", next: "printing" }];
    if (status === "printing") return [{ label: "Mark complete", next: "complete" }];
  }
  return [];
}

/** Progress through one person's own stage: design ends at print handoff. */
export function getWorkload(role: "designer" | "operator", jobs: PrintJob[]) {
  const count = (...statuses: JobStatus[]) =>
    jobs.filter((job) => statuses.includes(job.status)).length;
  return role === "designer"
    ? {
        waiting: count("awaiting_design", "needs_clarification"),
        inProgress: count("in_design"),
        completed: count("ready_for_print", "printing", "complete"),
      }
    : {
        waiting: count("ready_for_print"),
        inProgress: count("printing"),
        completed: count("complete"),
      };
}

export function summarizeCustomers(jobs: PrintJob[]): CustomerSummary[] {
  const customers = new Map<string, CustomerSummary>();
  for (const job of jobs) {
    const key = job.customer.trim().toLowerCase();
    const customer = customers.get(key) ?? {
      name: job.customer,
      email: job.customerEmail,
      phone: job.customerPhone,
      jobs: [],
      totalCents: 0,
    };
    customer.jobs.push(job);
    customer.totalCents += job.unitPriceCents * job.quantity;
    customers.set(key, customer);
  }
  return Array.from(customers.values());
}
