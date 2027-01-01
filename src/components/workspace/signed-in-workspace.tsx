import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useShallow } from "zustand/react/shallow";
import { isInOperatorQueue, type TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { WorkspaceHeader } from "./navigation/header";
import { MobileNav } from "./navigation/mobile-nav";
import { getNavItems } from "./navigation/nav-items";
import { WorkspaceSidebar } from "./navigation/sidebar";
import { PageHeading } from "./page-heading";
import { SectionContent } from "./section-content";
import { Toast } from "./toast";

const OrderDialog = dynamic(() =>
  import("./orders/order-dialog").then((module) => module.OrderDialog),
);

/** The frame around every signed-in screen: navigation, heading, content and dialogs. */
export function SignedInWorkspace({ me }: { me: TeamMember }) {
  const { section, isOrderFormOpen, selectSection, signOut } = useWorkspaceStore(
    useShallow((state) => ({
      section: state.section,
      isOrderFormOpen: state.isOrderFormOpen,
      selectSection: state.selectSection,
      signOut: state.signOut,
    })),
  );
  const readyToStart = useWorkspaceStore((state) =>
    me.role === "operator"
      ? state.jobs.filter((job) => job.status === "ready_for_print" && isInOperatorQueue(job, me.id)).length
      : 0,
  );
  // Only the CEO has anything to decide.
  const pendingApprovals = useWorkspaceStore((state) =>
    me.role === "ceo"
      ? state.teamChangeRequests.filter((request) => request.status === "pending").length +
        state.pendingSignups.length
      : 0,
  );
  const navItems = getNavItems(me.role, { readyToStart, pendingApprovals });

  // Focus returns to "New order" when its dialog closes.
  const orderTriggerRef = useRef<HTMLButtonElement>(null);
  const wasOrderFormOpen = useRef(false);
  useEffect(() => {
    if (wasOrderFormOpen.current && !isOrderFormOpen) orderTriggerRef.current?.focus();
    wasOrderFormOpen.current = isOrderFormOpen;
  }, [isOrderFormOpen]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <WorkspaceSidebar me={me} navItems={navItems} onNavigate={selectSection} section={section} />
      <div className="ml-62 min-h-screen w-[calc(100%-248px)] max-[900px]:ml-18 max-[900px]:w-[calc(100%-72px)] max-sm:ml-0 max-sm:w-full">
        <WorkspaceHeader name={me.name} onSignOut={() => void signOut()} section={section} />
        <MobileNav navItems={navItems} onNavigate={selectSection} section={section} />
        <Toast />
        <div className="mx-auto w-full max-w-375 px-[clamp(22px,4vw,56px)] py-9 max-sm:px-4 max-sm:py-6">
          <PageHeading me={me} orderButtonRef={orderTriggerRef} />
          <SectionContent me={me} />
          <footer className="mt-10 border-t border-soft pt-5 text-xs text-muted">
            Plus print operations
          </footer>
        </div>
      </div>
      {isOrderFormOpen && <OrderDialog />}
    </main>
  );
}
