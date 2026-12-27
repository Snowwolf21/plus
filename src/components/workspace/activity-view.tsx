import { Icon } from "./icon";
import { ActivityList } from "./activity";
import type { ActivityItem } from "./types";

export function ActivityView({ activity }: { activity: ActivityItem[] }) {
  return (
    <section className="activity-view">
      <div className="activity-view-intro">
        <div className="activity-view-icon"><Icon name="activity" size={20} /></div>
        <div>
          <h2>Recent changes</h2>
          <p>Every handoff has a person and time attached.</p>
        </div>
      </div>
      <ActivityList activity={activity} expanded />
    </section>
  );
}
