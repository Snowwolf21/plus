"use client";

import { useEffect, useMemo, useRef, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { useWorkspaceStore } from "@/store/workspace-store";
import { useShallow } from "zustand/react/shallow";
import { DemoNotice, WorkspaceHeader, WorkspaceSidebar } from "./workspace/navigation";
import { WorkspaceContent } from "./workspace/content";
import {
  roleNames,
  rolePageCopy,
} from "./workspace/config";
import type { NavigationItem, WorkflowCounts } from "./workspace/types";

const OrderDialog = dynamic(() =>
  import("./workspace/order-dialog").then((module) => module.OrderDialog),
);

export function WorkspaceDemo() {
  const {
    role,
    selectedDesignerId,
    selectedOperatorId,
    selectedWorkloadMemberId,
    section,
    jobs,
    activity,
    jobEvents,
    team,
    teamChangeRequests,
    teamAdminEvents,
    isOrderFormOpen,
    formErrors,
    orderQuantity,
    orderUnitPrice,
    search,
    filterStatus,
    notice,
    previewRole,
    selectDesigner,
    selectOperator,
    selectWorkloadMember,
    selectSection,
    setSearch,
    setFilterStatus,
    setOrderQuantity,
    setOrderUnitPrice,
    openOrderForm,
    closeOrderForm,
    clearNotice,
    validateField,
    createOrder,
    moveJob,
    assignJobMember,
    updateTeamRole,
    toggleTeamMember,
    approveTeamChangeRequest,
    rejectTeamChangeRequest,
  } = useWorkspaceStore(useShallow((state) => ({
    role: state.role,
    selectedDesignerId: state.selectedDesignerId,
    selectedOperatorId: state.selectedOperatorId,
    selectedWorkloadMemberId: state.selectedWorkloadMemberId,
    section: state.section,
    jobs: state.jobs,
    activity: state.activity,
    jobEvents: state.jobEvents,
    team: state.team,
    teamChangeRequests: state.teamChangeRequests,
    teamAdminEvents: state.teamAdminEvents,
    isOrderFormOpen: state.isOrderFormOpen,
    formErrors: state.formErrors,
    orderQuantity: state.orderQuantity,
    orderUnitPrice: state.orderUnitPrice,
    search: state.search,
    filterStatus: state.filterStatus,
    notice: state.notice,
    previewRole: state.previewRole,
    selectDesigner: state.selectDesigner,
    selectOperator: state.selectOperator,
    selectWorkloadMember: state.selectWorkloadMember,
    selectSection: state.selectSection,
    setSearch: state.setSearch,
    setFilterStatus: state.setFilterStatus,
    setOrderQuantity: state.setOrderQuantity,
    setOrderUnitPrice: state.setOrderUnitPrice,
    openOrderForm: state.openOrderForm,
    closeOrderForm: state.closeOrderForm,
    clearNotice: state.clearNotice,
    validateField: state.validateField,
    createOrder: state.createOrder,
    moveJob: state.moveJob,
    assignJobMember: state.assignJobMember,
    updateTeamRole: state.updateTeamRole,
    toggleTeamMember: state.toggleTeamMember,
    approveTeamChangeRequest: state.approveTeamChangeRequest,
    rejectTeamChangeRequest: state.rejectTeamChangeRequest,
  })));
  const orderTriggerRef = useRef<HTMLButtonElement>(null);
  const wasOrderFormOpen = useRef(false);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(clearNotice, 4000);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  useEffect(() => {
    if (wasOrderFormOpen.current && !isOrderFormOpen) {
      orderTriggerRef.current?.focus();
    }
    wasOrderFormOpen.current = isOrderFormOpen;
  }, [isOrderFormOpen]);

  const canManageOrders = role === "ceo" || role === "manager";
  const personId =
    role === "designer"
      ? selectedDesignerId
      : role === "operator"
        ? selectedOperatorId
        : team.find((member) => member.role === role)?.id ?? `role-${role}`;
  const person =
    team.find((member) => member.id === personId)?.name ?? roleNames[role];
  const initials = person.split(" ").map((part) => part[0]).join("");
  const pendingRequests = teamChangeRequests.filter(
    (request) =>
      request.status === "pending" &&
      (role === "ceo" || request.requestedById === personId),
  );

  const navItems: NavigationItem[] = [
    { id: "overview", label: "Overview", icon: "overview" },
  ];
  if (canManageOrders) {
    navItems.push({ id: "orders", label: "Orders", icon: "orders" });
    navItems.push({ id: "customers", label: "Customers", icon: "customers" });
    navItems.push({ id: "workload", label: "Team workload", icon: "production" });
  }
  navItems.push({
    id: "production",
    label: role === "operator" ? "Print queue" : "Production",
    icon: "production",
  });
  if (role === "ceo") {
    navItems.push({ id: "activity", label: "Activity", icon: "activity" });
  }
  if (canManageOrders) {
    navItems.push({
      id: "settings",
      label: "Team & settings",
      icon: "settings",
      badge: pendingRequests.length || undefined,
    });
  }

  const visibleJobs = useMemo(() => {
    let result = [...jobs];

    if (section === "orders") {
      result = result.filter((job) => job.status !== "complete");
    } else if (role === "designer") {
      result = result.filter(
        (job) => job.designerId === personId && job.status !== "complete",
      );
    } else if (role === "operator") {
      result = result.filter(
        (job) =>
          (job.status === "ready_for_print" || job.status === "printing") &&
          (!job.operatorId || job.operatorId === personId),
      );
    } else if (section === "workload") {
      result = selectedWorkloadMemberId
        ? result.filter(
            (job) =>
              job.designerId === selectedWorkloadMemberId ||
              job.operatorId === selectedWorkloadMemberId,
          )
        : result;
    } else if (section === "overview" || section === "production") {
      result = result.filter((job) => job.status !== "complete");
    }

    if (filterStatus !== "all") {
      result = result.filter((job) => job.status === filterStatus);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter((job) =>
        [job.taskId, job.orderId, job.customer, job.product]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }

    return result;
  }, [
    filterStatus,
    jobs,
    personId,
    role,
    search,
    section,
    selectedWorkloadMemberId,
  ]);

  const counts: WorkflowCounts = {
    active: jobs.filter((job) => job.status !== "complete").length,
    awaitingDesign: jobs.filter((job) => job.status === "awaiting_design").length,
    designing: jobs.filter((job) => job.status === "in_design").length,
    needsClarification: jobs.filter((job) => job.status === "needs_clarification").length,
    readyToPrint: jobs.filter((job) => job.status === "ready_for_print").length,
    printing: jobs.filter((job) => job.status === "printing").length,
    complete: jobs.filter((job) => job.status === "complete").length,
  };

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createOrder(new FormData(event.currentTarget));
  }

  const pageTitle =
    section === "overview"
      ? "Production overview"
      : section === "orders"
        ? "Orders"
        : section === "customers"
          ? "Customers"
          : section === "workload"
            ? "Team workload"
          : section === "activity"
            ? "System activity"
            : section === "settings"
              ? "Team & settings"
              : role === "designer"
                ? "Your design queue"
                : role === "operator"
                  ? "Print queue"
                  : "Production jobs";
  const pageDescription =
    section === "overview"
      ? rolePageCopy[role]
      : section === "customers"
        ? "Customer contact details and order totals from recorded work."
        : section === "workload"
          ? "Track jobs assigned to each designer and operator."
        : section === "activity"
          ? "Recent handoffs and changes across the print workflow."
          : section === "settings"
            ? "Manage who can use the workspace and how their roles are assigned."
            : `${visibleJobs.length} ${visibleJobs.length === 1 ? "job" : "jobs"} in this view.`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <WorkspaceSidebar
        counts={counts}
        initials={initials}
        navItems={navItems}
        onNavigate={selectSection}
        person={person}
        role={role}
        section={section}
      />
      <div className="ml-62 min-h-screen w-[calc(100%-248px)] max-[900px]:ml-18 max-[900px]:w-[calc(100%-72px)] max-sm:ml-0 max-sm:w-full">
        <WorkspaceHeader
          initials={initials}
          navItems={navItems}
          onDesignerChange={selectDesigner}
          onOperatorChange={selectOperator}
          onNavigate={selectSection}
          onRoleChange={previewRole}
          person={person}
          role={role}
          section={section}
          selectedDesignerId={selectedDesignerId}
          selectedOperatorId={selectedOperatorId}
          team={team}
        />
        <DemoNotice />
        {notice && (
          <p
            aria-live="polite"
            className="fixed bottom-5 right-5 z-30 max-w-[min(440px,calc(100vw-40px))] rounded-lg border border-line bg-surface px-4 py-3 text-sm text-foreground shadow-xl max-sm:bottom-3 max-sm:right-3"
          >
            {notice}
          </p>
        )}
        <div className="mx-auto w-full max-w-375 px-[clamp(22px,4vw,56px)] py-9 max-sm:px-4 max-sm:py-6">
          <WorkspaceContent
            activity={activity}
            allJobs={jobs}
            counts={counts}
            jobEvents={jobEvents}
            selectedWorkloadMemberId={selectedWorkloadMemberId}
            teamChangeRequests={teamChangeRequests}
            teamAdminEvents={teamAdminEvents}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            onMoveJob={moveJob}
            onAssignJobMember={assignJobMember}
            onSelectWorkloadMember={selectWorkloadMember}
            orderButtonRef={orderTriggerRef}
            onOpenOrder={openOrderForm}
            onSearchChange={setSearch}
            onTeamRoleChange={updateTeamRole}
            onToggleTeamMember={toggleTeamMember}
            onApproveTeamChange={approveTeamChangeRequest}
            onRejectTeamChange={rejectTeamChangeRequest}
            pageDescription={pageDescription}
            pageTitle={pageTitle}
            person={person}
            role={role}
            search={search}
            section={section}
            team={team}
            currentMemberId={personId}
            visibleJobs={visibleJobs}
          />
          <footer className="mt-10 flex justify-between gap-4 border-t border-soft pt-5 text-xs text-muted max-sm:text-[11px]">
            <span>Plus print operations</span>
            <span>Workflow preview data</span>
          </footer>
        </div>
      </div>
      {isOrderFormOpen && (
        <OrderDialog
          errors={formErrors}
          team={team}
          onQuantityChange={setOrderQuantity}
          onUnitPriceChange={setOrderUnitPrice}
          quantity={orderQuantity}
          unitPrice={orderUnitPrice}
          onFieldBlur={validateField}
          onClose={closeOrderForm}
          onSubmit={submitOrder}
        />
      )}
    </main>
  );
}
