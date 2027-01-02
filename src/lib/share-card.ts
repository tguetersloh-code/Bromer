export type ShareCardInput = {
  parentSaid: string;
  translated: string;
  modeName: string;
  modeColor: string;
  cringeScore: number;
  cringeVerdict: string;
  sourceLabel?: string;
  translatedLabel?: string;
  meterLabel?: string;
  hideOriginal?: boolean;
  showWatermark?: boolean;
};

const WIDTH = 1080;
const HEIGHT = 1350;

function fontFamily(kind: "display" | "sans"): string {
  if (typeof document === "undefined") {
    return kind === "display" ? "sans-serif" : "sans-serif";
  }
  const probe = document.createElement("span");
  probe.className = kind === "display" ? "font-display" : "font-sans";
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.appendChild(probe);
  const family = getComputedStyle(probe).fontFamily || "sans-serif";
  probe.remove();
  return family;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  const pushCurrent = () => {
    if (current) lines.push(current);
    current = "";
  };

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
      continue;
    }
    pushCurrent();
    if (lines.length >= maxLines) break;
    if (ctx.measureText(word).width <= maxWidth) {
      current = word;
      continue;
    }
    let chunk = "";
    for (const char of word) {
      const trial = chunk + char;
      if (ctx.measureText(trial).width <= maxWidth) {
        chunk = trial;
      } else {
        if (chunk) lines.push(chunk);
        chunk = char;
        if (lines.length >= maxLines) break;
      }
    }
    current = chunk;
    if (lines.length >= maxLines) break;
  }
  if (lines.length < maxLines) pushCurrent();

  if (lines.length > maxLines) lines.length = maxLines;
  const consumed = lines.join(" ");
  if (consumed.length < text.trim().length && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
}

function heatColor(index: number): string {
  if (index < 3) return "#1D4ED8";
  if (index < 5) return "#4338CA";
  if (index < 7) return "#6D28D9";
  return "#C2410C";
}

function loadShareIcon(): Promise<HTMLImageElement | null> {
  if (typeof Image === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = "/bromer-icon.png";
  });
}

function drawShareIcon(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  roundRect(ctx, x, y, size, size, 16);
  ctx.clip();
  ctx.drawImage(image, x, y, size, size);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#111318";
  roundRect(ctx, x, y, size, size, 16);
  ctx.stroke();
}

export async function renderShareCard(input: ShareCardInput): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas is unavailable.");
  }

  const display = fontFamily("display");
  const sans = fontFamily("sans");
  const score = Math.max(0, Math.min(100, Math.round(input.cringeScore)));
  const showWatermark = input.showWatermark !== false;
  const shareIcon = await loadShareIcon();

  ctx.fillStyle = "#E8EBF0";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(29, 78, 216, 0.16)";
  ctx.beginPath();
  ctx.arc(120, 80, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(109, 40, 217, 0.14)";
  ctx.beginPath();
  ctx.arc(980, 140, 200, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(194, 65, 12, 0.12)";
  ctx.beginPath();
  ctx.arc(900, 1240, 220, 0, Math.PI * 2);
  ctx.fill();

  // Offset shadow plate
  ctx.fillStyle = "#111318";
  roundRect(ctx, 78, 78, 940, 1194, 48);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 64, 64, 940, 1194, 48);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#111318";
  ctx.stroke();

  const iconSize = 64;
  const iconX = 112;
  const iconY = 104;
  if (shareIcon) {
    drawShareIcon(ctx, shareIcon, iconX, iconY, iconSize);
  }
  ctx.fillStyle = "#111318";
  ctx.font = `800 42px ${display}`;
  ctx.fillText("BROMER", shareIcon ? iconX + iconSize + 16 : 112, 150);

  const modeLabel = input.modeName.toUpperCase();
  ctx.font = `800 26px ${display}`;
  const modeWidth = ctx.measureText(modeLabel).width + 44;
  const modeX = 956 - modeWidth;
  ctx.fillStyle = input.modeColor;
  roundRect(ctx, modeX, 108, modeWidth, 52, 26);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#111318";
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(modeLabel, modeX + 22, 144);

  const hideOriginal = Boolean(input.hideOriginal);
  let translatedTop = 214;
  if (!hideOriginal) {
    ctx.fillStyle = "#3D4452";
    ctx.font = `800 24px ${display}`;
    ctx.fillText(input.sourceLabel ?? "PARENT SAID", 112, 214);

    ctx.font = `700 38px ${sans}`;
    const parentLines = wrapLines(ctx, input.parentSaid, 780, 3);
    const parentBoxH = Math.max(132, 56 + parentLines.length * 50);
    ctx.fillStyle = "#F4F6FA";
    roundRect(ctx, 112, 236, 844, parentBoxH, 28);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#111318";
    ctx.stroke();
    ctx.fillStyle = "#111318";
    parentLines.forEach((line, index) => {
      ctx.fillText(line, 144, 300 + index * 50);
    });

    translatedTop = 236 + parentBoxH + 48;
  }
  ctx.fillStyle = input.modeColor;
  ctx.font = `800 24px ${display}`;
  ctx.fillText(input.translatedLabel ?? "BROMER TRANSLATED", 112, translatedTop);

  const translatedSize = input.translated.length > 160 ? 44 : 54;
  const translatedLeading = translatedSize + 14;
  ctx.font = `800 ${translatedSize}px ${display}`;
  const translatedLines = wrapLines(ctx, input.translated, 780, 6);
  const translatedBoxY = translatedTop + 22;
  const meterY = 968;
  const translatedBoxH = Math.max(
    64 + translatedLines.length * translatedLeading,
    meterY - 28 - translatedBoxY,
  );
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 112, translatedBoxY, 844, translatedBoxH, 28);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#111318";
  ctx.stroke();
  ctx.fillStyle = "#111318";
  ctx.font = `800 ${translatedSize}px ${display}`;
  const textBlock = translatedLines.length * translatedLeading;
  const textStart = translatedBoxY + Math.max(56, (translatedBoxH - textBlock) / 2 + translatedSize);
  translatedLines.forEach((line, index) => {
    ctx.fillText(line, 144, textStart + index * translatedLeading);
  });

  ctx.fillStyle = "#111318";
  roundRect(ctx, 112, meterY, 844, 196, 28);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = `800 22px ${display}`;
  ctx.fillText(input.meterLabel ?? "CRINGE METER", 144, meterY + 46);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 68px ${display}`;
  ctx.fillText(`${score}%`, 144, meterY + 122);

  const verdict = input.cringeVerdict.toUpperCase();
  ctx.font = `800 22px ${display}`;
  const verdictWidth = Math.min(430, ctx.measureText(verdict).width + 36);
  const verdictX = 912 - verdictWidth;
  ctx.fillStyle = score > 75 ? "#C2410C" : score > 50 ? "#6D28D9" : score > 25 ? "#4338CA" : "#1D4ED8";
  roundRect(ctx, verdictX, meterY + 72, verdictWidth, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(verdict, verdictX + 18, meterY + 104, verdictWidth - 28);

  const lit = score === 0 ? 0 : Math.max(1, Math.ceil((score / 100) * 10));
  for (let index = 0; index < 10; index += 1) {
    const x = 144 + index * 78;
    ctx.fillStyle = index < lit ? heatColor(index) : "rgba(255,255,255,0.28)";
    roundRect(ctx, x, meterY + 146, 66, 26, 8);
    ctx.fill();
  }

  if (showWatermark) {
    ctx.fillStyle = "#3D4452";
    ctx.font = `800 24px ${display}`;
    ctx.fillText("bromer  ·  bro + boomer", 112, 1208);
  }

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
  if (!blob) {
    throw new Error("Could not export the share card.");
  }
  return blob;
}

export function downloadShareCard(blob: Blob, filename = "bromer-share-card.png") {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
