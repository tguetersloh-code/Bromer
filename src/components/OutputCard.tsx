"use client";

import { CringeMeter } from "@/components/CringeMeter";

type OutputCardProps = {
  modeName: string;
  modeColor: string;
  output: string;
  loading: boolean;
  copied: boolean;
  cringeScore: number | null;
  cringeVerdict: string;
  heading: string;
  resultLabel: string;
  emptyHint: string;
  meterLabel?: string;
  teenSide: boolean;
  onCopy: () => void;
  onShareCard: () => void;
};

export function OutputCard({
  modeName,
  modeColor,
  output,
  loading,
  copied,
  cringeScore,
  cringeVerdict,
  heading,
  emptyHint,
  meterLabel,
  teenSide,
  onCopy,
  onShareCard,
}: OutputCardProps) {
  const bubbleColor = teenSide ? "#FFEDD5" : "#DBEAFE";
  const tailClass = teenSide ? "reply-bubble-teen" : "reply-bubble-dad";

  return (
    <section
      className={`reply-pop relative mt-4 ${teenSide ? "ml-8" : "mr-8"}`}
      aria-live="polite"
    >
      {loading ? (
        <span className="translate-bar animate-translate absolute inset-y-6 w-24" />
      ) : null}
      <div
        className={`comic-bubble ${tailClass} px-4 py-3`}
        style={{ backgroundColor: bubbleColor }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-extrabold tracking-[-0.03em] text-ink">
            {heading}
          </h2>
          <span
            className="rounded-full border-2 border-ink px-2 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wide text-white"
            style={{ backgroundColor: modeColor }}
          >
            {modeName}
          </span>
        </div>
        <p className="mt-2 min-h-12 text-[16px] font-semibold leading-6 text-ink">
          {output || emptyHint}
        </p>
        {output && cringeScore !== null ? (
          <CringeMeter score={cringeScore} verdict={cringeVerdict} label={meterLabel} />
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCopy}
            disabled={!output}
            className="pressable h-11 rounded-full border-2 border-ink bg-white font-display text-sm font-extrabold text-blue disabled:opacity-40"
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={onShareCard}
            disabled={!output}
            className="pressable h-11 rounded-full border-2 border-ink bg-orange font-display text-sm font-extrabold text-white disabled:opacity-40"
          >
            Share Card
          </button>
        </div>
      </div>
    </section>
  );
}
