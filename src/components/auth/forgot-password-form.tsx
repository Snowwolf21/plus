"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormError, TextField } from "@/components/ui/field";
import { TextLink } from "@/components/ui/text-link";
import { resetRequestSchema } from "@/lib/auth-validation";
import { getSupabase } from "@/lib/supabase";
import { AuthHeading, AuthLayout } from "./auth-layout";
import { useFieldErrors } from "./use-field-errors";

export function ForgotPasswordForm() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const fields = useFieldErrors(resetRequestSchema);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = fields.validate(event.currentTarget);
    if (!values || sending) return;
    setSending(true);
    setError("");
    try {
      const { error } = await getSupabase().auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/update-password`,
      });
      if (error) {
        console.error("Password recovery request failed", error);
        setError("Could not send the reset email. Check your connection and try again.");
      } else {
        setSent(true);
      }
    } catch (cause) {
      console.error("Password recovery request failed", cause);
      setError("Could not send the reset email. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthLayout>
      {sent ? (
        <div className="grid gap-3" role="status">
          <h1 className="m-0 text-2xl font-medium">Check your email</h1>
          <p className="m-0 text-sm text-muted">If an account exists for that address, a reset link is on its way.</p>
          <TextLink href="/login">Back to sign in</TextLink>
        </div>
      ) : (
        <>
          <AuthHeading title="Reset your password" description="Enter your email and we’ll send a reset link." />
          <form className="grid gap-4" method="post" noValidate onSubmit={submit}>
            <TextField {...fields.field("email")} autoComplete="email" label="Email" placeholder="Enter your email" required type="email" />
            <FormError>{error}</FormError>
            <Button disabled={sending} type="submit">{sending ? "Sending…" : "Send reset link"}</Button>
            <TextLink href="/login">Back to sign in</TextLink>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
