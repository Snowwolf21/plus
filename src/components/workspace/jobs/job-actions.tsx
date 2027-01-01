import { Button } from "@/components/ui/button";
import { getJobActions } from "@/lib/jobs";
import type { JobStatus, PrintJob, Role } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";

export function JobActions({
  job,
  role,
  onMove,
}: {
  job: PrintJob;
  role: Role;
  onMove: (job: PrintJob, next: JobStatus) => void;
}) {
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  const actions = getJobActions(role, job.status);
  if (actions.length === 0) {
    return <span className="text-muted" aria-hidden="true">—</span>;
  }

  return (
    <div className="flex flex-wrap justify-end gap-2 max-sm:justify-start">
      {actions.map((action) => (
        <Button
          key={action.next}
          disabled={isSaving}
          onClick={() => onMove(job, action.next)}
          size="small"
          type="button"
          variant={action.secondary ? "quiet" : "outline"}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
