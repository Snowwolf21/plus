import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";
import { designers } from "@/lib/demo-data";
import { roleLabels, roles, type Role } from "@/lib/production";
import { Icon } from "./icon";
import { sectionLabels } from "./config";
import type { NavigationItem, WorkflowCounts } from "./types";

type WorkspaceNavigationProps = {
  role: Role;
  person: string;
  initials: string;
  selectedDesigner: string;
  section: NavigationItem["id"];
  navItems: NavigationItem[];
  counts: WorkflowCounts;
  onRoleChange: (role: string) => void;
  onDesignerChange: (designer: string) => void;
  onNavigate: (section: NavigationItem["id"]) => void;
};

export function WorkspaceSidebar({
  role,
  person,
  initials,
  section,
  navItems,
  counts,
  onNavigate,
}: Pick<
  WorkspaceNavigationProps,
  "role" | "person" | "initials" | "section" | "navItems" | "counts" | "onNavigate"
>) {
  return (
    <aside className="workspace-sidebar">
      <Link aria-label="Plus home" className="sidebar-brand" href="/">
        <PlusLogo />
      </Link>
      <div className="sidebar-rule" />
      <p className="sidebar-heading">Workspace</p>
      <nav aria-label="Workspace navigation" className="sidebar-nav">
        {navItems.map((item) => (
          <button
            aria-current={section === item.id ? "page" : undefined}
            className={`nav-item${section === item.id ? " nav-item--active" : ""}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            type="button"
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.id === "production" && role === "operator" && counts.readyToPrint > 0 && (
              <span className="nav-count">{counts.readyToPrint}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span>
            <strong>Need a hand?</strong>
            <small>Ask your workspace admin</small>
          </span>
        </div>
        <div className="sidebar-user">
          <span className="user-avatar">{initials}</span>
          <span className="user-details">
            <strong>{person}</strong>
            <small>{roleLabels[role]}</small>
          </span>
        </div>
      </div>
    </aside>
  );
}

export function WorkspaceHeader({
  role,
  person,
  initials,
  selectedDesigner,
  section,
  navItems,
  onRoleChange,
  onDesignerChange,
  onNavigate,
}: Pick<
  WorkspaceNavigationProps,
  | "role"
  | "person"
  | "initials"
  | "selectedDesigner"
  | "section"
  | "navItems"
  | "onRoleChange"
  | "onDesignerChange"
  | "onNavigate"
>) {
  return (
    <>
      <header className="workspace-topbar">
        <div className="topbar-mobile-brand">
          <Link aria-label="Plus home" href="/"><PlusLogo compact /></Link>
        </div>
        <div className="breadcrumbs">
          <span>Workspace</span>
          <span aria-hidden="true">/</span>
          <strong>{sectionLabels[section]}</strong>
        </div>
        <div className="topbar-actions">
          <label className="role-picker">
            <span>Preview role</span>
            <select
              aria-label="Preview workspace as a role"
              onChange={(event) => onRoleChange(event.target.value)}
              value={role}
            >
              {roles.map((item) => (
                <option key={item} value={item}>{roleLabels[item]}</option>
              ))}
            </select>
          </label>
          {role === "designer" && (
            <label className="role-picker designer-picker">
              <span>Designer</span>
              <select
                aria-label="Preview designer account"
                onChange={(event) => onDesignerChange(event.target.value)}
                value={selectedDesigner}
              >
                {designers.map((designer) => <option key={designer}>{designer}</option>)}
              </select>
            </label>
          )}
          <span className="topbar-avatar" title={person}>{initials}</span>
        </div>
      </header>

      <nav aria-label="Mobile workspace navigation" className="mobile-nav">
        {navItems.map((item) => (
          <button
            aria-current={section === item.id ? "page" : undefined}
            className={`mobile-nav-item${section === item.id ? " mobile-nav-item--active" : ""}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            type="button"
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

export function DemoNotice() {
  return (
    <div className="demo-notice">
      <span className="demo-notice-mark" aria-hidden="true">i</span>
      <p>
        <strong>Demo workspace</strong> Role switching previews permissions; sign-in and
        server-side access controls are not connected.
      </p>
    </div>
  );
}
