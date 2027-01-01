import { parseRewritePayload, type RewriteResult } from "./cringe";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import type { Direction, ModeId } from "./modes";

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

export async function rewriteWithLlm(
  message: string,
  mode: ModeId,
  direction: Direction = "parent-to-teen",
): Promise<RewriteResult> {
  const provider = getProviderConfig();
  if (!provider) {
    throw new Error("No LLM provider configured");
  }

  const temperature = mode === "broiler" ? 0.95 : mode === "landit" ? 0.55 : 0.8;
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
        temperature,
        max_tokens: direction === "teen-to-parent" ? 640 : 560,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemPrompt(mode, direction) },
          { role: "user", content: buildUserPrompt(message, direction) },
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
    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}
