import { roleLabels, roles, type Role } from "@/lib/production";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TeamMember } from "./types";

export function TeamAdminView({
  team,
  onRoleChange,
  onToggleActive,
}: {
  team: TeamMember[];
  onRoleChange: (id: string, role: Role) => void;
  onToggleActive: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] items-start gap-4 max-[900px]:grid-cols-1">
      <section aria-labelledby="team-heading" className="min-w-0 overflow-hidden rounded-lg border border-soft bg-surface">
        <div className="flex min-h-20 items-center justify-between gap-4 border-b border-soft px-5 py-4">
          <div>
            <h2 className="m-0 text-base font-semibold" id="team-heading">Workspace members</h2>
            <p className="mt-1 text-xs text-muted">Assign a role and control demo account status.</p>
          </div>
          <span className="shrink-0 text-xs text-muted">{team.length} people</span>
        </div>
        <div className="overflow-x-auto max-sm:overflow-visible">
          <Table className="min-w-[600px] max-sm:block max-sm:min-w-0">
            <TableHead className="max-sm:hidden">
              <TableRow className="bg-background">
                <TableHeader scope="col">Person</TableHeader>
                <TableHeader scope="col">Role</TableHeader>
                <TableHeader scope="col">Account</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody className="max-sm:grid max-sm:gap-3 max-sm:p-3">
              {team.map((member) => (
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
                  </TableCell>
                  <TableCell className="max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0">
                    <Button
                      aria-label={`${member.active ? "Deactivate" : "Activate"} ${member.name}`}
                      className={`w-full justify-start px-2 text-xs ${
                        member.active ? "text-success" : "text-muted"
                      }`}
                      onClick={() => onToggleActive(member.id)}
                      type="button"
                      variant="quiet"
                    >
                      <span aria-hidden="true" className={`size-2 rounded-full ${member.active ? "bg-success" : "bg-slate-400"}`} />
                      {member.active ? "Active" : "Inactive"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
