import { jobStatusLabels, type PrintJob, type Role } from "@/lib/production";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { JobWorkEvent, TeamMember } from "./types";

export function TeamWorkloadView({
  jobs,
  jobEvents,
  team,
  selectedMemberId,
  onSelectMember,
}: {
  jobs: PrintJob[];
  jobEvents: JobWorkEvent[];
  team: TeamMember[];
  selectedMemberId: string | null;
  onSelectMember: (memberId: string | null) => void;
}) {
  const workers = team
    .filter(
      (member): member is TeamMember & { role: "designer" | "operator" } =>
        member.role === "designer" || member.role === "operator",
    )
    .sort((first, second) =>
      first.role === second.role
        ? first.name.localeCompare(second.name)
        : first.role.localeCompare(second.role),
    );

  return (
    <section
      aria-labelledby="team-workload-heading"
      className="rounded-lg border border-soft bg-surface p-5 max-sm:p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight" id="team-workload-heading">
            Work by team member
          </h2>
          <p className="mt-1 max-w-[68ch] text-sm text-muted">
            Follow assigned jobs through each person&apos;s stage. Design work is complete at print handoff; operator work is complete when the job closes.
          </p>
        </div>
        {selectedMemberId && (
          <Button
            className="shrink-0"
            onClick={() => onSelectMember(null)}
            size="small"
            type="button"
            variant="quiet"
          >
            Show all jobs
          </Button>
        )}
      </div>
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
              const assignedJobs = jobs.filter((job) =>
                member.role === "designer"
                  ? job.designerId === member.id
                  : job.operatorId === member.id,
              );
              const metrics = workloadFor(member.role, assignedJobs);

              return (
                <TableRow
                  className={selectedMemberId === member.id ? "bg-accent-wash" : ""}
                  key={member.id}
                >
                  <TableCell>
                    <div className="grid gap-1">
                      <strong>{member.name}</strong>
                      <span className="text-xs text-muted">
                        {member.role === "designer" ? "Designer" : "Operator"}
                      </span>
                      {!member.active && (
                        <span className="text-xs text-muted">Inactive</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">{assignedJobs.length}</TableCell>
                  <TableCell className="tabular-nums">{metrics.waiting}</TableCell>
                  <TableCell className="tabular-nums">{metrics.inProgress}</TableCell>
                  <TableCell className="tabular-nums">{metrics.completed}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      aria-pressed={selectedMemberId === member.id}
                      onClick={() =>
                        onSelectMember(
                          selectedMemberId === member.id ? null : member.id,
                        )
                      }
                      size="small"
                      type="button"
                      variant={selectedMemberId === member.id ? "outline" : "quiet"}
                    >
                      {selectedMemberId === member.id ? "Showing jobs" : "View jobs"}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {jobEvents.length > 0 && (
        <div className="mt-5">
          <h3 className="m-0 text-sm font-semibold">Recent job changes</h3>
          <ul className="mt-3 grid gap-2 p-0 text-sm">
            {jobEvents.slice(0, 4).map((event) => (
              <li className="list-none text-muted" key={event.id}>
                <strong className="font-medium text-foreground">{event.actorName}</strong>
                {event.kind === "status"
                  ? ` moved ${event.jobId} to ${jobStatusLabels[event.newStatus].toLowerCase()}.`
                  : `${event.supersedesEventId ? " overrode a prior" : " assigned"} ${event.jobId} ${event.assignment} assignment to ${team.find((member) => member.id === event.newMemberId)?.name ?? "the unassigned queue"}.`}
                <time className="ml-2 text-xs" dateTime={event.createdAt}>
                  {new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  }).format(new Date(event.createdAt))}
                </time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function workloadFor(role: Extract<Role, "designer" | "operator">, jobs: PrintJob[]) {
  if (role === "designer") {
    return {
      waiting: jobs.filter(
        (job) =>
          job.status === "awaiting_design" ||
          job.status === "needs_clarification",
      ).length,
      inProgress: jobs.filter((job) => job.status === "in_design").length,
      completed: jobs.filter(
        (job) =>
          job.status === "ready_for_print" ||
          job.status === "printing" ||
          job.status === "complete",
      ).length,
    };
  }

  return {
    waiting: jobs.filter((job) => job.status === "ready_for_print").length,
    inProgress: jobs.filter((job) => job.status === "printing").length,
    completed: jobs.filter((job) => job.status === "complete").length,
  };
}
