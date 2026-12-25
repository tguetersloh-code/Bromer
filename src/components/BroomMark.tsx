export function BroomMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <rect x="21.5" y="4" width="5" height="18" rx="2.5" fill="#2A2724" />
      <path
        d="M12 24.5c0-1.4 1.1-2.5 2.5-2.5h19c1.4 0 2.5 1.1 2.5 2.5V28H12v-3.5Z"
        fill="#C4842A"
      />
      <path
        d="M11 28h26l-2.2 13.2A3 3 0 0 1 31.84 44H16.16a3 3 0 0 1-2.96-2.8L11 28Z"
        fill="#E2B15A"
      />
      <path d="M16 30.5 15 42M21 30.5 20.4 42M26.5 30.5 26.2 42M32 30.5 32.6 42" stroke="#9A6418" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
