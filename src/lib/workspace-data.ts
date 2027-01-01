import { z } from "zod";
import { fetchAllPages } from "./pagination";
import type { PrintJob, TeamMember } from "./production";
import {
  activityRow,
  assignmentLockRow,
  jobEventRow,
  jobRow,
  memberRow,
  pendingSignupRow,
  teamAdminEventRow,
  teamRequestRow,
} from "./row-schemas";
import { getSupabase } from "./supabase";
import type {
  ActivityItem,
  JobWorkEvent,
  PendingSignup,
  TeamAdminEvent,
  TeamChangeRequest,
} from "./types";

// Matches the largest page Supabase returns by default.
const PAGE_SIZE = 1000;

export type WorkspaceData = {
  me: TeamMember;
  team: TeamMember[];
  jobs: PrintJob[];
  activity: ActivityItem[];
  jobEvents: JobWorkEvent[];
  assignmentLocks: z.output<typeof assignmentLockRow>[];
  teamChangeRequests: TeamChangeRequest[];
  teamAdminEvents: TeamAdminEvent[];
  pendingSignups: PendingSignup[];
  designQueueSize: number;
};

/** Throws on a database error, or when the data is not the expected shape. */
function read<Schema extends z.ZodType>(
  schema: Schema,
  { data, error }: { data: unknown; error: unknown },
): z.output<Schema> {
  if (error) throw error;
  return schema.parse(data);
}

// Totals on the dashboard need every job, so read all pages.
async function fetchJobs() {
  return fetchAllPages(
    async (from, to) => read(
      z.array(jobRow),
      await getSupabase()
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false })
        .order("task_id")
        .range(from, to),
    ),
    PAGE_SIZE,
  );
}

/** "pending" has not been approved yet; "inactive" was approved and later turned off. */
export async function fetchWorkspace(
  userId: string,
): Promise<WorkspaceData | "pending" | "inactive"> {
  const db = getSupabase();
  const me = read(
    memberRow.nullable(),
    await db.from("profiles").select("*").eq("id", userId).maybeSingle(),
  );
  if (!me) return "pending";
  if (!me.active) return "inactive";

  const [team, jobs, activity, jobEvents, assignmentLocks, pendingRequests, recentRequests, decisions, signups, designQueueSize] =
    await Promise.all([
      db.from("profiles").select("*").order("name"),
      fetchJobs(),
      db.from("activity").select("*").order("created_at", { ascending: false }).limit(50),
      db.from("job_events").select("*").order("created_at", { ascending: false }).limit(500),
      me.role === "manager"
        ? fetchAllPages(async (from, to) => read(
          z.array(assignmentLockRow),
          await db.rpc("assignment_locks").order("job_id").order("assignment").range(from, to),
        ), PAGE_SIZE)
        : Promise.resolve([]),
      fetchAllPages(async (from, to) => read(
        z.array(teamRequestRow),
        await db.from("team_change_requests").select("*").eq("status", "pending")
          .order("requested_at").order("id").range(from, to),
      ), PAGE_SIZE),
      db.from("team_change_requests").select("*").neq("status", "pending")
        .order("requested_at", { ascending: false }).order("id").limit(5),
      db.from("team_admin_events").select("*").order("decided_at", { ascending: false }).limit(20),
      fetchAllPages(async (from, to) => read(
        z.array(pendingSignupRow),
        await db.rpc("pending_signups").order("requested_at").order("id").range(from, to),
      ), PAGE_SIZE),
      db.rpc("design_queue_size"),
    ]);

  return {
    me,
    jobs,
    team: read(z.array(memberRow), team),
    activity: read(z.array(activityRow), activity),
    jobEvents: read(z.array(jobEventRow), jobEvents),
    assignmentLocks,
    teamChangeRequests: [...pendingRequests, ...read(z.array(teamRequestRow), recentRequests)],
    teamAdminEvents: read(z.array(teamAdminEventRow), decisions),
    pendingSignups: signups,
    designQueueSize: read(z.number().int(), designQueueSize),
  };
}
