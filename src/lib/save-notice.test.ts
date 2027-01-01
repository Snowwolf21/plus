import assert from "node:assert/strict";
import test from "node:test";
import { saveNotice } from "./save-notice.ts";

test("keeps the save outcome and reports a failed refresh", () => {
  assert.equal(saveNotice("Order created.", true), "Order created.");
  assert.match(saveNotice("Order created.", false), /^Order created\. The workspace could not be refreshed/);
  assert.match(saveNotice("Could not save.", false), /^Could not save\. The workspace could not be refreshed/);
});
