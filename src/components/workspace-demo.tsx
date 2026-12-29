"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { demoActivity, demoJobs, demoTeam, designers } from "@/lib/demo-data";
import {
  canTransition,
  jobStatusLabels,
  orderInputSchema,
  roleLabels,
  roles,
  type JobStatus,
  type PrintJob,
  type Role,
  type WorkspaceSection,
} from "@/lib/production";
import { DemoNotice, WorkspaceHeader, WorkspaceSidebar } from "./workspace/navigation";
import { WorkspaceContent } from "./workspace/content";
import {
  defaultSectionForRole,
  nextReference,
  roleInitials,
  rolePageCopy,
  roleNames,
} from "./workspace/config";
import type {
  ActivityItem,
  FieldErrors,
  FilterStatus,
  NavigationItem,
  TeamMember,
  WorkflowCounts,
} from "./workspace/types";

const OrderDialog = dynamic(() =>
  import("./workspace/order-dialog").then((module) => module.OrderDialog),
);

export function WorkspaceDemo() {
  const [role, setRole] = useState<Role>("manager");
  const [selectedDesigner, setSelectedDesigner] = useState(designers[0]);
  const [section, setSection] = useState<WorkspaceSection>("overview");
  const [jobs, setJobs] = useState<PrintJob[]>(demoJobs);
  const [activity, setActivity] = useState<ActivityItem[]>(demoActivity);
  const [team, setTeam] = useState<TeamMember[]>(demoTeam);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [notice, setNotice] = useState("");
  const orderTriggerRef = useRef<HTMLButtonElement>(null);
  const wasOrderFormOpen = useRef(false);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (wasOrderFormOpen.current && !isOrderFormOpen) {
      orderTriggerRef.current?.focus();
    }
    wasOrderFormOpen.current = isOrderFormOpen;
  }, [isOrderFormOpen]);

  const canManageOrders = role === "ceo" || role === "manager";
  const person = role === "designer" ? selectedDesigner : roleNames[role];
  const initials =
    role === "designer"
      ? selectedDesigner.split(" ").map((part) => part[0]).join("")
      : roleInitials[role];

  const navItems: NavigationItem[] = [
    { id: "overview", label: "Overview", icon: "overview" },
  ];
  if (canManageOrders) {
    navItems.push({ id: "orders", label: "Orders", icon: "orders" });
    navItems.push({ id: "customers", label: "Customers", icon: "customers" });
  }
  navItems.push({
    id: "production",
    label: role === "operator" ? "Print queue" : "Production",
    icon: "production",
  });
  if (role === "ceo") {
    navItems.push({ id: "activity", label: "Activity", icon: "activity" });
    navItems.push({ id: "settings", label: "Team & settings", icon: "settings" });
  }

  const visibleJobs = useMemo(() => {
    let result = [...jobs];

    if (section === "orders") {
      result = result.filter((job) => job.status !== "complete");
    } else if (role === "designer") {
      result = result.filter(
        (job) => job.designer === person && job.status !== "complete",
      );
    } else if (role === "operator") {
      result = result.filter(
        (job) => job.status === "ready_for_print" || job.status === "printing",
      );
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
  }, [filterStatus, jobs, person, role, search, section]);

  const counts: WorkflowCounts = {
    active: jobs.filter((job) => job.status !== "complete").length,
    awaitingDesign: jobs.filter((job) => job.status === "awaiting_design").length,
    designing: jobs.filter((job) => job.status === "in_design").length,
    needsClarification: jobs.filter((job) => job.status === "needs_clarification").length,
    readyToPrint: jobs.filter((job) => job.status === "ready_for_print").length,
    printing: jobs.filter((job) => job.status === "printing").length,
    complete: jobs.filter((job) => job.status === "complete").length,
  };

  function changeRole(value: string) {
    const parsed = roles.find((candidate) => candidate === value);
    if (!parsed) return;
    setRole(parsed);
    setSection(defaultSectionForRole(parsed));
    setFilterStatus("all");
    setSearch("");
    setNotice(`Previewing the ${roleLabels[parsed].toLowerCase()} workspace.`);
  }

  function addActivity(message: string) {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(now);
    setActivity((current) => [
      { id: `${now.getTime()}`, name: person, message, time: `Today at ${time}` },
      ...current,
    ]);
  }

  function validateField(field: keyof FieldErrors, value: string) {
    const result = orderInputSchema.shape[field].safeParse(value);
    const message = result.success ? undefined : result.error.issues[0]?.message;
    setFormErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function updateTeamRole(id: string, nextRole: Role) {
    setTeam((current) =>
      current.map((member) =>
        member.id === id ? { ...member, role: nextRole } : member,
      ),
    );
    setNotice("Demo team role updated. This does not change real access.");
  }

  function toggleTeamMember(id: string) {
    setTeam((current) =>
      current.map((member) =>
        member.id === id ? { ...member, active: !member.active } : member,
      ),
    );
    setNotice("Demo team status updated. This does not change real access.");
  }

  function moveJob(job: PrintJob, next: JobStatus) {
    if (!canTransition(role, job.status, next)) {
      setNotice("This role cannot make that change.");
      return;
    }

    setJobs((current) =>
      current.map((item) =>
        item.taskId === job.taskId ? { ...item, status: next } : item,
      ),
    );
    addActivity(
      `${next === "complete" ? "completed printing for" : `moved ${job.taskId} to ${jobStatusLabels[next].toLowerCase()} for`} ${job.customer}`,
    );
    setNotice(`${job.taskId} moved to ${jobStatusLabels[next].toLowerCase()}.`);
  }

  function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = orderInputSchema.safeParse({
      customer: formData.get("customer"),
      customerEmail: formData.get("customerEmail"),
      customerPhone: formData.get("customerPhone"),
      product: formData.get("product"),
      width: formData.get("width"),
      height: formData.get("height"),
      unit: formData.get("unit"),
      material: formData.get("material"),
      quantity: formData.get("quantity"),
      unitPrice: formData.get("unitPrice"),
      dueDate: formData.get("dueDate"),
      designer: formData.get("designer"),
    });

    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !(field in errors)) {
          errors[field as keyof FieldErrors] = issue.message;
        }
      }
      setFormErrors(errors);
      return;
    }

    const order = parsed.data;
    const newJob: PrintJob = {
      taskId: nextReference(
        "PLS",
        jobs.map((job) => job.taskId),
      ),
      orderId: nextReference(
        "ORD",
        jobs.map((job) => job.orderId),
      ),
      customer: order.customer,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      product: order.product,
      width: order.width,
      height: order.height,
      unit: order.unit,
      material: order.material,
      quantity: order.quantity,
      unitPriceCents: order.unitPrice,
      dueDate: order.dueDate,
      designer: order.designer,
      status: "awaiting_design",
    };

    setJobs((current) => [newJob, ...current]);
    addActivity(`created an order for ${newJob.customer}`);
    setNotice(`${newJob.taskId} created and added to the design queue.`);
    setFormErrors({});
    setIsOrderFormOpen(false);
    setSection("orders");
    setFilterStatus("all");
    setSearch("");
  }

  function selectSection(next: WorkspaceSection) {
    if (!navItems.some((item) => item.id === next)) return;
    setSection(next);
    setFilterStatus("all");
    setSearch("");
  }

  const pageTitle =
    section === "overview"
      ? "Production overview"
      : section === "orders"
        ? "Orders"
        : section === "customers"
          ? "Customers"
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
      : section === "activity"
        ? "Recent handoffs and changes across the print workflow."
        : section === "settings"
          ? "Manage who can use the workspace and how their roles are assigned."
          : `${visibleJobs.length} ${visibleJobs.length === 1 ? "job" : "jobs"} in this view.`;

  return (
    <main className="workspace-shell">
      <WorkspaceSidebar
        counts={counts}
        initials={initials}
        navItems={navItems}
        onNavigate={selectSection}
        person={person}
        role={role}
        section={section}
      />
      <div className="workspace-main">
        <WorkspaceHeader
          initials={initials}
          navItems={navItems}
          onDesignerChange={setSelectedDesigner}
          onNavigate={selectSection}
          onRoleChange={changeRole}
          person={person}
          role={role}
          section={section}
          selectedDesigner={selectedDesigner}
        />
        <DemoNotice />
        {notice && (
          <p aria-live="polite" className="workspace-toast">
            {notice}
          </p>
        )}
        <div className="workspace-content">
          <WorkspaceContent
            activity={activity}
            allJobs={jobs}
            counts={counts}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            onMoveJob={moveJob}
            orderButtonRef={orderTriggerRef}
            onOpenOrder={() => {
              setFormErrors({});
              setIsOrderFormOpen(true);
            }}
            onSearchChange={setSearch}
            onTeamRoleChange={updateTeamRole}
            onToggleTeamMember={toggleTeamMember}
            pageDescription={pageDescription}
            pageTitle={pageTitle}
            person={person}
            role={role}
            search={search}
            section={section}
            team={team}
            visibleJobs={visibleJobs}
          />
          <footer className="workspace-footer">
            <span>Plus print operations</span>
            <span>Workflow preview data</span>
          </footer>
        </div>
      </div>
      {isOrderFormOpen && (
        <OrderDialog
          errors={formErrors}
          onFieldBlur={validateField}
          onClose={() => setIsOrderFormOpen(false)}
          onSubmit={createOrder}
        />
      )}
    </main>
  );
}
