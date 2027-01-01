import Link from "next/link";
import type { ReactNode } from "react";
import { PlusLogo } from "@/components/plus-logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-sm content-center gap-8 px-4 py-12">
      <Link aria-label="Plus home" className="w-fit rounded-md" href="/">
        <PlusLogo />
      </Link>
      {children}
    </main>
  );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h1 className="m-0 text-2xl font-medium tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </div>
  );
}
