import { canManageOrders, type Role, type WorkspaceSection } from "@/lib/production";
import type { IconName } from "../icon";
import { sectionLabels } from "./section-labels";

export type NavigationItem = {
  id: WorkspaceSection;
  label: string;
  icon: IconName;
  badge?: number;
};

export type NavigationProps = {
  navItems: NavigationItem[];
  section: WorkspaceSection;
  onNavigate: (section: WorkspaceSection) => void;
};

export function getNavItems(
  role: Role,
  { readyToStart, pendingApprovals }: { readyToStart: number; pendingApprovals: number },
): NavigationItem[] {
  const item = (id: WorkspaceSection, icon: IconName, badge?: number): NavigationItem => ({
    id,
    label: sectionLabels[id],
    icon,
    badge: badge || undefined,
  });
  const canManage = canManageOrders(role);
  const production = item("production", "production", readyToStart);

  return [
    item("overview", "overview"),
    ...(canManage
      ? [item("orders", "orders"), item("customers", "customers"), item("workload", "production")]
      : []),
    role === "operator" ? { ...production, label: "Print queue" } : production,
    ...(role === "ceo" ? [item("activity", "activity")] : []),
    ...(canManage ? [item("settings", "settings", pendingApprovals)] : []),
  ];
}
