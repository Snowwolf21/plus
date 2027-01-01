import { create } from "zustand";
import { searchSchema } from "@/lib/action-schemas";
import { orderInputSchema, type JobStatus, type PrintJob, type Role, type WorkspaceSection } from "@/lib/production";
import { getSupabase } from "@/lib/supabase";
import { approvalNotice } from "@/lib/approval-notice";
import { saveNotice } from "@/lib/save-notice";
import { fetchWorkspace, type WorkspaceData } from "@/lib/workspace-data";
import { canAccessSection, defaultSectionForRole } from "@/lib/access";
import type { ActionResult, FieldErrors, FilterStatus } from "@/lib/types";
import {
  approveSignupAction,
  assignJobAction,
  changeMemberAction,
  createOrderAction,
  decideRequestAction,
  moveJobAction,
  rejectSignupAction,
} from "@/server/workspace-actions";

type WorkspaceStore = Omit<WorkspaceData, "me"> & {
  status: "loading" | "signed_out" | "pending" | "inactive" | "ready" | "error";
  me: WorkspaceData["me"] | null;
  section: WorkspaceSection;
  selectedWorkloadMemberId: string | null;
  isOrderFormOpen: boolean;
  isSaving: boolean;
  formErrors: FieldErrors;
  orderQuantity: string;
  orderUnitPrice: string;
  search: string;
  filterStatus: FilterStatus;
  notice: string;
  /** News that arrives on its own: an approval, not the result of an action. */
  approvalMessage: string;
  clearApprovalMessage: () => void;
  checkForNewStaff: () => Promise<void>;
  load: () => Promise<boolean>;
  signOut: () => Promise<void>;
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
  createOrder: (formData: FormData) => Promise<void>;
  moveJob: (job: PrintJob, next: JobStatus) => Promise<void>;
  assignJobMember: (
    jobId: string,
    kind: "designer" | "operator",
    memberId: string | null,
  ) => Promise<void>;
  updateTeamRole: (id: string, role: Role) => Promise<void>;
  toggleTeamMember: (id: string) => Promise<void>;
  approveTeamChangeRequest: (requestId: string, reason?: string) => Promise<void>;
  rejectTeamChangeRequest: (requestId: string, reason?: string) => Promise<void>;
  approveSignup: (userId: string, role: Role) => Promise<void>;
  rejectSignup: (userId: string) => Promise<void>;
};

const signedOutState = {
  me: null,
  team: [],
  jobs: [],
  activity: [],
  jobEvents: [],
  assignmentLocks: [],
  teamChangeRequests: [],
  teamAdminEvents: [],
  pendingSignups: [],
  designQueueSize: 0,
  section: "overview" as WorkspaceSection,
  selectedWorkloadMemberId: null,
  isOrderFormOpen: false,
  isSaving: false,
  formErrors: {},
  orderQuantity: "",
  orderUnitPrice: "",
  search: "",
  filterStatus: "all" as FilterStatus,
  notice: "",
  approvalMessage: "",
};

let latestLoad = 0;

/** What to announce after loading: an activated account, or staff a manager has not seen. */
function approvalNews(previousStatus: string, { me, team }: WorkspaceData): string {
  let news = previousStatus === "pending" ? "Your account is activated. Welcome to the team." : "";
  if (me.role !== "manager") return news;
  // Remembered in this browser, so approvals made while signed out are announced too.
  const key = `plus-known-team:${me.id}`;
  try {
    const known: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(known)) news ||= approvalNotice(known, team);
    localStorage.setItem(key, JSON.stringify(team.map((member) => member.id)));
  } catch (error) {
    // Blocked or damaged storage only costs the notification.
    console.error(error);
  }
  return news;
}

export const useWorkspaceStore = create<WorkspaceStore>()((set, get) => {
  /** Runs one Server Action at a time, then reloads. */
  async function save(action: (accessToken: string) => Promise<ActionResult>): Promise<boolean> {
    if (get().isSaving) {
      set({ notice: "Another change is saving. Please wait." });
      return false;
    }
    set({ isSaving: true, notice: "" });
    let result: ActionResult;
    try {
      const { data } = await getSupabase().auth.getSession();
      result = data.session
        ? await action(data.session.access_token)
        : { ok: false, message: "Your session ended. Sign in again." };
    } catch (error) {
      // The server could not be reached. Without this the app would stay on "saving".
      console.error(error);
      result = { ok: false, message: "Could not save. Check your connection and try again." };
    }
    // Reload after failures too: the usual cause is that someone else changed the data.
    const refreshed = await get().load();
    // Say so only once the screen is current and ready for the next action.
    set({
      isSaving: false,
      notice: saveNotice(result.message, refreshed),
      ...(!result.ok && result.fieldErrors ? { formErrors: result.fieldErrors } : {}),
    });
    return result.ok;
  }

  return {
    ...signedOutState,
    status: "loading",
    async load() {
      const request = ++latestLoad;
      // Someone may have signed in since; do not act on the old session's status.
      if (get().status === "signed_out") set({ status: "loading" });
      try {
        const { data } = await getSupabase().auth.getSession();
        const workspace = data.session
          ? await fetchWorkspace(data.session.user.id)
          : "signed_out";
        if (request !== latestLoad) return false;
        if (typeof workspace === "string") {
          if (workspace === "pending") {
            // A rejected sign-up is deleted, but its token stays valid for a while.
            const { error } = await getSupabase().auth.getUser();
            if (error?.code === "user_not_found" || error?.name === "AuthSessionMissingError") {
              await get().signOut();
              return true;
            }
          }
          set({ ...signedOutState, status: workspace });
          return true;
        }
        const news = approvalNews(get().status, workspace);
        set((state) => ({
          ...workspace,
          status: "ready",
          approvalMessage: news || state.approvalMessage,
          section:
            state.status === "ready" && canAccessSection(workspace.me.role, state.section)
              ? state.section
              : defaultSectionForRole(workspace.me.role),
        }));
        return true;
      } catch (error) {
        if (request !== latestLoad) return false;
        console.error(error);
        if (get().status === "ready") {
          set({ notice: "Could not refresh. Check your connection." });
        } else {
          set({ status: "error" });
        }
        return false;
      }
    },
    async signOut() {
      // Ignore refreshes that overlap sign-out; their requests lose the session midway.
      latestLoad += 1;
      await getSupabase().auth.signOut({ scope: "local" });
      latestLoad += 1;
      set({ ...signedOutState, status: "signed_out" });
    },
    selectWorkloadMember(selectedWorkloadMemberId) {
      set({ selectedWorkloadMemberId });
    },
    selectSection(section) {
      const { me } = get();
      if (!me || !canAccessSection(me.role, section)) return;
      set({
        section,
        filterStatus: "all",
        search: "",
        selectedWorkloadMemberId: null,
      });
    },
    setSearch(search) {
      if (searchSchema.safeParse(search).success) set({ search });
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
        notice: "",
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
    clearApprovalMessage() {
      set({ approvalMessage: "" });
    },
    async checkForNewStaff() {
      if (get().isSaving) return;
      // Only the ids, so checking often stays cheap. A failure is retried next time.
      const { data } = await getSupabase().from("profiles").select("id");
      const known = new Set(get().team.map((member) => member.id));
      if (!get().isSaving && data?.some((row) => !known.has(row.id))) await get().load();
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
    async createOrder(formData) {
      const input = Object.fromEntries(formData);
      // Checked here for instant field errors, and again by the server.
      const parsed = orderInputSchema.safeParse(input);
      if (!parsed.success) {
        const errors: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as keyof FieldErrors;
          errors[field] ??= issue.message;
        }
        set({ formErrors: errors });
        return;
      }

      set({ formErrors: {} });
      const created = await save((token) => createOrderAction(token, input));
      if (created) {
        set({
          isOrderFormOpen: false,
          orderQuantity: "",
          orderUnitPrice: "",
          section: "orders",
          filterStatus: "all",
          search: "",
        });
      }
    },
    async moveJob(job, next) {
      await save((token) => moveJobAction(token, { taskId: job.taskId, next }));
    },
    async assignJobMember(jobId, kind, memberId) {
      await save((token) => assignJobAction(token, { taskId: jobId, kind, memberId }));
    },
    async updateTeamRole(id, role) {
      await save((token) => changeMemberAction(token, { memberId: id, kind: "role", value: role }));
    },
    async toggleTeamMember(id) {
      const member = get().team.find((item) => item.id === id);
      if (!member) return;
      await save((token) =>
        changeMemberAction(token, { memberId: id, kind: "active", value: !member.active }),
      );
    },
    async approveSignup(userId, role) {
      await save((token) => approveSignupAction(token, { userId, role }));
    },
    async rejectSignup(userId) {
      await save((token) => rejectSignupAction(token, { userId }));
    },
    async approveTeamChangeRequest(requestId, reason) {
      await save((token) => decideRequestAction(token, { requestId, approve: true, reason }));
    },
    async rejectTeamChangeRequest(requestId, reason) {
      await save((token) => decideRequestAction(token, { requestId, approve: false, reason }));
    },
  };
});
