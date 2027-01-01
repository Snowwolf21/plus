import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/workspace/icon";
import { passwordProblem, passwordRequirementCount, passwordStrength } from "@/lib/password";

const strengthLabels = ["Weak", "Weak", "Weak", "Fair", "Almost there", "Strong"];

/**
 * A password input with a show/hide button. With `showStrength`, for choosing a
 * new password, it also shows a meter and what is still missing.
 */
export function PasswordField({
  error,
  showStrength = false,
  onChange,
  ...props
}: ComponentPropsWithoutRef<"input"> & { error?: string; showStrength?: boolean }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const message = error || (showStrength && value ? passwordProblem(value) : "");
  const strength = passwordStrength(value);

  // Next keeps earlier pages alive, so forget what was typed and hide it again.
  useEffect(() => {
    const form = inputRef.current?.form;
    const reset = () => {
      setValue("");
      setVisible(false);
    };
    form?.addEventListener("reset", reset);
    return () => {
      form?.removeEventListener("reset", reset);
      setVisible(false);
    };
  }, []);

  return (
    <div className="grid gap-1.5 text-sm font-medium">
      <label htmlFor={id}>Password</label>
      <div className="relative">
        <Input
          aria-describedby={message ? `${id}-message` : undefined}
          aria-invalid={Boolean(error)}
          className="min-h-11 pr-12"
          id={id}
          onChange={(event) => {
            setValue(event.target.value);
            onChange?.(event);
          }}
          ref={inputRef}
          required
          type={visible ? "text" : "password"}
          {...props}
        />
        <button
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 inline-flex w-10 p-1 cursor-pointer items-center justify-center rounded-md text-muted  hover:text-foreground active:bg-soft"
          onClick={() => setVisible((current) => !current)}
          type="button"
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={20} />
        </button>
      </div>
      {showStrength && value && (
        <div className="flex items-center gap-3">
          <div
            aria-label="Password strength"
            aria-valuemax={passwordRequirementCount}
            aria-valuemin={0}
            aria-valuenow={strength}
            aria-valuetext={strengthLabels[strength]}
            className="grid flex-1 grid-cols-5 gap-1"
            role="meter"
          >
            {Array.from({ length: passwordRequirementCount }, (_, index) => (
              <span className={`h-1.5 rounded-full ${index < strength ? "bg-success" : "bg-soft"}`} key={index} />
            ))}
          </div>
          <span className="min-w-22 text-right text-xs font-normal text-muted">{strengthLabels[strength]}</span>
        </div>
      )}
      {/* Stays mounted so screen readers announce changes; takes no space when empty. */}
      <span aria-live="polite" className="text-xs font-normal text-danger empty:absolute" id={`${id}-message`}>
        {message}
      </span>
    </div>
  );
}
