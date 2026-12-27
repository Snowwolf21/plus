import { Icon } from "./icon";
import type { ActivityItem } from "./types";

export function ActivityPanel({ activity }: { activity: ActivityItem[] }) {
  return (
    <section className="overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Recent handoffs</h2>
          <p>Latest movement in the workflow</p>
        </div>
        <Icon name="activity" size={18} />
      </div>
      <ActivityList activity={activity} />
    </section>
  );
}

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

function ActivityList({
  activity,
  expanded = false,
}: {
  activity: ActivityItem[];
  expanded?: boolean;
}) {
  return (
    <ul className={`activity-list${expanded ? " activity-list--expanded" : ""}`}>
      {activity.map((item) => (
        <li key={item.id}>
          <span aria-hidden="true" className="activity-avatar">
            {item.name.split(" ").map((part) => part[0]).join("")}
          </span>
          <span className="activity-copy">
            <span><strong>{item.name}</strong> {item.message}</span>
            <small>{item.time}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}
