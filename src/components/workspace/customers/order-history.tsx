import { formatDate } from "@/lib/format";
import { formatCurrency, type PrintJob } from "@/lib/production";

/** One customer's jobs, newest first. */
export function OrderHistory({ customerName, jobs }: { customerName: string; jobs: PrintJob[] }) {
  return (
    <table className="w-full text-left text-xs">
      <caption className="sr-only">Order history for {customerName}</caption>
      <thead className="text-muted">
        <tr>
          <th className="py-1 pr-3 font-semibold" scope="col">Date</th>
          <th className="py-1 pr-3 font-semibold" scope="col">Order</th>
          <th className="py-1 pr-3 text-right font-semibold" scope="col">Quantity</th>
          <th className="py-1 text-right font-semibold" scope="col">Amount</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {jobs.map((job) => (
          <tr key={job.taskId}>
            <td className="py-2 pr-3 align-top">
              <time dateTime={job.createdAt}>{formatDate(job.createdAt)}</time>
            </td>
            <td className="py-2 pr-3 align-top">
              <strong className="block font-semibold">{job.orderId}</strong>
              <span className="text-muted">{job.product}</span>
            </td>
            <td className="py-2 pr-3 text-right align-top">{job.quantity.toLocaleString("en-US")}</td>
            <td className="py-2 text-right align-top font-semibold">
              {formatCurrency(job.unitPriceCents * job.quantity)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
