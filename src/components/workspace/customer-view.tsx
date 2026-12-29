import type { PrintJob } from "@/lib/production";
import { formatCurrency } from "@/lib/production";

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
    <section aria-labelledby="customers-heading" className="customer-panel">
      <div className="admin-panel-heading">
        <div>
          <h2 id="customers-heading">Customers</h2>
          <p>Contact details, print work, and totals across all orders.</p>
        </div>
        <span className="member-count">{customers.size} customers</span>
      </div>
      <table className="customer-table">
        <thead>
          <tr>
            <th scope="col">Customer name</th>
            <th scope="col">Email</th>
            <th scope="col">Phone number</th>
            <th scope="col">Work done</th>
            <th scope="col">Total amount</th>
          </tr>
        </thead>
        <tbody>
          {[...customers.values()].map((customer) => (
            <tr key={customer.name.toLowerCase()}>
              <td>
                <span className="customer-cell-label">Customer name</span>
                <strong className="customer-name">{customer.name}</strong>
              </td>
              <td>
                <span className="customer-cell-label">Email</span>
                <a className="customer-contact" href={`mailto:${customer.email}`}>
                  {customer.email}
                </a>
              </td>
              <td>
                <span className="customer-cell-label">Phone number</span>
                <a className="customer-contact" href={`tel:${customer.phone}`}>
                  {customer.phone}
                </a>
              </td>
              <td>
                <span className="customer-cell-label">Work done</span>
                <ul className="customer-work-list">
                  {customer.jobs.map((job) => (
                    <li key={job.taskId}>
                      {job.product} <span>({job.quantity.toLocaleString()})</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td>
                <span className="customer-cell-label">Total amount</span>
                <strong className="customer-total">{formatCurrency(customer.totalCents)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.size === 0 && (
        <p className="customer-empty">Customer details will appear when an order is created.</p>
      )}
    </section>
  );
}
