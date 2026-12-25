"use client";

import { CringeMeter } from "@/components/CringeMeter";

type OutputCardProps = {
  modeName: string;
  output: string;
  loading: boolean;
  copied: boolean;
  shared: boolean;
  cringeScore: number | null;
  cringeVerdict: string;
  onCopy: () => void;
  onShare: () => void;
};

export function OutputCard({
  modeName,
  output,
  loading,
  copied,
  shared,
  cringeScore,
  cringeVerdict,
  onCopy,
  onShare,
}: OutputCardProps) {
  return (
    <section className="relative mt-5 min-h-40 overflow-hidden rounded-3xl border border-line bg-paper-2 p-4 shadow-[var(--shadow)]">
      {loading ? (
        <span className="translate-bar animate-translate absolute inset-y-6 w-28" />
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">Teen version</h2>
        <span className="text-xs text-ink-soft">{modeName}</span>
      </div>
      {output && cringeScore !== null ? (
        <CringeMeter score={cringeScore} verdict={cringeVerdict} />
      ) : null}
      <p className="mt-4 min-h-20 text-base leading-7 text-ink">
        {output || "The rewrite lands here. Copy it, share it, send it."}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCopy}
          disabled={!output}
          className="h-11 rounded-2xl border border-line bg-paper text-sm font-semibold text-ink disabled:opacity-40"
        >
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={onShare}
          disabled={!output}
          className="h-11 rounded-2xl bg-accent text-sm font-semibold text-paper-2 disabled:opacity-40"
        >
          {shared ? "Shared" : "Share"}
        </button>
      </div>
    </section>
  );
}
