import { create } from "zustand";
import { demoActivity, demoJobs, demoTeam } from "@/lib/demo-data";
import {
  canTransition,
  jobStatusLabels,
  orderInputSchema,
  roleLabels,
  roles,
  type JobStatus,
  type PrintJob,
  type Role,
  type TeamMember,
  type WorkspaceSection,
} from "@/lib/production";
import {
  defaultSectionForRole,
  nextReference,
  roleNames,
} from "@/components/workspace/config";
import type {
  ActivityItem,
  FieldErrors,
  FilterStatus,
  JobWorkEvent,
  TeamAdminEvent,
  TeamChangeRequest,
} from "@/components/workspace/types";

type WorkspaceStore = {
  role: Role;
  selectedDesignerId: string;
  selectedOperatorId: string;
  selectedWorkloadMemberId: string | null;
  section: WorkspaceSection;
  jobs: PrintJob[];
  activity: ActivityItem[];
  jobEvents: JobWorkEvent[];
  team: TeamMember[];
  teamChangeRequests: TeamChangeRequest[];
  teamAdminEvents: TeamAdminEvent[];
  isOrderFormOpen: boolean;
  formErrors: FieldErrors;
  orderQuantity: string;
  orderUnitPrice: string;
  search: string;
  filterStatus: FilterStatus;
  notice: string;
  previewRole: (value: string) => void;
  selectDesigner: (designerId: string) => void;
  selectOperator: (operatorId: string) => void;
  selectWorkloadMember: (memberId: string | null) => void;
  selectSection: (section: WorkspaceSection) => void;
  setSearch: (search: string) => void;
  setFilterStatus: (status: FilterStatus) => void;
  setOrderQuantity: (value: string) => void;
  setOrderUnitPrice: (value: string) => void;
  openOrderForm: () => void;
  closeOrderForm: () => void;
  clearNotice: () => void;
  validateField: (field: keyof FieldErrors, value: string) => void;
  createOrder: (formData: FormData) => boolean;
  moveJob: (job: PrintJob, next: JobStatus) => void;
  assignJobMember: (
    jobId: string,
    kind: "designer" | "operator",
    memberId: string | null,
  ) => void;
  updateTeamRole: (id: string, role: Role) => void;
  toggleTeamMember: (id: string) => void;
  approveTeamChangeRequest: (requestId: string, reason?: string) => void;
  rejectTeamChangeRequest: (requestId: string, reason?: string) => void;
};

const fieldErrorKeys: readonly string[] = [
  "customer",
  "customerEmail",
  "customerPhone",
  "product",
  "width",
  "height",
  "unit",
  "material",
  "quantity",
  "unitPrice",
  "dueDate",
  "designerId",
];

function isFieldErrorKey(value: unknown): value is keyof FieldErrors {
  return typeof value === "string" && fieldErrorKeys.includes(value);
}

function canAccessSection(role: Role, section: WorkspaceSection): boolean {
  if (section === "overview" || section === "production") return true;
  if (
    section === "orders" ||
    section === "customers" ||
    section === "workload" ||
    section === "settings"
  ) {
    return role === "ceo" || role === "manager";
  }
  return role === "ceo";
}

function currentActor(state: WorkspaceStore): TeamMember | undefined {
  const selectedMemberId =
    state.role === "designer"
      ? state.selectedDesignerId
      : state.role === "operator"
        ? state.selectedOperatorId
        : undefined;
  return state.team.find(
    (member) =>
      member.role === state.role &&
      (selectedMemberId
        ? member.id === selectedMemberId
        : member.name === roleNames[state.role]),
  );
}

function hasActiveActor(state: WorkspaceStore): boolean {
  return currentActor(state)?.active ?? false;
}

function actorName(state: WorkspaceStore): string {
  return currentActor(state)?.name ?? roleNames[state.role];
}

function actorId(state: WorkspaceStore): string {
  return currentActor(state)?.id ?? `role-${state.role}`;
}

function eventId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function activityFor(name: string, message: string): ActivityItem {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  return {
    id: eventId("activity"),
    name,
    message,
    time: `Today at ${time}`,
  };
}

function displayTeamValue(value: Role | boolean): string {
  return typeof value === "boolean"
    ? value
      ? "Active"
      : "Inactive"
    : roleLabels[value];
}

function hasActiveJobForDifferentRole(
  jobs: PrintJob[],
  memberId: string,
  nextRole: Role,
): boolean {
  return jobs.some(
    (job) =>
      job.status !== "complete" &&
      ((job.designerId === memberId && nextRole !== "designer") ||
        (job.operatorId === memberId && nextRole !== "operator")),
  );
}

function teamEvent({
  request,
  kind,
  member,
  actor,
  outcome,
  previousValue,
  newValue,
  reason,
}: {
  request?: TeamChangeRequest;
  kind: TeamChangeRequest["kind"];
  member: TeamMember;
  actor: TeamMember | undefined;
  outcome: TeamAdminEvent["outcome"];
  previousValue: string;
  newValue: string;
  reason?: string;
}): TeamAdminEvent {
  return {
    id: eventId("team-event"),
    requestId: request?.id,
    memberId: member.id,
    memberName: member.name,
    kind,
    previousValue,
    newValue,
    outcome,
    requestedByName: request?.requestedByName,
    decidedById: actor?.id ?? `role-${actor?.role ?? "ceo"}`,
    decidedByName: actor?.name ?? "Jordan Lee",
    decidedAt: new Date().toISOString(),
    reason,
  };
}

function pendingRequestFor(
  requests: TeamChangeRequest[],
  memberId: string,
  kind: TeamChangeRequest["kind"],
): TeamChangeRequest | undefined {
  return requests.find(
    (request) =>
      request.memberId === memberId &&
      request.kind === kind &&
      request.status === "pending",
  );
}

export const useWorkspaceStore = create<WorkspaceStore>()((set, get) => ({
  role: "manager",
  selectedDesignerId: "member-3",
  selectedOperatorId: "member-5",
  selectedWorkloadMemberId: null,
  section: "overview",
  jobs: demoJobs,
  activity: demoActivity,
  jobEvents: [],
  team: demoTeam,
  teamChangeRequests: [],
  teamAdminEvents: [],
  isOrderFormOpen: false,
  formErrors: {},
  orderQuantity: "",
  orderUnitPrice: "",
  search: "",
  filterStatus: "all",
  notice: "",
  previewRole(value) {
    const role = roles.find((candidate) => candidate === value);
    if (!role) return;
    set({
      role,
      section: defaultSectionForRole(role),
      selectedWorkloadMemberId: null,
      filterStatus: "all",
      search: "",
      notice: `Previewing the ${roleLabels[role].toLowerCase()} workspace.`,
    });
  },
  selectDesigner(designerId) {
    const designer = get().team.find(
      (member) =>
        member.id === designerId &&
        member.role === "designer" &&
        member.active,
    );
    if (!designer) {
      set({ notice: "Choose an active designer." });
      return;
    }
    set({ selectedDesignerId: designerId });
  },
  selectOperator(operatorId) {
    const operator = get().team.find(
      (member) =>
        member.id === operatorId &&
        member.role === "operator" &&
        member.active,
    );
    if (!operator) {
      set({ notice: "Choose an active operator." });
      return;
    }
    set({ selectedOperatorId: operatorId });
  },
  selectWorkloadMember(selectedWorkloadMemberId) {
    set({ selectedWorkloadMemberId });
  },
  selectSection(section) {
    if (!canAccessSection(get().role, section)) return;
    set({
      section,
      filterStatus: "all",
      search: "",
      selectedWorkloadMemberId: null,
    });
  },
  setSearch(search) {
    set({ search });
  },
  setFilterStatus(filterStatus) {
    set({ filterStatus });
  },
  setOrderQuantity(orderQuantity) {
    set({ orderQuantity });
  },
  setOrderUnitPrice(orderUnitPrice) {
    set({ orderUnitPrice });
  },
  openOrderForm() {
    set({
      isOrderFormOpen: true,
      formErrors: {},
      orderQuantity: "",
      orderUnitPrice: "",
    });
  },
  closeOrderForm() {
    set({ isOrderFormOpen: false, orderQuantity: "", orderUnitPrice: "" });
  },
  clearNotice() {
    set({ notice: "" });
  },
  validateField(field, value) {
    const result = orderInputSchema.shape[field].safeParse(value);
    const message = result.success ? undefined : result.error.issues[0]?.message;
    set((state) => {
      const next = { ...state.formErrors };
      if (message) next[field] = message;
      else delete next[field];
      return { formErrors: next };
    });
  },
  createOrder(formData) {
    const state = get();
    if (
      (state.role !== "ceo" && state.role !== "manager") ||
      !hasActiveActor(state)
    ) {
      set({ notice: "An active CEO or Manager account is required to create orders." });
      return false;
    }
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
      designerId: formData.get("designerId"),
    });

    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (isFieldErrorKey(field) && !(field in errors)) {
          errors[field] = issue.message;
        }
      }
      set({ formErrors: errors });
      return false;
    }

    const order = parsed.data;
    const designer = state.team.find(
      (member) =>
        member.id === order.designerId &&
        member.role === "designer" &&
        member.active,
    );
    if (!designer) {
      set({
        formErrors: { designerId: "Choose an active designer." },
      });
      return false;
    }

    const newJob: PrintJob = {
      taskId: nextReference(
        "PLS",
        state.jobs.map((job) => job.taskId),
      ),
      orderId: nextReference(
        "ORD",
        state.jobs.map((job) => job.orderId),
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
      designerId: order.designerId,
      operatorId: null,
      status: "awaiting_design",
    };

    set((current) => ({
      jobs: [newJob, ...current.jobs],
      activity: [
        activityFor(
          actorName(current),
          `created an order for ${newJob.customer}`,
        ),
        ...current.activity,
      ],
      notice: `${newJob.taskId} created and added to the design queue.`,
      formErrors: {},
      isOrderFormOpen: false,
      orderQuantity: "",
      orderUnitPrice: "",
      section: "orders",
      filterStatus: "all",
      search: "",
    }));
    return true;
  },
  moveJob(job, next) {
    const state = get();
    const currentJob = state.jobs.find((item) => item.taskId === job.taskId);
    if (!currentJob) {
      set({ notice: "This job is no longer available." });
      return;
    }
    if (!hasActiveActor(state)) {
      set({ notice: "This account is inactive or no longer has this role." });
      return;
    }
    if (!canTransition(state.role, currentJob.status, next)) {
      set({ notice: "This role cannot make that change." });
      return;
    }

    if (
      state.role === "designer" &&
      currentJob.designerId !== state.selectedDesignerId
    ) {
      set({ notice: "This job is assigned to another designer." });
      return;
    }
    if (
      state.role === "operator" &&
      currentJob.operatorId &&
      currentJob.operatorId !== state.selectedOperatorId
    ) {
      set({ notice: "This job is assigned to another operator." });
      return;
    }

    const actor = currentActor(state);
    const operatorId =
      state.role === "operator" && next === "printing"
        ? state.selectedOperatorId
        : currentJob.operatorId;
    const updatedJob = { ...currentJob, status: next, operatorId };
    const statusEvent: JobWorkEvent = {
      id: eventId("job-event"),
      jobId: currentJob.taskId,
      kind: "status",
      previousStatus: currentJob.status,
      newStatus: next,
      actorId: actor?.id ?? actorId(state),
      actorName: actor?.name ?? actorName(state),
      actorRole: state.role,
      createdAt: new Date().toISOString(),
    };
    const autoAssignmentEvent: JobWorkEvent | undefined =
      state.role === "operator" &&
      next === "printing" &&
      currentJob.operatorId === null
        ? {
            id: eventId("job-event"),
            jobId: currentJob.taskId,
            kind: "assignment",
            assignment: "operator",
            previousMemberId: null,
            newMemberId: state.selectedOperatorId,
            actorId: actor?.id ?? actorId(state),
            actorName: actor?.name ?? actorName(state),
            actorRole: state.role,
            createdAt: new Date().toISOString(),
          }
        : undefined;

    set((current) => ({
      jobs: current.jobs.map((item) =>
        item.taskId === currentJob.taskId ? updatedJob : item,
      ),
      jobEvents: [
        ...(autoAssignmentEvent ? [autoAssignmentEvent] : []),
        statusEvent,
        ...current.jobEvents,
      ],
      activity: [
        activityFor(
          actorName(current),
          `${next === "complete" ? "completed printing for" : `moved ${currentJob.taskId} to ${jobStatusLabels[next].toLowerCase()} for`} ${currentJob.customer}`,
        ),
        ...current.activity,
      ],
      notice: `${currentJob.taskId} moved to ${jobStatusLabels[next].toLowerCase()}.`,
    }));
  },
  assignJobMember(jobId, kind, memberId) {
    const state = get();
    if (state.role !== "ceo" && state.role !== "manager") {
      set({ notice: "Only the CEO or Manager can change job assignments." });
      return;
    }
    if (!hasActiveActor(state)) {
      set({ notice: "An active CEO or Manager account is required to assign jobs." });
      return;
    }

    const job = state.jobs.find((item) => item.taskId === jobId);
    if (!job) {
      set({ notice: "This job is no longer available." });
      return;
    }
    const member = memberId
      ? state.team.find(
          (item) =>
            item.id === memberId &&
            item.active &&
            item.role === kind,
        )
      : undefined;
    if (memberId && !member) {
      set({
        notice: `Choose an active ${kind === "designer" ? "designer" : "operator"}.`,
      });
      return;
    }
    if (kind === "designer" && !memberId) {
      set({ notice: "A job must remain assigned to a designer." });
      return;
    }

    const previousMemberId =
      kind === "designer" ? job.designerId : job.operatorId;
    if (previousMemberId === memberId) return;

    const actor = currentActor(state);
    const lastAssignment = state.jobEvents.find(
      (event) =>
        event.kind === "assignment" &&
        event.jobId === jobId &&
        event.assignment === kind,
    );
    if (state.role === "manager" && lastAssignment?.actorRole === "ceo") {
      set({ notice: "Only the CEO can change this assignment." });
      return;
    }
    const assignmentEvent: JobWorkEvent = {
      id: eventId("job-event"),
      jobId,
      kind: "assignment",
      assignment: kind,
      previousMemberId,
      newMemberId: memberId,
      actorId: actor?.id ?? actorId(state),
      actorName: actor?.name ?? actorName(state),
      actorRole: state.role,
      createdAt: new Date().toISOString(),
      ...(state.role === "ceo" && lastAssignment?.actorRole === "manager"
        ? { supersedesEventId: lastAssignment.id }
        : {}),
    };

    set((current) => ({
      jobs: current.jobs.map((item) =>
        item.taskId !== jobId
          ? item
          : kind === "designer"
            ? { ...item, designerId: memberId! }
            : { ...item, operatorId: memberId },
      ),
      jobEvents: [assignmentEvent, ...current.jobEvents],
      activity: [
        activityFor(
          actorName(current),
          `${member ? `assigned ${jobId} to ${member.name}` : `removed the operator assignment from ${jobId}`}`,
        ),
        ...current.activity,
      ],
      notice: member
        ? `${jobId} assigned to ${member.name}.`
        : `Operator assignment removed from ${jobId}.`,
    }));
  },
  updateTeamRole(id, role) {
    const state = get();
    if (
      (state.role !== "ceo" && state.role !== "manager") ||
      !hasActiveActor(state)
    ) {
      set({ notice: "An active CEO or Manager account is required to administer team roles." });
      return;
    }
    const member = state.team.find((item) => item.id === id);
    if (!member) {
      set({ notice: "This team member is no longer available." });
      return;
    }
    if (member.role === role) return;
    if (
      member.role === "ceo" &&
      role !== "ceo" &&
      state.team.filter((item) => item.role === "ceo" && item.active).length <= 1
    ) {
      set({ notice: "The last active CEO account cannot be removed." });
      return;
    }
    if (hasActiveJobForDifferentRole(state.jobs, id, role)) {
      set({ notice: "Reassign this member’s open jobs before changing roles." });
      return;
    }

    if (state.role === "manager") {
      if (pendingRequestFor(state.teamChangeRequests, id, "role")) {
        set({ notice: "A role change for this member is already awaiting CEO approval." });
        return;
      }
      const request: TeamChangeRequest = {
        id: eventId("team-request"),
        kind: "role",
        memberId: id,
        previousValue: member.role,
        proposedValue: role,
        requestedById: actorId(state),
        requestedByName: actorName(state),
        requestedAt: new Date().toISOString(),
        status: "pending",
      };
      set({
        teamChangeRequests: [request, ...state.teamChangeRequests],
        notice: "Role change submitted. The CEO must approve it before it takes effect.",
      });
      return;
    }
    if (state.role !== "ceo") {
      set({ notice: "Only the CEO or Manager can administer team roles." });
      return;
    }

    const supersededRequest = pendingRequestFor(
      state.teamChangeRequests,
      id,
      "role",
    );
    const decidedAt = new Date().toISOString();
    const event = teamEvent({
      request: supersededRequest,
      kind: "role",
      member,
      actor: currentActor(state),
      outcome: supersededRequest ? "overridden" : "direct",
      previousValue: roleLabels[member.role],
      newValue: roleLabels[role],
      reason: supersededRequest
        ? "The CEO made a direct change instead of applying the pending request."
        : undefined,
    });
    set({
      team: state.team.map((item) =>
        item.id === id ? { ...item, role } : item,
      ),
      teamChangeRequests: state.teamChangeRequests.map((request) =>
        request.id === supersededRequest?.id
          ? {
              ...request,
              status: "superseded",
              decidedById: actorId(state),
              decidedByName: actorName(state),
              decidedAt,
              reason: "Superseded by a direct CEO decision.",
            }
          : request,
      ),
      teamAdminEvents: [event, ...state.teamAdminEvents],
      notice: `Team role updated${supersededRequest ? " by CEO override" : ""}.`,
    });
  },
  toggleTeamMember(id) {
    const state = get();
    if (
      (state.role !== "ceo" && state.role !== "manager") ||
      !hasActiveActor(state)
    ) {
      set({ notice: "An active CEO or Manager account is required to administer team accounts." });
      return;
    }
    const member = state.team.find((item) => item.id === id);
    if (!member) {
      set({ notice: "This team member is no longer available." });
      return;
    }
    const active = !member.active;
    if (
      !active &&
      member.role === "ceo" &&
      state.team.filter((item) => item.role === "ceo" && item.active).length <= 1
    ) {
      set({ notice: "The last active CEO account cannot be deactivated." });
      return;
    }

    if (state.role === "manager") {
      if (pendingRequestFor(state.teamChangeRequests, id, "active")) {
        set({ notice: "An account change for this member is already awaiting CEO approval." });
        return;
      }
      const request: TeamChangeRequest = {
        id: eventId("team-request"),
        kind: "active",
        memberId: id,
        previousValue: member.active,
        proposedValue: active,
        requestedById: actorId(state),
        requestedByName: actorName(state),
        requestedAt: new Date().toISOString(),
        status: "pending",
      };
      set({
        teamChangeRequests: [request, ...state.teamChangeRequests],
        notice: "Account change submitted. The CEO must approve it before it takes effect.",
      });
      return;
    }
    if (state.role !== "ceo") {
      set({ notice: "Only the CEO or Manager can administer team accounts." });
      return;
    }
    const supersededRequest = pendingRequestFor(
      state.teamChangeRequests,
      id,
      "active",
    );
    const decidedAt = new Date().toISOString();
    const event = teamEvent({
      request: supersededRequest,
      kind: "active",
      member,
      actor: currentActor(state),
      outcome: supersededRequest ? "overridden" : "direct",
      previousValue: displayTeamValue(member.active),
      newValue: displayTeamValue(active),
      reason: supersededRequest
        ? "The CEO made a direct change instead of applying the pending request."
        : undefined,
    });
    set({
      team: state.team.map((item) =>
        item.id === id ? { ...item, active } : item,
      ),
      teamChangeRequests: state.teamChangeRequests.map((request) =>
        request.id === supersededRequest?.id
          ? {
              ...request,
              status: "superseded",
              decidedById: actorId(state),
              decidedByName: actorName(state),
              decidedAt,
              reason: "Superseded by a direct CEO decision.",
            }
          : request,
      ),
      teamAdminEvents: [event, ...state.teamAdminEvents],
      notice: `Team account ${active ? "activated" : "deactivated"}${supersededRequest ? " by CEO override" : ""}.`,
    });
  },
  approveTeamChangeRequest(requestId, reason) {
    const state = get();
    if (state.role !== "ceo" || !hasActiveActor(state)) {
      set({ notice: "Only the CEO can approve team administration changes." });
      return;
    }
    const request = state.teamChangeRequests.find(
      (item) => item.id === requestId && item.status === "pending",
    );
    if (!request) {
      set({ notice: "This request is no longer pending." });
      return;
    }
    const member = state.team.find((item) => item.id === request.memberId);
    if (!member) {
      set({ notice: "The requested team member no longer exists." });
      return;
    }
    const currentValue =
      request.kind === "role" ? member.role : member.active;
    if (currentValue !== request.previousValue) {
      const conflictReason = "The team member changed before approval. Submit a new request.";
      const event = teamEvent({
        request,
        kind: request.kind,
        member,
        actor: currentActor(state),
        outcome: "rejected",
        previousValue: displayTeamValue(currentValue),
        newValue: displayTeamValue(request.proposedValue),
        reason: conflictReason,
      });
      set({
        teamChangeRequests: state.teamChangeRequests.map((item) =>
          item.id === requestId
            ? {
                ...item,
                status: "rejected",
                decidedById: actorId(state),
                decidedByName: actorName(state),
                decidedAt: event.decidedAt,
                reason: conflictReason,
              }
            : item,
        ),
        teamAdminEvents: [event, ...state.teamAdminEvents],
        notice: conflictReason,
      });
      return;
    }
    if (
      request.kind === "role" &&
      hasActiveJobForDifferentRole(state.jobs, member.id, request.proposedValue)
    ) {
      const conflictReason = "Reassign this member’s open jobs before changing roles.";
      const event = teamEvent({
        request,
        kind: "role",
        member,
        actor: currentActor(state),
        outcome: "rejected",
        previousValue: displayTeamValue(member.role),
        newValue: displayTeamValue(request.proposedValue),
        reason: conflictReason,
      });
      set({
        teamChangeRequests: state.teamChangeRequests.map((item) =>
          item.id === requestId
            ? {
                ...item,
                status: "rejected",
                decidedById: actorId(state),
                decidedByName: actorName(state),
                decidedAt: event.decidedAt,
                reason: conflictReason,
              }
            : item,
        ),
        teamAdminEvents: [event, ...state.teamAdminEvents],
        notice: conflictReason,
      });
      return;
    }
    const lastActiveCeo =
      member.role === "ceo" &&
      state.team.filter((item) => item.role === "ceo" && item.active).length <= 1;
    const removesLastCeo =
      lastActiveCeo &&
      ((request.kind === "role" && request.proposedValue !== "ceo") ||
        (request.kind === "active" && !request.proposedValue));
    if (removesLastCeo) {
      const conflictReason = "The last active CEO account cannot be removed.";
      const event = teamEvent({
        request,
        kind: request.kind,
        member,
        actor: currentActor(state),
        outcome: "rejected",
        previousValue: displayTeamValue(request.previousValue),
        newValue: displayTeamValue(request.proposedValue),
        reason: conflictReason,
      });
      set({
        teamChangeRequests: state.teamChangeRequests.map((item) =>
          item.id === requestId
            ? {
                ...item,
                status: "rejected",
                decidedById: actorId(state),
                decidedByName: actorName(state),
                decidedAt: event.decidedAt,
                reason: conflictReason,
              }
            : item,
        ),
        teamAdminEvents: [event, ...state.teamAdminEvents],
        notice: conflictReason,
      });
      return;
    }

    const decidedAt = new Date().toISOString();
    const actor = currentActor(state);
    const event = teamEvent({
      request,
      kind: request.kind,
      member,
      actor,
      outcome: "approved",
      previousValue: displayTeamValue(request.previousValue),
      newValue: displayTeamValue(request.proposedValue),
      reason,
    });
    set({
      team:
        request.kind === "role"
          ? state.team.map((item) =>
              item.id === member.id
                ? { ...item, role: request.proposedValue as Role }
                : item,
            )
          : state.team.map((item) =>
              item.id === member.id
                ? { ...item, active: request.proposedValue as boolean }
                : item,
            ),
      teamChangeRequests: state.teamChangeRequests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              status: "approved",
              decidedById: actor?.id ?? actorId(state),
              decidedByName: actor?.name ?? actorName(state),
              decidedAt,
              reason,
            }
          : item,
      ),
      teamAdminEvents: [event, ...state.teamAdminEvents],
      notice: `Approved ${member.name}’s ${request.kind} change.`,
    });
  },
  rejectTeamChangeRequest(requestId, reason) {
    const state = get();
    if (state.role !== "ceo" || !hasActiveActor(state)) {
      set({ notice: "Only the CEO can reject team administration changes." });
      return;
    }
    const request = state.teamChangeRequests.find(
      (item) => item.id === requestId && item.status === "pending",
    );
    const member = request
      ? state.team.find((item) => item.id === request.memberId)
      : undefined;
    if (!request || !member) {
      set({ notice: "This request is no longer pending." });
      return;
    }
    const event = teamEvent({
      request,
      kind: request.kind,
      member,
      actor: currentActor(state),
      outcome: "rejected",
      previousValue: displayTeamValue(request.previousValue),
      newValue: displayTeamValue(request.proposedValue),
      reason,
    });
    set({
      teamChangeRequests: state.teamChangeRequests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              status: "rejected",
              decidedById: actorId(state),
              decidedByName: actorName(state),
              decidedAt: event.decidedAt,
              reason,
            }
          : item,
      ),
      teamAdminEvents: [event, ...state.teamAdminEvents],
      notice: `Rejected ${member.name}’s ${request.kind} change.`,
    });
  },
}));
