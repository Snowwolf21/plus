import { formatTimestamp } from "@/lib/format";
import { jobStatusLabels } from "@/lib/production";
import type { JobWorkEvent } from "@/lib/types";
import { useWorkspaceStore } from "@/store/workspace-store";

export function JobChanges({ events }: { events: JobWorkEvent[] }) {
  const team = useWorkspaceStore((state) => state.team);

  const describe = (event: JobWorkEvent) => {
    if (event.kind === "status") {
      return ` moved ${event.jobId} to ${jobStatusLabels[event.newStatus].toLowerCase()}.`;
    }
    const verb = event.supersedesEventId ? " overrode a prior" : " assigned";
    const member = team.find((item) => item.id === event.newMemberId)?.name ?? "the unassigned queue";
    return `${verb} ${event.jobId} ${event.assignment} assignment to ${member}.`;
  };

  return (
    <div className="mt-5">
      <h3 className="m-0 text-sm font-semibold">Recent job changes</h3>
      <ul className="mt-3 grid gap-2 p-0 text-sm">
        {events.slice(0, 4).map((event) => (
          <li className="list-none text-muted" key={event.id}>
            <strong className="font-medium text-foreground">{event.actorName}</strong>
            {describe(event)}
            <time className="ml-2 text-xs" dateTime={event.createdAt}>
              {formatTimestamp(event.createdAt)}
            </time>
          </li>
        ))}
      </ul>
    </div>
  );
}
