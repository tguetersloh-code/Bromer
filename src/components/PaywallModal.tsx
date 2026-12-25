"use client";

import { PRO_PRICE_LABEL } from "@/lib/monetization";

type PaywallModalProps = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onUnlock: () => void;
  onRestore: () => void;
};

export function PaywallModal({
  open,
  busy,
  onClose,
  onUnlock,
  onRestore,
}: PaywallModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-4 sm:items-center"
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
      <div className="relative w-full max-w-md rounded-3xl border border-line bg-paper-2 p-5 shadow-[var(--shadow)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-deep">
          Bromer Pro
        </p>
        <h2 id="paywall-title" className="mt-2 font-display text-3xl text-ink">
          Unlock Broiler
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          One-time {PRO_PRICE_LABEL}. Broiler mode, an ad-free experience, and a
          spice toggle when the rewrite needs more or less heat.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink">
          <li>Broiler — the harsh, slang-heavy roast</li>
          <li>No banner ads</li>
          <li>Spice toggle: mild, standard, extra</li>
        </ul>
        <button
          type="button"
          onClick={onUnlock}
          disabled={busy}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-2xl bg-ink text-sm font-semibold text-paper-2 disabled:opacity-60"
        >
          {busy ? "Unlocking…" : `Unlock for ${PRO_PRICE_LABEL}`}
        </button>
        <div className="mt-3 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={onRestore}
            className="text-ink-soft underline-offset-2 hover:underline"
          >
            Restore purchase
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-soft underline-offset-2 hover:underline"
          >
            Not now
          </button>
        </div>
        <p className="mt-4 text-xs leading-5 text-ink-soft">
          This preview unlocks Pro on this device until store billing is connected.
        </p>
      </div>
    </div>
  );
}
