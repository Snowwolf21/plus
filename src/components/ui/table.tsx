import type {
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

type TableProps = TableHTMLAttributes<HTMLTableElement>;
type TableSectionProps = HTMLAttributes<HTMLTableSectionElement>;
type TableRowProps = HTMLAttributes<HTMLTableRowElement>;
type TableHeaderProps = ThHTMLAttributes<HTMLTableCellElement>;
type TableCellProps = TdHTMLAttributes<HTMLTableCellElement>;

export function Table({ className = "", ...props }: TableProps) {
  return <table className={`w-full border-collapse text-left text-sm ${className}`} {...props} />;
}

export function TableHead({ className = "", ...props }: TableSectionProps) {
  return <thead className={`bg-slate-50 text-xs font-semibold text-muted ${className}`} {...props} />;
}

export function TableBody({ className = "", ...props }: TableSectionProps) {
  return <tbody className={className} {...props} />;
}

export function TableRow({ className = "", ...props }: TableRowProps) {
  return <tr className={`border-b border-soft last:border-0 ${className}`} {...props} />;
}

export function TableHeader({ className = "", ...props }: TableHeaderProps) {
  return <th className={`px-4 py-3 align-middle font-semibold ${className}`} {...props} />;
}

export function TableCell({ className = "", ...props }: TableCellProps) {
  return <td className={`px-4 py-3 align-top ${className}`} {...props} />;
}

/** Names a value on phones, where the table head is hidden and rows stack as cards. */
export function MobileLabel({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={`hidden text-xs text-muted max-sm:block ${className}`} {...props} />;
}
