import dynamic from "next/dynamic";
import { canManageOrders, type TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { CustomerPanel } from "./customers/customer-panel";
import { JobsPanel } from "./jobs/jobs-panel";
import { OverviewSection } from "./overview/overview-section";
import { WorkloadPanel } from "./workload/workload-panel";

const ActivityView = dynamic(() =>
  import("./activity/activity-view").then((module) => module.ActivityView),
);
const TeamSettings = dynamic(() =>
  import("./team/team-settings").then((module) => module.TeamSettings),
);

/** Picks the screen for the chosen section. */
export function SectionContent({ me }: { me: TeamMember }) {
  const section = useWorkspaceStore((state) => state.section);
  const canManage = canManageOrders(me.role);

  if (section === "settings" && canManage) return <TeamSettings me={me} />;
  if (section === "activity" && me.role === "ceo") return <ActivityView />;
  if (section === "customers" && canManage) return <CustomerPanel />;

  return (
    <>
      {section === "overview" && <OverviewSection me={me} />}
      {section === "workload" && canManage && <WorkloadPanel />}
      <JobsPanel me={me} />
    </>
  );
}
