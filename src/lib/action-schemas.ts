// What each Server Action accepts. The browser and the server share these.
import { z } from "zod";
// The .ts extension lets `node --test` load this file without a build step.
import { jobStatuses, jobStatusSchema, roleSchema } from "./production.ts";

// `guid` checks the shape of a database id without insisting on a UUID version.
const id = z.guid("That record is not valid.");
const taskId = z.string().min(1).max(40);

export const accessTokenSchema = z.string().min(1).max(8000);
export const searchSchema = z.string().max(100);
export const filterStatusSchema = z.enum(["all", ...jobStatuses]);
export const decisionNoteSchema = z.string().trim().max(500, "Keep the note to 500 characters.");

export const moveJobSchema = z.object({ taskId, next: jobStatusSchema });

export const assignJobSchema = z
  .object({ taskId, kind: z.enum(["designer", "operator"]), memberId: id.nullable() })
  .refine((input) => input.kind === "operator" || input.memberId !== null, {
    message: "A job must remain assigned to a designer.",
    path: ["memberId"],
  });

export const changeMemberSchema = z.discriminatedUnion("kind", [
  z.object({ memberId: id, kind: z.literal("role"), value: roleSchema }),
  z.object({ memberId: id, kind: z.literal("active"), value: z.boolean() }),
]);

export const decideRequestSchema = z.object({
  requestId: id,
  approve: z.boolean(),
  reason: decisionNoteSchema.optional(),
});

export const approveSignupSchema = z.object({ userId: id, role: roleSchema });
export const rejectSignupSchema = z.object({ userId: id });
