import type { Role, TeamMember, WorkspaceSection } from "@/lib/production";

const overviewDescriptions: Record<Role, string> = {
  ceo: "A clear view of every order moving through Plus.",
  manager: "Track customer work from order entry to the print floor.",
  designer: "Prepare artwork and pass print-ready work to production.",
  operator: "Pick up ready jobs and keep production moving.",
};

const productionTitles: Record<Role, string> = {
  ceo: "Production jobs",
  manager: "Production jobs",
  designer: "Your design queue",
  operator: "Print queue",
};

export function getPageCopy(
  section: WorkspaceSection,
  { name, role }: TeamMember,
  jobCount: number,
): { title: string; description: string } {
  switch (section) {
    case "overview":
      return { title: `Welcome, ${name.split(" ")[0]}.`, description: overviewDescriptions[role] };
    case "customers":
      return { title: "Customers", description: "Customer contact details and order totals from recorded work." };
    case "workload":
      return { title: "Team workload", description: "Track jobs assigned to each designer and operator." };
    case "activity":
      return { title: "System activity", description: "Recent handoffs and changes across the print workflow." };
    case "settings":
      return {
        title: "Team & settings",
        description: role === "manager"
          ? "See who is on the team and what they do."
          : "Manage who can use the workspace and how their roles are assigned.",
      };
    default:
      return {
        title: section === "orders" ? "Orders" : productionTitles[role],
        description: `${jobCount} ${jobCount === 1 ? "job" : "jobs"} in this view.`,
      };
  }
}
