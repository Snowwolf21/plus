import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { brandFont } from "@/components/brand-font";
import { Icon } from "@/components/workspace/icon";

export function AuthLayout({
  children,
  showBack = false,
}: {
  children: ReactNode;
  showBack?: boolean;
}) {
  return (
    <div className={`brand-theme ${brandFont.className} min-h-dvh bg-background text-foreground`}>
      <main className="mx-auto flex min-h-dvh w-full max-w-sm items-center px-4 py-12">
        <div className="grid w-full content-center gap-8">
          <div className="relative flex justify-center">
            {showBack && (
              <Link
                aria-label="Back to home page"
                className="absolute left-0 top-0 inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-accent-wash active:bg-accent-wash"
                href="/"
              >
                <Icon className="rotate-180" name="arrow" size={24} />
              </Link>
            )}
            <Link aria-label="Plus Print home" className="grid justify-items-center rounded-md" href="/">
              <Image alt="" className="h-auto w-40" height={820} preload sizes="160px" src="/brand/logo.webp" width={1024} />
              <span className="text-sm leading-tight">&amp; Branding Solution</span>
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center">
      <h1 className="m-0 text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </div>
  );
}
