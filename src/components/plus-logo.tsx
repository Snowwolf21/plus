type PlusLogoProps = {
  compact?: boolean;
  inverse?: boolean;
  markOnly?: boolean;
  hideDescriptorOnMobile?: boolean;
};

export function PlusLogo({
  compact = false,
  inverse = false,
  markOnly = false,
  hideDescriptorOnMobile = false,
}: PlusLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${inverse ? "text-white" : "text-foreground"}`}>
      <svg
        aria-hidden="true"
        className={`shrink-0 text-accent ${compact ? "size-8" : "size-7"}`}
        fill="none"
        viewBox="0 0 40 40"
      >
        <rect width="40" height="40" rx="12" fill="currentColor" />
        <path
          d="M20 9v22M9 20h22"
          stroke="var(--logo-mark)"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle cx="30" cy="10" r="3" fill="var(--logo-dot)" />
      </svg>
      {!markOnly && (
        <span className={`font-semibold leading-none tracking-[-0.055em] ${compact ? "text-[19px]" : "text-[21px]"}`}>
          Plus
        </span>
      )}
      {!compact && !markOnly && (
        <span className={`ml-0.5 border-l border-soft pl-3 text-xs leading-tight ${inverse ? "text-logo-inverse-muted" : "text-muted"} ${hideDescriptorOnMobile ? "max-sm:hidden" : ""}`}>
          Print operations
        </span>
      )}
    </span>
  );
}
