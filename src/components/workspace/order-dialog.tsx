import { useState, type FormEvent, type KeyboardEvent } from "react";
import { designers } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/production";
import { Icon } from "./icon";
import type { FieldErrors } from "./types";

export function OrderDialog({
  errors,
  onFieldBlur,
  onClose,
  onSubmit,
}: {
  errors: FieldErrors;
  onFieldBlur: (field: keyof FieldErrors, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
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
      className="dialog-backdrop"
      onKeyDown={(event) => handleDialogKeyDown(event, onClose)}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="order-dialog-title"
        aria-modal="true"
        className="order-dialog"
        role="dialog"
      >
        <header className="dialog-heading">
          <div>
            <h2 id="order-dialog-title">Create an order</h2>
            <p>Add the print details and route the task to a designer.</p>
          </div>
          <button aria-label="Close order form" className="icon-button" onClick={onClose} type="button">
            <Icon name="close" />
          </button>
        </header>
        <form className="order-form" noValidate onSubmit={onSubmit}>
          <div className="form-grid">
            <label className="form-field form-field--wide">
              <span>Customer or business</span>
              <input
                aria-describedby={errors.customer ? "customer-error" : undefined}
                aria-invalid={Boolean(errors.customer)}
                autoComplete="organization"
                autoFocus
                name="customer"
                onBlur={(event) => onFieldBlur("customer", event.currentTarget.value)}
                placeholder="For example, Northline Coffee"
                required
              />
              {errors.customer && <small className="field-error" id="customer-error">{errors.customer}</small>}
            </label>
            <label className="form-field">
              <span>Email</span>
              <input
                aria-describedby={errors.customerEmail ? "customer-email-error" : undefined}
                aria-invalid={Boolean(errors.customerEmail)}
                autoComplete="email"
                name="customerEmail"
                onBlur={(event) => onFieldBlur("customerEmail", event.currentTarget.value)}
                placeholder="orders@example.com"
                required
                type="email"
              />
              {errors.customerEmail && <small className="field-error" id="customer-email-error">{errors.customerEmail}</small>}
            </label>
            <label className="form-field">
              <span>Phone number</span>
              <input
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
              {errors.customerPhone && <small className="field-error" id="customer-phone-error">{errors.customerPhone}</small>}
            </label>
            <label className="form-field">
              <span>Print product</span>
              <select
                aria-describedby={errors.product ? "product-error" : undefined}
                aria-invalid={Boolean(errors.product)}
                defaultValue="Flyers"
                name="product"
                onBlur={(event) => onFieldBlur("product", event.currentTarget.value)}
                required
              >
                <option>Flyers</option><option>Stickers</option><option>Banners</option>
              </select>
              {errors.product && <small className="field-error" id="product-error">{errors.product}</small>}
            </label>
            <label className="form-field">
              <span>Material</span>
              <input
                aria-describedby={errors.material ? "material-error" : undefined}
                aria-invalid={Boolean(errors.material)}
                name="material"
                onBlur={(event) => onFieldBlur("material", event.currentTarget.value)}
                placeholder="Matte 170 gsm"
                required
              />
              {errors.material && <small className="field-error" id="material-error">{errors.material}</small>}
            </label>
            <div className="form-field form-field--wide">
              <span>Finished size</span>
              <div className="size-fields">
                <label>
                  <span className="sr-only">Width</span>
                  <input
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
                  <input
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
                  <select
                    aria-describedby={errors.width || errors.height || errors.unit ? "size-error" : undefined}
                    aria-invalid={Boolean(errors.unit)}
                    aria-label="Size unit"
                    defaultValue="in"
                    name="unit"
                    onBlur={(event) => onFieldBlur("unit", event.currentTarget.value)}
                    required
                  >
                    <option value="in">in</option><option value="mm">mm</option>
                  </select>
                </label>
              </div>
              {(errors.width || errors.height || errors.unit) && (
                <small className="field-error" id="size-error">{errors.width || errors.height || errors.unit}</small>
              )}
            </div>
            <label className="form-field">
              <span>Quantity</span>
              <input
                aria-describedby={errors.quantity ? "quantity-error" : undefined}
                aria-invalid={Boolean(errors.quantity)}
                inputMode="numeric"
                name="quantity"
                onBlur={(event) => onFieldBlur("quantity", event.currentTarget.value)}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="2500"
                required
              />
              {errors.quantity && <small className="field-error" id="quantity-error">{errors.quantity}</small>}
            </label>
            <label className="form-field">
              <span>Price per unit <small>(USD)</small></span>
              <input
                aria-describedby={errors.unitPrice ? "unit-price-error" : undefined}
                aria-invalid={Boolean(errors.unitPrice)}
                inputMode="decimal"
                name="unitPrice"
                onBlur={(event) => onFieldBlur("unitPrice", event.currentTarget.value)}
                onChange={(event) => setUnitPrice(event.target.value)}
                placeholder="0.18"
                required
              />
              {errors.unitPrice && <small className="field-error" id="unit-price-error">{errors.unitPrice}</small>}
            </label>
            <label className="form-field">
              <span>Due date</span>
              <input
                aria-describedby={errors.dueDate ? "due-date-error" : undefined}
                aria-invalid={Boolean(errors.dueDate)}
                name="dueDate"
                onBlur={(event) => onFieldBlur("dueDate", event.currentTarget.value)}
                required
                type="date"
              />
              {errors.dueDate && <small className="field-error" id="due-date-error">{errors.dueDate}</small>}
            </label>
            <label className="form-field">
              <span>Assign designer</span>
              <select
                aria-describedby={errors.designer ? "designer-error" : undefined}
                aria-invalid={Boolean(errors.designer)}
                defaultValue={designers[0]}
                name="designer"
                onBlur={(event) => onFieldBlur("designer", event.currentTarget.value)}
                required
              >
                {designers.map((designer) => <option key={designer}>{designer}</option>)}
              </select>
              {errors.designer && <small className="field-error" id="designer-error">{errors.designer}</small>}
            </label>
          </div>
          <div className="form-total">
            <strong>Line total {lineTotal}</strong>
            <span>Taxes and discounts are not included.</span>
          </div>
          <footer className="dialog-actions">
            <button className="button button--quiet" onClick={onClose} type="button">Cancel</button>
            <button className="button button--primary" type="submit">
              Create order <Icon name="arrow" size={16} />
            </button>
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
