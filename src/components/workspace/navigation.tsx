import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";
import { roleLabels, roles, type Role } from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Icon } from "./icon";
import { sectionLabels } from "./config";
import type { NavigationItem, TeamMember, WorkflowCounts } from "./types";

type WorkspaceNavigationProps = {
  role: Role;
  person: string;
  initials: string;
  selectedDesignerId: string;
  selectedOperatorId: string;
  team: TeamMember[];
  section: NavigationItem["id"];
  navItems: NavigationItem[];
  counts: WorkflowCounts;
  onRoleChange: (role: string) => void;
  onDesignerChange: (designerId: string) => void;
  onOperatorChange: (operatorId: string) => void;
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
    <aside className="fixed inset-y-0 left-0 z-20 flex w-62 flex-col border-r border-soft bg-surface px-4 py-6 max-[900px]:w-18 max-[900px]:items-center max-[900px]:px-2 max-sm:hidden">
      <Link aria-label="Plus home" className="mb-6 w-fit rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[900px]:mb-5" href="/">
        <span className="max-[900px]:hidden"><PlusLogo /></span>
        <span className="hidden max-[900px]:inline-flex"><PlusLogo compact markOnly /></span>
      </Link>
      <div className="mb-5 h-px w-full bg-soft" />
      <p className="mb-2 pl-3 text-xs font-semibold text-muted max-[900px]:hidden">Workspace</p>
      <nav aria-label="Workspace navigation" className="flex w-full flex-col gap-1">
        {navItems.map((item) => (
          <Button
            aria-current={section === item.id ? "page" : undefined}
            className={`relative w-full justify-start px-3 text-sm max-[900px]:w-12 max-[900px]:justify-center max-[900px]:px-0 ${
              section === item.id ? "bg-accent-wash text-accent-strong" : ""
            }`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            title={item.label}
            type="button"
            variant="ghost"
          >
            <Icon name={item.icon} />
            <span className="max-[900px]:hidden">{item.label}</span>
            {item.badge ? (
              <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white max-[900px]:absolute max-[900px]:-right-1 max-[900px]:-top-1">
                {item.badge}
              </span>
            ) : item.id === "production" && role === "operator" && counts.readyToPrint > 0 ? (
              <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white max-[900px]:absolute max-[900px]:-right-1 max-[900px]:-top-1">
                {counts.readyToPrint}
              </span>
            ) : null}
          </Button>
        ))}
      </nav>
      <div className="mt-auto w-full max-[900px]:hidden">
        <div className="mb-4 flex items-center gap-3 rounded-lg bg-background p-3">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-sm font-semibold text-accent">?</span>
          <span className="grid text-xs">
            <strong>Need a hand?</strong>
            <span className="text-muted">Ask your workspace admin</span>
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-3 border-t border-soft pt-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-wash text-xs font-semibold text-accent-strong">{initials}</span>
          <span className="grid min-w-0 flex-1 text-xs">
            <strong className="truncate">{person}</strong>
            <span className="text-muted">{roleLabels[role]}</span>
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
  selectedDesignerId,
  selectedOperatorId,
  team,
  section,
  navItems,
  onRoleChange,
  onDesignerChange,
  onOperatorChange,
  onNavigate,
}: Pick<
  WorkspaceNavigationProps,
  | "role"
  | "person"
  | "initials"
  | "selectedDesignerId"
  | "selectedOperatorId"
  | "team"
  | "section"
  | "navItems"
  | "onRoleChange"
  | "onDesignerChange"
  | "onOperatorChange"
  | "onNavigate"
>) {
  return (
    <>
      <header className="sticky top-0 z-10 flex h-17 items-center justify-between border-b border-soft bg-background/95 px-[clamp(22px,4vw,56px)] backdrop-blur max-sm:h-15 max-sm:px-4">
        <div className="hidden max-sm:block">
          <Link aria-label="Plus home" href="/"><PlusLogo compact /></Link>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted max-sm:hidden">
          <span>Workspace</span><span aria-hidden="true">/</span>
          <strong className="font-medium text-foreground">{sectionLabels[section]}</strong>
        </div>
        <div className="flex items-center gap-3 max-sm:gap-2">
          <label className="flex min-h-10 items-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface px-3 text-xs max-sm:min-h-9 max-sm:gap-1 max-sm:px-2">
            <span className="text-muted max-[420px]:hidden">Preview role</span>
            <Select
              aria-label="Preview workspace as a role"
              className="min-h-7 w-auto  bg-transparent px-1 text-xs font-semibold focus-visible:outline-offset-0"
              onChange={(event) => onRoleChange(event.target.value)}
              value={role}
            >
              {roles.map((item) => (
                <option key={item} value={item}>{roleLabels[item]}</option>
              ))}
            </Select>
          </label>
          {role === "designer" && (
            <label className="flex min-h-10 items-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface px-3 text-xs max-sm:min-h-9 max-sm:gap-1 max-sm:px-2">
              <span className="text-muted max-[420px]:hidden">Designer</span>
              <Select
                aria-label="Preview designer account"
                className="min-h-8 w-auto border-0 bg-transparent px-1 text-xs font-semibold focus-visible:outline-offset-0"
                onChange={(event) => onDesignerChange(event.target.value)}
                value={selectedDesignerId}
              >
                {team.filter((member) => member.role === "designer" && member.active).map((designer) => (
                  <option key={designer.id} value={designer.id}>{designer.name}</option>
                ))}
              </Select>
            </label>
          )}
          {role === "operator" && (
            <label className="flex min-h-10 items-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface px-3 text-xs max-sm:min-h-9 max-sm:gap-1 max-sm:px-2">
              <span className="text-muted max-[420px]:hidden">Operator</span>
              <Select
                aria-label="Preview operator account"
                className="min-h-8 w-auto border-0 bg-transparent px-1 text-xs font-semibold focus-visible:outline-offset-0"
                onChange={(event) => onOperatorChange(event.target.value)}
                value={selectedOperatorId}
              >
                {team.filter((member) => member.role === "operator" && member.active).map((operator) => (
                  <option key={operator.id} value={operator.id}>{operator.name}</option>
                ))}
              </Select>
            </label>
          )}
          <span className="grid size-9 place-items-center rounded-full bg-accent-wash text-xs font-semibold text-accent-strong max-sm:size-7" title={person}>{initials}</span>
        </div>
      </header>
      <nav aria-label="Mobile workspace navigation" className="sticky top-15 z-10 hidden gap-1 overflow-x-auto border-b border-soft bg-surface px-3 py-1 max-sm:flex">
        {navItems.map((item) => (
          <Button
            aria-current={section === item.id ? "page" : undefined}
            className={`shrink-0 ${
              section === item.id ? "bg-accent-wash text-accent-strong" : ""
            }`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            size="mobile-nav"
            type="button"
            variant="ghost"
          >
            <Icon name={item.icon} size={15} />
            {item.label}
            {item.badge ? (
              <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                {item.badge}
              </span>
            ) : null}
          </Button>
        ))}
      </nav>
    </>
  );
}

export function DemoNotice() {
  return (
    <div className="flex min-h-11 items-center justify-center gap-2 border-b border-soft bg-accent-wash px-5 py-2 text-xs text-accent-strong max-sm:justify-start max-sm:px-4">
      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full border border-accent text-[11px] font-semibold">i</span>
      <p className="m-0 text-center max-sm:text-left">
        <strong className="mr-1 font-semibold">Demo workspace</strong>
        Role switching previews permissions; sign-in and server-side access controls are not connected.
      </p>
    </div>
  );
}
