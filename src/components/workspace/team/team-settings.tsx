import type { TeamMember } from "@/lib/production";
import { ChangeRequests } from "./change-requests";
import { MemberTable } from "./member-table";
import { PrintCatalog } from "./print-catalog";
import { SignupQueue } from "./signup-queue";

/** The Team & settings screen. */
export function TeamSettings({ me }: { me: TeamMember }) {
  return (
    <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] items-start gap-4 max-[900px]:grid-cols-1">
      {me.role === "ceo" && <SignupQueue />}
      {me.role === "ceo" && <ChangeRequests />}
      <MemberTable me={me} />
      <PrintCatalog />
    </div>
  );
}
