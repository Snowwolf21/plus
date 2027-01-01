import assert from "node:assert/strict";
import { test } from "node:test";
import { isInOperatorQueue, summarizeSales } from "./production.ts";

test("sales summary totals jobs and ranks products by value", () => {
  const summary = summarizeSales([
    { product: "Flyers", quantity: 100, unitPriceCents: 10, status: "complete" },
    { product: "Banners", quantity: 2, unitPriceCents: 3000, status: "printing" },
    { product: "Flyers", quantity: 50, unitPriceCents: 10, status: "in_design" },
  ]);

  assert.equal(summary.totalCents, 7500);
  assert.equal(summary.completionRate, 33);
  assert.deepEqual(summary.products, [
    { product: "Banners", jobs: 1, valueCents: 6000 },
    { product: "Flyers", jobs: 2, valueCents: 1500 },
  ]);
  assert.equal(summarizeSales([]).completionRate, 0);
});

test("operator queue holds unclaimed and own print work only", () => {
  const queued = (status: "in_design" | "ready_for_print" | "printing" | "complete", operatorId: string | null) =>
    isInOperatorQueue({ status, operatorId }, "me");

  assert.equal(queued("ready_for_print", null), true);
  assert.equal(queued("ready_for_print", "me"), true);
  assert.equal(queued("printing", "me"), true);
  assert.equal(queued("ready_for_print", "someone-else"), false);
  assert.equal(queued("printing", "someone-else"), false);
  assert.equal(queued("in_design", null), false);
  assert.equal(queued("complete", "me"), false);
});
