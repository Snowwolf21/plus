import type { JobStatus, Role, WorkspaceSection } from "@/lib/production";
import type { IconName } from "./icon";

export type { TeamMember } from "@/lib/production";

export type ActivityItem = {
  id: string;
  name: string;
  message: string;
  time: string;
};

export type FilterStatus = "all" | JobStatus;
export type NavigationItem = {
  id: WorkspaceSection;
  label: string;
  icon: IconName;
  badge?: number;
};

type TeamChangeValue =
  | { kind: "role"; previousValue: Role; proposedValue: Role }
  | { kind: "active"; previousValue: boolean; proposedValue: boolean };

export type TeamChangeRequest = TeamChangeValue & {
  id: string;
  memberId: string;
  requestedById: string;
  requestedByName: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected" | "superseded";
  decidedById?: string;
  decidedByName?: string;
  decidedAt?: string;
  reason?: string;
};

export type TeamAdminEvent = {
  id: string;
  requestId?: string;
  memberId: string;
  memberName: string;
  kind: "role" | "active";
  previousValue: string;
  newValue: string;
  outcome: "approved" | "rejected" | "direct" | "overridden";
  requestedByName?: string;
  decidedById: string;
  decidedByName: string;
  decidedAt: string;
  reason?: string;
};

type JobEventActor = {
  id: string;
  jobId: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  createdAt: string;
};

export type JobWorkEvent = JobEventActor & (
  | {
      kind: "assignment";
      assignment: "designer" | "operator";
      previousMemberId: string | null;
      newMemberId: string | null;
      supersedesEventId?: string;
    }
  | {
      kind: "status";
      previousStatus: JobStatus;
      newStatus: JobStatus;
    }
);

export type FieldErrors = Partial<
  Record<
    | "customer"
    | "customerEmail"
    | "customerPhone"
    | "product"
    | "width"
    | "height"
    | "unit"
    | "material"
    | "quantity"
    | "unitPrice"
    | "dueDate"
    | "designerId",
    string
  >
>;

export type WorkflowCounts = {
  active: number;
  awaitingDesign: number;
  designing: number;
  needsClarification: number;
  readyToPrint: number;
  printing: number;
  complete: number;
};

