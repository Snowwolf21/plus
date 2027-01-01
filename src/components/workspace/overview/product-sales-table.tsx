import { formatCurrency, type summarizeSales } from "@/lib/production";

/** Value by product, with a bar comparing each with the top seller. */
export function ProductSalesTable({
  products,
}: {
  products: ReturnType<typeof summarizeSales>["products"];
}) {
  const largestCents = products[0]?.valueCents ?? 0;

  return (
    <table className="mt-5 w-full text-xs">
      <caption className="sr-only">Recorded value and job count by print product</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Compared with the top product</th>
          <th scope="col">Value</th>
          <th scope="col">Jobs</th>
        </tr>
      </thead>
      <tbody>
        {products.map(({ product, jobs, valueCents }) => (
          <tr key={product}>
            <th className="py-1.5 pr-3 text-left font-semibold" scope="row">{product}</th>
            <td className="w-full py-1.5 pr-3">
              <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-accent-wash">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${(valueCents / largestCents) * 100}%` }}
                />
              </span>
            </td>
            <td className="py-1.5 pr-3 text-right font-semibold tabular-nums">{formatCurrency(valueCents)}</td>
            <td className="whitespace-nowrap py-1.5 text-right text-muted">
              {jobs} {jobs === 1 ? "job" : "jobs"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
