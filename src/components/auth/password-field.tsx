import { useId, type ComponentPropsWithoutRef } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { passwordRule } from "@/lib/password";

/** A new-password input that shows the rule, then what is still missing. */
export function PasswordField({
  error,
  ...props
}: ComponentPropsWithoutRef<"input"> & { error?: string }) {
  const helpId = `${useId()}-help`;

  return (
    <Field label="Password">
      <Input
        aria-describedby={helpId}
        aria-invalid={Boolean(error)}
        aria-label="Password"
        autoComplete="new-password"
        className="min-h-11"
        maxLength={72}
        required
        type="password"
        {...props}
      />
      {/* The error takes the rule's place, so the button below does not jump. */}
      <span
        aria-live="polite"
        className={`min-h-8 text-xs font-normal ${error ? "text-danger" : "text-muted"}`}
        id={helpId}
      >
        {error || passwordRule}
      </span>
    </Field>
  );
}
