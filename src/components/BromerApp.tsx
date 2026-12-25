"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AdBanner } from "@/components/AdBanner";
import { BromerMark } from "@/components/BromerMark";
import { PaywallModal } from "@/components/PaywallModal";
import {
  EXAMPLE_PROMPTS,
  MAX_MESSAGE_LENGTH,
  MODES,
  SPICE_LEVELS,
  type ModeId,
  type SpiceLevel,
} from "@/lib/modes";
import {
  isProUnlocked,
  purchasePro,
  restorePurchases,
  setProUnlocked,
  subscribePro,
} from "@/lib/monetization";

type RewriteResponse = {
  text?: string;
  demo?: boolean;
  error?: string;
};

export function BromerApp() {
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<ModeId>("full-send");
  const [spice, setSpice] = useState<SpiceLevel>("standard");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(true);
  const pro = useSyncExternalStore(subscribePro, isProUnlocked, () => false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallBusy, setPaywallBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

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

  const remaining = MAX_MESSAGE_LENGTH - message.length;
  const selectedMode = useMemo(
    () => MODES.find((item) => item.id === mode) ?? MODES[0],
    [mode],
  );

  function selectMode(next: ModeId) {
    const definition = MODES.find((item) => item.id === next);
    if (definition?.premium && !pro) {
      setPaywallOpen(true);
      return;
    }
    setMode(next);
  }

  async function generate() {
    const trimmed = message.trim();
    if (!trimmed) {
      setError("Type what you want to say first.");
      return;
    }
    if (selectedMode.premium && !pro) {
      setPaywallOpen(true);
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);
    setShared(false);

    try {
      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          mode,
          spice: pro ? spice : "standard",
        }),
      });
      const data = (await response.json()) as RewriteResponse;
      if (!response.ok || !data.text) {
        setError(data.error || "The rewrite didn't land. Try again.");
        return;
      }
      setOutput(data.text);
      if (typeof data.demo === "boolean") setDemo(data.demo);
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

  function togglePreview(unlocked: boolean) {
    setProUnlocked(unlocked);
    if (!unlocked && mode === "broiler") {
      setMode("full-send");
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <main className={`mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] sm:max-w-xl sm:px-6 ${pro ? "pb-8" : "pb-28"}`}>
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BromerMark />
            <div>
              <h1 className="font-display text-3xl leading-none tracking-tight text-ink">
                Bromer
              </h1>
              <p className="mt-1 text-sm text-ink-soft">
                Parent to teen. Boomer to Bro.
              </p>
            </div>
          </div>
          {pro ? (
            <span className="rounded-full bg-accent-wash px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-deep">
              Pro
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setPaywallOpen(true)}
              className="rounded-full border border-line bg-paper-2 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink"
            >
              Go Pro
            </button>
          )}
        </header>

        {demo ? (
          <p className="mt-4 rounded-2xl border border-line bg-paper-2 px-3 py-2 text-xs leading-5 text-ink-soft">
            Demo mode: built-in rewrites until an API key is added. The whole
            app still works.
          </p>
        ) : null}

        <section className="mt-5 rounded-3xl border border-line bg-paper-2 p-4 shadow-[var(--shadow)]">
          <label htmlFor="parent-message" className="text-sm font-semibold text-ink">
            What you want to say
          </label>
          <textarea
            id="parent-message"
            value={message}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Clean your room before dinner"
            rows={4}
            className="mt-2 w-full resize-none rounded-2xl border border-line bg-paper px-3 py-3 text-base leading-6 text-ink outline-none ring-accent/40 placeholder:text-ink-soft/70 focus:ring-2"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-ink-soft">
            <span>Keep it to one ask if you can.</span>
            <span aria-live="polite">{remaining} left</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setMessage(example)}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-left text-xs text-ink hover:border-accent"
              >
                {example}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-sm font-semibold text-ink">Mode</h2>
            <p className="text-xs text-ink-soft">{selectedMode.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((item) => {
              const locked = item.premium && !pro;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectMode(item.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-ink bg-ink text-paper-2"
                      : "border-line bg-paper-2 text-ink hover:border-accent"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{item.name}</span>
                    {locked ? (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          active ? "bg-paper-2/15 text-paper-2" : "bg-accent-wash text-accent-deep"
                        }`}
                      >
                        Lock
                      </span>
                    ) : null}
                  </div>
                  <p
                    className={`mt-1 text-xs leading-5 ${
                      active ? "text-paper-2/80" : "text-ink-soft"
                    }`}
                  >
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {pro ? (
          <section className="mt-4 rounded-2xl border border-line bg-paper-2 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Spice
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SPICE_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSpice(level)}
                  className={`rounded-xl px-2 py-2 text-xs font-semibold capitalize ${
                    spice === level
                      ? "bg-accent text-paper-2"
                      : "bg-paper text-ink"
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
          className="relative mt-5 flex h-12 w-full items-center justify-center overflow-hidden rounded-2xl bg-ink text-sm font-semibold text-paper-2 disabled:opacity-70"
        >
          {loading ? (
            <span className="translate-bar animate-translate absolute inset-y-0 w-24" />
          ) : null}
          <span className="relative">{loading ? "Translating…" : "Bromer It"}</span>
        </button>

        {error ? (
          <p className="mt-3 text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}

        <section className="relative mt-5 min-h-40 overflow-hidden rounded-3xl border border-line bg-paper-2 p-4 shadow-[var(--shadow)]">
          {loading ? (
            <span className="translate-bar animate-translate absolute inset-y-6 w-28" />
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">Teen version</h2>
            <span className="text-xs text-ink-soft">{selectedMode.name}</span>
          </div>
          <p className="mt-3 min-h-20 text-base leading-7 text-ink">
            {output || "The rewrite lands here. Copy it, share it, send it."}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyOutput}
              disabled={!output}
              className="h-11 rounded-2xl border border-line bg-paper text-sm font-semibold text-ink disabled:opacity-40"
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={shareOutput}
              disabled={!output}
              className="h-11 rounded-2xl bg-accent text-sm font-semibold text-paper-2 disabled:opacity-40"
            >
              {shared ? "Shared" : "Share"}
            </button>
          </div>
        </section>

        <footer className="mt-6 space-y-3 pb-2 text-xs leading-5 text-ink-soft">
          <p>Preview unlock: test Free and Pro before store billing is connected.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => togglePreview(false)}
              className={`rounded-full px-3 py-1.5 ${
                !pro ? "bg-ink text-paper-2" : "border border-line bg-paper-2 text-ink"
              }`}
            >
              Preview Free
            </button>
            <button
              type="button"
              onClick={() => togglePreview(true)}
              className={`rounded-full px-3 py-1.5 ${
                pro ? "bg-ink text-paper-2" : "border border-line bg-paper-2 text-ink"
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
      />
    </div>
  );
}
