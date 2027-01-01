import { Panel, PanelHeading } from "@/components/ui/panel";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Icon } from "../icon";
import { ActivityList } from "./activity-list";

/** The CEO's full activity screen. */
export function ActivityView() {
  const activity = useWorkspaceStore((state) => state.activity);

  return (
    <Panel className="p-6 max-sm:p-4">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-accent-wash text-accent">
          <Icon name="activity" size={20} />
        </span>
        <PanelHeading description="Every handoff has a person and time attached." title="Recent changes" />
      </div>
      <ActivityList activity={activity} expanded />
    </Panel>
  );
}
