import { formatCurrency } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";

/** The order's price, shown once quantity and unit price are both usable. */
export function LineTotal() {
  const quantity = useWorkspaceStore((state) => state.orderQuantity);
  const unitPrice = useWorkspaceStore((state) => state.orderUnitPrice);
  const isComplete =
    /^\d+$/.test(quantity) &&
    Number(quantity) > 0 &&
    /^\d+(?:\.\d{1,2})?$/.test(unitPrice) &&
    Number(unitPrice) > 0;

  return (
    <div className="grid gap-1 rounded-lg bg-background p-4 text-sm">
      <strong>
        Line total:{" "}
        {isComplete
          ? formatCurrency(Math.round(Number(unitPrice) * 100) * Number(quantity))
          : "Enter quantity and unit price to calculate"}
      </strong>
      <span className="text-xs text-muted">Taxes and discounts are not included.</span>
    </div>
  );
}
