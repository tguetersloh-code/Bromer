"use client";

import { useEffect, useState } from "react";

type CringeMeterProps = {
  score: number;
  verdict: string;
  label?: string;
};

const SEGMENTS = 10;

function heatColor(index: number): string {
  if (index < 3) return "#1D4ED8";
  if (index < 5) return "#4338CA";
  if (index < 7) return "#6D28D9";
  return "#C2410C";
}

function verdictTone(score: number): string {
  if (score <= 25) return "#1D4ED8";
  if (score <= 50) return "#4338CA";
  if (score <= 75) return "#6D28D9";
  return "#C2410C";
}

export function CringeMeter({ score, verdict, label = "Cringe Meter" }: CringeMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const tone = verdictTone(clamped);
  const [drawn, setDrawn] = useState(0);
  const lit = drawn === 0 ? 0 : Math.max(1, Math.ceil((drawn / 100) * SEGMENTS));

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDrawn(clamped);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div className="mt-4 rounded-[22px] border-2 border-ink bg-[#111318] px-3 py-3 text-white">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="whitespace-nowrap font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/70">
            {label}
          </p>
          <p className="mt-1 font-display text-4xl font-extrabold leading-none tracking-[-0.06em]">
            {clamped}
            <span className="ml-1 text-lg tracking-tight text-white/70">%</span>
          </p>
        </div>
        <span
          className="max-w-[58%] rounded-2xl border-2 border-white px-2.5 py-1 text-right font-display text-[11px] font-extrabold uppercase leading-4 tracking-wide"
          style={{ backgroundColor: tone }}
        >
          {verdict}
        </span>
      </div>
      <div
        className="mt-3 grid grid-cols-10 gap-1"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-valuetext={`${clamped}% ${label.toLowerCase()}, ${verdict}`}
      >
        {Array.from({ length: SEGMENTS }, (_, index) => {
          const on = index < lit;
          return (
            <span
              key={index}
              className="cringe-seg h-3 rounded-[4px] border border-white/20"
              style={{
                backgroundColor: on ? heatColor(index) : "rgba(255,255,255,0.28)",
                transform: on ? "scaleY(1)" : "scaleY(0.72)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
