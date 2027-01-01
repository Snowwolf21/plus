import type { TeamAdminEvent } from "@/lib/types";

export function RecentDecisions({ events }: { events: TeamAdminEvent[] }) {
  return (
    <div className="mt-5">
      <h3 className="m-0 text-sm font-semibold">Recent decisions</h3>
      <ul className="mt-3 grid gap-2 p-0 text-sm">
        {events.slice(0, 5).map((event) => (
          <li className="list-none text-muted" key={event.id}>
            <strong className="font-medium text-foreground">{event.decidedByName}</strong>
            {` ${event.outcome} ${event.memberName}’s ${event.kind} change `}
            {`(${event.previousValue} → ${event.newValue})`}
            {event.reason && `: ${event.reason}`}
          </li>
        ))}
      </ul>
    </div>
  );
}
