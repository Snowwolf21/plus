import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { decisionNoteSchema } from "@/lib/action-schemas";
import { formatDateTime } from "@/lib/format";
import { roleLabels } from "@/lib/production";
import type { TeamChangeRequest } from "@/lib/types";
import { DecisionButtons } from "./decision-buttons";

function describeChange(request: TeamChangeRequest) {
  if (request.kind === "role") {
    return {
      field: "Role",
      from: roleLabels[request.previousValue],
      to: roleLabels[request.proposedValue],
    };
  }
  const label = (active: boolean) => (active ? "Active" : "Inactive");
  return { field: "Account status", from: label(request.previousValue), to: label(request.proposedValue) };
}

export function ChangeRequestCard({
  request,
  memberName,
  canDecide,
  onApprove,
  onReject,
}: {
  request: TeamChangeRequest;
  memberName?: string;
  canDecide: boolean;
  onApprove: (requestId: string, reason?: string) => void;
  onReject: (requestId: string, reason?: string) => void;
}) {
  const [note, setNote] = useState("");
  const { field, from, to } = describeChange(request);
  const noteError = decisionNoteSchema.safeParse(note).error?.issues[0].message;
  const errorId = useId();

  function decide(action: (requestId: string, reason?: string) => void) {
    const reason = decisionNoteSchema.safeParse(note);
    if (reason.success) action(request.id, reason.data || undefined);
  }

  return (
    <article className="grid gap-3 rounded-md bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid content-start gap-1 text-sm">
        <strong>{memberName ?? "Removed team member"}</strong>
        <span className="text-muted">
          {field}: {from} → {to}
        </span>
        <span className="text-xs text-muted">
          Requested by {request.requestedByName} on{" "}
          {formatDateTime(request.requestedAt)}
          {request.decidedByName && ` Decision ${request.status} by ${request.decidedByName}.`}
        </span>
        {request.reason && <span className="text-xs text-muted">Note: {request.reason}</span>}
      </div>
      {canDecide && request.status === "pending" ? (
        <div className="flex items-end gap-2 max-sm:flex-wrap">
          <label className="min-w-44 flex-1 text-xs text-muted">
            <span className="sr-only">Decision note for {memberName ?? "request"}</span>
            <Input
              aria-describedby={noteError ? errorId : undefined}
              aria-invalid={Boolean(noteError)}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Optional decision note"
              value={note}
            />
            {noteError && <small className="mt-1 block text-sm text-danger" id={errorId}>{noteError}</small>}
          </label>
          <DecisionButtons
            onApprove={() => decide(onApprove)}
            onReject={() => decide(onReject)}
          />
        </div>
      ) : (
        <span className="self-center text-xs font-medium capitalize text-muted">
          {request.status === "pending" ? "Waiting for CEO approval" : request.status}
        </span>
      )}
    </article>
  );
}
