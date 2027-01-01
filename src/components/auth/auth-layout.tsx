import { motion, MotionConfig } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { brandFont } from "@/components/brand-font";
import { Icon } from "@/components/workspace/icon";

export function AuthLayout({
  children,
  showBack = false,
  enterFrom,
}: {
  children: ReactNode;
  showBack?: boolean;
  enterFrom?: "left" | "right";
}) {
  const offset = enterFrom === "left" ? -64 : enterFrom === "right" ? 64 : 0;

  return (
    <div className={`brand-theme ${brandFont.className} min-h-dvh bg-background text-foreground`}>
      {/* overflow-x-clip: the sliding form must not add a sideways scrollbar. */}
      <main className="mx-auto flex min-h-dvh w-full max-w-lg items-center overflow-x-clip px-4 py-12">
        <div className="grid w-full content-center gap-8">
          <div className="relative flex justify-center">
            {showBack && (
              <Link
                aria-label="Back to home page"
                className="absolute left-20 top-0 inline-flex size-11 items-center justify-center rounded-4xl text-foreground bg-accent-wash active:bg-accent-wash"
                href="/"
              >
                <Icon className="rotate-180" name="arrow" size={24} />
              </Link>
            )}
            <Link aria-label="Plus Print home" className="grid justify-items-center rounded-md" href="/">
              <Image alt="" className="h-auto w-32" height={320} preload sizes="160px" src="/brand/logo.webp" width={720} />
              <span className="text-sm leading-tight">&amp; Branding Solution</span>
            </Link>
          </div>
          {enterFrom ? (
            // "user" drops the slide for people who ask their device to reduce motion.
            <MotionConfig reducedMotion="user">
              <motion.div
                animate={{ opacity: 1, x: 0 }}
                className="grid gap-8"
                initial={{ opacity: 0, x: offset }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            </MotionConfig>
          ) : (
            children
          )}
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
