import { Avatar } from "@/components/ui/avatar";
import { formatTimestamp } from "@/lib/format";
import type { ActivityItem } from "@/lib/types";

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
          <Avatar aria-hidden="true" className="shrink-0 text-[10px]" name={item.name} />
          <span className="grid gap-1 text-sm">
            <span><strong className="font-semibold">{item.name}</strong> {item.message}</span>
            <time className="text-xs text-muted" dateTime={item.createdAt}>{formatTimestamp(item.createdAt)}</time>
          </span>
        </li>
      ))}
    </ul>
  );
}
