"use client";

import { useEffect, useState } from "react";

type CringeMeterProps = {
  score: number;
  verdict: string;
};

function meterColor(score: number): string {
  if (score <= 25) return "#2f9e6b";
  if (score <= 50) return "#d4a017";
  if (score <= 75) return "#f08a24";
  return "#ff4d2e";
}

export function CringeMeter({ score, verdict }: CringeMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const color = meterColor(clamped);
  const [drawn, setDrawn] = useState(0);
  const gradientWidth = drawn === 0 ? "100%" : `${(100 / drawn) * 100}%`;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDrawn(clamped);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div className="mt-4 rounded-2xl border border-line bg-paper px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
          Cringe Meter
        </p>
        <span
          className="max-w-[58%] truncate rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{ backgroundColor: `${color}22`, color }}
        >
          {verdict}
        </span>
      </div>
      <p className="mt-2 font-display text-2xl leading-none tracking-tight text-ink">
        {clamped}% <span className="text-base font-semibold text-ink-soft">Cringe</span>
      </p>
      <div
        className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-[#ece7de]"
        role="meter"
        aria-label="Cringe Meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-valuetext={`${clamped}% cringe, ${verdict}`}
      >
        <div
          className="cringe-fill h-full overflow-hidden rounded-full"
          style={{ width: `${drawn}%` }}
        >
          <div
            className="h-full"
            style={{
              width: gradientWidth,
              background:
                "linear-gradient(90deg, #2f9e6b 0%, #d4a017 42%, #f08a24 70%, #ff4d2e 100%)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
