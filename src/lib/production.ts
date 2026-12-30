import { z } from "zod";

export const roles = ["ceo", "manager", "designer", "operator"] as const;
export const roleSchema = z.enum(roles);
export type Role = z.infer<typeof roleSchema>;

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
};

export const roleLabels: Record<Role, string> = {
  ceo: "CEO",
  manager: "Manager",
  designer: "Designer",
  operator: "Operator",
};

export const jobStatuses = [
  "awaiting_design",
  "in_design",
  "needs_clarification",
  "ready_for_print",
  "printing",
  "complete",
] as const;

export const jobStatusSchema = z.enum(jobStatuses);
export type JobStatus = z.infer<typeof jobStatusSchema>;

export const jobStatusLabels: Record<JobStatus, string> = {
  awaiting_design: "Awaiting design",
  in_design: "In design",
  needs_clarification: "Needs clarification",
  ready_for_print: "Ready for print",
  printing: "Printing",
  complete: "Complete",
};

export const jobSchema = z.object({
  taskId: z.string().min(1),
  orderId: z.string().min(1),
  customer: z.string().min(1),
  customerEmail: z.email(),
  customerPhone: z.string().min(7).max(30),
  product: z.enum(["Flyers", "Stickers", "Banners"]),
  width: z.number().positive(),
  height: z.number().positive(),
  unit: z.enum(["in", "mm"]),
  material: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().nonnegative(),
  dueDate: z.string().min(1),
  designerId: z.string().min(1),
  operatorId: z.string().min(1).nullable(),
  status: jobStatusSchema,
});

export const jobListSchema = z.array(jobSchema);
export type PrintJob = z.infer<typeof jobSchema>;

export const orderInputSchema = z.object({
  customer: z.string().trim().min(2, "Enter the customer or business name."),
  customerEmail: z.string().trim().email("Enter a valid email address."),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a phone number with at least 7 characters.")
    .max(30, "Phone number cannot exceed 30 characters."),
  product: z.enum(["Flyers", "Stickers", "Banners"], {
    error: "Choose a print product.",
  }),
  width: z.coerce.number().positive("Enter a width greater than zero."),
  height: z.coerce.number().positive("Enter a height greater than zero."),
  unit: z.enum(["in", "mm"]),
  material: z.string().trim().min(2, "Enter the print material."),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .positive("Quantity must be greater than zero.")
    .max(100_000, "Quantity cannot exceed 100,000."),
  unitPrice: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a price with up to two decimal places.")
    .transform((value) => Math.round(Number(value) * 100))
    .refine((value) => value > 0, "Price per unit must be greater than zero."),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid due date."),
  designerId: z.string().min(1, "Choose a designer."),
});

export type NewOrderInput = z.infer<typeof orderInputSchema>;

export type WorkspaceSection =
  | "overview"
  | "orders"
  | "customers"
  | "production"
  | "workload"
  | "activity"
  | "settings";

export function canTransition(
  role: Role,
  current: JobStatus,
  next: JobStatus,
): boolean {
  if (role === "designer") {
    return (
      (current === "awaiting_design" && next === "in_design") ||
      (current === "in_design" &&
        (next === "ready_for_print" || next === "needs_clarification")) ||
      (current === "needs_clarification" && next === "in_design")
    );
  }

  if (role === "operator") {
    return (
      (current === "ready_for_print" && next === "printing") ||
      (current === "printing" && next === "complete")
    );
  }

  return false;
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function formatPrintSize(job: Pick<PrintJob, "width" | "height" | "unit">) {
  return `${job.width} × ${job.height} ${job.unit}`;
}
