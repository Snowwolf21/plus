import { isInOperatorQueue, type PrintJob, type Role } from "@/lib/production";
import type { WorkflowCounts } from "@/lib/types";

type MetricData = {
  userId: string;
  jobs: PrintJob[];
  counts: WorkflowCounts;
  designQueueSize: number;
};

export type Metric = { label: string; value: number; note: string };

// A record, so adding a role without its cards is a type error.
const metricsByRole: Record<Role, (data: MetricData) => Metric[]> = {
  ceo: ({ counts }) => [
    { label: "Active jobs", value: counts.active, note: "Across all stages" },
    {
      label: "Before print",
      value: counts.awaitingDesign + counts.designing + counts.needsClarification,
      note: `${counts.needsClarification} ${counts.needsClarification === 1 ? "needs" : "need"} clarification`,
    },
    { label: "Print queue", value: counts.readyToPrint + counts.printing, note: `${counts.readyToPrint} ready to start` },
    { label: "Completed", value: counts.complete, note: "All time" },
  ],
  manager: ({ counts }) => [
    { label: "Open jobs", value: counts.active, note: "Across all stages" },
    { label: "Awaiting design", value: counts.awaitingDesign, note: "Ready for assignment" },
    { label: "Needs attention", value: counts.needsClarification, note: "Clarification requested" },
    { label: "Ready for print", value: counts.readyToPrint, note: "Waiting for an operator" },
  ],
  designer: ({ jobs, userId }) => {
    const assigned = jobs.filter((job) => job.designerId === userId && job.status !== "complete");
    const withStatus = (status: PrintJob["status"]) => assigned.filter((job) => job.status === status).length;
    return [
      { label: "Assigned to you", value: assigned.length, note: "All unfinished jobs" },
      { label: "To start", value: withStatus("awaiting_design"), note: "Waiting in your queue" },
      { label: "In progress", value: withStatus("in_design"), note: "Currently being designed" },
      { label: "Need clarification", value: withStatus("needs_clarification"), note: "Waiting on the manager" },
    ];
  },
  operator: ({ jobs, userId, designQueueSize }) => {
    const queue = jobs.filter((job) => isInOperatorQueue(job, userId));
    return [
      { label: "Ready to start", value: queue.filter((job) => job.status === "ready_for_print").length, note: "Approved for production" },
      { label: "Currently printing", value: queue.filter((job) => job.status === "printing").length, note: "Your active print runs" },
      { label: "Completed", value: jobs.filter((job) => job.status === "complete" && job.operatorId === userId).length, note: "Finished by you" },
      { label: "Design queue", value: designQueueSize, note: "Not yet print-ready" },
    ];
  },
};

export function getRoleMetrics(role: Role, data: MetricData): Metric[] {
  return metricsByRole[role](data);
}
