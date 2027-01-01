import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";

const brandFont = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/figtree/files/figtree-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/figtree/files/figtree-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
});

const tiktokhandle = "plusprint.ng";
const handle = "plusprintng";
const focusRing = "focus-visible:outline-brand-yellow";
const buttonClass = `inline-flex  rounded-md min-h-15 w-full max-w-64 items-center justify-center whitespace-nowrap bg-brand-yellow px-3 text-[1.25rem] leading-tight font-semi-bold uppercase tracking-tighter text-brand-purple transition-colors hover:bg-white active:bg-brand-yellow/80 sm:w-53 ${focusRing}`;

export function HomeScreen() {
  return (
    <main className={`${brandFont.className} flex min-h-dvh flex-col bg-brand-purple px-4 py-6 text-brand-yellow selection:bg-brand-yellow selection:text-brand-purple sm:px-[5%] sm:py-12`}>
      <header className="flex items-center">
        <a aria-label="Plus Print on TikTok" className={`inline-flex size-11 items-center justify-center rounded-md ${focusRing}`} href={`https://www.tiktok.com/@${tiktokhandle}`}>
          <Image alt="" height={33} src="/brand/tiktok.webp" width={33} />
        </a>
        <a className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-[1.375rem] hover:underline ${focusRing}`} href={`https://www.instagram.com/${handle}/`}>
          <svg aria-label="Instagram" fill="none" height="28" role="img" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="28">
            <rect height="20" rx="6" width="20" x="2" y="2" />
            <circle cx="12" cy="12" r="4.5" />
            <circle cx="17.5" cy="6.5" fill="currentColor" r="0.8" stroke="none" />
          </svg>
          @{handle}
        </a>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-20 py-12 max-sm:gap-14 sm:pb-32">
        <h1 className="m-0 grid justify-items-center font-normal">
          <Image
            alt="Plus Print"
            className="h-auto w-64"
            height={820}
            preload
            sizes="256px"
            src="/brand/logo.webp"
            width={1024}
          />
          <span className="text-[1.375rem] leading-tight">&amp; Branding Solution</span>
        </h1>
        <nav aria-label="Main navigation" className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:gap-10">
          <Link className={buttonClass} href="/workspace">Workspace</Link>
          <Link className={buttonClass} href="/signup">Join our team</Link>
        </nav>
      </div>
    </main>
  );
}
