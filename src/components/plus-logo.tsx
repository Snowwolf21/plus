type PlusLogoProps = {
  compact?: boolean;
  inverse?: boolean;
};

export function PlusLogo({ compact = false, inverse = false }: PlusLogoProps) {
  return (
    <span
      className={`plus-logo${compact ? " plus-logo--compact" : ""}${inverse ? " plus-logo--inverse" : ""}`}
    >
      <svg
        aria-hidden="true"
        className="plus-logo__mark"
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
      <span className="plus-logo__word">Plus</span>
      {!compact && <span className="plus-logo__descriptor">Print operations</span>}
    </span>
  );
}
