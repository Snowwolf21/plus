import { Panel, PanelHeading } from "@/components/ui/panel";
import { formatCurrency, summarizeSales, type PrintJob } from "@/lib/production";
import { ProductSalesTable } from "./product-sales-table";

export function SalesPanel({ jobs }: { jobs: PrintJob[] }) {
  const { totalCents, completionRate, products } = summarizeSales(jobs);
  const totals = [
    { label: "Recorded job value", value: formatCurrency(totalCents) },
    { label: "Jobs", value: jobs.length },
    { label: "Completion rate", value: `${completionRate}%` },
  ];

  return (
    <Panel aria-labelledby="sales-orders-heading" className="col-span-full min-h-0" padded>
      <PanelHeading
        description="All recorded jobs, by print product"
        id="sales-orders-heading"
        small
        tight
        title="Sales and orders"
      />
      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 max-sm:justify-between max-sm:gap-x-4">
        {totals.map((total) => (
          <div className="grid gap-1" key={total.label}>
            <dt className="text-xs text-muted">{total.label}</dt>
            <dd className="m-0 text-xl font-semibold tabular-nums">{total.value}</dd>
          </div>
        ))}
      </dl>
      {products.length === 0 ? (
        <p className="mt-5 text-sm text-muted">Sales will appear when the first order is created.</p>
      ) : (
        <ProductSalesTable products={products} />
      )}
      <p className="mt-3 text-xs text-muted">
        Job value uses quantity × unit price; taxes and discounts are excluded.
      </p>
    </Panel>
  );
}
