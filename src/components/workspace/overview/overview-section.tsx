import { useMemo } from "react";
import { countJobs } from "@/lib/jobs";
import { canManageOrders, type TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { ActivityPanel } from "../activity/activity-panel";
import { MetricGrid } from "./metric-grid";
import { getRoleMetrics } from "./role-metrics";
import { RoleNote } from "./role-note";
import { SalesPanel } from "./sales-panel";
import { StagePanel } from "./stage-panel";

export function OverviewSection({ me }: { me: TeamMember }) {
  const jobs = useWorkspaceStore((state) => state.jobs);
  const activity = useWorkspaceStore((state) => state.activity);
  const designQueueSize = useWorkspaceStore((state) => state.designQueueSize);
  const counts = useMemo(() => countJobs(jobs), [jobs]);

  return (
    <>
      <MetricGrid metrics={getRoleMetrics(me.role, { userId: me.id, jobs, counts, designQueueSize })} />
      {canManageOrders(me.role) && (
        <div className="mt-4 grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 max-[900px]:grid-cols-2 max-sm:mt-3 max-sm:grid-cols-1 max-sm:gap-3">
          <SalesPanel jobs={jobs} />
          <StagePanel counts={counts} />
          <ActivityPanel activity={activity.slice(0, 3)} />
        </div>
      )}
      <RoleNote role={me.role} />
    </>
  );
}
