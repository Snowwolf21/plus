import { canManageOrders, type Role, type WorkspaceSection } from "./production";

export function defaultSectionForRole(role: Role): WorkspaceSection {
  return canManageOrders(role) ? "overview" : "production";
}

/** Decides which screens to offer. The database decides which data each role gets. */
export function canAccessSection(role: Role, section: WorkspaceSection): boolean {
  if (section === "overview" || section === "production") return true;
  if (section === "activity") return role === "ceo";
  return canManageOrders(role);
}
