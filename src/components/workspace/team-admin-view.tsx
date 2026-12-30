import { useState } from "react";
import { roleLabels, roles, type Role } from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  TeamAdminEvent,
  TeamChangeRequest,
  TeamMember,
} from "./types";

export function TeamAdminView({
  team,
  currentRole,
  currentMemberId,
  requests,
  auditEvents,
  onRoleChange,
  onToggleActive,
  onApproveRequest,
  onRejectRequest,
}: {
  team: TeamMember[];
  currentRole: Role;
  currentMemberId: string;
  requests: TeamChangeRequest[];
  auditEvents: TeamAdminEvent[];
  onRoleChange: (id: string, role: Role) => void;
  onToggleActive: (id: string) => void;
  onApproveRequest: (requestId: string, reason?: string) => void;
  onRejectRequest: (requestId: string, reason?: string) => void;
}) {
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const visibleRequests =
    currentRole === "ceo"
      ? requests
      : requests.filter((request) => request.requestedById === currentMemberId);
  const pendingRequests = visibleRequests.filter(
    (request) => request.status === "pending",
  );
  const requestsToShow = [
    ...pendingRequests,
    ...visibleRequests
      .filter((request) => request.status !== "pending")
      .slice(0, 5),
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] items-start gap-4 max-[900px]:grid-cols-1">
      <section
        aria-labelledby="team-change-requests-heading"
        className="col-span-full rounded-lg border border-soft bg-surface p-5 max-sm:p-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="m-0 text-base font-semibold" id="team-change-requests-heading">
              {currentRole === "ceo" ? "Team change approvals" : "Your team change requests"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {currentRole === "ceo"
                ? "Manager-submitted role and account changes take effect only after your approval."
                : "You administer the team. Role and account changes remain pending until the CEO decides."}
            </p>
          </div>
          {currentRole === "ceo" && pendingRequests.length > 0 && (
            <span className="shrink-0 rounded-full bg-accent-wash px-3 py-1 text-xs font-semibold text-accent-strong">
              {pendingRequests.length} pending
            </span>
          )}
        </div>
        {visibleRequests.length === 0 ? (
          <p className="mb-0 mt-4 text-sm text-muted">
            {currentRole === "ceo"
              ? "No team changes are waiting for approval."
              : "You have no team changes awaiting approval."}
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {requestsToShow.map((request) => {
              const member = team.find((item) => item.id === request.memberId);
              const currentValue =
                request.kind === "role"
                  ? roleLabels[request.previousValue]
                  : request.previousValue
                    ? "Active"
                    : "Inactive";
              const proposedValue =
                request.kind === "role"
                  ? roleLabels[request.proposedValue]
                  : request.proposedValue
                    ? "Active"
                    : "Inactive";

              return (
                <article
                  className="grid gap-3 rounded-md bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto]"
                  key={request.id}
                >
                  <div className="grid content-start gap-1 text-sm">
                    <strong>{member?.name ?? "Removed team member"}</strong>
                    <span className="text-muted">
                      {request.kind === "role" ? "Role" : "Account status"}: {currentValue} → {proposedValue}
                    </span>
                    <span className="text-xs text-muted">
                      Requested by {request.requestedByName} on{" "}
                      {formatDate(request.requestedAt)}
                      {request.decidedByName && ` Decision ${request.status} by ${request.decidedByName}.`}
                    </span>
                    {request.reason && (
                      <span className="text-xs text-muted">Note: {request.reason}</span>
                    )}
                  </div>
                  {currentRole === "ceo" && request.status === "pending" ? (
                    <div className="flex items-end gap-2 max-sm:flex-wrap">
                      <label className="min-w-44 flex-1 text-xs text-muted">
                        <span className="sr-only">Decision note for {member?.name ?? "request"}</span>
                        <Input
                          onChange={(event) =>
                            setDecisionNotes((notes) => ({
                              ...notes,
                              [request.id]: event.target.value,
                            }))
                          }
                          placeholder="Optional decision note"
                          value={decisionNotes[request.id] ?? ""}
                        />
                      </label>
                      <Button
                        onClick={() =>
                          onApproveRequest(request.id, decisionNotes[request.id])
                        }
                        size="small"
                        type="button"
                      >
                        Approve
                      </Button>
                      <Button
                        onClick={() =>
                          onRejectRequest(request.id, decisionNotes[request.id])
                        }
                        size="small"
                        type="button"
                        variant="outline"
                      >
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <span className="self-center text-xs font-medium capitalize text-muted">
                      {request.status === "pending"
                        ? "Waiting for CEO approval"
                        : request.status}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
        {auditEvents.length > 0 && currentRole === "ceo" && (
          <div className="mt-5">
            <h3 className="m-0 text-sm font-semibold">Recent decisions</h3>
            <ul className="mt-3 grid gap-2 p-0 text-sm">
              {auditEvents.slice(0, 5).map((event) => (
                <li className="list-none text-muted" key={event.id}>
                  <strong className="font-medium text-foreground">{event.decidedByName}</strong>
                  {` ${event.outcome} ${event.memberName}’s ${event.kind} change `}
                  {`(${event.previousValue} → ${event.newValue})`}
                  {event.reason && `: ${event.reason}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <section aria-labelledby="team-heading" className="min-w-0 overflow-hidden rounded-lg border border-soft bg-surface">
        <div className="flex min-h-20 items-center justify-between gap-4 border-b border-soft px-5 py-4">
          <div>
            <h2 className="m-0 text-base font-semibold" id="team-heading">Workspace members</h2>
            <p className="mt-1 text-xs text-muted">Manager changes to roles and accounts require CEO approval.</p>
          </div>
          <span className="shrink-0 text-xs text-muted">{team.length} people</span>
        </div>
        <div className="overflow-x-auto max-sm:overflow-visible">
          <Table className="min-w-150 max-sm:block max-sm:min-w-0">
            <TableHead className="max-sm:hidden">
              <TableRow className="bg-background">
                <TableHeader scope="col">Person</TableHeader>
                <TableHeader scope="col">Role</TableHeader>
                <TableHeader scope="col">Account</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
              {team.map((member) => {
                const pendingRoleChange = requests.some(
                  (request) =>
                    request.memberId === member.id &&
                    request.kind === "role" &&
                    request.status === "pending",
                );
                const pendingActiveChange = requests.some(
                  (request) =>
                    request.memberId === member.id &&
                    request.kind === "active" &&
                    request.status === "pending",
                );

                return (
                  <TableRow
                    className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-3 max-sm:rounded-lg max-sm:border max-sm:border-soft max-sm:p-3"
                    key={member.id}
                  >
                    <TableCell className="min-w-52 max-sm:col-span-2 max-sm:block max-sm:p-0">
                      <div className="flex min-w-0 items-center gap-3">
                        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-wash text-xs font-semibold text-accent-strong">
                          {member.name.split(" ").map((part) => part[0]).join("")}
                        </span>
                        <span className="grid min-w-0 gap-0.5">
                          <strong className="truncate font-semibold">{member.name}</strong>
                          <span className="truncate text-xs text-muted">{member.email}</span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-sm:col-start-1 max-sm:row-start-2 max-sm:p-0">
                      <label className="block">
                        <span className="sr-only">Role for {member.name}</span>
                        <Select
                          className="px-2 text-xs"
                          disabled={currentRole === "manager" && pendingRoleChange}
                          onChange={(event) => {
                            const nextRole = roles.find((item) => item === event.target.value);
                            if (nextRole) onRoleChange(member.id, nextRole);
                          }}
                          value={member.role}
                        >
                          {roles.map((item) => (
                            <option key={item} value={item}>{roleLabels[item]}</option>
                          ))}
                        </Select>
                      </label>
                      {pendingRoleChange && (
                        <span className="mt-1 block text-xs text-muted">
                          Awaiting CEO approval
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0">
                      <Button
                        aria-label={`${member.active ? "Deactivate" : "Activate"} ${member.name}`}
                        className={`w-full justify-start px-2 text-xs ${
                          member.active ? "text-success" : "text-muted"
                        }`}
                        disabled={currentRole === "manager" && pendingActiveChange}
                        onClick={() => onToggleActive(member.id)}
                        type="button"
                        variant="quiet"
                      >
                        <span aria-hidden="true" className={`size-2 rounded-full ${member.active ? "bg-success" : "bg-slate-400"}`} />
                        {member.active ? "Active" : "Inactive"}
                      </Button>
                      {pendingActiveChange && (
                        <span className="mt-1 block text-xs text-muted">
                          Awaiting CEO approval
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      <section aria-labelledby="catalog-heading" className="min-w-0 overflow-hidden rounded-lg border border-soft bg-surface">
        <div className="min-h-20 border-b border-soft px-5 py-4">
          <h2 className="m-0 text-base font-semibold" id="catalog-heading">Print catalog</h2>
          <p className="mt-1 text-xs text-muted">Products available to managers when entering an order.</p>
        </div>
        <div className="grid divide-y divide-soft px-5">
          <div className="grid gap-1 py-4">
            <strong className="text-sm">Flyers</strong><span className="text-xs text-muted">Custom sizes and paper stocks</span>
          </div>
          <div className="grid gap-1 py-4">
            <strong className="text-sm">Stickers</strong><span className="text-xs text-muted">Custom sizes and vinyl finishes</span>
          </div>
          <div className="grid gap-1 py-4">
            <strong className="text-sm">Banners</strong><span className="text-xs text-muted">Custom dimensions and banner materials</span>
          </div>
        </div>
        <p className="m-0 px-5 pb-5 text-xs leading-relaxed text-muted">
          Pricing is entered per order in this preview. Configure a rate card before using live orders.
        </p>
      </section>
    </div>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
