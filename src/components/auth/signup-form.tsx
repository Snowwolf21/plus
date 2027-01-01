"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormError, TextField } from "@/components/ui/field";
import { TextLink } from "@/components/ui/text-link";
import { signupSchema } from "@/lib/auth-validation";
import { passwordRule } from "@/lib/password";
import { getSupabase } from "@/lib/supabase";
import { AuthHeading, AuthLayout } from "./auth-layout";
import { PasswordField } from "./password-field";
import { useFieldErrors } from "./use-field-errors";

// No role field: the CEO chooses the role when approving.
export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const fields = useFieldErrors(signupSchema, { password: "confirmPassword" });

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const values = fields.validate(formElement);
    if (!values) return;
    const { firstName, lastName, email, password } = values;
    setIsSending(true);
    try {
      const { data, error } = await getSupabase().auth.signUp({
        email,
        password,
        options: {
          data: { name: `${firstName} ${lastName}`, first_name: firstName, last_name: lastName },
          emailRedirectTo: `${window.location.origin}/workspace`,
        },
      });
      if (!error) {
        // Next keeps this page alive in the background, so clear it before leaving.
        formElement.reset();
        fields.clear();
        setIsSending(false);
        // No session means the address has to be confirmed first.
        if (data.session) router.replace("/workspace");
        else setConfirmationEmail(email);
        return;
      }
      // Problems with one field are shown under it.
      if (error.code === "user_already_exists") {
        fields.setError("email", "This email already has an account. Sign in instead.");
      } else if (error.code === "weak_password") {
        fields.setError("password", passwordRule);
      } else {
        setError(
          error.code === "over_email_send_rate_limit"
            ? "Too many emails were sent. Try again in an hour."
            : "Could not create the account. Check your connection and try again.",
        );
      }
    } catch (cause) {
      console.error(cause);
      setError("Sign-up is not available. Ask your workspace admin.");
    }
    setIsSending(false);
  }

  if (confirmationEmail) {
    return (
      <AuthLayout enterFrom="right" showBack>
        <div className="grid gap-3">
          <h1 className="m-0 text-2xl font-medium tracking-tight">Check your email</h1>
          <p className="m-0 wrap-break-word text-sm text-muted">
            Open the link we sent to {confirmationEmail}. After that, your CEO approves the
            account and gives you a role.
          </p>
          <TextLink href="/login" onClick={() => setConfirmationEmail("")}>
            Back to sign in
          </TextLink>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout enterFrom="right" showBack>
      <AuthHeading
        description="Your CEO approves it before you can see any work."
        title="Create your account"
      />
      {/* method="post" keeps the password out of the URL if submitted before the page is ready. */}
      <form className="grid gap-4" method="post" noValidate onSubmit={signUp}>
        {/* items-start: an error under one name must not stretch the other. */}
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField {...fields.field("firstName")} autoComplete="given-name" className="min-h-11" label="First name" maxLength={39} placeholder="First name" required />
          <TextField {...fields.field("lastName")} autoComplete="family-name" className="min-h-11" label="Last name" maxLength={39} placeholder="Last name" required />
        </div>
        <TextField {...fields.field("email")} autoComplete="email" className="min-h-11" label="Email" placeholder="Enter your email" required type="email" />
        <PasswordField {...fields.field("password")} autoComplete="new-password" maxLength={72} placeholder="Enter your password" showStrength />
        <TextField {...fields.field("confirmPassword")} autoComplete="new-password" className="min-h-11" label="Confirm password" maxLength={72} placeholder="Confirm your password" required type="password" />
        <FormError>{error}</FormError>
        <Button disabled={isSending} type="submit">
          {isSending ? "Creating account…" : "Create account"}
        </Button>
        <span >I already have an account ? <TextLink href="/login">Sign in</TextLink></span>
      </form>
    </AuthLayout>
  );
}
