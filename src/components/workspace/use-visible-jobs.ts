import { useMemo } from "react";
import { filterJobs } from "@/lib/jobs";
import type { TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";

/** The jobs listed on the current screen, after search and the status filter. */
export function useVisibleJobs({ id: userId, role }: TeamMember) {
  const jobs = useWorkspaceStore((state) => state.jobs);
  const section = useWorkspaceStore((state) => state.section);
  const selectedMemberId = useWorkspaceStore((state) => state.selectedWorkloadMemberId);
  const status = useWorkspaceStore((state) => state.filterStatus);
  const search = useWorkspaceStore((state) => state.search);

  return useMemo(
    () => filterJobs(jobs, { role, userId, section, selectedMemberId, status, search }),
    [jobs, role, userId, section, selectedMemberId, status, search],
  );
}
