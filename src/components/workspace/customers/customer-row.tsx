import { useId, useState, type MouseEvent } from "react";
import { MobileLabel, TableCell, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/production";
import type { CustomerSummary } from "@/lib/types";
import { Icon } from "../icon";
import { OrderHistory } from "./order-history";

/** A customer. Selecting the row shows or hides their order history. */
export function CustomerRow({ customer }: { customer: CustomerSummary }) {
  const [isOpen, setIsOpen] = useState(false);
  const historyId = useId();

  function toggleFromRow(event: MouseEvent<HTMLTableRowElement>) {
    // The name button and the email and phone links handle their own clicks.
    if (!(event.target as Element).closest("a, button")) setIsOpen(!isOpen);
  }

  return (
    <>
      <TableRow
        className="cursor-pointer hover:bg-background max-sm:grid max-sm:grid-cols-2 max-sm:gap-3 max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:bg-surface max-sm:p-4 max-sm:last:border"
        onClick={toggleFromRow}
      >
        <TableCell className="min-w-36 max-sm:col-span-2 max-sm:block max-sm:p-0">
          <MobileLabel className="mb-1">Customer name</MobileLabel>
          <button
            aria-controls={isOpen ? historyId : undefined}
            aria-expanded={isOpen}
            className="-my-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md text-left font-semibold"
            onClick={() => setIsOpen(!isOpen)}
            type="button"
          >
            <Icon
              className={`shrink-0 text-muted transition-transform duration-150 motion-reduce:transition-none ${isOpen ? "rotate-90" : ""}`}
              name="chevron"
              size={16}
            />
            {customer.name}
          </button>
        </TableCell>
        <TableCell className="min-w-44 max-sm:block max-sm:min-w-0 max-sm:p-0">
          <MobileLabel className="mb-1">Email</MobileLabel>
          <a className="break-all text-xs text-accent hover:underline" href={`mailto:${customer.email}`}>
            {customer.email}
          </a>
        </TableCell>
        <TableCell className="min-w-36 max-sm:block max-sm:min-w-0 max-sm:p-0">
          <MobileLabel className="mb-1">Phone number</MobileLabel>
          <a className="wrap-break-word text-xs text-accent hover:underline" href={`tel:${customer.phone}`}>
            {customer.phone}
          </a>
        </TableCell>
        <TableCell className="tabular-nums max-sm:block max-sm:p-0">
          <MobileLabel className="mb-1">Orders</MobileLabel>
          {customer.jobs.length}
        </TableCell>
        <TableCell className="whitespace-nowrap max-sm:block max-sm:p-0">
          <MobileLabel className="mb-1">Total amount</MobileLabel>
          <strong className="font-semibold">{formatCurrency(customer.totalCents)}</strong>
        </TableCell>
      </TableRow>
      {isOpen && (
        <TableRow className="max-sm:-mt-2 max-sm:block max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:last:border">
          <TableCell className="bg-background max-sm:block max-sm:rounded-lg max-sm:p-3" colSpan={5} id={historyId}>
            <div className="max-w-2xl sm:pl-6">
              <OrderHistory customerName={customer.name} jobs={customer.jobs} />
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
