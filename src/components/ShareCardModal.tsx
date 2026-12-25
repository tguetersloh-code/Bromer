"use client";

import { useEffect, useMemo, useState } from "react";
import {
  downloadShareCard,
  renderShareCard,
  type ShareCardInput,
} from "@/lib/share-card";

type ShareCardModalProps = {
  open: boolean;
  card: ShareCardInput | null;
  onClose: () => void;
};

export function ShareCardModal({ open, card, onClose }: ShareCardModalProps) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(true);
  const [hideOriginal, setHideOriginal] = useState(false);
  const renderCard = useMemo(
    () => (card ? { ...card, hideOriginal } : null),
    [card, hideOriginal],
  );

  useEffect(() => {
    if (!open || !renderCard) return;
    let cancelled = false;
    let objectUrl = "";
    renderShareCard(renderCard)
      .then((nextBlob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(nextBlob);
        setBlob(nextBlob);
        setPreviewUrl(objectUrl);
        setBusy(false);
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("Could not render the share card.");
          setBusy(false);
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, renderCard]);

  if (!open || !card) return null;

  async function shareImage() {
    if (!blob) return;
    const file = new File([blob], "bromer-share-card.png", { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Bromer",
          text: renderCard?.translated,
        });
        setStatus("Shared");
        return;
      }
      downloadShareCard(blob);
      setStatus("Saved PNG");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      downloadShareCard(blob);
      setStatus("Saved PNG");
    }
  }

  function downloadImage() {
    if (!blob) return;
    downloadShareCard(blob);
    setStatus("Saved PNG");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111318]/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close share card"
        onClick={onClose}
      />
      <div className="sticker relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-paper-2">
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink px-4 py-3">
          <div>
            <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
              Insta-ready
            </p>
            <h2 id="share-card-title" className="font-display text-2xl font-extrabold tracking-[-0.04em]">
              Share Card
            </h2>
            <p className="mt-1 inline-flex rounded-full border-2 border-ink bg-[#DBEAFE] px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1E3A8A]">
              Anonymized for sharing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sticker-sm pressable rounded-full bg-paper-tint px-3 py-1 font-display text-xs font-extrabold"
          >
            Close
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-4">
          {previewUrl ? (
            // Preview of a generated blob URL, not a static asset.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Bromer Instagram share card preview"
              className="mx-auto w-full max-w-[280px] rounded-[22px] border-2 border-ink"
            />
          ) : (
            <p className="py-16 text-center text-sm font-semibold text-ink-soft">
              {busy ? "Rendering card…" : status || "Preparing card…"}
            </p>
          )}
          <button
            type="button"
            onClick={() => setHideOriginal((value) => !value)}
            aria-pressed={hideOriginal}
            className={`sticker-sm pressable mt-4 flex h-11 w-full items-center justify-center rounded-2xl font-display text-sm font-extrabold ${
              hideOriginal ? "bg-blue text-white" : "bg-paper-tint text-ink"
            }`}
          >
            {hideOriginal ? "Showing translation only" : "Hide original text"}
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={shareImage}
              disabled={!blob}
              className="sticker-sm pressable h-12 rounded-2xl bg-purple font-display text-sm font-extrabold text-white disabled:opacity-40"
            >
              Share Image
            </button>
            <button
              type="button"
              onClick={downloadImage}
              disabled={!blob}
              className="sticker-sm pressable h-12 rounded-2xl bg-orange font-display text-sm font-extrabold text-white disabled:opacity-40"
            >
              Download PNG
            </button>
          </div>
          {status ? (
            <p className="mt-3 text-center text-xs font-semibold text-ink-soft">{status}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
