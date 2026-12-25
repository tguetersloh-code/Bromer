export function BromerMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#1D4ED8" stroke="#111318" strokeWidth="3" />
      <path
        d="M10 16.5c0-2.5 2-4.5 4.5-4.5H28c2.5 0 4.5 2 4.5 4.5v8c0 2.5-2 4.5-4.5 4.5h-8.2L14 34.2V29H14.5C12 29 10 27 10 24.5v-8Z"
        fill="#FFFFFF"
      />
      <path
        d="M20 22.5c0-2.2 1.8-4 4-4H36c2.2 0 4 1.8 4 4v6.2c0 2.2-1.8 4-4 4h-5.4L26 36.4V32.7H24c-2.2 0-4-1.8-4-4v-6.2Z"
        fill="#F97316"
      />
    </svg>
  );
}
