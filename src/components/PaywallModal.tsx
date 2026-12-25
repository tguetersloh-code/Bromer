"use client";

import { PRO_PRICE_LABEL } from "@/lib/monetization";

type PaywallModalProps = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onUnlock: () => void;
  onRestore: () => void;
  onWatchAd: () => void;
};

export function PaywallModal({
  open,
  busy,
  onClose,
  onUnlock,
  onRestore,
  onWatchAd,
}: PaywallModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#111318]/55 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close paywall"
        onClick={onClose}
      />
      <div className="sticker relative w-full max-w-md overflow-hidden rounded-[28px] bg-paper-2">
        <div className="cta-gradient border-b-2 border-ink px-5 py-4 text-white">
          <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/80">
            Broiler is locked
          </p>
          <h2 id="paywall-title" className="mt-1 font-display text-3xl font-extrabold tracking-[-0.05em]">
            Broiler does not do gentle
          </h2>
        </div>
        <div className="p-5">
          <p className="text-sm leading-6 text-ink-soft">
            Watch a short ad for one free off-the-rails roast, or unlock Bromer
            Pro once for unlimited Broiler, spice, and no ads.
          </p>
          <button
            type="button"
            onClick={onWatchAd}
            disabled={busy}
            className="sticker-sm pressable mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-orange font-display text-sm font-extrabold text-white disabled:opacity-60"
          >
            Watch ad for 1 free roast
          </button>
          <button
            type="button"
            onClick={onUnlock}
            disabled={busy}
            className="cta-gradient sticker-sm pressable mt-3 flex h-12 w-full items-center justify-center rounded-2xl font-display text-sm font-extrabold text-white disabled:opacity-60"
          >
            {busy ? "Unlocking…" : `Unlock Bromer Pro · ${PRO_PRICE_LABEL}`}
          </button>
          <ul className="mt-4 space-y-2 text-sm font-semibold text-ink">
            <li className="rounded-2xl border-2 border-ink bg-[#FFEDD5] px-3 py-2">
              Unlimited off-the-rails Broiler
            </li>
            <li className="rounded-2xl border-2 border-ink bg-[#DBEAFE] px-3 py-2">
              No banner ads
            </li>
            <li className="rounded-2xl border-2 border-ink bg-[#EDE9FE] px-3 py-2">
              Spice toggle: mild, standard, extra
            </li>
          </ul>
          <div className="mt-3 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={onRestore}
              className="font-semibold text-indigo underline-offset-2 hover:underline"
            >
              Restore purchase
            </button>
            <button
              type="button"
              onClick={onClose}
              className="font-semibold text-ink-soft underline-offset-2 hover:underline"
            >
              Not now
            </button>
          </div>
          <p className="mt-4 text-xs leading-5 text-ink-soft">
            The ad preview is a 3-second stand-in until AdMob rewarded video is connected.
            Pro unlocks on this device until store billing is connected.
          </p>
        </div>
      </div>
    </div>
  );
}
