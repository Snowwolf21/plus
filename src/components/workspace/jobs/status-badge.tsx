import { jobStatusLabels, type JobStatus } from "@/lib/production";

const statusStyles: Record<JobStatus, string> = {
  awaiting_design: "bg-slate-100 text-slate-700",
  in_design: "bg-accent-wash text-accent-strong",
  needs_clarification: "bg-slate-100 text-slate-800",
  ready_for_print: "bg-emerald-100 text-emerald-900",
  printing: "bg-slate-200 text-slate-800",
  complete: "bg-slate-100 text-slate-700",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`inline-flex min-h-7 items-center gap-2 rounded-full px-3 text-xs font-medium ${statusStyles[status]}`}>
      <i aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {jobStatusLabels[status]}
    </span>
  );
}
