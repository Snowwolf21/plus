import type { Metric } from "./role-metrics";

export function MetricGrid({ metrics }: { metrics: Metric[] }) {
  return (
    <section aria-label="Workflow summary" className="grid grid-cols-4 gap-3 max-sm:grid-cols-2 max-sm:gap-2">
      {metrics.map((metric) => (
        <MetricCard key={metric.label} {...metric} />
      ))}
    </section>
  );
}

function MetricCard({ label, value, note }: Metric) {
  return (
    <article className="min-h-33 rounded-lg border border-soft bg-surface p-4 max-sm:min-h-28 max-sm:p-3">
      <span className="block text-xs text-muted">{label}</span>
      <strong className="mt-2 block text-3xl font-medium leading-tight tracking-tight tabular-nums max-sm:text-[26px]">
        {value}
      </strong>
      <span className="mt-1 block text-xs text-muted">{note}</span>
    </article>
  );
}
