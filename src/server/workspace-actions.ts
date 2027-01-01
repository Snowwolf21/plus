"use server";

// Every change to the workspace passes through here. These are public endpoints, so each
// one checks its own input. Who may do what is decided by the database functions, which
// run as the signed-in person.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import {
  accessTokenSchema,
  approveSignupSchema,
  assignJobSchema,
  changeMemberSchema,
  decideRequestSchema,
  moveJobSchema,
  rejectSignupSchema,
} from "@/lib/action-schemas";
import type { Database } from "@/lib/database.types";
import { getPublicEnv } from "@/lib/env";
import { orderInputSchema } from "@/lib/production";
import type { ActionResult, FieldErrors } from "@/lib/types";

type DatabaseError = { code?: string; message: string };

const SESSION_ENDED = "Your session ended. Sign in again.";
const FAILED = "Could not save. Check your connection and try again.";

// Acts with the caller's token and no secret key, so row security still applies.
function databaseFor(accessToken: string) {
  const { url, key } = getPublicEnv();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

async function run<Schema extends z.ZodType, Data>(
  accessToken: unknown,
  schema: Schema,
  input: unknown,
  call: (
    database: SupabaseClient<Database>,
    values: z.output<Schema>,
  ) => PromiseLike<{ data: Data; error: DatabaseError | null }>,
  success: (data: Data, values: z.output<Schema>) => string,
): Promise<ActionResult> {
  const token = accessTokenSchema.safeParse(accessToken);
  if (!token.success) return { ok: false, message: SESSION_ENDED };

  const values = schema.safeParse(input);
  if (!values.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of values.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: values.error.issues[0].message, fieldErrors: fieldErrors as FieldErrors };
  }

  try {
    const { data, error } = await call(databaseFor(token.data), values.data);
    if (!error) return { ok: true, message: success(data, values.data) };
    // P0001 carries a message the database wrote for the person using the app.
    if (error.code === "P0001") return { ok: false, message: error.message };
    if (error.code === "PGRST301") return { ok: false, message: SESSION_ENDED };
    console.error("Workspace action failed", error.code, error.message);
  } catch (error) {
    console.error("Workspace action failed", error);
  }
  return { ok: false, message: FAILED };
}

export async function createOrderAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    orderInputSchema,
    input,
    (database, order) =>
      database.rpc("create_job", {
        p_customer: order.customer,
        p_customer_email: order.customerEmail,
        p_customer_phone: order.customerPhone,
        p_product: order.product,
        p_width: order.width,
        p_height: order.height,
        p_unit: order.unit,
        p_material: order.material,
        p_quantity: order.quantity,
        p_unit_price_cents: order.unitPrice,
        p_due_date: order.dueDate,
        p_designer_id: order.designerId,
      }),
    (taskId) => `${taskId} created and added to the design queue.`,
  );
}

export async function moveJobAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    moveJobSchema,
    input,
    (database, job) => database.rpc("move_job", { p_task_id: job.taskId, p_next: job.next }),
    (_, job) => `${job.taskId} updated.`,
  );
}

export async function assignJobAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    assignJobSchema,
    input,
    (database, job) =>
      database.rpc("assign_job", {
        p_task_id: job.taskId,
        p_kind: job.kind,
        p_member_id: job.memberId ?? undefined,
      }),
    (_, job) => `${job.taskId} assignment updated.`,
  );
}

export async function changeMemberAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    changeMemberSchema,
    input,
    (database, change) =>
      database.rpc("change_member", {
        p_member_id: change.memberId,
        p_kind: change.kind,
        p_value: String(change.value),
      }),
    (message) => String(message),
  );
}

export async function decideRequestAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    decideRequestSchema,
    input,
    (database, decision) =>
      database.rpc("decide_team_request", {
        p_request_id: decision.requestId,
        p_approve: decision.approve,
        p_reason: decision.reason || undefined,
      }),
    (message) => String(message),
  );
}

export async function approveSignupAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    approveSignupSchema,
    input,
    (database, signup) =>
      database.rpc("approve_signup", { p_user_id: signup.userId, p_role: signup.role }),
    (message) => String(message),
  );
}

export async function rejectSignupAction(accessToken: unknown, input: unknown) {
  return run(
    accessToken,
    rejectSignupSchema,
    input,
    (database, signup) => database.rpc("reject_signup", { p_user_id: signup.userId }),
    (message) => String(message),
  );
}
