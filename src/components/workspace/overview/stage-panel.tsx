import { Panel, PanelHeading } from "@/components/ui/panel";
import type { WorkflowCounts } from "@/lib/types";

const stages: { name: string; count: keyof WorkflowCounts; color: string }[] = [
  { name: "Awaiting design", count: "awaitingDesign", color: "bg-line" },
  { name: "In design", count: "designing", color: "bg-accent" },
  { name: "Needs clarification", count: "needsClarification", color: "bg-danger" },
  { name: "Ready for print", count: "readyToPrint", color: "bg-success" },
  { name: "Printing", count: "printing", color: "bg-accent-strong" },
];

export function StagePanel({ counts }: { counts: WorkflowCounts }) {
  return (
    <Panel aria-labelledby="work-by-stage-heading" className="min-h-66 max-sm:min-h-0" padded>
      <PanelHeading
        description="Current open production jobs"
        id="work-by-stage-heading"
        tight
        title="Work by stage"
      />
      <div className="mt-5 grid gap-4 max-sm:gap-3">
        {stages.map((stage) => (
          <div className="grid grid-cols-[8px_1fr_auto] items-center gap-3 text-sm text-muted" key={stage.name}>
            <span aria-hidden="true" className={`size-2 rounded-full ${stage.color}`} />
            <span>{stage.name}</span>
            <strong className="font-semibold tabular-nums text-foreground">{counts[stage.count]}</strong>
          </div>
        ))}
      </div>
    </Panel>
  );
}
