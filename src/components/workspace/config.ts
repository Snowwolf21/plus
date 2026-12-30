import type { Role, WorkspaceSection } from "@/lib/production";

export const rolePageCopy: Record<Role, string> = {
  ceo: "A clear view of every order moving through Plus.",
  manager: "Track customer work from order entry to the print floor.",
  designer: "Prepare artwork and pass print-ready work to production.",
  operator: "Pick up ready jobs and keep production moving.",
};

export const roleNames: Record<Role, string> = {
  ceo: "Jordan Lee",
  manager: "Casey Moore",
  designer: "Maya Chen",
  operator: "Sam Patel",
};

export const roleInitials: Record<Role, string> = {
  ceo: "JL",
  manager: "CM",
  designer: "MC",
  operator: "SP",
};

export const sectionLabels: Record<WorkspaceSection, string> = {
  overview: "Overview",
  orders: "Orders",
  customers: "Customers",
  production: "Production",
  workload: "Team workload",
  activity: "Activity",
  settings: "Team & settings",
};

export function defaultSectionForRole(role: Role): WorkspaceSection {
  return role === "ceo" || role === "manager" ? "overview" : "production";
}

export function formatDueDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function nextReference(prefix: string, references: string[]): string {
  const largestNumber = references.reduce((largest, reference) => {
    const match = reference.match(/(\d+)$/);
    return match ? Math.max(largest, Number(match[1])) : largest;
  }, 0);
  return `${prefix}-${largestNumber + 1}`;
}
