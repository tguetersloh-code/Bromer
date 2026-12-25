import type { ModeId } from "@/lib/modes";

export function ModeGlyph({
  mode,
  className = "h-7 w-7",
}: {
  mode: ModeId;
  className?: string;
}) {
  if (mode === "full-send") {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M6 18 16 6l10 12h-6v8h-8v-8H6Z" fill="currentColor" />
      </svg>
    );
  }
  if (mode === "landit") {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="3" />
        <circle cx="16" cy="16" r="3.5" fill="currentColor" />
      </svg>
    );
  }
  if (mode === "lowkey") {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M20.5 7.5A9.5 9.5 0 1 0 25 22.2 8 8 0 0 1 20.5 7.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 4c2 5-2 7 1 11 2-2 5-2 6 1 2 5-2 12-7 12S7 22 9 16c1-3 4-4 5-7 1 2 1 4 2 5 0-4 0-7 0-10Z"
        fill="currentColor"
      />
    </svg>
  );
}
