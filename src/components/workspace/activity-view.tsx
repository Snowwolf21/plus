import { Icon } from "./icon";
import { ActivityList } from "./activity";
import type { ActivityItem } from "./types";

export function ActivityView({ activity }: { activity: ActivityItem[] }) {
  return (
    <section className="rounded-lg border border-soft bg-surface p-6 max-sm:p-4">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-accent-wash text-accent">
          <Icon name="activity" size={20} />
        </span>
        <div>
          <h2 className="m-0 text-base font-semibold">Recent changes</h2>
          <p className="mt-1 text-sm text-muted">Every handoff has a person and time attached.</p>
        </div>
      </div>
      <ActivityList activity={activity} expanded />
    </section>
  );
}
