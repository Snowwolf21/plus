import assert from "node:assert/strict";
import { test } from "node:test";
import { passwordProblem, passwordRequirementCount, passwordStrength } from "./password.ts";

test("password needs 12 characters, both cases, a number and a special character", () => {
  assert.equal(passwordProblem("Abcdefgh1!xy"), "");
  assert.match(passwordProblem("Abcdefg1!xy"), /12 or more/);
  assert.match(passwordProblem("abcdefgh1!xy"), /uppercase/);
  assert.match(passwordProblem("ABCDEFGH1!XY"), /lowercase/);
  assert.match(passwordProblem("Abcdefgh!!xy"), /a number/);
  assert.match(passwordProblem("Abcdefgh12xy"), /special character/);
  // A space is not in Supabase's list of special characters.
  assert.match(passwordProblem("Abcdefgh1 xy"), /special character/);
});

test("strength is full only when nothing is missing", () => {
  assert.equal(passwordStrength(""), 0);
  assert.equal(passwordStrength("Abcdefg1!xy"), passwordRequirementCount - 1);
  assert.equal(passwordStrength("Abcdefgh1!xy"), passwordRequirementCount);
});
