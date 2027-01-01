// Checks what the database returns and converts it to the app's shapes.
// These check types and allowed values only. Business rules apply when data is written,
// so one unusual old record cannot stop the whole workspace from loading.
import { z } from "zod";
import type { PrintJob, TeamMember } from "./production";
// The .ts extension lets `node --test` load this file without a build step.
import { jobStatusSchema, roleSchema } from "./production.ts";
import type {
  ActivityItem,
  JobWorkEvent,
  PendingSignup,
  TeamAdminEvent,
  TeamChangeRequest,
} from "./types";

// The database stores "no value" as null; the app leaves the property undefined.
const optional = z.string().nullable().transform((value) => value ?? undefined);
const assignment = z.enum(["designer", "operator"]);
const changeKind = z.enum(["role", "active"]);

export const assignmentLockRow = z.object({
  job_id: z.string(),
  assignment,
}).transform(({ job_id, assignment }) => ({ jobId: job_id, assignment }));

export const memberRow = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: roleSchema,
  active: z.boolean(),
}) satisfies z.ZodType<TeamMember>;

export const jobRow = z
  .object({
    task_id: z.string(),
    order_id: z.string(),
    customer: z.string(),
    customer_email: z.string(),
    customer_phone: z.string(),
    product: z.enum(["Flyers", "Stickers", "Banners"]),
    width: z.number(),
    height: z.number(),
    unit: z.enum(["in", "mm"]),
    material: z.string(),
    quantity: z.number().int(),
    unit_price_cents: z.number().int(),
    due_date: z.string(),
    designer_id: z.string(),
    operator_id: z.string().nullable(),
    status: jobStatusSchema,
    created_at: z.string(),
  })
  .transform((row): PrintJob => ({
    taskId: row.task_id,
    orderId: row.order_id,
    customer: row.customer,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    product: row.product,
    width: row.width,
    height: row.height,
    unit: row.unit,
    material: row.material,
    quantity: row.quantity,
    unitPriceCents: row.unit_price_cents,
    dueDate: row.due_date,
    designerId: row.designer_id,
    operatorId: row.operator_id,
    status: row.status,
    createdAt: row.created_at,
  }));

export const activityRow = z
  .object({ id: z.string(), name: z.string(), message: z.string(), created_at: z.string() })
  .transform(({ created_at, ...row }): ActivityItem => ({ ...row, createdAt: created_at }));

const eventActor = {
  id: z.string(),
  job_id: z.string(),
  actor_id: z.string(),
  actor_name: z.string(),
  actor_role: roleSchema,
  created_at: z.string(),
};

export const jobEventRow = z
  .discriminatedUnion("kind", [
    z.object({
      ...eventActor,
      kind: z.literal("status"),
      previous_status: jobStatusSchema,
      new_status: jobStatusSchema,
    }),
    z.object({
      ...eventActor,
      kind: z.literal("assignment"),
      assignment,
      previous_member_id: z.string().nullable(),
      new_member_id: z.string().nullable(),
      supersedes_event_id: optional,
    }),
  ])
  .transform((row): JobWorkEvent => {
    const actor = {
      id: row.id,
      jobId: row.job_id,
      actorId: row.actor_id,
      actorName: row.actor_name,
      actorRole: row.actor_role,
      createdAt: row.created_at,
    };
    return row.kind === "status"
      ? { ...actor, kind: row.kind, previousStatus: row.previous_status, newStatus: row.new_status }
      : {
          ...actor,
          kind: row.kind,
          assignment: row.assignment,
          previousMemberId: row.previous_member_id,
          newMemberId: row.new_member_id,
          supersedesEventId: row.supersedes_event_id,
        };
  });

const requestFields = {
  id: z.string(),
  member_id: z.string(),
  requested_by_id: z.string(),
  requested_by_name: z.string(),
  requested_at: z.string(),
  status: z.enum(["pending", "approved", "rejected", "superseded"]),
  decided_by_id: optional,
  decided_by_name: optional,
  decided_at: optional,
  reason: optional,
};
// The database stores both kinds of value as text.
const activeText = z.enum(["true", "false"]).transform((value) => value === "true");

export const teamRequestRow = z
  .discriminatedUnion("kind", [
    z.object({ ...requestFields, kind: z.literal("role"), previous_value: roleSchema, proposed_value: roleSchema }),
    z.object({ ...requestFields, kind: z.literal("active"), previous_value: activeText, proposed_value: activeText }),
  ])
  .transform((row): TeamChangeRequest => {
    const request = {
      id: row.id,
      memberId: row.member_id,
      requestedById: row.requested_by_id,
      requestedByName: row.requested_by_name,
      requestedAt: row.requested_at,
      status: row.status,
      decidedById: row.decided_by_id,
      decidedByName: row.decided_by_name,
      decidedAt: row.decided_at,
      reason: row.reason,
    };
    return row.kind === "role"
      ? { ...request, kind: row.kind, previousValue: row.previous_value, proposedValue: row.proposed_value }
      : { ...request, kind: row.kind, previousValue: row.previous_value, proposedValue: row.proposed_value };
  });

export const teamAdminEventRow = z
  .object({
    id: z.string(),
    request_id: optional,
    member_id: z.string(),
    member_name: z.string(),
    kind: changeKind,
    previous_value: z.string(),
    new_value: z.string(),
    outcome: z.enum(["approved", "rejected", "direct", "overridden"]),
    requested_by_name: optional,
    decided_by_id: z.string(),
    decided_by_name: z.string(),
    decided_at: z.string(),
    reason: optional,
  })
  .transform((row): TeamAdminEvent => ({
    id: row.id,
    requestId: row.request_id,
    memberId: row.member_id,
    memberName: row.member_name,
    kind: row.kind,
    previousValue: row.previous_value,
    newValue: row.new_value,
    outcome: row.outcome,
    requestedByName: row.requested_by_name,
    decidedById: row.decided_by_id,
    decidedByName: row.decided_by_name,
    decidedAt: row.decided_at,
    reason: row.reason,
  }));

export const pendingSignupRow = z
  .object({ id: z.string(), name: z.string(), email: z.string(), requested_at: z.string() })
  .transform(({ requested_at, ...row }): PendingSignup => ({ ...row, requestedAt: requested_at }));
