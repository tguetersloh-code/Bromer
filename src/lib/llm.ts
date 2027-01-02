import { isEchoRewrite, isWeakRewrite } from "./composeRewrite";
import { parseRewritePayload, type RewriteResult } from "./cringe";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import type { Direction, ModeId } from "./modes";

const WORD_CAPS: Record<ModeId, number> = {
  "full-send": 20,
  lowkey: 12,
  broiler: 25,
};

const STOCK_FILLER = /\bit'?s giving\b|\bvibes\b|\block in\b|\bslay(?:ed)?\b|—|–/i;

type ProviderConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  name: "xai" | "groq" | "openai";
};

function readHttpsBaseUrl(value: string | undefined, fallback: string): string {
  const candidate = (value || fallback).trim().replace(/\/+$/, "");
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return fallback;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    return fallback;
  }
  return candidate;
}

export function getProviderConfig(): ProviderConfig | null {
  const xaiKey = process.env.XAI_API_KEY?.trim();
  if (xaiKey) {
    return {
      apiKey: xaiKey,
      baseUrl: readHttpsBaseUrl(process.env.XAI_BASE_URL, "https://api.x.ai/v1"),
      model: process.env.LLM_MODEL?.trim() || "grok-4.7",
      name: "xai",
    };
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return {
      apiKey: groqKey,
      baseUrl: "https://api.groq.com/openai/v1",
      model: process.env.LLM_MODEL?.trim() || "openai/gpt-oss-120b",
      name: "groq",
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      apiKey: openaiKey,
      baseUrl: readHttpsBaseUrl(process.env.OPENAI_BASE_URL, "https://api.openai.com/v1"),
      model: process.env.LLM_MODEL?.trim() || "gpt-4o-mini",
      name: "openai",
    };
  }

  return null;
}

export function isDemoMode(): boolean {
  return getProviderConfig() === null;
}

function extractText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const message = (choices[0] as { message?: { content?: unknown } }).message;
  const content = message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    const joined = content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part && typeof part.text === "string") {
          return part.text;
        }
        return "";
      })
      .join("")
      .trim();
    return joined || null;
  }
  return null;
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function polishLlmRewrite(text: string): string {
  let next = text.trim();
  next = next.replace(/^(?:rewrite|output|full send|lowkey|broiler)\s*[:\-]\s*/i, "");
  next = next.replace(/^["'“”‘’]+|["'“”‘’]+$/g, "");
  next = next.replace(/\s*[—–]\s*/g, ", ");
  next = next.replace(/\s+,/g, ",").replace(/,\s*,+/g, ",").replace(/\s+/g, " ").trim();
  return next;
}

const COMMON_WORDS = new Set([
  "been", "making", "inside", "about", "their", "there", "these", "those", "would", "could",
  "should", "really", "right", "going", "gonna", "wanna", "because", "before", "after",
  "still", "just", "like", "with", "from", "that", "this", "have", "has", "had", "were",
  "was", "are", "the", "and", "for", "you", "your", "they", "them", "she", "her", "him",
  "his", "not", "but", "what", "when", "where", "who", "why", "how", "can", "will",
  "sleep", "over", "school", "test", "phone", "home", "practice", "dinner", "lunch",
  "pizza", "room", "homework", "night", "tonight", "tomorrow", "morning", "ride",
  "money", "grade", "teacher", "coach", "friend", "friends", "movie", "song", "game",
  "pickup", "acting", "scared",
]);

function unusualNouns(input: string): string[] {
  const names = new Set(
    (input.match(/\b[A-Z][a-z]{2,}\b/g) ?? []).map((name) => name.toLowerCase()),
  );
  return [
    ...new Set(
      input
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length >= 4 && !COMMON_WORDS.has(word) && !names.has(word)),
    ),
  ];
}

export function keepsUnusualNouns(input: string, output: string): boolean {
  const unusual = unusualNouns(input);
  if (unusual.length < 2) return false;
  const kept = unusual.filter((word) => new RegExp(`\\b${word}\\b`, "i").test(output));
  return kept.length / unusual.length >= 0.6;
}

export function llmRewriteFails(input: string, output: string, mode: ModeId): boolean {
  if (!output.trim()) return true;
  if (isEchoRewrite(input, output) || isWeakRewrite(input, output)) return true;
  if (keepsUnusualNouns(input, output)) return true;
  if (STOCK_FILLER.test(output)) return true;
  if (/[\u{1F300}-\u{1FAFF}]/u.test(output) || /(^|\s)#\w+/.test(output)) return true;
  return wordCount(output) > Math.round(WORD_CAPS[mode] * 1.5);
}

async function requestRewrite(
  message: string,
  mode: ModeId,
  direction: Direction,
  stronger = false,
): Promise<RewriteResult> {
  const provider = getProviderConfig();
  if (!provider) {
    throw new Error("No LLM provider configured");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${provider.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: provider.model,
        temperature: 0.7,
        max_tokens: direction === "teen-to-parent" ? 640 : 560,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemPrompt(mode, direction) },
          {
            role: "user",
            content: stronger
              ? `${buildUserPrompt(message, direction)}\nThe last rewrite restated the slang, joke, or unusual words literally. Explain the real meaning in plain words. Do not reuse the input's unusual nouns unless they are names, times, or places.`
              : buildUserPrompt(message, direction),
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LLM request failed with status ${response.status}`);
    }

    const payload: unknown = await response.json();
    const text = extractText(payload);
    if (!text) {
      throw new Error("LLM returned an empty rewrite");
    }
    const parsed = parseRewritePayload(text, mode);
    if (!parsed) {
      throw new Error("LLM returned an invalid rewrite payload");
    }
    const polished = polishLlmRewrite(parsed.text);
    return {
      ...parsed,
      text: polished,
      anonymizedRewrite: parsed.anonymizedRewrite
        ? polishLlmRewrite(parsed.anonymizedRewrite)
        : parsed.anonymizedRewrite,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function rewriteWithLlm(
  message: string,
  mode: ModeId,
  direction: Direction = "parent-to-teen",
): Promise<RewriteResult> {
  const first = await requestRewrite(message, mode, direction);
  if (!llmRewriteFails(message, first.text, mode)) return first;

  const second = await requestRewrite(message, mode, direction, true);
  if (!llmRewriteFails(message, second.text, mode)) return second;

  throw new Error("LLM rewrite stayed weak after one retry");
}
