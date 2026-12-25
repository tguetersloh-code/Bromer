"use client";

type RewardedAdOverlayProps = {
  open: boolean;
  secondsLeft: number;
};

export function RewardedAdOverlay({ open, secondsLeft }: RewardedAdOverlayProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewarded-ad-title"
    >
      <div className="sticker w-full max-w-sm rounded-[28px] bg-paper-2 p-5 text-center">
        <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange">
          Rewarded Ad Preview
        </p>
        <h2 id="rewarded-ad-title" className="mt-2 font-display text-3xl font-extrabold tracking-[-0.05em]">
          Watch for 1 Broiler roast
        </h2>
        <p className="mt-4 font-display text-6xl font-extrabold tracking-[-0.06em] text-ink">
          {secondsLeft > 0 ? secondsLeft : "Go"}
        </p>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          This web preview stands in for a short rewarded video. Finish the
          countdown to unlock one Broiler pass.
        </p>
      </div>
    </div>
  );
}
