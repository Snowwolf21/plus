import type { Role } from "@/lib/production";
import { Icon, type IconName } from "../icon";

type Note = { title: string; text: string; icon: IconName; boxClass: string; iconClass: string };

const notes: Partial<Record<Role, Note>> = {
  designer: {
    title: "Next handoff",
    text: "Mark a design ready when its artwork is prepared. It will appear in the operator's print queue.",
    icon: "arrow",
    boxClass: "bg-background",
    iconClass: "border-soft text-accent",
  },
  operator: {
    title: "Print-ready work",
    text: "Only approved jobs appear in this queue. Start a run, then mark it complete when production is finished.",
    icon: "check",
    boxClass: "bg-accent-wash text-accent-strong",
    iconClass: "border-accent/30",
  },
};

/** A short explanation of the handoff, for the roles that move jobs. */
export function RoleNote({ role }: { role: Role }) {
  const note = notes[role];
  if (!note) return null;

  return (
    <div className={`mt-4 flex items-start gap-3 rounded-lg p-4 text-sm ${note.boxClass}`}>
      <span className={`grid size-9 shrink-0 place-items-center rounded-full border ${note.iconClass}`}>
        <Icon name={note.icon} />
      </span>
      <p className="m-0">
        <strong className="block">{note.title}</strong>
        {note.text}
      </p>
    </div>
  );
}
