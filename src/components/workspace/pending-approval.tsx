import { useState } from "react";
import { brandFont } from "@/components/brand-font";

// Clipboard and clock, drawn to match the supplied design.
function WaitingArt() {
  return (
    <svg aria-hidden="true" className="h-auto w-44" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" viewBox="0 0 220 128">
      <path d="M68 18H58a6 6 0 0 0-6 6v90a6 6 0 0 0 6 6h60M132 18h10a6 6 0 0 1 6 6v30" />
      <path d="M78 12h14a8 8 0 0 1 16 0h14v14H78z" />
      <path d="m66 44 5 5 10-10M66 66l5 5 10-10M66 88l5 5 10-10M94 45h30M94 68h14M94 91h5" />
      <circle cx="150" cy="90" fill="var(--brand-yellow)" r="32" />
      <path d="M150 74v17h12" />
      <path className="stroke-brand-yellow" d="m16 34 12 14M6 64l24 6M204 34l-12 14M214 64l-24 6" />
    </svg>
  );
}

const yellowButton = "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-brand-yellow px-6 font-bold text-brand-purple hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple";

/** What a new member of staff sees until the CEO approves them. */
export function PendingApproval({ onRetry, onSignOut }: { onRetry: () => void; onSignOut: () => void }) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <main className={`${brandFont.className} grid min-h-dvh place-items-center bg-brand-purple px-4 py-8`}>
      <section aria-labelledby="pending-heading" className="relative grid w-full max-w-lg justify-items-center gap-4 rounded-2xl bg-white p-8 text-center text-brand-purple max-sm:p-5">
        {!dismissed && (
          <button aria-label="Close" className="absolute right-2 top-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-brand-purple/10 focus-visible:outline-2 focus-visible:outline-brand-purple" onClick={() => setDismissed(true)} type="button">
            <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeWidth="3" viewBox="0 0 24 24" width="24">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        )}
        {dismissed ? (
          <>
            <h1 className="m-0 text-xl font-bold" id="pending-heading">Waiting for management approval</h1>
            <p className="m-0">Keep this page open and it will update when your account is activated.</p>
            <button className={yellowButton} onClick={onRetry} type="button">Check again</button>
            <button className="min-h-11 cursor-pointer rounded-md px-3 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-purple" onClick={onSignOut} type="button">Sign out</button>
          </>
        ) : (
          <>
            <WaitingArt />
            <h1 className="m-0 text-balance text-3xl font-bold leading-tight max-sm:text-2xl" id="pending-heading">
              You’re one step away from your first task!
            </h1>
            <p className="m-0 text-lg leading-snug max-sm:text-base">
              <strong className="block">Wait for management approval.</strong>
              You’ll be notified once your account is activated.
            </p>
            <button className={`${yellowButton} max-w-xs`} onClick={() => setDismissed(true)} type="button">Got it</button>
          </>
        )}
      </section>
    </main>
  );
}
