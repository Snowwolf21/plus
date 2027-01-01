import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PrintJob, Role } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Icon } from "../icon";
import { JobRow } from "./job-row";

const columns = [
  { label: "Task", width: "w-[15%]" },
  { label: "Customer", width: "w-[13%]" },
  { label: "Due date", width: "w-[7%]" },
  { label: "Quantity", width: "w-[7%]" },
  { label: "Unit price", width: "w-[8%]" },
  { label: "Total Price", width: "w-[9%]" },
  { label: "Designer", width: "w-[12%]" },
  { label: "Operator", width: "w-[12%]" },
  { label: "Status", width: "w-[9%]" },
  { label: "Next action", width: "w-[8%]" },
];

export function JobList({ jobs, role }: { jobs: PrintJob[]; role: Role }) {
  const team = useWorkspaceStore((state) => state.team);
  const assignmentLocks = useWorkspaceStore((state) => state.assignmentLocks);
  const lockedAssignments = new Set(assignmentLocks.map((lock) => `${lock.jobId}:${lock.assignment}`));
  const moveJob = useWorkspaceStore((state) => state.moveJob);
  const assignJobMember = useWorkspaceStore((state) => state.assignJobMember);

  if (jobs.length === 0) return <NoJobs />;

  return (
    <div className="overflow-x-auto max-sm:overflow-visible">
      <Table aria-label="Print jobs" className="min-w-300 max-sm:block max-sm:min-w-0">
        <TableHead className="max-sm:hidden">
          <TableRow className="bg-background">
            {columns.map((column) => (
              <TableHeader className={column.width} key={column.label} scope="col">
                {column.label}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
          {jobs.map((job) => (
            <JobRow
              job={job}
              designerLocked={lockedAssignments.has(`${job.taskId}:designer`)}
              operatorLocked={lockedAssignments.has(`${job.taskId}:operator`)}
              key={job.taskId}
              onAssignMember={assignJobMember}
              onMove={moveJob}
              role={role}
              team={team}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function NoJobs() {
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
