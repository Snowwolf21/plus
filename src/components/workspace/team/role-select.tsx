import type { ComponentPropsWithoutRef } from "react";
import { Select } from "@/components/ui/input";
import { roleLabels, roles, roleSchema, type Role } from "@/lib/production";

type RoleSelectProps = Omit<ComponentPropsWithoutRef<"select">, "value" | "onChange"> & {
  value: Role | "";
  onChange: (role: Role) => void;
  placeholder?: string;
};

export function RoleSelect({ value, onChange, placeholder, ...props }: RoleSelectProps) {
  return (
    <Select
      {...props}
      onChange={(event) => {
        const role = roleSchema.safeParse(event.target.value);
        if (role.success) onChange(role.data);
      }}
      value={value}
    >
      {placeholder && <option disabled value="">{placeholder}</option>}
      {/* The one CEO seat is filled by `npm run create-ceo`, never from here. */}
      {roles.filter((role) => role !== "ceo").map((role) => (
        <option key={role} value={role}>{roleLabels[role]}</option>
      ))}
    </Select>
  );
}
