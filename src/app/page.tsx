import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";
import { ButtonLink } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-[calc(100%-32px)] max-w-7xl max-sm:w-[calc(100%-16px)]">
      <header className="flex min-h-24 items-center justify-between gap-6 border-b border-soft max-sm:min-h-18">
        <Link aria-label="Plus home" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href="/">
          <PlusLogo hideDescriptorOnMobile />
        </Link>
        <Link className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-2 text-xs font-medium text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3 sm:text-sm" href="/workspace">
          Open workspace <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <section className="grid min-h-147 grid-cols-[1.05fr_0.95fr] items-center gap-16 py-16 max-[900px]:grid-cols-1 max-[900px]:gap-10 max-sm:gap-8 max-sm:py-14">
        <div className="max-w-142">
          <h1 className="max-w-[11ch] text-[clamp(54px,7.2vw,92px)] font-medium leading-[0.99] tracking-[-0.065em] text-balance max-sm:max-w-[10ch] max-sm:text-[clamp(48px,13vw,68px)]">
            From first brief to final print.
          </h1>
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-muted max-sm:mt-5 max-sm:text-base">
            Plus keeps customer orders, design work and print production moving
            in one clear line.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5 max-sm:mt-6 max-sm:flex-col max-sm:items-start max-sm:gap-3">
            <ButtonLink className="text-[15px]" href="/workspace" size="large">
              Preview the workspace
              <span aria-hidden="true">↗</span>
            </ButtonLink>
            {/* <p className="m-0 max-w-[32ch] text-sm text-muted">
              Explore the CEO, manager, designer and operator views.
            </p> */}
          </div>
        </div>

        <div aria-label="A print job moving through the workflow" className="relative min-h-105 overflow-hidden rounded-2xl border border-soft bg-accent-wash p-8 max-sm:min-h-[310px] max-sm:px-[17px] max-sm:py-[21px]">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Production flow</span>
            <span className="inline-flex items-center gap-2 text-success">
              <span className="size-2 rounded-full bg-success" /> Live view
            </span>
          </div>
          <div className="my-8 rounded-xl border border-soft bg-surface p-7 max-sm:my-6 max-sm:px-4 max-sm:py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-medium text-muted">TASK PLS-2084</span>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight max-sm:text-xl">Northline Coffee</h2>
              </div>
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-accent-wash text-xl text-accent">+</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted max-sm:gap-x-3 max-sm:text-xs">
              <span>Flyers</span><span>5 × 7 in</span><span>2,500 copies</span>
            </div>
            <div aria-hidden="true" className="mt-8 flex items-center">
              <span className="grid size-3 place-items-center rounded-full bg-success"><i className="size-1.5 rounded-full bg-white" /></span>
              <span className="h-0.5 flex-1 bg-success" />
              <span className="grid size-3 place-items-center rounded-full bg-accent ring-4 ring-accent-wash"><i className="size-1.5 rounded-full bg-white" /></span>
              <span className="h-0.5 flex-1 bg-soft" />
              <span className="grid size-3 place-items-center rounded-full bg-soft"><i className="size-1.5 rounded-full bg-surface" /></span>
            </div>
            <div className="mt-4 flex justify-between gap-2 text-[11px] text-muted max-sm:text-[10px]">
              <span>Order received</span>
              <span className="font-semibold text-accent">Design in progress</span>
              <span>Print queue</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted max-sm:text-[11px]">
            <span aria-hidden="true" className="flex -space-x-2">
              <i className="grid size-8 place-items-center rounded-full border-2 border-accent-wash bg-slate-100 text-[10px] font-semibold not-italic text-accent">JL</i>
              <i className="grid size-8 place-items-center rounded-full border-2 border-accent-wash bg-slate-200 text-[10px] font-semibold not-italic text-accent">MC</i>
              <i className="grid size-8 place-items-center rounded-full border-2 border-accent-wash bg-slate-300 text-[10px] font-semibold not-italic text-accent">AR</i>
            </span>
            <span>One shared job record. Clear handoffs.</span>
          </div>
        </div>
      </section>

      <section aria-label="How Plus supports print production" className="grid grid-cols-3 gap-10 border-y border-soft py-9 max-sm:grid-cols-1 max-sm:gap-6 max-sm:py-7">
        <div className="max-w-[34ch]">
          <h2 className="text-lg font-semibold tracking-tight">Capture the brief</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Record the customer, format, quantity and due date once.</p>
        </div>
        <div className="max-w-[34ch]">
          <h2 className="text-lg font-semibold tracking-tight">Move through design</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Give designers a queue with the details they need to prepare artwork.</p>
        </div>
        <div className="max-w-[34ch]">
          <h2 className="text-lg font-semibold tracking-tight">Send it to print</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Operators receive print-ready jobs and close the loop when work is done.</p>
        </div>
      </section>

      <footer className="flex min-h-20 items-center justify-between gap-4 text-xs text-muted max-sm:min-h-15">
        <PlusLogo compact />
        <span className="max-w-[28ch] text-right">Built for the people who make print happen.</span>
      </footer>
    </main>
  );
}
