import type { RefObject } from "react";
import dynamic from "next/dynamic";
import {
  jobStatusLabels,
  jobStatuses,
  type JobStatus,
  type PrintJob,
  type Role,
  type WorkspaceSection,
} from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Icon } from "./icon";
import { JobList } from "./job-list";
import { RoleOverview } from "./overview";
import { CustomerView } from "./customer-view";
import type { ActivityItem, FilterStatus, TeamMember, WorkflowCounts } from "./types";

const ActivityView = dynamic(() =>
  import("./activity-view").then((module) => module.ActivityView),
);
const TeamAdminView = dynamic(() =>
  import("./team-admin-view").then((module) => module.TeamAdminView),
);

export function WorkspaceContent({
  role,
  person,
  section,
  pageTitle,
  pageDescription,
  visibleJobs,
  allJobs,
  counts,
  activity,
  team,
  search,
  filterStatus,
  onSearchChange,
  onFilterStatusChange,
  onOpenOrder,
  orderButtonRef,
  onMoveJob,
  onTeamRoleChange,
  onToggleTeamMember,
}: {
  role: Role;
  person: string;
  section: WorkspaceSection;
  pageTitle: string;
  pageDescription: string;
  visibleJobs: PrintJob[];
  allJobs: PrintJob[];
  counts: WorkflowCounts;
  activity: ActivityItem[];
  team: TeamMember[];
  search: string;
  filterStatus: FilterStatus;
  onSearchChange: (value: string) => void;
  onFilterStatusChange: (value: FilterStatus) => void;
  onOpenOrder: () => void;
  orderButtonRef: RefObject<HTMLButtonElement | null>;
  onMoveJob: (job: PrintJob, next: JobStatus) => void;
  onTeamRoleChange: (id: string, role: Role) => void;
  onToggleTeamMember: (id: string) => void;
}) {
  const canManageOrders = role === "ceo" || role === "manager";
  const jobHeading =
    section === "overview"
      ? role === "designer"
        ? "Assigned to you"
        : role === "operator"
          ? "Ready and running"
          : "Recent jobs"
      : role === "operator"
        ? "Ready and running"
        : role === "designer"
          ? "Assigned jobs"
          : "All open jobs";

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-5 max-sm:mb-5 max-sm:items-start">
        <div>
          <h1 className="m-0 text-[clamp(25px,2.5vw,32px)] font-medium leading-tight tracking-[-0.055em] text-balance">
            {section === "overview" ? `Good morning, ${person.split(" ")[0]}.` : pageTitle}
          </h1>
          <p className="mt-2 text-sm text-muted max-sm:max-w-[35ch] max-sm:text-xs">{pageDescription}</p>
        </div>
        {canManageOrders && (
          <Button onClick={onOpenOrder} ref={orderButtonRef} type="button" className="shrink-0 max-sm:px-3 max-sm:text-xs">
            <Icon name="plus" size={17} />
            New order
          </Button>
        )}
      </div>

      {section === "settings" && role === "ceo" ? (
        <TeamAdminView
          onRoleChange={onTeamRoleChange}
          onToggleActive={onToggleTeamMember}
          team={team}
        />
      ) : section === "activity" && role === "ceo" ? (
        <ActivityView activity={activity} />
      ) : section === "customers" && canManageOrders ? (
        <CustomerView jobs={allJobs} />
      ) : (
        <>
          {section === "overview" && (
            <RoleOverview
              activity={activity}
              counts={counts}
              jobs={allJobs}
              person={person}
              role={role}
            />
          )}
          <section aria-labelledby="jobs-heading" className="mt-4 overflow-hidden rounded-lg border border-soft bg-surface max-sm:mt-3">
            <div className="flex min-h-21 items-center justify-between gap-5 border-b border-soft px-5 py-4 max-sm:flex-col max-sm:items-start max-sm:gap-3 max-sm:px-4">
              <div>
                <h2 className="m-0 text-base font-semibold tracking-tight" id="jobs-heading">{jobHeading}</h2>
                <p className="mt-1 text-sm text-muted">Review each job&apos;s print specification and handoff state.</p>
              </div>
              <div className="flex items-center gap-2 max-sm:w-full">
                <label className="relative min-w-44 flex-1 max-sm:min-w-0">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" name="search" size={16} />
                  <span className="sr-only">Search jobs</span>
                  <Input
                    className="pl-9"
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search jobs"
                    type="search"
                    value={search}
                  />
                </label>
                <label className="w-40 max-sm:w-auto">
                  <span className="sr-only">Filter by job status</span>
                  <Select
                    className="px-2 text-xs max-sm:max-w-32"
                    onChange={(event) => {
                      const status = event.target.value;
                      if (status === "all") onFilterStatusChange("all");
                      else {
                        const nextStatus = jobStatuses.find((candidate) => candidate === status);
                        if (nextStatus) onFilterStatusChange(nextStatus);
                      }
                    }}
                    value={filterStatus}
                  >
                    <option value="all">All statuses</option>
                    {jobStatuses.map((status) => (
                      <option key={status} value={status}>{jobStatusLabels[status]}</option>
                    ))}
                  </Select>
                </label>
              </div>
            </div>
            <JobList jobs={visibleJobs} onMove={onMoveJob} role={role} />
          </section>
        </>
      )}
    </>
  );
}
