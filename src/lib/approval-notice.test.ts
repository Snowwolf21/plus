import assert from "node:assert/strict";
import { test } from "node:test";
import { approvalNotice } from "./approval-notice.ts";
import type { TeamMember } from "./production.ts";

const member = (id: string, name: string, role: TeamMember["role"]): TeamMember => ({
  id, name, role, email: `${id}@test.local`, active: true,
});

test("only people who joined since the last look are announced", () => {
  const team = [member("1", "Ann", "manager"), member("2", "Bo", "designer"), member("3", "Cy", "operator")];
  assert.equal(approvalNotice(["1", "2", "3"], team), "");
  assert.equal(approvalNotice(["1"], team), "The CEO approved Bo as Designer and Cy as Operator.");
});
