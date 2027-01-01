import assert from "node:assert/strict";
import { test } from "node:test";
import { countJobs, filterJobs, getJobActions, getWorkload, summarizeCustomers } from "./jobs.ts";
import type { PrintJob } from "./production.ts";

const job = (taskId: string, status: PrintJob["status"], rest: Partial<PrintJob> = {}): PrintJob => ({
  taskId,
  orderId: `ORD-${taskId}`,
  customer: "Acme",
  customerEmail: "a@acme.test",
  customerPhone: "5550100",
  product: "Flyers",
  width: 5,
  height: 7,
  unit: "in",
  material: "Matte",
  quantity: 10,
  unitPriceCents: 5,
  dueDate: "2027-01-05",
  createdAt: "2026-12-20T10:00:00Z",
  designerId: "dee",
  operatorId: null,
  status,
  ...rest,
});

const jobs = [
  job("1", "in_design"),
  job("2", "printing", { operatorId: "op", customer: "Bolt" }),
  job("3", "complete", { operatorId: "op", customer: " acme " }),
  job("4", "ready_for_print", { designerId: "other" }),
];
const view = { role: "manager", userId: "me", section: "production", selectedMemberId: null, status: "all", search: "" } as const;
const ids = (list: PrintJob[]) => list.map((item) => item.taskId);

test("each screen lists the right jobs", () => {
  assert.deepEqual(ids(filterJobs(jobs, view)), ["1", "2", "4"]);
  assert.deepEqual(ids(filterJobs(jobs, { ...view, role: "designer", userId: "dee" })), ["1", "2"]);
  assert.deepEqual(ids(filterJobs(jobs, { ...view, role: "operator", userId: "op" })), ["2", "4"]);
  assert.deepEqual(ids(filterJobs(jobs, { ...view, section: "workload", selectedMemberId: "op" })), ["2", "3"]);
  assert.deepEqual(ids(filterJobs(jobs, { ...view, search: " BOLT " })), ["2"]);
  assert.deepEqual(ids(filterJobs(jobs, { ...view, status: "in_design" })), ["1"]);
});

test("counts, actions and workload follow job status", () => {
  assert.equal(countJobs(jobs).active, 3);
  assert.deepEqual(getJobActions("designer", "in_design").map((action) => action.next), ["ready_for_print", "needs_clarification"]);
  assert.deepEqual(getJobActions("operator", "in_design"), []);
  assert.deepEqual(getJobActions("manager", "printing"), []);
  assert.deepEqual(getWorkload("designer", jobs), { waiting: 0, inProgress: 1, completed: 3 });
  assert.deepEqual(getWorkload("operator", jobs), { waiting: 1, inProgress: 1, completed: 1 });
});

test("customers are merged by name, ignoring case and spaces", () => {
  const customers = summarizeCustomers(jobs);
  assert.deepEqual(customers.map((customer) => [customer.name, customer.jobs.length, customer.totalCents]), [
    ["Acme", 3, 150],
    ["Bolt", 1, 50],
  ]);
});
