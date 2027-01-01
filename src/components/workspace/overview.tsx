import { formatCurrency, isInOperatorQueue, type PrintJob, type Role } from "@/lib/production";
import { Icon } from "./icon";
import type { ActivityItem, WorkflowCounts } from "@/lib/types";

function ActivityPanel({ activity }: { activity: ActivityItem[] }) {
  return (
    <section className="min-h-66 rounded-lg border border-soft bg-surface p-5 max-sm:min-h-0 max-sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight">Recent activity</h2>
          <p className="mt-1 text-sm text-muted">Latest workflow updates</p>
        </div>
        <Icon className="text-muted" name="activity" size={18} />
      </div>
      {activity.length > 0 ? (
        <p className="mt-5 text-sm text-muted">
          {activity.length} recent {activity.length === 1 ? "update" : "updates"}
        </p>
      ) : (
        <p className="mt-5 text-sm text-muted">No recent activity</p>
      )}
    </section>
  );
}

export function RoleOverview({
  role,
  personId,
  jobs,
  counts,
  activity,
}: {
  role: Role;
  personId: string;
  jobs: PrintJob[];
  counts: WorkflowCounts;
  activity: ActivityItem[];
}) {
  return (
    <>
      <Metrics role={role} personId={personId} jobs={jobs} counts={counts} />
      {(role === "ceo" || role === "manager") && (
        <div className="mt-4 grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 max-[900px]:grid-cols-2 max-sm:mt-3 max-sm:grid-cols-1 max-sm:gap-3">
          <SalesOrdersPanel jobs={jobs} />
          <StagePanel counts={counts} />
          <ActivityPanel activity={activity.slice(0, 3)} />
        </div>
      )}
      {role === "designer" && (
        <div className="mt-4 flex items-start gap-3 rounded-lg bg-background p-4 text-sm">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-soft text-accent">
            <Icon name="arrow" />
          </span>
          <p className="m-0">
            <strong className="mr-1">Next handoff</strong>
            Mark a design ready when its artwork is prepared. It will appear in the operator&apos;s print queue.
          </p>
        </div>
      )}
      {role === "operator" && (
        <div className="mt-4 flex items-start gap-3 rounded-lg bg-accent-wash p-4 text-sm text-accent-strong">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-accent/30">
            <Icon name="check" />
          </span>
          <p className="m-0">
            <strong className="mr-1">Print-ready work</strong>
            Only approved jobs appear in this queue. Start a run, then mark it complete when production is finished.
          </p>
        </div>
      )}
    </>
  );
}

function SalesOrdersPanel({ jobs }: { jobs: PrintJob[] }) {
  const products = jobs.reduce(
    (totals, job) => {
      const current = totals.get(job.product) ?? { orders: 0, valueCents: 0 };
      current.orders += 1;
      current.valueCents += job.unitPriceCents * job.quantity;
      totals.set(job.product, current);
      return totals;
    },
    new Map<PrintJob["product"], { orders: number; valueCents: number }>(),
  );
  const totalValue = jobs.reduce(
    (total, job) => total + job.unitPriceCents * job.quantity,
    0,
  );
  const completedOrders = jobs.filter((job) => job.status === "complete").length;
  const completionRate = jobs.length
    ? Math.round((completedOrders / jobs.length) * 100)
    : 0;
  const maximumProductValue = Math.max(
    0,
    ...Array.from(products.values(), (product) => product.valueCents),
  );
  const productRows = Array.from(products).sort(
    ([, first], [, second]) => second.valueCents - first.valueCents,
  );

  return (
    <section aria-labelledby="sales-orders-heading" className="col-span-full min-h-0 rounded-lg border border-soft bg-surface p-5 max-sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight" id="sales-orders-heading">Sales and orders</h2>
          <p className="mt-1 text-xs text-muted">Recorded job value and order mix by print product</p>
        </div>
        <Icon className="text-muted" name="activity" size={18} />
      </div>
      <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 max-sm:justify-between max-sm:gap-x-4">
        <div className="grid gap-1">
          <span className="text-xs text-muted">Recorded order value</span>
          <strong className="text-xl font-semibold tabular-nums">{formatCurrency(totalValue)}</strong>
        </div>
        <div className="grid gap-1">
          <span className="text-xs text-muted">Orders</span>
          <strong className="text-xl font-semibold tabular-nums">{jobs.length}</strong>
        </div>
        <div className="grid gap-1">
          <span className="text-xs text-muted">Completion rate</span>
          <strong className="text-xl font-semibold tabular-nums">
            {completionRate}%
          </strong>
        </div>
      </div>
      <div aria-label="Revenue and order count by print product" className="mt-5 grid gap-3">
        {productRows.map(([product, totals]) => (
          <div className="grid grid-cols-[minmax(90px,0.6fr)_minmax(100px,2fr)_auto_minmax(55px,0.5fr)] items-center gap-3 text-xs max-sm:grid-cols-[minmax(65px,0.7fr)_minmax(30px,1fr)_auto] max-sm:gap-2" key={product}>
            <span className="font-semibold">{product}</span>
            <span className="h-2 overflow-hidden rounded-full bg-accent-wash">
              <span
                aria-hidden="true"
                className="block h-full rounded-full bg-accent"
                style={{
                  width: maximumProductValue
                    ? `${(totals.valueCents / maximumProductValue) * 100}%`
                    : "0%",
                }}
              />
            </span>
            <strong className="tabular-nums">{formatCurrency(totals.valueCents)}</strong>
            <span className="text-right text-muted max-sm:col-start-3">
              {totals.orders} {totals.orders === 1 ? "order" : "orders"}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">
        Order value uses quantity × unit price; taxes and discounts are excluded.
      </p>
    </section>
  );
}

function Metrics({
  role,
  personId,
  jobs,
  counts,
}: {
  role: Role;
  personId: string;
  jobs: PrintJob[];
  counts: WorkflowCounts;
}) {
  const assigned = jobs.filter(
    (job) => job.designerId === personId && job.status !== "complete",
  );
  const operatorQueue = jobs.filter((job) => isInOperatorQueue(job, personId));
  const beforePrint =
    counts.awaitingDesign + counts.designing + counts.needsClarification;
  const metrics =
    role === "ceo"
      ? [
          { label: "Active jobs", value: counts.active, note: "Across all stages", icon: "production" as const },
          { label: "Before print", value: beforePrint, note: `${counts.needsClarification} ${counts.needsClarification === 1 ? "needs" : "need"} clarification`, icon: "orders" as const },
          { label: "Print queue", value: counts.readyToPrint + counts.printing, note: `${counts.readyToPrint} ready to start`, icon: "overview" as const },
          { label: "Completed", value: counts.complete, note: "In this demo dataset", icon: "activity" as const },
        ]
      : role === "manager"
        ? [
            { label: "Open jobs", value: counts.active, note: "Across all stages", icon: "production" as const },
            { label: "Awaiting design", value: counts.awaitingDesign, note: "Ready for assignment", icon: "orders" as const },
            { label: "Needs attention", value: counts.needsClarification, note: "Clarification requested", icon: "clock" as const },
            { label: "Ready for print", value: counts.readyToPrint, note: "Waiting for an operator", icon: "overview" as const },
          ]
        : role === "designer"
          ? [
              { label: "Assigned to you", value: assigned.length, note: "All unfinished jobs", icon: "production" as const },
              { label: "To start", value: assigned.filter((job) => job.status === "awaiting_design").length, note: "Waiting in your queue", icon: "orders" as const },
              { label: "In progress", value: assigned.filter((job) => job.status === "in_design").length, note: "Currently being designed", icon: "clock" as const },
              { label: "Need clarification", value: assigned.filter((job) => job.status === "needs_clarification").length, note: "Waiting on the manager", icon: "activity" as const },
            ]
          : [
              { label: "Ready to start", value: operatorQueue.filter((job) => job.status === "ready_for_print").length, note: "Approved for production", icon: "overview" as const },
              { label: "Currently printing", value: operatorQueue.filter((job) => job.status === "printing").length, note: "Your active print runs", icon: "production" as const },
              { label: "Completed", value: jobs.filter((job) => job.status === "complete" && job.operatorId === personId).length, note: "Finished by you", icon: "activity" as const },
              { label: "Design queue", value: beforePrint, note: "Not yet print-ready", icon: "orders" as const },
            ];

  return (
    <section aria-label="Workflow summary" className="grid grid-cols-4 gap-3 max-sm:grid-cols-2 max-sm:gap-2">
      {metrics.map((metric) => (
        <article className="min-h-33 rounded-lg border border-soft bg-surface p-4 max-sm:min-h-28 max-sm:p-3" key={metric.label}>
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span>{metric.label}</span>
            <Icon className="text-muted" name={metric.icon} size={17} />
          </div>
          <strong className="mt-2 block text-3xl font-medium leading-tight tracking-tight tabular-nums max-sm:text-[26px]">
            {metric.value}
          </strong>
          <span className="mt-1 block text-xs text-muted">{metric.note}</span>
        </article>
      ))}
    </section>
  );
}

function StagePanel({ counts }: { counts: WorkflowCounts }) {
  const stages = [
    { name: "Awaiting design", count: counts.awaitingDesign, color: "bg-slate-500" },
    { name: "In design", count: counts.designing, color: "bg-accent" },
    { name: "Needs clarification", count: counts.needsClarification, color: "bg-amber-700" },
    { name: "Ready for print", count: counts.readyToPrint, color: "bg-emerald-700" },
    { name: "Printing", count: counts.printing, color: "bg-slate-600" },
  ];

  return (
    <section className="min-h-66 rounded-lg border border-soft bg-surface p-5 max-sm:min-h-0 max-sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight">Work by stage</h2>
          <p className="mt-1 text-sm text-muted">Current open production jobs</p>
        </div>
        <Icon className="text-muted" name="production" size={18} />
      </div>
      <div className="mt-5 grid gap-4 max-sm:gap-3">
        {stages.map((stage) => (
          <div className="grid grid-cols-[8px_1fr_auto] items-center gap-3 text-sm text-muted" key={stage.name}>
            <span className={`size-2 rounded-full ${stage.color}`} />
            <span>{stage.name}</span>
            <strong className="font-semibold tabular-nums text-foreground">{stage.count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
