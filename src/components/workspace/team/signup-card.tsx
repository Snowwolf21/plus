import { useState } from "react";
import { formatDateTime } from "@/lib/format";
import type { Role } from "@/lib/production";
import type { PendingSignup } from "@/lib/types";
import { DecisionButtons } from "./decision-buttons";
import { RoleSelect } from "./role-select";

export function SignupCard({
  signup,
  onApprove,
  onReject,
}: {
  signup: PendingSignup;
  onApprove: (userId: string, role: Role) => void;
  onReject: (userId: string) => void;
}) {
  const [role, setRole] = useState<Role | "">("");

  return (
    <li className="grid gap-3 rounded-md bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="grid gap-1 text-sm">
        <strong className="break-words">{signup.name}</strong>
        <span className="break-all text-muted">{signup.email}</span>
        <span className="text-xs text-muted">Signed up {formatDateTime(signup.requestedAt)}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="w-40">
          <span className="sr-only">Role for {signup.name}</span>
          <RoleSelect className="min-h-11" onChange={setRole} placeholder="Choose a role" value={role} />
        </label>
        <DecisionButtons
          approveDisabled={!role}
          name={signup.name}
          onApprove={() => {
            if (role) onApprove(signup.id, role);
          }}
          onReject={() => {
            if (window.confirm(`Reject ${signup.email}? This deletes the sign-up.`)) {
              onReject(signup.id);
            }
          }}
        />
      </div>
    </li>
  );
}
