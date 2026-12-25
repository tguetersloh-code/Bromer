"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AdBanner } from "@/components/AdBanner";
import { BromerMark } from "@/components/BromerMark";
import { ModeGlyph } from "@/components/ModeGlyph";
import { OutputCard } from "@/components/OutputCard";
import { PaywallModal } from "@/components/PaywallModal";
import { RewardedAdOverlay } from "@/components/RewardedAdOverlay";
import { ShareCardModal } from "@/components/ShareCardModal";
import {
  MAX_MESSAGE_LENGTH,
  MODE_COPY,
  MODES,
  SPICE_LEVELS,
  exampleChipsFor,
  oppositeDirection,
  type Direction,
  type ModeId,
  type SpiceLevel,
} from "@/lib/modes";
import {
  clearBroilerPass,
  consumeBroilerPass,
  getBroilerPassCount,
  grantBroilerPass,
  isProUnlocked,
  purchasePro,
  restorePurchases,
  setProUnlocked,
  showRewardedAd,
  subscribeBroilerPass,
  subscribePro,
} from "@/lib/monetization";
import { anonymizeText } from "@/lib/anonymize";
import type { ShareCardInput } from "@/lib/share-card";
import { MODE_THEME, TEEN_TO_PARENT_BLURB } from "@/lib/theme";

type RewriteResponse = {
  text?: string;
  cringeScore?: number;
  cringeVerdict?: string;
  anonymizedOriginal?: string;
  anonymizedRewrite?: string;
  demo?: boolean;
  error?: string;
};

const CHIP_COLORS = ["#1D4ED8", "#4338CA", "#6D28D9", "#C2410C", "#1D4ED8"];

export function BromerApp() {
  const [message, setMessage] = useState("");
  const [drafts, setDrafts] = useState<Record<Direction, string>>({
    "parent-to-teen": "",
    "teen-to-parent": "",
  });
  const [direction, setDirection] = useState<Direction>("parent-to-teen");
  const [mode, setMode] = useState<ModeId>("full-send");
  const [spice, setSpice] = useState<SpiceLevel>("standard");
  const [output, setOutput] = useState("");
  const [outputSource, setOutputSource] = useState("");
  const [anonymizedOriginal, setAnonymizedOriginal] = useState("");
  const [anonymizedRewrite, setAnonymizedRewrite] = useState("");
  const [outputMode, setOutputMode] = useState<ModeId>("full-send");
  const [outputDirection, setOutputDirection] = useState<Direction>("parent-to-teen");
  const [cringeScore, setCringeScore] = useState<number | null>(null);
  const [cringeVerdict, setCringeVerdict] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(true);
  const pro = useSyncExternalStore(subscribePro, isProUnlocked, () => false);
  const broilerPass = useSyncExternalStore(
    subscribeBroilerPass,
    getBroilerPassCount,
    () => 0,
  );
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallBusy, setPaywallBusy] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [adSeconds, setAdSeconds] = useState(3);
  const [shareCardOpen, setShareCardOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const canUseBroiler = pro || broilerPass > 0;
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/rewrite")
      .then((response) => response.json())
      .then((data: { demo?: boolean }) => {
        if (typeof data.demo === "boolean") setDemo(data.demo);
      })
      .catch(() => {
        setDemo(true);
      });
  }, []);

  useEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.max(68, Math.min(field.scrollHeight, 168))}px`;
  }, [message, direction]);

  const remaining = MAX_MESSAGE_LENGTH - message.length;
  const selectedMode = useMemo(
    () => MODES.find((item) => item.id === mode) ?? MODES[0],
    [mode],
  );
  const selectedCopy = MODE_COPY[direction][selectedMode.id];
  const selectedTheme = MODE_THEME[selectedMode.id];
  const outputDefinition = MODES.find((item) => item.id === outputMode) ?? MODES[0];
  const outputTheme = MODE_THEME[outputDefinition.id];
  const exampleChips = exampleChipsFor(direction);
  const teenToParent = direction === "teen-to-parent";
  const outputTeenToParent = outputDirection === "teen-to-parent";
  const meterLabel = (output ? outputTeenToParent : teenToParent)
    ? "Drama Meter"
    : "Cringe Meter";

  function selectMode(next: ModeId) {
    const definition = MODES.find((item) => item.id === next);
    if (definition?.premium && !canUseBroiler) {
      setPaywallOpen(true);
      return;
    }
    setMode(next);
  }

  function updateMessage(next: string) {
    setMessage(next);
    setDrafts((prev) => ({ ...prev, [direction]: next }));
  }

  function clearResult() {
    setOutput("");
    setOutputSource("");
    setAnonymizedOriginal("");
    setAnonymizedRewrite("");
    setCringeScore(null);
    setCringeVerdict("");
    setCopied(false);
    setShared(false);
  }

  function applyDirection(next: Direction) {
    if (next === direction) return;
    setDrafts((prev) => ({ ...prev, [direction]: message }));
    setMessage(drafts[next] ?? "");
    setDirection(next);
    clearResult();
    setError("");
  }

  function swapDirection() {
    const next = oppositeDirection(direction);
    const swapped = output
      ? output.slice(0, MAX_MESSAGE_LENGTH)
      : (drafts[next] ?? "");
    setDrafts((prev) => ({
      ...prev,
      [direction]: message,
      [next]: swapped,
    }));
    setMessage(swapped);
    setDirection(next);
    clearResult();
    setError("");
  }

  async function generate() {
    const trimmed = message.trim();
    if (!trimmed) {
      setError(
        teenToParent
          ? "Paste the teen text first."
          : "Type what you want to say first.",
      );
      return;
    }
    if (selectedMode.premium && !canUseBroiler) {
      setPaywallOpen(true);
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);
    setShared(false);
    setCringeScore(null);
    setCringeVerdict("");

    try {
      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          mode,
          spice: pro ? spice : "standard",
          direction,
        }),
      });
      const data = (await response.json()) as RewriteResponse;
      if (
        !response.ok ||
        !data.text ||
        typeof data.cringeScore !== "number" ||
        !data.cringeVerdict
      ) {
        setError(data.error || "The rewrite didn't land. Try again.");
        return;
      }
      setOutput(data.text);
      setOutputSource(trimmed);
      setAnonymizedOriginal(anonymizeText(data.anonymizedOriginal || trimmed));
      setAnonymizedRewrite(anonymizeText(data.anonymizedRewrite || data.text));
      setOutputMode(mode);
      setOutputDirection(direction);
      if (mode === "broiler" && !pro) {
        consumeBroilerPass();
      }
      setCringeScore(data.cringeScore);
      setCringeVerdict(data.cringeVerdict);
      if (typeof data.demo === "boolean") setDemo(data.demo);
      if (window.matchMedia("(max-width: 1023px)").matches) {
        window.requestAnimationFrame(() => {
          outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    } catch {
      setError("Couldn't reach Bromer. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Copy failed. Select the text and copy it yourself.");
    }
  }

  async function shareOutput() {
    if (!output) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Bromer", text: output });
        setShared(true);
        window.setTimeout(() => setShared(false), 1600);
        return;
      }
      await copyOutput();
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") {
        return;
      }
      await copyOutput();
    }
  }

  async function unlockPro() {
    setPaywallBusy(true);
    try {
      const unlocked = await purchasePro();
      if (unlocked) {
        setMode("broiler");
        setPaywallOpen(false);
      }
    } finally {
      setPaywallBusy(false);
    }
  }

  async function restorePro() {
    setPaywallBusy(true);
    try {
      const unlocked = await restorePurchases();
      if (unlocked) {
        setPaywallOpen(false);
      }
    } finally {
      setPaywallBusy(false);
    }
  }

  async function watchRewardedAd() {
    setPaywallOpen(false);
    setAdOpen(true);
    setAdSeconds(3);
    try {
      const earned = await showRewardedAd((secondsLeft) => {
        setAdSeconds(secondsLeft);
      });
      if (earned) {
        grantBroilerPass();
        setMode("broiler");
      }
    } finally {
      setAdOpen(false);
    }
  }

  function togglePreview(unlocked: boolean) {
    setProUnlocked(unlocked);
    if (!unlocked) {
      clearBroilerPass();
      if (mode === "broiler") setMode("full-send");
    }
  }

  const shareCard: ShareCardInput | null = useMemo(() => {
    if (!output || cringeScore === null) return null;
    return {
      parentSaid: anonymizedOriginal || anonymizeText(outputSource || message.trim()),
      translated: anonymizedRewrite || anonymizeText(output),
      modeName: outputDefinition.name,
      modeColor: outputTheme.solid,
      cringeScore,
      cringeVerdict,
      sourceLabel: outputTeenToParent ? "TEEN SAID" : "PARENT SAID",
      translatedLabel: outputTeenToParent ? "PLAIN ENGLISH" : "BROMER TRANSLATED",
      meterLabel: outputTeenToParent ? "DRAMA METER" : "CRINGE METER",
      showWatermark: true,
    };
  }, [
    anonymizedOriginal,
    anonymizedRewrite,
    cringeScore,
    cringeVerdict,
    message,
    output,
    outputDefinition.name,
    outputSource,
    outputTeenToParent,
    outputTheme.solid,
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <main
        className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-[max(0.7rem,env(safe-area-inset-top))] pb-8 sm:max-w-xl sm:px-6 lg:max-w-6xl lg:px-8"
      >
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BromerMark className="h-11 w-11 shrink-0" />
            <div>
              <p className="inline-flex rounded-full border-2 border-ink bg-[#FFEDD5] px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#7C2D12]">
                Bro + Boomer
              </p>
              <h1 className="mt-1 font-display text-[2.15rem] font-extrabold leading-none tracking-[-0.08em] text-ink lg:text-[2.75rem]">
                BROMER
              </h1>
            </div>
          </div>
          {pro ? (
            <span className="sticker-sm shrink-0 whitespace-nowrap rounded-full bg-orange px-2.5 py-1 font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white">
              Pro
            </span>
          ) : (
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => setPaywallOpen(true)}
                className="sticker-sm pressable whitespace-nowrap rounded-full bg-purple px-2.5 py-1 font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white"
              >
                Go Pro
              </button>
              {broilerPass > 0 ? (
                <span className="rounded-full border-2 border-ink bg-[#FFEDD5] px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#7C2D12]">
                  1 Broiler Pass
                </span>
              ) : null}
            </div>
          )}
        </header>

        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="font-display text-lg font-extrabold leading-6 tracking-[-0.03em] text-ink lg:text-2xl">
            {teenToParent
              ? "Teen text in. Plain English out."
              : "Parent draft in. Teen text out."}
          </p>
          {demo ? (
            <span className="shrink-0 rounded-full border-2 border-ink bg-paper-2 px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              Demo
            </span>
          ) : null}
        </div>

        <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-8">
          <div>
            <section className="sticker rounded-[28px] bg-paper-2 p-3.5">
              <div
                className="mb-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded-[20px] border-2 border-ink bg-paper-tint p-1"
                role="group"
                aria-label="Translation direction"
              >
                <button
                  type="button"
                  onClick={() => applyDirection("parent-to-teen")}
                  aria-pressed={!teenToParent}
                  className={`pressable rounded-2xl px-2 py-1.5 font-display text-[11px] font-extrabold tracking-[-0.02em] sm:text-xs ${
                    teenToParent ? "text-ink-soft" : "bg-blue text-white"
                  }`}
                >
                  Parent → Teen
                </button>
                <button
                  type="button"
                  onClick={swapDirection}
                  aria-label="Swap translation direction"
                  className="sticker-sm pressable flex h-8 w-8 items-center justify-center rounded-full bg-paper-2 font-display text-base font-extrabold text-ink"
                >
                  ⇄
                </button>
                <button
                  type="button"
                  onClick={() => applyDirection("teen-to-parent")}
                  aria-pressed={teenToParent}
                  className={`pressable rounded-2xl px-2 py-1.5 font-display text-[11px] font-extrabold tracking-[-0.02em] sm:text-xs ${
                    teenToParent ? "bg-purple text-white" : "text-ink-soft"
                  }`}
                >
                  Teen → Parent
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="parent-message"
                  className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink"
                >
                  {teenToParent ? "Teen text" : "Your draft"}
                </label>
                <span className="rounded-full bg-paper-tint px-2 py-0.5 text-[11px] font-semibold text-ink-soft" aria-live="polite">
                  {remaining} left
                </span>
              </div>
              <textarea
                id="parent-message"
                ref={inputRef}
                value={message}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(event) => updateMessage(event.target.value)}
                placeholder={
                  teenToParent
                    ? "she's lowkey ghosting me and acting brand new with her new group ngl I'm crashing out"
                    : "Clean your room before dinner"
                }
                rows={2}
                className="mt-2 min-h-[4.25rem] w-full resize-none overflow-y-auto rounded-[20px] border-2 border-ink bg-paper-tint px-3 py-2.5 text-base leading-6 text-ink outline-none placeholder:text-ink-soft/80 focus:bg-white"
              />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {exampleChips.map((example, index) => {
                  const chip = CHIP_COLORS[index] ?? "#1D4ED8";
                  return (
                    <button
                      key={example.text}
                      type="button"
                      onClick={() => updateMessage(example.text)}
                      className="sticker-sm pressable shrink-0 rounded-full bg-paper-2 px-3 py-1.5 text-xs font-semibold"
                      style={{ color: chip }}
                    >
                      {example.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] font-semibold leading-4 text-ink-soft">
                Texts aren&apos;t saved · Share cards auto-anonymize
              </p>
            </section>

            <section className="mt-3">
              <div className="mb-2 flex items-end justify-between gap-3">
                <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink">
                  Pick a mode
                </h2>
                <p className="text-xs font-semibold" style={{ color: selectedTheme.solid }}>
                  {selectedCopy.tagline}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {MODES.map((item) => {
                  const locked = item.premium && !canUseBroiler;
                  const passReady = item.premium && !pro && broilerPass > 0;
                  const active = mode === item.id;
                  const theme = MODE_THEME[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectMode(item.id)}
                      aria-pressed={active}
                      className="sticker pressable rounded-[24px] p-2.5 text-left"
                      style={
                        active
                          ? {
                              backgroundColor: theme.solid,
                              color: "#FFFFFF",
                            }
                          : {
                              backgroundColor: theme.wash,
                              color: theme.deep,
                            }
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-ink"
                          style={{
                            backgroundColor: active ? "rgba(255,255,255,0.16)" : "#FFFFFF",
                            color: active ? "#FFFFFF" : theme.solid,
                          }}
                        >
                          <ModeGlyph mode={item.id} className="h-6 w-6" />
                        </span>
                        {locked ? (
                          <span className="rounded-full border-2 border-ink bg-white px-1.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
                            Pro
                          </span>
                        ) : passReady ? (
                          <span className="rounded-full border-2 border-ink bg-white px-1.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
                            Pass
                          </span>
                        ) : (
                          <span
                            className="rounded-full px-1.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide"
                            style={{
                              backgroundColor: active ? "rgba(255,255,255,0.18)" : "#FFFFFF",
                              color: active ? "#FFFFFF" : theme.deep,
                            }}
                          >
                            {direction === "teen-to-parent" && item.id === "landit"
                              ? "No panic"
                              : theme.vibe}
                          </span>
                        )}
                      </div>
                      <span className="mt-2 block font-display text-lg font-extrabold tracking-[-0.04em]">
                        {item.name}
                      </span>
                      <p
                        className="mt-1 text-xs leading-5"
                        style={{ color: active ? "rgba(255,255,255,0.92)" : theme.deep }}
                      >
                        {direction === "teen-to-parent"
                          ? TEEN_TO_PARENT_BLURB[item.id]
                          : theme.blurb}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {pro ? (
              <section className="sticker mt-4 rounded-[24px] bg-paper-2 p-3">
                <p className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                  Spice
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {SPICE_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSpice(level)}
                      className={`sticker-sm pressable rounded-2xl px-2 py-2 font-display text-xs font-extrabold capitalize ${
                        spice === level ? "bg-orange text-white" : "bg-paper-tint text-ink"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            <button
              type="button"
              onClick={generate}
              disabled={loading}
              className="cta-gradient sticker pressable relative mt-3 flex h-12 w-full items-center justify-center overflow-hidden rounded-[22px] font-display text-xl font-extrabold tracking-[-0.04em] text-white disabled:opacity-70"
            >
              {loading ? (
                <span className="translate-bar animate-translate absolute inset-y-0 w-24" />
              ) : null}
              <span className="relative drop-shadow-[0_1px_0_rgba(0,0,0,0.35)]">
                {loading ? "Translating…" : "Bromer It"}
              </span>
            </button>

            {error ? (
              <p className="mt-3 text-sm font-semibold text-[var(--danger)]" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <div ref={outputRef} className="scroll-mt-4 lg:sticky lg:top-6">
            <OutputCard
              modeName={output ? outputDefinition.name : selectedMode.name}
              modeColor={output ? outputTheme.solid : selectedTheme.solid}
              output={output}
              loading={loading}
              copied={copied}
              shared={shared}
              cringeScore={cringeScore}
              cringeVerdict={cringeVerdict}
              onCopy={copyOutput}
              onShare={shareOutput}
              onShareCard={() => setShareCardOpen(true)}
              heading={
                (output ? outputTeenToParent : teenToParent)
                  ? "Plain English"
                  : "Teen version"
              }
              resultLabel={
                (output ? outputTeenToParent : teenToParent)
                  ? "What they mean"
                  : "Say this"
              }
              emptyHint={
                teenToParent
                  ? "Hit Bromer It. The plain-English meaning lands here."
                  : "Hit Bromer It. The rewrite lands here like a text you’d actually send."
              }
              meterLabel={meterLabel}
            />
          </div>
        </div>

        <footer className="mt-6 space-y-3 pb-2 text-xs leading-5 text-ink-soft">
          <p>Texts aren&apos;t saved · Share cards auto-anonymize</p>
          <p>Preview unlock: test Free and Pro before store billing is connected.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => togglePreview(false)}
              className={`sticker-sm pressable rounded-full px-3 py-1.5 font-display text-xs font-extrabold ${
                !pro ? "bg-blue text-white" : "bg-paper-2 text-ink"
              }`}
            >
              Preview Free
            </button>
            <button
              type="button"
              onClick={() => togglePreview(true)}
              className={`sticker-sm pressable rounded-full px-3 py-1.5 font-display text-xs font-extrabold ${
                pro ? "bg-purple text-white" : "bg-paper-2 text-ink"
              }`}
            >
              Preview Unlocked
            </button>
          </div>
        </footer>
      </main>

      <AdBanner visible={!pro} />
      <PaywallModal
        open={paywallOpen}
        busy={paywallBusy}
        onClose={() => setPaywallOpen(false)}
        onUnlock={unlockPro}
        onRestore={restorePro}
        onWatchAd={watchRewardedAd}
      />
      <RewardedAdOverlay open={adOpen} secondsLeft={adSeconds} />
      {shareCardOpen ? (
        <ShareCardModal
          open={shareCardOpen}
          card={shareCard}
          onClose={() => setShareCardOpen(false)}
        />
      ) : null}
    </div>
  );
}
