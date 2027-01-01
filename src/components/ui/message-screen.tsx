import type { ReactNode } from "react";

/** A whole page that says one thing, such as an error or a waiting state. */
export function MessageScreen({
  title,
  message,
  children,
}: {
  title?: string;
  message?: string;
  children?: ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-sm content-center justify-items-start gap-4 px-4">
      {title && <h1 className="m-0 text-2xl font-medium tracking-tight">{title}</h1>}
      {message && <p className="m-0 text-sm text-muted">{message}</p>}
      {children}
    </main>
  );
}
