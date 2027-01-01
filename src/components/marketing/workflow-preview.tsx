export function WorkflowPreview() {
  return (
    <figure className="m-0">
      <div
        aria-hidden="true"
        className="relative aspect-[1.12] min-h-95 overflow-hidden rounded-xl bg-accent-wash p-[7%] max-sm:aspect-square max-sm:min-h-0"
      >
        <div className="absolute inset-y-[11%] left-[12%] w-[56%] -rotate-3 border border-soft bg-surface p-[5%]">
          <div className="flex items-center justify-between font-mono text-xs text-muted">
            <span>Plus / print</span>
            <span>✳</span>
          </div>
          <div className="mt-[14%] text-[clamp(2rem,4vw,4rem)] font-medium leading-[0.95] tracking-[-0.06em] max-sm:text-[clamp(1.375rem,6.2vw,1.75rem)]">
            Made<br />to make<br />an<br />impression.
          </div>
          <div className="absolute inset-x-[9%] bottom-[8%] grid grid-cols-[1fr_auto] items-end gap-4 max-sm:grid-cols-1">
            <div className="h-20 bg-accent max-sm:h-12" />
            <div className="grid gap-1 font-mono text-xs text-muted max-sm:hidden">
              <span>INK</span>
              <span>PAPER</span>
              <span>PRESS</span>
            </div>
          </div>
        </div>
        <div className="absolute right-[7%] top-[15%] flex h-[36%] w-[30%] rotate-3 flex-col justify-between border border-soft bg-surface p-[4%] max-sm:p-[3%]">
          <span className="font-mono text-xs text-muted">Ticket</span>
          <div>
            <strong className="block text-lg leading-tight max-sm:text-base">Flyers</strong>
            <span className="text-sm text-muted max-sm:text-xs">2,500 copies</span>
          </div>
          <span className="text-sm text-muted max-sm:text-xs max-[360px]:hidden">Design to print ↗</span>
        </div>
        <div className="absolute bottom-[10%] right-[8%] flex h-[31%] w-[35%] -rotate-2 flex-col justify-between border border-soft bg-surface p-[4%] max-sm:p-[3%]">
          <span className="font-mono text-xs text-muted">Notes</span>
          <div className="space-y-2" aria-hidden="true">
            <div className="h-1 w-full bg-soft" />
            <div className="h-1 w-4/5 bg-soft" />
            <div className="h-1 w-3/5 bg-soft" />
          </div>
          <span className="text-sm text-muted max-sm:text-xs">Handoff ready</span>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        From the first details to the finished run.
      </figcaption>
    </figure>
  );
}
