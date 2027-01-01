import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Input, Select } from "./input";

/** A label above its control, with the error for that control underneath. */
export function Field({
  label,
  error,
  errorId,
  className = "",
  children,
}: {
  label: ReactNode;
  error?: string;
  errorId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-1.5 text-sm font-medium ${className}`}>
      <span>{label}</span>
      {children}
      {error && <small className="text-sm font-normal text-danger" id={errorId}>{error}</small>}
    </label>
  );
}

type SharedProps = { label: ReactNode; name: string; error?: string; fieldClassName?: string };

// A unique id per field: Next keeps earlier pages in the DOM, so names can repeat.
function useErrorProps(error?: string) {
  const errorId = `${useId()}-error`;
  return {
    errorId,
    controlProps: {
      "aria-describedby": error ? errorId : undefined,
      "aria-invalid": Boolean(error),
    },
  };
}

export function TextField({
  label,
  name,
  error,
  fieldClassName,
  ...props
}: SharedProps & ComponentPropsWithoutRef<"input">) {
  const { errorId, controlProps } = useErrorProps(error);
  return (
    <Field className={fieldClassName} error={error} errorId={errorId} label={label}>
      <Input {...controlProps} name={name} {...props} />
    </Field>
  );
}

export function SelectField({
  label,
  name,
  error,
  fieldClassName,
  ...props
}: SharedProps & ComponentPropsWithoutRef<"select">) {
  const { errorId, controlProps } = useErrorProps(error);
  return (
    <Field className={fieldClassName} error={error} errorId={errorId} label={label}>
      <Select {...controlProps} name={name} {...props} />
    </Field>
  );
}

/** An error about the form as a whole. */
export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="m-0 text-sm text-danger" role="alert">{children}</p>;
}
