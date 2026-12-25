import { connection } from "next/server";
import { anonymizeText } from "@/lib/anonymize";
import type { RewriteResult } from "@/lib/cringe";
import { demoRewrite } from "@/lib/demo";
import { isDemoMode, rewriteWithLlm } from "@/lib/llm";
import {
  MAX_MESSAGE_LENGTH,
  isDirection,
  isModeId,
  isSpiceLevel,
  type Direction,
  type ModeId,
  type SpiceLevel,
} from "@/lib/modes";
import { allowRequest, clientKey } from "@/lib/rate-limit";

export async function GET() {
  await connection();
  return Response.json({
    demo: isDemoMode(),
  });
}

export async function POST(request: Request) {
  await connection();
  if (!allowRequest(clientKey(request))) {
    return Response.json(
      { error: "Too many rewrites. Wait a minute and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const { message, mode, spice, direction } = body as {
    message?: unknown;
    mode?: unknown;
    spice?: unknown;
    direction?: unknown;
  };

  if (typeof message !== "string") {
    return Response.json({ error: "Message is required." }, { status: 400 });
  }

  const trimmed = message.trim();
  if (!trimmed) {
    return Response.json({ error: "Type something you want to say." }, { status: 400 });
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `Keep it under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 },
    );
  }
  if (!isModeId(mode)) {
    return Response.json({ error: "Pick a valid mode." }, { status: 400 });
  }
  if (direction !== undefined && !isDirection(direction)) {
    return Response.json({ error: "Pick a valid direction." }, { status: 400 });
  }

  const spiceLevel: SpiceLevel = isSpiceLevel(spice) ? spice : "standard";
  const selectedMode: ModeId = mode;
  const selectedDirection: Direction = isDirection(direction)
    ? direction
    : "parent-to-teen";

  // Broiler is a product gate in the UI. A real store should also verify
  // Pro on the server (PAYWALL_HOOK) before spending LLM tokens on Broiler.
  // Texts are processed in memory only. Do not log, store, or persist them.

  if (isDemoMode()) {
    return Response.json(
      publicRewrite(
        trimmed,
        demoRewrite(trimmed, selectedMode, spiceLevel, selectedDirection),
        true,
        selectedMode,
        selectedDirection,
      ),
    );
  }

  try {
    const result = await rewriteWithLlm(
      trimmed,
      selectedMode,
      spiceLevel,
      selectedDirection,
    );
    return Response.json(
      publicRewrite(trimmed, result, false, selectedMode, selectedDirection),
    );
  } catch {
    return Response.json(
      { error: "The rewrite didn't land. Try again in a moment." },
      { status: 502 },
    );
  }
}

function publicRewrite(
  original: string,
  result: RewriteResult,
  demo: boolean,
  mode: ModeId,
  direction: Direction,
) {
  return {
    text: result.text,
    cringeScore: result.cringeScore,
    cringeVerdict: result.cringeVerdict,
    anonymizedOriginal: anonymizeText(result.anonymizedOriginal || original),
    anonymizedRewrite: anonymizeText(result.anonymizedRewrite || result.text),
    demo,
    mode,
    direction,
  };
}
