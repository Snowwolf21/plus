import { Panel, PanelBar, PanelHeading } from "@/components/ui/panel";
import type { Role, TeamMember, WorkspaceSection } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { useVisibleJobs } from "../use-visible-jobs";
import { JobFilters } from "./job-filters";
import { JobList } from "./job-list";

export function JobsPanel({ me }: { me: TeamMember }) {
  const section = useWorkspaceStore((state) => state.section);
  const selectedMemberName = useWorkspaceStore(
    (state) => state.team.find((member) => member.id === state.selectedWorkloadMemberId)?.name,
  );
  const jobs = useVisibleJobs(me);

  return (
    <Panel aria-labelledby="jobs-heading" className="mt-4 overflow-hidden max-sm:mt-3">
      <PanelBar className="min-h-21 gap-5 max-sm:flex-col max-sm:items-start max-sm:gap-3 max-sm:px-4">
        <PanelHeading
          description="Review each job's print specification and handoff state."
          id="jobs-heading"
          tight
          title={getHeading(section, me.role, selectedMemberName)}
        />
        <JobFilters />
      </PanelBar>
      <JobList jobs={jobs} role={me.role} />
    </Panel>
  );
}

function getHeading(section: WorkspaceSection, role: Role, selectedMemberName?: string) {
  if (section === "workload") {
    return selectedMemberName ? `Jobs assigned to ${selectedMemberName}` : "All team jobs";
  }
  if (role === "operator") return "Ready and running";
  if (role === "designer") return section === "overview" ? "Assigned to you" : "Assigned jobs";
  return section === "overview" ? "Recent jobs" : "All open jobs";
}
