import type { RefObject } from "react";
import dynamic from "next/dynamic";
import { jobStatusLabels, jobStatuses, type JobStatus, type PrintJob, type Role, type WorkspaceSection } from "@/lib/production";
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
      <div className="page-heading">
        <div>
          <h1>{section === "overview" ? `Good morning, ${person.split(" ")[0]}.` : pageTitle}</h1>
          <p>{pageDescription}</p>
        </div>
        {canManageOrders && (
          <button
            className="button button--primary"
            onClick={onOpenOrder}
            ref={orderButtonRef}
            type="button"
          >
            <Icon name="plus" size={17} />
            New order
          </button>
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
          <section aria-labelledby="jobs-heading" className="jobs-panel">
            <div className="jobs-panel-heading">
              <div>
                <h2 id="jobs-heading">{jobHeading}</h2>
                <p>Review each job&apos;s print specification and handoff state.</p>
              </div>
              <div className="job-tools">
                <label className="search-field">
                  <Icon name="search" size={16} />
                  <span className="sr-only">Search jobs</span>
                  <input
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search jobs"
                    type="search"
                    value={search}
                  />
                </label>
                <label className="filter-select">
                  <span className="sr-only">Filter by job status</span>
                  <select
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
                  </select>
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
