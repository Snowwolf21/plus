import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import { canManageOrders, type TeamMember } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Icon } from "./icon";
import { getPageCopy } from "./page-copy";
import { useVisibleJobs } from "./use-visible-jobs";

export function PageHeading({
  me,
  orderButtonRef,
}: {
  me: TeamMember;
  orderButtonRef: RefObject<HTMLButtonElement | null>;
}) {
  const section = useWorkspaceStore((state) => state.section);
  const openOrderForm = useWorkspaceStore((state) => state.openOrderForm);
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  const { title, description } = getPageCopy(section, me, useVisibleJobs(me).length);

  return (
    <div className="mb-6 flex items-end justify-between gap-5 max-sm:mb-5 max-sm:items-start">
      <div>
        <h1 className="m-0 text-[clamp(25px,2.5vw,32px)] font-medium leading-tight tracking-[-0.055em] text-balance">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted max-sm:max-w-[35ch] max-sm:text-xs">{description}</p>
      </div>
      {canManageOrders(me.role) && (
        <Button disabled={isSaving} onClick={openOrderForm} ref={orderButtonRef} type="button" className="shrink-0 max-sm:px-3 max-sm:text-xs">
          <Icon name="plus" size={17} />
          New order
        </Button>
      )}
    </div>
  );
}
