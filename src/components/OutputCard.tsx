"use client";

import { CringeMeter } from "@/components/CringeMeter";

type OutputCardProps = {
  modeName: string;
  modeColor: string;
  output: string;
  loading: boolean;
  copied: boolean;
  shared: boolean;
  cringeScore: number | null;
  cringeVerdict: string;
  heading: string;
  resultLabel: string;
  emptyHint: string;
  meterLabel?: string;
  onCopy: () => void;
  onShare: () => void;
  onShareCard: () => void;
};

export function OutputCard({
  modeName,
  modeColor,
  output,
  loading,
  copied,
  shared,
  cringeScore,
  cringeVerdict,
  heading,
  resultLabel,
  emptyHint,
  meterLabel,
  onCopy,
  onShare,
  onShareCard,
}: OutputCardProps) {
  return (
    <section className="sticker relative mt-4 overflow-hidden rounded-[28px] bg-paper-2 lg:mt-0">
      {loading ? (
        <span className="translate-bar animate-translate absolute inset-y-8 w-28" />
      ) : null}
      <div
        className="flex items-center justify-between gap-3 border-b-2 border-ink px-4 py-3 text-white"
        style={{ backgroundColor: modeColor }}
      >
        <div>
          <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/80">
            Bromer drop
          </p>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.04em]">
            {heading}
          </h2>
        </div>
        <span className="rounded-full border-2 border-white bg-white/15 px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-wide">
          {modeName}
        </span>
      </div>
      <div className="p-4">
        <div className="rounded-[22px] border-2 border-ink bg-paper-tint px-4 py-4">
          <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
            {resultLabel}
          </p>
          <p className="mt-2 min-h-16 text-[17px] font-semibold leading-7 text-ink">
            {output || emptyHint}
          </p>
        </div>
        {output && cringeScore !== null ? (
          <CringeMeter score={cringeScore} verdict={cringeVerdict} label={meterLabel} />
        ) : null}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onCopy}
            disabled={!output}
            className="sticker-sm pressable h-12 rounded-2xl bg-paper-2 font-display text-sm font-extrabold text-blue disabled:opacity-40"
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={onShare}
            disabled={!output}
            className="sticker-sm pressable h-12 rounded-2xl bg-purple font-display text-sm font-extrabold text-white disabled:opacity-40"
          >
            {shared ? "Shared" : "Share"}
          </button>
          <button
            type="button"
            onClick={onShareCard}
            disabled={!output}
            className="sticker-sm pressable h-12 rounded-2xl bg-orange font-display text-sm font-extrabold text-white disabled:opacity-40"
          >
            Card
          </button>
        </div>
      </div>
    </section>
  );
}
