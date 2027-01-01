import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { WorkspaceSection } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { sectionLabels } from "./section-labels";

export function WorkspaceHeader({
  name,
  section,
  onSignOut,
}: {
  name: string;
  section: WorkspaceSection;
  onSignOut: () => void;
}) {
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  return (
    <header className="sticky top-0 z-10 flex h-17 items-center justify-between border-b border-soft bg-background/95 px-[clamp(22px,4vw,56px)] backdrop-blur max-sm:h-15 max-sm:px-4">
      <div className="hidden max-sm:block">
        <Link aria-label="Plus home" href="/"><PlusLogo compact /></Link>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted max-sm:hidden">
        <span>Workspace</span><span aria-hidden="true">/</span>
        <strong className="font-medium text-foreground">{sectionLabels[section]}</strong>
      </div>
      <div className="flex items-center gap-3 max-sm:gap-2">
        {isSaving && <span className="text-sm text-muted" role="status">Saving…</span>}
        <Avatar className="text-xs" name={name} title={name} />
        <Button disabled={isSaving} onClick={onSignOut} size="small" type="button" variant="outline">Sign out</Button>
      </div>
    </header>
  );
}
