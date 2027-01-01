import { Panel, PanelHeading } from "@/components/ui/panel";
import type { ActivityItem } from "@/lib/types";
import { ActivityList } from "./activity-list";

export function ActivityPanel({ activity }: { activity: ActivityItem[] }) {
  return (
    <Panel aria-labelledby="recent-handoffs-heading" className="min-h-66 max-sm:min-h-0" padded>
      <PanelHeading
        description="Latest movement in the workflow"
        id="recent-handoffs-heading"
        tight
        title="Recent handoffs"
      />
      <ActivityList activity={activity} />
    </Panel>
  );
}
