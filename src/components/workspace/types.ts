import type { demoTeam } from "@/lib/demo-data";
import type { JobStatus, WorkspaceSection } from "@/lib/production";
import type { IconName } from "./icon";

export type ActivityItem = {
  id: string;
  name: string;
  message: string;
  time: string;
};

export type TeamMember = (typeof demoTeam)[number];
export type FilterStatus = "all" | JobStatus;
export type NavigationItem = {
  id: WorkspaceSection;
  label: string;
  icon: IconName;
};

export type FieldErrors = Partial<
  Record<
    | "customer"
    | "customerEmail"
    | "customerPhone"
    | "product"
    | "width"
    | "height"
    | "unit"
    | "material"
    | "quantity"
    | "unitPrice"
    | "dueDate"
    | "designer",
    string
  >
>;

export type WorkflowCounts = {
  active: number;
  awaitingDesign: number;
  designing: number;
  needsClarification: number;
  readyToPrint: number;
  printing: number;
  complete: number;
};

