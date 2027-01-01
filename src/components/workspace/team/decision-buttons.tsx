import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspace-store";

/** The Approve and Reject pair used for sign-ups and team changes. */
export function DecisionButtons({
  onApprove,
  onReject,
  name,
  approveDisabled = false,
}: {
  onApprove: () => void;
  onReject: () => void;
  /** Adds the person to the button names, for lists with one pair per person. */
  name?: string;
  approveDisabled?: boolean;
}) {
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  return (
    <>
      <Button
        aria-label={name && `Approve ${name}`}
        disabled={isSaving || approveDisabled}
        onClick={onApprove}
        size="small"
        type="button"
      >
        Approve
      </Button>
      <Button
        aria-label={name && `Reject ${name}`}
        disabled={isSaving}
        onClick={onReject}
        size="small"
        type="button"
        variant="outline"
      >
        Reject
      </Button>
    </>
  );
}
