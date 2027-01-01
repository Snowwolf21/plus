import { z } from "zod";
// The .ts extension lets `node --test` load this file without a build step.
import { passwordProblem } from "./password.ts";

// The database keeps 80 characters of the full name: two parts and the space between.
const namePart = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(39, `Keep your ${label} to 39 characters.`);

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .refine(
    (value) => z.email().safeParse(value).success,
    "Enter an email address like name@example.com.",
  );

const newPassword = z
  .string()
  .min(1, "Choose a password.")
  .max(72, "Keep your password to 72 characters.")
  .superRefine((value, context) => {
    const problem = passwordProblem(value);
    if (problem) context.addIssue({ code: "custom", message: problem });
  });

export const loginSchema = z.object({
  email,
  // No strength rules here: they apply when a password is chosen.
  password: z.string().min(1, "Enter your password."),
});

export const resetRequestSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  password: newPassword,
  confirmPassword: z.string().min(1, "Enter the password again."),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords do not match.",
});

export const signupSchema = z
  .object({
    firstName: namePart("first name"),
    lastName: namePart("last name"),
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, "Enter the password again."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords do not match.",
    // Compare even while other fields are still wrong.
    when: ({ value }) => {
      const typed = value as { password?: unknown; confirmPassword?: unknown };
      return Boolean(typed.password) && Boolean(typed.confirmPassword);
    },
  });
