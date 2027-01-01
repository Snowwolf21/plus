import { Input, Select } from "@/components/ui/input";
import type { FieldErrors } from "@/lib/types";

type SizeFieldName = "width" | "height" | "unit";

/** Width × height and a unit, sharing one error message. */
export function SizeFields({
  errors,
  onFieldBlur,
}: {
  errors: FieldErrors;
  onFieldBlur: (field: SizeFieldName, value: string) => void;
}) {
  const message = errors.width || errors.height || errors.unit;
  const bind = (name: SizeFieldName) => ({
    name,
    "aria-describedby": message ? "size-error" : undefined,
    "aria-invalid": Boolean(errors[name]),
    onBlur: (event: { currentTarget: { value: string } }) => onFieldBlur(name, event.currentTarget.value),
    required: true,
  });

  return (
    <div className="col-span-2 grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
      <span>Finished size</span>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_72px] items-center gap-2">
        <label>
          <span className="sr-only">Width</span>
          <Input {...bind("width")} aria-label="Width" inputMode="decimal" placeholder="Width" />
        </label>
        <span aria-hidden="true">×</span>
        <label>
          <span className="sr-only">Height</span>
          <Input {...bind("height")} aria-label="Height" inputMode="decimal" placeholder="Height" />
        </label>
        <label>
          <span className="sr-only">Size unit</span>
          <Select {...bind("unit")} aria-label="Size unit" defaultValue="in">
            <option value="in">in</option><option value="mm">mm</option>
          </Select>
        </label>
      </div>
      {message && <small className="text-sm font-normal text-danger" id="size-error">{message}</small>}
    </div>
  );
}
