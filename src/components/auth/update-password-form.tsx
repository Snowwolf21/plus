"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormError, TextField } from "@/components/ui/field";
import { TextLink } from "@/components/ui/text-link";
import { resetPasswordSchema } from "@/lib/auth-validation";
import { getSupabase } from "@/lib/supabase";
import { AuthHeading, AuthLayout } from "./auth-layout";
import { PasswordField } from "./password-field";
import { useFieldErrors } from "./use-field-errors";

export function UpdatePasswordForm() {
  const [status, setStatus] = useState<"checking" | "invalid" | "ready" | "updated">("checking");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fields = useFieldErrors(resetPasswordSchema, { password: "confirmPassword" });

  useEffect(() => {
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) setStatus("ready");
      else if (event === "INITIAL_SESSION") setStatus((current) => current === "checking" ? "invalid" : current);
      else if (event === "SIGNED_OUT") setStatus("invalid");
    });
    return () => subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = fields.validate(form);
    if (!values || saving || status !== "ready") return;
    setSaving(true);
    setError("");
    try {
      const { error } = await getSupabase().auth.updateUser({ password: values.password });
      if (error) {
        console.error("Password update failed", error);
        setError("Could not update your password. Request a new link and try again.");
      } else {
        form.reset();
        fields.clear();
        setStatus("updated");
      }
    } catch (cause) {
      console.error("Password update failed", cause);
      setError("Could not update your password. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthLayout>
      {status === "checking" ? (
        <p role="status">Checking your reset link…</p>
      ) : status === "invalid" ? (
        <>
          <AuthHeading title="Reset link unavailable" description="The link may have expired or already been used. Request a new one." />
          <TextLink href="/forgot-password">Request another link</TextLink>
        </>
      ) : status === "updated" ? (
        <>
          <AuthHeading title="Password updated" description="Your new password is ready to use." />
          <TextLink href="/workspace">Open workspace</TextLink>
        </>
      ) : (
        <>
          <AuthHeading title="Choose a new password" description="Use a password you haven’t used before." />
          <form className="grid gap-4" method="post" noValidate onSubmit={submit}>
            <PasswordField {...fields.field("password")} autoComplete="new-password" maxLength={72} placeholder="12 or more characters" showStrength />
            <TextField {...fields.field("confirmPassword")} autoComplete="new-password" label="Confirm password" maxLength={72} required type="password" />
            <FormError>{error}</FormError>
            <Button disabled={saving} type="submit">{saving ? "Updating…" : "Update password"}</Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
