import { Button } from "@/components/ui/button";
import { Panel, PanelHeading } from "@/components/ui/panel";
import { useWorkspaceStore } from "@/store/workspace-store";
import { JobChanges } from "./job-changes";
import { WorkloadTable } from "./workload-table";

export function WorkloadPanel() {
  const selectedMemberId = useWorkspaceStore((state) => state.selectedWorkloadMemberId);
  const selectMember = useWorkspaceStore((state) => state.selectWorkloadMember);
  const jobEvents = useWorkspaceStore((state) => state.jobEvents);

  return (
    <Panel aria-labelledby="team-workload-heading" padded>
      <div className="flex items-start justify-between gap-4">
        <PanelHeading
          description="Follow assigned jobs through each person's stage. Design work is complete at print handoff; operator work is complete when the job closes."
          descriptionClassName="max-w-[68ch]"
          id="team-workload-heading"
          tight
          title="Work by team member"
        />
        {selectedMemberId && (
          <Button className="shrink-0" onClick={() => selectMember(null)} size="small" type="button" variant="quiet">
            Show all jobs
          </Button>
        )}
      </div>
      <WorkloadTable />
      {jobEvents.length > 0 && <JobChanges events={jobEvents} />}
    </Panel>
  );
}
