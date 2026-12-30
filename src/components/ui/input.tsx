import type { ComponentPropsWithRef } from "react";

const controlClass =
  "min-h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:outline-offset-2 focus-visible:outline-accent aria-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:opacity-60";

type InputProps = ComponentPropsWithRef<"input">;
type SelectProps = ComponentPropsWithRef<"select">;

export function Input({ className = "", ...props }: InputProps) {
  return <input className={`${controlClass} ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: SelectProps) {
  return <select className={`${controlClass} cursor-pointer ${className}`} {...props} />;
}
