import { create } from "zustand";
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
import {
  defaultSectionForRole,
  nextReference,
  roleNames,
} from "@/components/workspace/config";
import type { ActivityItem, FieldErrors, FilterStatus, TeamMember } from "@/components/workspace/types";

type WorkspaceStore = {
  role: Role;
  selectedDesigner: string;
  section: WorkspaceSection;
  jobs: PrintJob[];
  activity: ActivityItem[];
  team: TeamMember[];
  isOrderFormOpen: boolean;
  formErrors: FieldErrors;
  orderQuantity: string;
  orderUnitPrice: string;
  search: string;
  filterStatus: FilterStatus;
  notice: string;
  previewRole: (value: string) => void;
  selectDesigner: (designer: string) => void;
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
  updateTeamRole: (id: string, role: Role) => void;
  toggleTeamMember: (id: string) => void;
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
  "designer",
];

function isFieldErrorKey(value: unknown): value is keyof FieldErrors {
  return typeof value === "string" && fieldErrorKeys.includes(value);
}

function personFor(role: Role, selectedDesigner: string): string {
  return role === "designer" ? selectedDesigner : roleNames[role];
}

function activityFor(name: string, message: string): ActivityItem {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  return {
    id: `activity-${now.getTime()}`,
    name,
    message,
    time: `Today at ${time}`,
  };
}

function canAccessSection(role: Role, section: WorkspaceSection): boolean {
  if (section === "overview" || section === "production") return true;
  if (section === "orders" || section === "customers") {
    return role === "ceo" || role === "manager";
  }
  return role === "ceo";
}

export const useWorkspaceStore = create<WorkspaceStore>()((set, get) => ({
  role: "manager",
  selectedDesigner: designers[0],
  section: "overview",
  jobs: demoJobs,
  activity: demoActivity,
  team: demoTeam,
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
      filterStatus: "all",
      search: "",
      notice: `Previewing the ${roleLabels[role].toLowerCase()} workspace.`,
    });
  },
  selectDesigner(selectedDesigner) {
    set({ selectedDesigner });
  },
  selectSection(section) {
    if (!canAccessSection(get().role, section)) return;
    set({ section, filterStatus: "all", search: "" });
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
        if (isFieldErrorKey(field) && !(field in errors)) {
          errors[field] = issue.message;
        }
      }
      set({ formErrors: errors });
      return false;
    }

    const state = get();
    const order = parsed.data;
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
      designer: order.designer,
      status: "awaiting_design",
    };

    set((current) => ({
      jobs: [newJob, ...current.jobs],
      activity: [activityFor(personFor(current.role, current.selectedDesigner), `created an order for ${newJob.customer}`), ...current.activity],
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
    if (!canTransition(state.role, job.status, next)) {
      set({ notice: "This role cannot make that change." });
      return;
    }

    set((current) => ({
      jobs: current.jobs.map((item) =>
        item.taskId === job.taskId ? { ...item, status: next } : item,
      ),
      activity: [
        activityFor(
          personFor(current.role, current.selectedDesigner),
          `${next === "complete" ? "completed printing for" : `moved ${job.taskId} to ${jobStatusLabels[next].toLowerCase()} for`} ${job.customer}`,
        ),
        ...current.activity,
      ],
      notice: `${job.taskId} moved to ${jobStatusLabels[next].toLowerCase()}.`,
    }));
  },
  updateTeamRole(id, role) {
    set((state) => ({
      team: state.team.map((member) =>
        member.id === id ? { ...member, role } : member,
      ),
      notice: "Demo team role updated. This does not change real access.",
    }));
  },
  toggleTeamMember(id) {
    set((state) => ({
      team: state.team.map((member) =>
        member.id === id ? { ...member, active: !member.active } : member,
      ),
      notice: "Demo team status updated. This does not change real access.",
    }));
  },
}));
