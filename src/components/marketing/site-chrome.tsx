import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";

export function SiteHeader() {
  return (
    <header className="flex min-h-24 items-center justify-between gap-6 max-sm:min-h-20 max-sm:gap-1">
      <Link aria-label="Plus home" className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href="/">
        <PlusLogo hideDescriptorOnMobile />
      </Link>
      <nav aria-label="Main navigation" className="flex items-center gap-0 sm:gap-8">
        <a className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-sm font-medium text-foreground hover:bg-accent-wash active:bg-accent-wash" href="#how-it-works">
          How it works
        </a>
        <Link className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-medium text-foreground hover:bg-accent-wash active:bg-accent-wash" href="/workspace">
          Sign in <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="flex min-h-24 items-center justify-between gap-4 text-sm text-muted max-sm:min-h-20">
      <PlusLogo compact />
      <span className="max-w-[28ch] text-right">A clearer day for print teams.</span>
    </footer>
  );
}
