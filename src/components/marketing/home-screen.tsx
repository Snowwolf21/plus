"use client";

import { motion, MotionConfig, stagger, useReducedMotion, type Variants } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { brandFont } from "@/components/brand-font";

const tiktokhandle = "plusprint.ng";
const handle = "plusprintng";
const focusRing = "focus-visible:outline-brand-yellow";const buttonClass = `inline-flex  rounded-md min-h-15 w-full max-w-64 items-center justify-center whitespace-nowrap bg-brand-yellow px-3 text-[1.25rem] leading-tight font-semi-bold uppercase tracking-tighter text-brand-purple transition-colors hover:bg-white active:bg-brand-yellow/80 sm:w-53 ${focusRing}`;

const MotionLink = motion.create(Link);

const ease = [0.2, 0.7, 0.2, 1] as const;
// The page hands "show" down to its parts, one after another.
const page: Variants = { hidden: {}, show: { transition: { delayChildren: stagger(0.08) } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.36, ease } },
};
// The social links come in from the left.
const slideIn: Variants = {
  hidden: { opacity: 0, x: -64 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
// Five one-second bounces, each lower than the last, then the logo rests.
const bounce: Variants = {
  hidden: { opacity: 0, y: 0 },
  show: {
    opacity: 1,
    y: [0, -32, 0, -24, 0, -17, 0, -11, 0, -6, 0],
    transition: {
      opacity: { duration: 0.3, ease },
      y: { duration: 5, ease: Array.from({ length: 10 }, (_, i) => (i % 2 ? "easeIn" : "easeOut")) },
    },
  },
};
const lift = {
  whileHover: { y: -2, transition: { duration: 0.15 } },
  whileTap: { y: 0, scale: 0.97, transition: { duration: 0.1 } },
};

export function HomeScreen() {
  const reduceMotion = useReducedMotion();
  // reducedMotion="user" does not cover hover and press, so empty them here. Keep the
  // props themselves: removing them would make the client differ from the server HTML.
  const hoverAndPress = reduceMotion ? { whileHover: {}, whileTap: {} } : lift;

  return (
    // "user" drops the movement for people who ask their device to reduce it.
    <MotionConfig reducedMotion="user">
      <motion.main animate="show" className={`${brandFont.className} flex min-h-dvh flex-col bg-brand-purple px-4 py-6 text-brand-yellow selection:bg-brand-yellow selection:text-brand-purple sm:px-[5%] sm:py-12`} initial="hidden" variants={page}>
        <motion.header className="flex items-center" variants={slideIn}>
          <motion.a {...hoverAndPress} aria-label="Plus Print on TikTok" className={`inline-flex size-11 items-center justify-center rounded-md ${focusRing}`} href={`https://www.tiktok.com/@${tiktokhandle}`}>
            <Image alt="" height={33} src="/brand/tiktok.webp" width={33} />
          </motion.a>
          <motion.a {...hoverAndPress} className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-[1.375rem] hover:underline ${focusRing}`} href={`https://www.instagram.com/${handle}/`}>
            <svg aria-label="Instagram" fill="none" height="28" role="img" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="28">
              <rect height="20" rx="6" width="20" x="2" y="2" />
              <circle cx="12" cy="12" r="4.5" />
              <circle cx="17.5" cy="6.5" fill="currentColor" r="0.8" stroke="none" />
            </svg>
            @{handle}
          </motion.a>
        </motion.header>

        <div className="flex flex-1 flex-col items-center justify-center gap-20 py-12 max-sm:gap-14 sm:pb-32">
          <h1 className="m-0 grid justify-items-center font-normal">
            <motion.span variants={bounce}>
              <Image
                alt="Plus Print"
                className="h-auto w-64"
                height={820}
                preload
                sizes="256px"
                src="/brand/logo.webp"
                width={1024}
              />
            </motion.span>
            <motion.span className="text-[1.375rem] leading-tight" variants={rise}>&amp; Branding Solution</motion.span>
          </h1>
          <nav aria-label="Main navigation" className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:gap-10">
            <MotionLink {...hoverAndPress} className={buttonClass} href="/workspace" variants={rise}>Workspace</MotionLink>
            <MotionLink {...hoverAndPress} className={buttonClass} href="/signup" variants={rise}>Join our team</MotionLink>
          </nav>
        </div>
      </motion.main>
    </MotionConfig>
  );
}
