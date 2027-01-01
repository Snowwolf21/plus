"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormError, TextField } from "@/components/ui/field";
import { TextLink } from "@/components/ui/text-link";
import { loginSchema } from "@/lib/auth-validation";
import { getSupabase } from "@/lib/supabase";
import { AuthHeading, AuthLayout } from "./auth-layout";
import { useFieldErrors } from "./use-field-errors";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const fields = useFieldErrors(loginSchema);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const values = fields.validate(formElement);
    if (!values) return;
    setIsSigningIn(true);
    try {
      const { error } = await getSupabase().auth.signInWithPassword(values);
      if (!error) {
        // Next keeps this page alive in the background, so clear it before leaving.
        formElement.reset();
        fields.clear();
        setIsSigningIn(false);
        router.replace("/workspace");
        return;
      }
      setError(
        error.code === "invalid_credentials"
          ? "That email and password do not match."
          : error.code === "email_not_confirmed"
            ? "Confirm your email first. Open the link we sent you."
            : "Could not sign in. Check your connection and try again.",
      );
    } catch (cause) {
      console.error(cause);
      setError("Sign-in is not available. Ask your workspace admin.");
    }
    setIsSigningIn(false);
  }

  return (
    <AuthLayout artwork="sign-in">
      <AuthHeading
        description="Use the email and password for your account."
        title="Sign in to your workspace"
      />
      {/* method="post" keeps the password out of the URL if submitted before the page is ready. */}
      <form className="grid gap-4" method="post" noValidate onSubmit={signIn}>
        <TextField {...fields.field("email")} autoComplete="email" className="min-h-11" label="Email" placeholder="name@example.com" required type="email" />
        <TextField {...fields.field("password")} autoComplete="current-password" className="min-h-11" label="Password" placeholder="Your password" required type="password" />
        <FormError>{error}</FormError>
        <Button disabled={isSigningIn} type="submit">
          {isSigningIn ? "Signing in…" : "Sign in"}
        </Button>
        <TextLink href="/forgot-password">Forgot your password?</TextLink>
        <TextLink href="/signup">Create an account</TextLink>
      </form>
    </AuthLayout>
  );
}
