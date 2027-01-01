import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

/** A modal that closes on Escape or an outside click and keeps focus inside. */
export function Dialog({
  labelledBy,
  onClose,
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) {
      const first = dialog.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      (first ?? dialog).focus();
    }
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-foreground/45 p-6 max-sm:items-end max-sm:p-0"
      onKeyDown={(event) => handleKeyDown(event, onClose)}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby={labelledBy}
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-180 overflow-y-auto rounded-xl bg-surface p-7 shadow-2xl max-sm:max-h-[92vh] max-sm:rounded-b-none max-sm:rounded-t-2xl max-sm:px-4 max-sm:py-5"
        role="dialog"
        ref={dialogRef}
        tabIndex={-1}
      >
        {children}
      </section>
    </div>
  );
}

function handleKeyDown(event: KeyboardEvent<HTMLDivElement>, onClose: () => void) {
  if (event.key === "Escape") {
    onClose();
    return;
  }

  if (event.key !== "Tab") return;

  const focusable = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    ),
  );
  const first = focusable[0];
  const last = focusable.at(-1);

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}
