"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AdBanner } from "@/components/AdBanner";
import { DadAvatar, TeenAvatar } from "@/components/ChatAvatars";
import { OutputCard } from "@/components/OutputCard";
import { PaywallModal } from "@/components/PaywallModal";
import { RewardedAdOverlay } from "@/components/RewardedAdOverlay";
import { ShareCardModal } from "@/components/ShareCardModal";
import {
  MAX_MESSAGE_LENGTH,
  MODE_COPY,
  MODES,
  type Direction,
  type ModeId,
} from "@/lib/modes";
import {
  consumeBroilerPass,
  getBroilerPassCount,
  grantBroilerPass,
  isProUnlocked,
  purchasePro,
  restorePurchases,
  showRewardedAd,
  subscribeBroilerPass,
  subscribePro,
} from "@/lib/monetization";
import { anonymizeText } from "@/lib/anonymize";
import type { ShareCardInput } from "@/lib/share-card";
import { MODE_THEME } from "@/lib/theme";

type RewriteResponse = {
  text?: string;
  cringeScore?: number;
  cringeVerdict?: string;
  anonymizedOriginal?: string;
  anonymizedRewrite?: string;
  demo?: boolean;
  error?: string;
};

export function BromerApp() {
  const [message, setMessage] = useState("");
  const [drafts, setDrafts] = useState<Record<Direction, string>>({
    "parent-to-teen": "",
    "teen-to-parent": "",
  });
  const [direction, setDirection] = useState<Direction>("parent-to-teen");
  const [mode, setMode] = useState<ModeId>("full-send");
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
  }

  function applyDirection(next: Direction) {
    if (next === direction) return;
    setDrafts((prev) => ({ ...prev, [direction]: message }));
    setMessage(drafts[next] ?? "");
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
    setCringeScore(null);
    setCringeVerdict("");

    try {
      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          mode,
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
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-8 sm:max-w-lg sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Official Bromer app icon, served from /public. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bromer-icon.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-[14px] border-2 border-ink object-cover shadow-[3px_3px_0_#111318]"
            />
            <div>
              <h1 className="font-display text-[1.85rem] font-extrabold leading-none tracking-[-0.08em] text-ink lg:text-[2.35rem]">
                BROMER
              </h1>
              <p className="mt-1 text-xs font-semibold text-ink-soft">
                Bro + Boomer
                {demo ? " · Demo" : ""}
              </p>
            </div>
          </div>
          {pro ? (
            <span className="sticker-sm shrink-0 whitespace-nowrap rounded-full bg-orange px-2.5 py-1 font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white">
              Pro
            </span>
          ) : broilerPass > 0 ? (
            <span className="rounded-full border-2 border-ink bg-[#FFEDD5] px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#7C2D12]">
              1 Broiler Pass
            </span>
          ) : null}
        </header>

        <section className="mt-4" aria-label="Chat scene">
          <div className="flex items-end justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => applyDirection("parent-to-teen")}
              aria-pressed={!teenToParent}
              aria-label="Dad speaking, parent to teen"
              className="pressable rounded-[22px] p-1"
            >
              <DadAvatar active={!teenToParent} />
              <span className="mt-0.5 block text-center font-display text-[11px] font-extrabold text-ink">
                Dad
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                applyDirection(teenToParent ? "parent-to-teen" : "teen-to-parent")
              }
              aria-label={
                teenToParent
                  ? "Switch to parent to teen"
                  : "Switch to teen to parent"
              }
              className="pressable mb-6 flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white font-display text-lg font-extrabold text-ink shadow-[3px_3px_0_#111318]"
            >
              ⇄
            </button>
            <button
              type="button"
              onClick={() => applyDirection("teen-to-parent")}
              aria-pressed={teenToParent}
              aria-label="Teen speaking, teen to parent"
              className="pressable rounded-[22px] p-1"
            >
              <TeenAvatar active={teenToParent} />
              <span className="mt-0.5 block text-center font-display text-[11px] font-extrabold text-ink">
                Bro
              </span>
            </button>
          </div>

          <div
            key={direction}
            className={`mt-3 ${teenToParent ? "bubble-from-teen" : "bubble-from-dad"}`}
          >
            <div
              className={`comic-bubble px-3.5 pb-3 pt-3 ${
                teenToParent ? "input-bubble-teen" : "input-bubble-dad"
              }`}
              style={{ backgroundColor: teenToParent ? "#FFEDD5" : "#DBEAFE" }}
            >
              <label htmlFor="parent-message" className="sr-only">
                {teenToParent ? "Paste what they texted" : "Say it like a dad"}
              </label>
              <textarea
                id="parent-message"
                ref={inputRef}
                value={message}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(event) => updateMessage(event.target.value)}
                placeholder={
                  teenToParent ? "Paste what they texted..." : "Say it like a dad..."
                }
                rows={3}
                className="min-h-[5.5rem] w-full resize-none overflow-y-auto bg-transparent text-base leading-6 text-ink outline-none placeholder:text-ink-soft/75"
              />
              <div className="mt-1 flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold text-ink-soft" aria-live="polite">
                  {remaining} left
                </span>
                <button
                  type="button"
                  onClick={generate}
                  disabled={loading}
                  aria-label={loading ? "Translating" : "Bromer It"}
                  className="cta-gradient pressable relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-ink text-lg font-extrabold text-white shadow-[3px_3px_0_#111318] disabled:opacity-70"
                >
                  {loading ? (
                    <span className="translate-bar animate-translate absolute inset-y-0 w-10" />
                  ) : (
                    <span aria-hidden="true">↑</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Mode">
            {MODES.map((item) => {
              const locked = item.premium && !canUseBroiler;
              const selected = mode === item.id;
              const label =
                item.id === "broiler"
                  ? locked
                    ? "Broiler Pro"
                    : "Broiler Pro"
                  : item.name;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectMode(item.id)}
                  aria-pressed={selected}
                  className={`pressable min-h-11 rounded-full border-2 border-ink px-3 py-2 font-display text-xs font-extrabold ${
                    selected ? "text-white" : "bg-white text-ink"
                  }`}
                  style={selected ? { backgroundColor: MODE_THEME[item.id].solid } : undefined}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs font-semibold leading-5" style={{ color: selectedTheme.solid }}>
            {selectedCopy.description}
          </p>

          {error ? (
            <p className="mt-3 text-sm font-semibold text-[var(--danger)]" role="alert">
              {error}
            </p>
          ) : null}

          <div ref={outputRef} className="scroll-mt-4">
            <OutputCard
              modeName={output ? outputDefinition.name : selectedMode.name}
              modeColor={output ? outputTheme.solid : selectedTheme.solid}
              output={output}
              loading={loading}
              copied={copied}
              cringeScore={cringeScore}
              cringeVerdict={cringeVerdict}
              onCopy={copyOutput}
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
                  ? "Send it. The plain version lands here."
                  : "Send it. The teen version lands here."
              }
              meterLabel={meterLabel}
              teenSide={!(output ? outputTeenToParent : teenToParent)}
            />
          </div>
        </section>

        <p className="mt-5 text-xs leading-5 text-ink-soft">
          Texts aren&apos;t saved · Share cards auto-anonymize
        </p>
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
