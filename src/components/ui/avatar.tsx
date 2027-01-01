import type { ComponentPropsWithoutRef } from "react";
import { getInitials } from "@/lib/format";

type AvatarProps = ComponentPropsWithoutRef<"span"> & { name: string };

export function Avatar({ name, className = "", ...props }: AvatarProps) {
  return (
    <span
      className={`grid size-9 place-items-center rounded-full bg-accent-wash font-semibold text-accent-strong ${className}`}
      {...props}
    >
      {getInitials(name)}
    </span>
  );
}
