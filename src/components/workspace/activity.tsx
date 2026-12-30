import { Icon } from "./icon";
import type { ActivityItem } from "./types";

export function ActivityPanel({ activity }: { activity: ActivityItem[] }) {
  return (
    <section className="min-h-66 rounded-lg border border-soft bg-surface p-5 max-sm:min-h-0 max-sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight">Recent handoffs</h2>
          <p className="mt-1 text-sm text-muted">Latest movement in the workflow</p>
        </div>
        <Icon className="text-muted" name="activity" size={18} />
      </div>
      <ActivityList activity={activity} />
    </section>
  );
}

export function ActivityList({
  activity,
  expanded = false,
}: {
  activity: ActivityItem[];
  expanded?: boolean;
}) {
  return (
    <ul className={`mt-5 grid list-none gap-4 p-0 ${expanded ? "gap-5" : ""}`}>
      {activity.map((item) => (
        <li className="flex items-start gap-3" key={item.id}>
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-wash text-[10px] font-semibold text-accent-strong">
            {item.name.split(" ").map((part) => part[0]).join("")}
          </span>
          <span className="grid gap-1 text-sm">
            <span><strong className="font-semibold">{item.name}</strong> {item.message}</span>
            <span className="text-xs text-muted">{item.time}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
