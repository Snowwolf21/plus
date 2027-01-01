import { Panel, PanelHeading } from "@/components/ui/panel";

const products = [
  { name: "Flyers", detail: "Custom sizes and paper stocks" },
  { name: "Stickers", detail: "Custom sizes and vinyl finishes" },
  { name: "Banners", detail: "Custom dimensions and banner materials" },
];

export function PrintCatalog() {
  return (
    <Panel aria-labelledby="catalog-heading" className="min-w-0 overflow-hidden">
      <div className="min-h-20 border-b border-soft px-5 py-4">
        <PanelHeading
          description="Products available to managers when entering an order."
          id="catalog-heading"
          small
          title="Print catalog"
        />
      </div>
      <div className="grid divide-y divide-soft px-5">
        {products.map((product) => (
          <div className="grid gap-1 py-4" key={product.name}>
            <strong className="text-sm">{product.name}</strong>
            <span className="text-xs text-muted">{product.detail}</span>
          </div>
        ))}
      </div>
      <p className="m-0 px-5 pb-5 text-xs leading-relaxed text-muted">
        Pricing is entered per order.
      </p>
    </Panel>
  );
}
