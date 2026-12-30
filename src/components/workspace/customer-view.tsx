import type { PrintJob } from "@/lib/production";
import { formatCurrency } from "@/lib/production";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type CustomerSummary = {
  name: string;
  email: string;
  phone: string;
  jobs: PrintJob[];
  totalCents: number;
};

export function CustomerView({ jobs }: { jobs: PrintJob[] }) {
  const customers = new Map<string, CustomerSummary>();

  for (const job of jobs) {
    const key = job.customer.trim().toLowerCase();
    const customer = customers.get(key);
    if (customer) {
      customer.jobs.push(job);
      customer.totalCents += job.unitPriceCents * job.quantity;
    } else {
      customers.set(key, {
        name: job.customer,
        email: job.customerEmail,
        phone: job.customerPhone,
        jobs: [job],
        totalCents: job.unitPriceCents * job.quantity,
      });
    }
  }

  return (
    <section aria-labelledby="customers-heading" className="overflow-hidden rounded-lg border border-soft bg-surface">
      <div className="flex min-h-20 items-center justify-between gap-4 border-b border-soft px-5 py-4 max-sm:px-4">
        <div>
          <h2 className="m-0 text-base font-semibold" id="customers-heading">Customers</h2>
          <p className="mt-1 text-xs text-muted">Contact details, print work, and totals across all orders.</p>
        </div>
        <span className="shrink-0 text-xs text-muted">{customers.size} customers</span>
      </div>
      {customers.size === 0 ? (
        <p className="m-0 p-5 text-sm text-muted">Customer details will appear when an order is created.</p>
      ) : (
        <div className="overflow-x-auto max-sm:overflow-visible">
          <Table className="min-w-[760px] max-sm:block max-sm:min-w-0">
            <TableHead className="max-sm:hidden">
              <TableRow className="bg-background">
                <TableHeader scope="col">Customer name</TableHeader>
                <TableHeader scope="col">Email</TableHeader>
                <TableHeader scope="col">Phone number</TableHeader>
                <TableHeader scope="col">Work done</TableHeader>
                <TableHeader scope="col">Total amount</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
              {[...customers.values()].map((customer) => (
                <TableRow
                  className="max-sm:grid max-sm:grid-cols-2 max-sm:gap-3 max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:bg-surface max-sm:p-4"
                  key={customer.name.toLowerCase()}
                >
                  <TableCell className="min-w-36 max-sm:col-span-2 max-sm:block max-sm:p-0">
                    <span className="mb-1 hidden text-xs text-muted max-sm:block">Customer name</span>
                    <strong className="font-semibold">{customer.name}</strong>
                  </TableCell>
                  <TableCell className="min-w-44 max-sm:block max-sm:min-w-0 max-sm:p-0">
                    <span className="mb-1 hidden text-xs text-muted max-sm:block">Email</span>
                    <a className="break-all text-xs text-accent hover:underline" href={`mailto:${customer.email}`}>
                      {customer.email}
                    </a>
                  </TableCell>
                  <TableCell className="min-w-36 max-sm:block max-sm:min-w-0 max-sm:p-0">
                    <span className="mb-1 hidden text-xs text-muted max-sm:block">Phone number</span>
                    <a className="break-words text-xs text-accent hover:underline" href={`tel:${customer.phone}`}>
                      {customer.phone}
                    </a>
                  </TableCell>
                  <TableCell className="min-w-44 max-sm:col-span-2 max-sm:block max-sm:p-0">
                    <span className="mb-1 hidden text-xs text-muted max-sm:block">Work done</span>
                    <ul className="m-0 grid list-none gap-1 p-0">
                      {customer.jobs.map((job) => (
                        <li key={job.taskId}>
                          {job.product} <span className="text-muted">({job.quantity.toLocaleString()})</span>
                        </li>
                      ))}
                    </ul>
                  </TableCell>
                  <TableCell className="whitespace-nowrap max-sm:block max-sm:p-0">
                    <span className="mb-1 hidden text-xs text-muted max-sm:block">Total amount</span>
                    <strong className="font-semibold">{formatCurrency(customer.totalCents)}</strong>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
