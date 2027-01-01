import type { FocusEvent } from "react";
import { SelectField, TextField } from "@/components/ui/field";
import { useWorkspaceStore } from "@/store/workspace-store";
import type { FieldErrors } from "@/lib/types";
import { SizeFields } from "./size-fields";

const fieldClassName = "min-w-0 text-foreground";

/** Every input of a new order. The form reads them by name when submitted. */
export function OrderFields() {
  const errors = useWorkspaceStore((state) => state.formErrors);
  const validateField = useWorkspaceStore((state) => state.validateField);
  const quantity = useWorkspaceStore((state) => state.orderQuantity);
  const unitPrice = useWorkspaceStore((state) => state.orderUnitPrice);
  const setQuantity = useWorkspaceStore((state) => state.setOrderQuantity);
  const setUnitPrice = useWorkspaceStore((state) => state.setOrderUnitPrice);
  const team = useWorkspaceStore((state) => state.team);
  const designers = team.filter((member) => member.role === "designer" && member.active);

  // What every field shares: its name, error and check on leaving it.
  const bind = (name: keyof FieldErrors) => ({
    name,
    error: errors[name],
    fieldClassName,
    onBlur: (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
      validateField(name, event.currentTarget.value),
    required: true,
  });

  return (
    <div className="grid grid-cols-2 gap-4 max-sm:gap-3">
      <TextField
        {...bind("customer")}
        autoComplete="organization"
        autoFocus
        fieldClassName={`${fieldClassName} col-span-2`}
        label="Customer or business"
        placeholder="For example, Northline Coffee"
      />
      <TextField {...bind("customerEmail")} autoComplete="email" label="Email" placeholder="orders@example.com" type="email" />
      <TextField {...bind("customerPhone")} autoComplete="tel" inputMode="tel" label="Phone number" placeholder="+1 415 555 0100" type="tel" />
      <SelectField {...bind("product")} defaultValue="Flyers" label="Print product">
        <option>Flyers</option><option>Stickers</option><option>Banners</option>
      </SelectField>
      <TextField {...bind("material")} label="Material" placeholder="Matte 170 gsm" />
      <SizeFields errors={errors} onFieldBlur={validateField} />
      <TextField
        {...bind("quantity")}
        inputMode="numeric"
        label="Quantity"
        onChange={(event) => setQuantity(event.target.value)}
        placeholder="2500"
        value={quantity}
      />
      <TextField
        {...bind("unitPrice")}
        inputMode="decimal"
        label={<>Price per unit <span className="font-normal text-muted">(USD)</span></>}
        onChange={(event) => setUnitPrice(event.target.value)}
        placeholder="0.18"
        value={unitPrice}
      />
      <TextField {...bind("dueDate")} label="Due date" type="date" />
      <SelectField {...bind("designerId")} defaultValue={designers[0]?.id ?? ""} label="Assign designer">
        {designers.map((designer) => (
          <option key={designer.id} value={designer.id}>{designer.name}</option>
        ))}
      </SelectField>
    </div>
  );
}
