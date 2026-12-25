import type { Direction, ModeId, SpiceLevel } from "./modes";

export type RewriteResult = {
  text: string;
  cringeScore: number;
  cringeVerdict: string;
  anonymizedOriginal?: string;
  anonymizedRewrite?: string;
};

const VERDICTS = {
  passed: "Unbothered dad aura",
  dad: "Deadpan dad energy",
  middle: "Zero F's given",
  tryhard: "Lethal dad swagger",
  boomer: "Emotionally evicted",
  chaos: "Lethal dad swagger",
  weaponized: "Call CPS (joking)",
} as const;

export function clampCringeScore(value: unknown): number | null {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : NaN;
  if (!Number.isFinite(numeric)) return null;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

export function verdictForScore(score: number, mode?: ModeId): string {
  if (score <= 20) return VERDICTS.passed;
  if (score <= 34) return VERDICTS.dad;
  if (score <= 52) return VERDICTS.middle;
  if (score <= 68) return VERDICTS.tryhard;
  if (mode === "broiler" && score <= 84) return VERDICTS.chaos;
  if (score <= 84) return VERDICTS.boomer;
  return VERDICTS.weaponized;
}

export function sanitizeVerdict(value: unknown, score: number, mode?: ModeId): string {
  if (typeof value !== "string") return verdictForScore(score, mode);
  const trimmed = value.trim().replace(/\s+/g, " ");
  const words = trimmed.split(" ").filter(Boolean);
  if (words.length < 2 || words.length > 5 || trimmed.length > 32) {
    return verdictForScore(score, mode);
  }
  return trimmed;
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

export function parseRewritePayload(
  raw: string,
  mode: ModeId,
): RewriteResult | null {
  const parsed = extractJsonObject(raw);
  if (!parsed || typeof parsed !== "object") return null;

  const record = parsed as {
    rewrite?: unknown;
    text?: unknown;
    cringeScore?: unknown;
    cringeVerdict?: unknown;
    anonymizedOriginal?: unknown;
    anonymizedRewrite?: unknown;
  };
  const rewrite =
    typeof record.rewrite === "string"
      ? record.rewrite.trim()
      : typeof record.text === "string"
        ? record.text.trim()
        : "";
  if (!rewrite) return null;

  const score = clampCringeScore(record.cringeScore);
  if (score === null) return null;

  const anonymizedOriginal =
    typeof record.anonymizedOriginal === "string"
      ? record.anonymizedOriginal.trim()
      : undefined;
  const anonymizedRewrite =
    typeof record.anonymizedRewrite === "string"
      ? record.anonymizedRewrite.trim()
      : undefined;

  return {
    text: rewrite.replace(/^["'\s]+|["'\s]+$/g, ""),
    cringeScore: score,
    cringeVerdict: sanitizeVerdict(record.cringeVerdict, score, mode),
    anonymizedOriginal: anonymizedOriginal || undefined,
    anonymizedRewrite: anonymizedRewrite || undefined,
  };
}

const DEMO_BANDS: Record<
  ModeId,
  { min: number; max: number; verdicts: string[] }
> = {
  landit: {
    min: 8,
    max: 18,
    verdicts: ["Unbothered dad aura", "Deadpan and done", "No notes"],
  },
  lowkey: {
    min: 16,
    max: 30,
    verdicts: ["Dad side-eye", "Sly little needle", "Barely tried"],
  },
  "full-send": {
    min: 40,
    max: 62,
    verdicts: ["Zero F's given", "Lethal dad swagger", "No debate left"],
  },
  broiler: {
    min: 70,
    max: 94,
    verdicts: ["Emotionally evicted", "Call CPS (joking)", "Roast with receipts"],
  },
};

function spiceAdjust(score: number, spice: SpiceLevel, mode: ModeId): number {
  if (spice === "mild") return Math.max(0, score - (mode === "landit" ? 2 : 6));
  if (spice === "extra") return Math.min(100, score + (mode === "broiler" ? 6 : 8));
  return score;
}

const TEEN_CHAOS_TOKENS = [
  "ngl",
  "fr",
  "ts",
  "pmo",
  "cooked",
  "lowkey",
  "crashing out",
  "crashout",
  "brand new",
  "bruh",
  "idc",
  "wyd",
  "rizz",
  "delulu",
  "no cap",
  "it's giving",
  "its giving",
  "mid",
  "ate",
  "slay",
  "ghosting",
  "unhinged",
];

const TEEN_VERDICTS = [
  { max: 24, labels: ["Unbothered dad aura", "Easy read", "Low drama"] },
  { max: 44, labels: ["Dad side-eye", "Feelings loud", "Some slang heat"] },
  { max: 64, labels: ["Zero F's given", "Group chat energy", "A little chaotic"] },
  { max: 82, labels: ["Emotionally evicted", "Crashout incoming", "High drama"] },
  { max: 100, labels: ["Call CPS (joking)", "Certified crashout", "Lethal dad swagger"] },
] as const;

function teenChaosScore(message: string): number {
  const text = message.toLowerCase();
  let score = 18;
  for (const token of TEEN_CHAOS_TOKENS) {
    if (text.includes(token)) score += 9;
  }
  if (/[!?]{2,}/.test(message)) score += 8;
  if (/\b(i'?m|im) (dead|done|over it|spiraling|crying)\b/.test(text)) score += 10;
  if (message.length > 90) score += 6;
  return Math.max(8, Math.min(96, score));
}

function teenVerdictForScore(score: number): string {
  const band = TEEN_VERDICTS.find((item) => score <= item.max) ?? TEEN_VERDICTS[TEEN_VERDICTS.length - 1];
  return band.labels[Math.floor(Math.random() * band.labels.length)] ?? "Group chat energy";
}

export function demoCringe(
  mode: ModeId,
  spice: SpiceLevel,
  direction: Direction = "parent-to-teen",
  message = "",
): Pick<RewriteResult, "cringeScore" | "cringeVerdict"> {
  if (direction === "teen-to-parent") {
    const jitter = Math.floor(Math.random() * 7) - 3;
    const cringeScore = Math.max(8, Math.min(96, teenChaosScore(message) + jitter));
    return { cringeScore, cringeVerdict: teenVerdictForScore(cringeScore) };
  }

  const band = DEMO_BANDS[mode];
  const raw =
    band.min + Math.floor(Math.random() * (band.max - band.min + 1));
  const cringeScore = spiceAdjust(raw, spice, mode);
  const verdicts = band.verdicts;
  const cringeVerdict =
    verdicts[Math.floor(Math.random() * verdicts.length)] ??
    verdictForScore(cringeScore, mode);
  return { cringeScore, cringeVerdict };
}
