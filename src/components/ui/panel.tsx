import type { ComponentPropsWithoutRef, ReactNode } from "react";

type PanelProps = ComponentPropsWithoutRef<"section"> & { padded?: boolean };

/** The bordered surface every block of the workspace sits on. */
export function Panel({ className = "", padded = false, ...props }: PanelProps) {
  return (
    <section
      className={`rounded-lg border border-soft bg-surface ${padded ? "p-5 max-sm:p-4" : ""} ${className}`}
      {...props}
    />
  );
}

export function PanelHeading({
  title,
  description,
  id,
  small = false,
  tight = false,
  descriptionClassName = "",
}: {
  title: ReactNode;
  description: ReactNode;
  id?: string;
  small?: boolean;
  tight?: boolean;
  descriptionClassName?: string;
}) {
  return (
    <div>
      <h2 className={`m-0 text-base font-semibold ${tight ? "tracking-tight" : ""}`} id={id}>
        {title}
      </h2>
      <p className={`mt-1 text-muted ${small ? "text-xs" : "text-sm"} ${descriptionClassName}`}>
        {description}
      </p>
    </div>
  );
}

/** A heading row separated from the content below it, such as above a table. */
export function PanelBar({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`flex items-center justify-between border-b border-soft px-5 py-4 ${className}`}
      {...props}
    />
  );
}
