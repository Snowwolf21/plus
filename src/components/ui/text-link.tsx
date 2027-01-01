import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

export function TextLink({ className = "", ...props }: ComponentPropsWithoutRef<typeof Link>) {
  return (
    <Link
      className={`inline-flex min-h-11 w-fit items-center rounded-md text-sm font-medium text-accent hover:underline ${className}`}
      {...props}
    />
  );
}
