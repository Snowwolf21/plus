import type { FormEvent, KeyboardEvent } from "react";
import { formatCurrency, type TeamMember } from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Icon } from "./icon";
import type { FieldErrors } from "./types";

const fieldClass = "grid min-w-0 gap-1.5 text-sm font-medium text-foreground";
const fieldErrorClass = "text-sm font-normal text-danger";

export function OrderDialog({
  errors,
  quantity,
  unitPrice,
  team,
  onFieldBlur,
  onQuantityChange,
  onUnitPriceChange,
  onClose,
  onSubmit,
}: {
  errors: FieldErrors;
  quantity: string;
  unitPrice: string;
  team: TeamMember[];
  onFieldBlur: (field: keyof FieldErrors, value: string) => void;
  onQuantityChange: (value: string) => void;
  onUnitPriceChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const designers = team.filter(
    (member) => member.role === "designer" && member.active,
  );
  const hasValidTotal =
    /^\d+$/.test(quantity) &&
    Number(quantity) > 0 &&
    /^\d+(?:\.\d{1,2})?$/.test(unitPrice) &&
    Number(unitPrice) > 0;
  const lineTotal = hasValidTotal
    ? formatCurrency(Math.round(Number(unitPrice) * 100) * Number(quantity))
    : "Enter quantity and unit price to calculate";

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-foreground/45 p-6 max-sm:items-end max-sm:p-0"
      onKeyDown={(event) => handleDialogKeyDown(event, onClose)}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="order-dialog-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-180 overflow-y-auto rounded-xl bg-surface p-7 shadow-2xl max-sm:max-h-[92vh] max-sm:rounded-b-none max-sm:rounded-t-2xl max-sm:px-4 max-sm:py-5"
        role="dialog"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="m-0 text-xl font-semibold tracking-tight" id="order-dialog-title">Create an order</h2>
            <p className="mt-1 text-sm text-muted">Add the print details and route the task to a designer.</p>
          </div>
          <Button aria-label="Close order form" onClick={onClose} size="icon" type="button" variant="quiet">
            <Icon name="close" />
          </Button>
        </header>
        <form className="grid gap-5" noValidate onSubmit={onSubmit}>
          <div className="grid grid-cols-2 gap-4 max-sm:gap-3">
            <label className={`${fieldClass} col-span-2`}>
              <span>Customer or business</span>
              <Input
                aria-describedby={errors.customer ? "customer-error" : undefined}
                aria-invalid={Boolean(errors.customer)}
                autoComplete="organization"
                autoFocus
                name="customer"
                onBlur={(event) => onFieldBlur("customer", event.currentTarget.value)}
                placeholder="For example, Northline Coffee"
                required
              />
              {errors.customer && <small className={fieldErrorClass} id="customer-error">{errors.customer}</small>}
            </label>
            <label className={fieldClass}>
              <span>Email</span>
              <Input
                aria-describedby={errors.customerEmail ? "customer-email-error" : undefined}
                aria-invalid={Boolean(errors.customerEmail)}
                autoComplete="email"
                name="customerEmail"
                onBlur={(event) => onFieldBlur("customerEmail", event.currentTarget.value)}
                placeholder="orders@example.com"
                required
                type="email"
              />
              {errors.customerEmail && <small className={fieldErrorClass} id="customer-email-error">{errors.customerEmail}</small>}
            </label>
            <label className={fieldClass}>
              <span>Phone number</span>
              <Input
                aria-describedby={errors.customerPhone ? "customer-phone-error" : undefined}
                aria-invalid={Boolean(errors.customerPhone)}
                autoComplete="tel"
                inputMode="tel"
                name="customerPhone"
                onBlur={(event) => onFieldBlur("customerPhone", event.currentTarget.value)}
                placeholder="+1 415 555 0100"
                required
                type="tel"
              />
              {errors.customerPhone && <small className={fieldErrorClass} id="customer-phone-error">{errors.customerPhone}</small>}
            </label>
            <label className={fieldClass}>
              <span>Print product</span>
              <Select
                aria-describedby={errors.product ? "product-error" : undefined}
                aria-invalid={Boolean(errors.product)}
                defaultValue="Flyers"
                name="product"
                onBlur={(event) => onFieldBlur("product", event.currentTarget.value)}
                required
              >
                <option>Flyers</option><option>Stickers</option><option>Banners</option>
              </Select>
              {errors.product && <small className={fieldErrorClass} id="product-error">{errors.product}</small>}
            </label>
            <label className={fieldClass}>
              <span>Material</span>
              <Input
                aria-describedby={errors.material ? "material-error" : undefined}
                aria-invalid={Boolean(errors.material)}
                name="material"
                onBlur={(event) => onFieldBlur("material", event.currentTarget.value)}
                placeholder="Matte 170 gsm"
                required
              />
              {errors.material && <small className={fieldErrorClass} id="material-error">{errors.material}</small>}
            </label>
            <div className={`${fieldClass} col-span-2`}>
              <span>Finished size</span>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_72px] items-center gap-2">
                <label>
                  <span className="sr-only">Width</span>
                  <Input
                    aria-describedby={errors.width || errors.height || errors.unit ? "size-error" : undefined}
                    aria-invalid={Boolean(errors.width)}
                    aria-label="Width"
                    inputMode="decimal"
                    name="width"
                    onBlur={(event) => onFieldBlur("width", event.currentTarget.value)}
                    placeholder="Width"
                    required
                  />
                </label>
                <span aria-hidden="true">×</span>
                <label>
                  <span className="sr-only">Height</span>
                  <Input
                    aria-describedby={errors.width || errors.height || errors.unit ? "size-error" : undefined}
                    aria-invalid={Boolean(errors.height)}
                    aria-label="Height"
                    inputMode="decimal"
                    name="height"
                    onBlur={(event) => onFieldBlur("height", event.currentTarget.value)}
                    placeholder="Height"
                    required
                  />
                </label>
                <label>
                  <span className="sr-only">Size unit</span>
                  <Select
                    aria-describedby={errors.width || errors.height || errors.unit ? "size-error" : undefined}
                    aria-invalid={Boolean(errors.unit)}
                    aria-label="Size unit"
                    defaultValue="in"
                    name="unit"
                    onBlur={(event) => onFieldBlur("unit", event.currentTarget.value)}
                    required
                  >
                    <option value="in">in</option><option value="mm">mm</option>
                  </Select>
                </label>
              </div>
              {(errors.width || errors.height || errors.unit) && (
                <small className={fieldErrorClass} id="size-error">{errors.width || errors.height || errors.unit}</small>
              )}
            </div>
            <label className={fieldClass}>
              <span>Quantity</span>
              <Input
                aria-describedby={errors.quantity ? "quantity-error" : undefined}
                aria-invalid={Boolean(errors.quantity)}
                inputMode="numeric"
                name="quantity"
                onBlur={(event) => onFieldBlur("quantity", event.currentTarget.value)}
                onChange={(event) => onQuantityChange(event.target.value)}
                placeholder="2500"
                required
                value={quantity}
              />
              {errors.quantity && <small className={fieldErrorClass} id="quantity-error">{errors.quantity}</small>}
            </label>
            <label className={fieldClass}>
              <span>Price per unit <span className="font-normal text-muted">(USD)</span></span>
              <Input
                aria-describedby={errors.unitPrice ? "unit-price-error" : undefined}
                aria-invalid={Boolean(errors.unitPrice)}
                inputMode="decimal"
                name="unitPrice"
                onBlur={(event) => onFieldBlur("unitPrice", event.currentTarget.value)}
                onChange={(event) => onUnitPriceChange(event.target.value)}
                placeholder="0.18"
                required
                value={unitPrice}
              />
              {errors.unitPrice && <small className={fieldErrorClass} id="unit-price-error">{errors.unitPrice}</small>}
            </label>
            <label className={fieldClass}>
              <span>Due date</span>
              <Input
                aria-describedby={errors.dueDate ? "due-date-error" : undefined}
                aria-invalid={Boolean(errors.dueDate)}
                name="dueDate"
                onBlur={(event) => onFieldBlur("dueDate", event.currentTarget.value)}
                required
                type="date"
              />
              {errors.dueDate && <small className={fieldErrorClass} id="due-date-error">{errors.dueDate}</small>}
            </label>
            <label className={fieldClass}>
              <span>Assign designer</span>
              <Select
                aria-describedby={errors.designerId ? "designer-error" : undefined}
                aria-invalid={Boolean(errors.designerId)}
                defaultValue={designers[0]?.id ?? ""}
                name="designerId"
                onBlur={(event) => onFieldBlur("designerId", event.currentTarget.value)}
                required
              >
                {designers.map((designer) => (
                  <option key={designer.id} value={designer.id}>{designer.name}</option>
                ))}
              </Select>
              {errors.designerId && <small className={fieldErrorClass} id="designer-error">{errors.designerId}</small>}
            </label>
          </div>
          <div className="grid gap-1 rounded-lg bg-background p-4 text-sm">
            <strong>Line total: {lineTotal}</strong>
            <span className="text-xs text-muted">Taxes and discounts are not included.</span>
          </div>
          <footer className="flex justify-end gap-3">
            <Button onClick={onClose} type="button" variant="quiet">Cancel</Button>
            <Button type="submit">
              Create order <Icon name="arrow" size={16} />
            </Button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function handleDialogKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  onClose: () => void,
) {
  if (event.key === "Escape") {
    onClose();
    return;
  }

  if (event.key !== "Tab") return;

  const focusable = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    ),
  );
  const first = focusable[0];
  const last = focusable.at(-1);

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}
