import { roleLabels, type TeamMember } from "./production.ts";

/**
 * The message for a manager when people have joined the team since they last looked,
 * or an empty string. Only the CEO's approval adds someone.
 */
export function approvalNotice(knownIds: string[], team: TeamMember[]): string {
  const known = new Set(knownIds);
  const joined = team.filter((member) => !known.has(member.id));
  if (joined.length === 0) return "";
  const names = joined.map((member) => `${member.name} as ${roleLabels[member.role]}`);
  return `The CEO approved ${new Intl.ListFormat("en-US").format(names)}.`;
}
