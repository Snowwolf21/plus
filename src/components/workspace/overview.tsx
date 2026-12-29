import { formatCurrency, type PrintJob, type Role } from "@/lib/production";
import { ActivityPanel } from "./activity";
import { Icon } from "./icon";
import type { ActivityItem, WorkflowCounts } from "./types";

export function RoleOverview({
  role,
  person,
  jobs,
  counts,
  activity,
}: {
  role: Role;
  person: string;
  jobs: PrintJob[];
  counts: WorkflowCounts;
  activity: ActivityItem[];
}) {
  return (
    <>
      <Metrics role={role} person={person} jobs={jobs} counts={counts} />
      {(role === "ceo" || role === "manager") && (
        <div className="overview-panels">
          <SalesOrdersPanel jobs={jobs} />
          <StagePanel counts={counts} />
          <ActivityPanel activity={activity.slice(0, 3)} />
        </div>
      )}
      {role === "designer" && (
        <div className="handoff-note">
          <span className="handoff-icon"><Icon name="arrow" /></span>
          <p>
            <strong>Next handoff</strong> Mark a design ready when its artwork is prepared.
            It will appear in the operator&apos;s print queue.
          </p>
        </div>
      )}
      {role === "operator" && (
        <div className="handoff-note handoff-note--blue">
          <span className="handoff-icon"><Icon name="check" /></span>
          <p>
            <strong>Print-ready work</strong> Only approved jobs appear in this queue.
            Start a run, then mark it complete when production is finished.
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
    <section aria-labelledby="sales-orders-heading" className="overview-card sales-orders-card">
      <div className="overview-card-heading">
        <div>
          <h2 id="sales-orders-heading">Sales and orders</h2>
          <p>Recorded job value and order mix by print product</p>
        </div>
        <Icon name="activity" size={18} />
      </div>
      <div className="sales-summary">
        <div>
          <span>Recorded order value</span>
          <strong>{formatCurrency(totalValue)}</strong>
        </div>
        <div>
          <span>Orders</span>
          <strong>{jobs.length}</strong>
        </div>
        <div>
          <span>Completion rate</span>
          <strong>{completionRate}%</strong>
        </div>
      </div>
      <div aria-label="Revenue and order count by print product" className="sales-product-list">
        {productRows.map(([product, totals]) => (
          <div className="sales-product-row" key={product}>
            <span className="sales-product-name">{product}</span>
            <span className="sales-product-bar">
              <span
                aria-hidden="true"
                style={{
                  width: maximumProductValue
                    ? `${(totals.valueCents / maximumProductValue) * 100}%`
                    : "0%",
                }}
              />
            </span>
            <strong>{formatCurrency(totals.valueCents)}</strong>
            <span className="sales-product-orders">
              {totals.orders} {totals.orders === 1 ? "order" : "orders"}
            </span>
          </div>
        ))}
      </div>
      <p className="sales-footnote">
        Order value uses quantity × unit price; taxes and discounts are excluded.
      </p>
    </section>
  );
}

function Metrics({
  role,
  person,
  jobs,
  counts,
}: {
  role: Role;
  person: string;
  jobs: PrintJob[];
  counts: WorkflowCounts;
}) {
  const assigned = jobs.filter(
    (job) => job.designer === person && job.status !== "complete",
  );
  const metrics =
    role === "ceo"
      ? [
          { label: "Active jobs", value: counts.active, note: "Across all stages", icon: "production" as const },
          { label: "In design", value: counts.awaitingDesign + counts.designing + counts.needsClarification, note: `${counts.needsClarification} need clarification`, icon: "orders" as const },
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
              { label: "Assigned to you", value: assigned.length, note: "Open design work", icon: "production" as const },
              { label: "To start", value: assigned.filter((job) => job.status === "awaiting_design").length, note: "Waiting in your queue", icon: "orders" as const },
              { label: "In progress", value: assigned.filter((job) => job.status === "in_design").length, note: "Currently being designed", icon: "clock" as const },
              { label: "Need clarification", value: assigned.filter((job) => job.status === "needs_clarification").length, note: "Waiting on the manager", icon: "activity" as const },
            ]
          : [
              { label: "Ready to start", value: counts.readyToPrint, note: "Approved for production", icon: "overview" as const },
              { label: "Currently printing", value: counts.printing, note: "Active print runs", icon: "production" as const },
              { label: "Completed", value: counts.complete, note: "In this demo dataset", icon: "activity" as const },
              { label: "Design queue", value: counts.awaitingDesign + counts.designing, note: "Not yet print-ready", icon: "orders" as const },
            ];

  return (
    <section aria-label="Workflow summary" className="metrics-grid">
      {metrics.map((metric) => (
        <article className="metric-card" key={metric.label}>
          <div className="metric-topline">
            <span>{metric.label}</span>
            <Icon name={metric.icon} size={17} />
          </div>
          <strong>{metric.value}</strong>
          <small>{metric.note}</small>
        </article>
      ))}
    </section>
  );
}

function StagePanel({ counts }: { counts: WorkflowCounts }) {
  const stages = [
    { name: "Awaiting design", count: counts.awaitingDesign, color: "stage-dot--new" },
    { name: "In design", count: counts.designing, color: "stage-dot--design" },
    { name: "Needs clarification", count: counts.needsClarification, color: "stage-dot--attention" },
    { name: "Ready for print", count: counts.readyToPrint, color: "stage-dot--ready" },
    { name: "Printing", count: counts.printing, color: "stage-dot--printing" },
  ];

  return (
    <section className="overview-card">
      <div className="overview-card-heading">
        <div>
          <h2>Work by stage</h2>
          <p>Current open production jobs</p>
        </div>
        <Icon name="production" size={18} />
      </div>
      <div className="stage-list">
        {stages.map((stage) => (
          <div className="stage-row" key={stage.name}>
            <span className={`stage-dot ${stage.color}`} />
            <span>{stage.name}</span>
            <strong>{stage.count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
