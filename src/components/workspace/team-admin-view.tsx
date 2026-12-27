import { roleLabels, roles, type Role } from "@/lib/production";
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
    <div className="admin-layout">
      <section className="admin-panel" aria-labelledby="team-heading">
        <div className="admin-panel-heading">
          <div>
            <h2 id="team-heading">Workspace members</h2>
            <p>Assign a role and control demo account status.</p>
          </div>
          <span className="member-count">{team.length} people</span>
        </div>
        <div className="team-table">
          <div className="team-table-head">
            <span>Person</span><span>Role</span><span>Account</span>
          </div>
          {team.map((member) => (
            <div className="team-row" key={member.id}>
              <div className="team-person">
                <span aria-hidden="true" className="user-avatar">
                  {member.name.split(" ").map((part) => part[0]).join("")}
                </span>
                <span>
                  <strong>{member.name}</strong>
                  <small>{member.email}</small>
                </span>
              </div>
              <label className="team-role">
                <span className="sr-only">Role for {member.name}</span>
                <select
                  onChange={(event) => {
                    const nextRole = roles.find((item) => item === event.target.value);
                    if (nextRole) onRoleChange(member.id, nextRole);
                  }}
                  value={member.role}
                >
                  {roles.map((item) => (
                    <option key={item} value={item}>{roleLabels[item]}</option>
                  ))}
                </select>
              </label>
              <button
                aria-label={`${member.active ? "Deactivate" : "Activate"} ${member.name}`}
                className={`account-toggle${member.active ? "" : " account-toggle--inactive"}`}
                onClick={() => onToggleActive(member.id)}
                type="button"
              >
                <span aria-hidden="true" />
                {member.active ? "Active" : "Inactive"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel" aria-labelledby="catalog-heading">
        <div className="admin-panel-heading">
          <div>
            <h2 id="catalog-heading">Print catalog</h2>
            <p>Products available to managers when entering an order.</p>
          </div>
        </div>
        <div className="catalog-list">
          <div><strong>Flyers</strong><span>Custom sizes and paper stocks</span></div>
          <div><strong>Stickers</strong><span>Custom sizes and vinyl finishes</span></div>
          <div><strong>Banners</strong><span>Custom dimensions and banner materials</span></div>
        </div>
        <p className="admin-footnote">
          Pricing is entered per order in this preview. Configure a rate card before using live orders.
        </p>
      </section>
    </div>
  );
}
