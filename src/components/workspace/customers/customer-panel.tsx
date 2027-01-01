import { useMemo } from "react";
import { Panel, PanelBar, PanelHeading } from "@/components/ui/panel";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { summarizeCustomers } from "@/lib/jobs";
import { useWorkspaceStore } from "@/store/workspace-store";
import { CustomerRow } from "./customer-row";

export function CustomerPanel() {
  const jobs = useWorkspaceStore((state) => state.jobs);
  const customers = useMemo(() => summarizeCustomers(jobs), [jobs]);

  return (
    <Panel aria-labelledby="customers-heading" className="overflow-hidden">
      <PanelBar className="min-h-20 gap-4 max-sm:px-4">
        <PanelHeading
          description="Select a customer to see their order history."
          id="customers-heading"
          small
          title="Customers"
        />
        <span className="shrink-0 text-xs text-muted">{customers.length} customers</span>
      </PanelBar>
      {customers.length === 0 ? (
        <p className="m-0 p-5 text-sm text-muted">Customer details will appear when an order is created.</p>
      ) : (
        <div className="overflow-x-auto max-sm:overflow-visible">
          <Table className="min-w-[760px] max-sm:block max-sm:min-w-0">
            <TableHead className="max-sm:hidden">
              <TableRow className="bg-background">
                <TableHeader scope="col">Customer name</TableHeader>
                <TableHeader scope="col">Email</TableHeader>
                <TableHeader scope="col">Phone number</TableHeader>
                <TableHeader scope="col">Orders</TableHeader>
                <TableHeader scope="col">Total amount</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
              {customers.map((customer) => (
                <CustomerRow customer={customer} key={customer.name.toLowerCase()} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Panel>
  );
}
