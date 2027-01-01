import assert from "node:assert/strict";
import { test } from "node:test";
import { assignJobSchema, changeMemberSchema, moveJobSchema } from "./action-schemas.ts";
import { orderInputSchema } from "./production.ts";
import { jobEventRow, jobRow, teamRequestRow } from "./row-schemas.ts";

const id = "00000000-0000-0000-0000-000000000001";
const order = {
  customer: "Acme",
  customerEmail: "a@acme.test",
  customerPhone: "5550100100",
  product: "Flyers",
  width: "5",
  height: "7",
  unit: "in",
  material: "Matte",
  quantity: "100",
  unitPrice: "0.50",
  dueDate: "2027-02-28",
  designerId: id,
};

test("orders are converted and impossible values refused", () => {
  assert.equal(orderInputSchema.parse(order).unitPrice, 50);
  for (const bad of [
    { dueDate: "2027-02-31" },
    { customer: "x".repeat(121) },
    { unitPrice: "2000000" },
    { designerId: "member-3" },
    { quantity: "1.5" },
  ]) {
    assert.equal(orderInputSchema.safeParse({ ...order, ...bad }).success, false, JSON.stringify(bad));
  }
});

test("actions refuse values the screens never send", () => {
  assert.equal(moveJobSchema.safeParse({ taskId: "PLS-1", next: "shipped" }).success, false);
  assert.equal(assignJobSchema.safeParse({ taskId: "PLS-1", kind: "designer", memberId: null }).success, false);
  assert.equal(assignJobSchema.safeParse({ taskId: "PLS-1", kind: "operator", memberId: null }).success, true);
  assert.equal(changeMemberSchema.safeParse({ memberId: id, kind: "role", value: "owner" }).success, false);
  assert.equal(changeMemberSchema.safeParse({ memberId: id, kind: "active", value: "false" }).success, false);
});

test("database rows are checked and converted", () => {
  const change = teamRequestRow.parse({
    id, member_id: id, kind: "active", previous_value: "false", proposed_value: "true",
    requested_by_id: id, requested_by_name: "Casey", requested_at: "2026-12-29T08:00:00Z",
    status: "pending", decided_by_id: null, decided_by_name: null, decided_at: null, reason: null,
  });
  assert.deepEqual([change.previousValue, change.proposedValue, change.reason], [false, true, undefined]);
  assert.equal(jobEventRow.safeParse({ kind: "status" }).success, false);
  assert.equal(jobRow.safeParse({ status: "lost" }).success, false);
});
