import assert from "node:assert/strict";
import { test } from "node:test";
import { loginSchema, resetPasswordSchema, resetRequestSchema, signupSchema } from "./auth-validation.ts";

const valid = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: " ada@example.com ",
  password: "Longer-password-1",
  confirmPassword: "Longer-password-1",
};

const messages = (input: object) => {
  const result = signupSchema.safeParse(input);
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]).reverse());
};

test("sign-up needs both names, a strong password and a matching confirmation", () => {
  assert.equal(signupSchema.parse(valid).email, "ada@example.com");
  assert.deepEqual(messages({ ...valid, firstName: " ", lastName: "" }), {
    firstName: "Enter your first name.",
    lastName: "Enter your last name.",
  });
  // A mismatch is reported even while another field is still wrong.
  assert.equal(
    messages({ ...valid, firstName: "", confirmPassword: "Longer-password-2" }).confirmPassword,
    "The passwords do not match.",
  );
  assert.equal(messages({ ...valid, confirmPassword: "" }).confirmPassword, "Enter the password again.");
});

test("sign-in accepts passwords chosen before the current rules", () => {
  assert.equal(loginSchema.safeParse({ email: "ada@example.com", password: "short" }).success, true);
  assert.equal(loginSchema.safeParse({ email: "ada@", password: "" }).success, false);
});

test("password recovery validates the email and matching new password", () => {
  assert.equal(resetRequestSchema.parse({ email: " ada@example.com " }).email, "ada@example.com");
  assert.equal(resetRequestSchema.safeParse({ email: "ada@" }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ password: "short", confirmPassword: "short" }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ password: valid.password, confirmPassword: "different" }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ password: valid.password, confirmPassword: valid.password }).success, true);
});
