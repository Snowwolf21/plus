import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Icon } from "../icon";
import { LineTotal } from "./line-total";
import { OrderFields } from "./order-fields";

export function OrderDialog() {
  const isSaving = useWorkspaceStore((state) => state.isSaving);
  const createOrder = useWorkspaceStore((state) => state.createOrder);
  const close = useWorkspaceStore((state) => state.closeOrderForm);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void createOrder(new FormData(event.currentTarget));
  }

  return (
    <Dialog labelledBy="order-dialog-title" onClose={() => { if (!isSaving) close(); }}>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="m-0 text-xl font-semibold tracking-tight" id="order-dialog-title">Create an order</h2>
          <p className="mt-1 text-sm text-muted">Add the print details and route the task to a designer.</p>
        </div>
        <Button aria-label="Close order form" disabled={isSaving} onClick={close} size="icon" type="button" variant="quiet">
          <Icon name="close" />
        </Button>
      </header>
      <form className="grid gap-5" noValidate onSubmit={submit}>
        <OrderFields />
        <LineTotal />
        <footer className="flex justify-end gap-3">
          <Button disabled={isSaving} onClick={close} type="button" variant="quiet">Cancel</Button>
          <Button className="min-w-40" disabled={isSaving} type="submit">
            {isSaving ? "Creating order…" : <>Create order <Icon name="arrow" size={16} /></>}
          </Button>
        </footer>
      </form>
    </Dialog>
  );
}
