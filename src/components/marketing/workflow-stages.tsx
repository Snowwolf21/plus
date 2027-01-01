const stages = [
  {
    title: "Orders",
    text: "Capture the customer, print details and due date in one place.",
  },
  {
    title: "Design",
    text: "Give designers their own queue and a clear way to hand work over.",
  },
  {
    title: "Production",
    text: "Bring print-ready jobs to the people who will get them on press.",
  },
];

export function WorkflowStages() {
  return (
    <section aria-labelledby="how-it-works-heading" className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-16 rounded-xl bg-surface p-16 max-[900px]:grid-cols-1 max-[900px]:gap-10 max-sm:gap-8 max-sm:p-6" id="how-it-works">
      <div>
        <h2 className="max-w-[13ch] text-4xl font-medium leading-tight tracking-[-0.04em] text-balance max-sm:text-3xl" id="how-it-works-heading">
          A better handoff at every stage.
        </h2>
        <p className="mt-5 max-w-[38ch] text-base text-muted">
          Keep the details close and the next step clear, from the front desk to the print floor.
        </p>
      </div>
      <div className="grid gap-8">
        {stages.map((stage) => (
          <article className="grid grid-cols-[minmax(7rem,0.6fr)_minmax(0,1fr)] gap-6 max-sm:grid-cols-1 max-sm:gap-2" key={stage.title}>
            <h3 className="text-lg font-semibold tracking-tight">{stage.title}</h3>
            <p className="max-w-[40ch] text-base text-muted">{stage.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
