import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-12 pb-20 pt-10 max-[900px]:grid-cols-1 max-[900px]:gap-12 max-sm:gap-10 max-sm:pb-16 max-sm:pt-8">
      <div className="max-w-140 py-8 max-sm:py-0">
        <h1 className="max-w-[11ch] text-[clamp(3.5rem,5.7vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.06em] text-balance max-sm:text-[clamp(3.25rem,12vw,4.5rem)]">
          Keep your print work <span className="font-mono font-normal tracking-[-0.08em]">moving.</span>
        </h1>
        <p className="mt-6 max-w-[43ch] text-lg leading-relaxed text-muted max-sm:text-base">
          Bring orders, design and production together, so everyone knows what
          needs to happen next.
        </p>
        <ButtonLink className="mt-8" href="/workspace" size="large">
          Open the workspace <span aria-hidden="true">↗</span>
        </ButtonLink>
        <p className="mt-8 max-w-[40ch] text-sm text-muted">
          Made for the people coordinating, designing and producing every job.
        </p>
      </div>
      <figure className="m-0">
        <Image
          alt="An offset press feeding printed sheets under cyan and navy ink rollers."
          className="h-auto w-full rounded-xl object-cover"
          height={1024}
          preload
          sizes="(max-width: 900px) 100vw, 58vw"
          src="/images/press-floor.webp"
          width={1536}
        />
        <figcaption className="mt-3 text-sm text-muted">
          On the press floor, where a job becomes a run.
        </figcaption>
      </figure>
    </section>
  );
}
