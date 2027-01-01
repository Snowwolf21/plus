import Link from "next/link";
import type { ReactNode } from "react";
import { PlusLogo } from "@/components/plus-logo";
import { Icon } from "@/components/workspace/icon";
import { AuthArtwork } from "./auth-artwork";

export function AuthLayout({
  children,
  artwork,
}: {
  children: ReactNode;
  artwork?: "sign-in" | "sign-up";
}) {
  return (
    <main className={`mx-auto flex min-h-screen w-full items-center ${
      artwork
        ? "max-w-360 px-4 py-8 lg:gap-12 lg:px-8"
        : "max-w-sm px-4 py-12"
    }`}>
      <div className={`flex w-full justify-center ${artwork ? "flex-1 lg:py-12" : ""}`}>
        <div className="grid w-full max-w-sm content-center gap-8">
          <div className="flex items-center gap-3">
            {artwork && (
              <Link
                aria-label="Back to home page"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-accent-wash active:bg-accent-wash"
                href="/"
              >
                <Icon className="rotate-180" name="arrow" size={20} />
              </Link>
            )}
            <Link aria-label="Plus home" className="inline-flex min-h-11 w-fit items-center rounded-md" href="/">
              <PlusLogo />
            </Link>
          </div>
          {children}
        </div>
      </div>
      {artwork && <AuthArtwork kind={artwork} />}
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
