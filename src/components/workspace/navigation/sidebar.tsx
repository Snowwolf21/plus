import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { roleLabels, type TeamMember } from "@/lib/production";
import { Icon } from "../icon";
import type { NavigationProps } from "./nav-items";

export function WorkspaceSidebar({
  me,
  navItems,
  section,
  onNavigate,
}: NavigationProps & { me: TeamMember }) {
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
          <Avatar className="shrink-0 text-xs" name={me.name} />
          <span className="grid min-w-0 flex-1 text-xs">
            <strong className="truncate">{me.name}</strong>
            <span className="text-muted">{roleLabels[me.role]}</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
