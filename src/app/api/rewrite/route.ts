import { connection } from "next/server";
import { requireIdentity } from "../../../../cursor/identity";
import { anonymizeText } from "@/lib/anonymize";
import type { RewriteResult } from "@/lib/cringe";
import { isEchoRewrite, isWeakRewrite } from "@/lib/composeRewrite";
import { isDemoMode, rewriteWithLlm } from "@/lib/llm";
import { smartMatch } from "@/lib/smartMatch";
import {
  MAX_MESSAGE_LENGTH,
  isDirection,
  isModeId,
  type Direction,
  type ModeId,
} from "@/lib/modes";
import { allowRequest } from "@/lib/rate-limit";

const PRIVATE_HEADERS = { "cache-control": "private, no-store" };

export async function GET(request: Request) {
  await connection();
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  return Response.json(
    {
      demo: isDemoMode(),
    },
    { headers: PRIVATE_HEADERS },
  );
}

export async function POST(request: Request) {
  await connection();
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!allowRequest(identity.sub)) {
    return Response.json(
      { error: "Too many rewrites. Wait a minute and try again." },
      { status: 429, headers: PRIVATE_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a JSON body." }, { status: 400, headers: PRIVATE_HEADERS });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Send a JSON body." }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const { message, mode, direction } = body as {
    message?: unknown;
    mode?: unknown;
    direction?: unknown;
  };

  if (typeof message !== "string") {
    return Response.json({ error: "Message is required." }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const trimmed = message.trim();
  if (!trimmed) {
    return Response.json({ error: "Type something you want to say." }, { status: 400, headers: PRIVATE_HEADERS });
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `Keep it under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }
  const requestedMode = mode === "landit" ? "full-send" : mode;
  if (!isModeId(requestedMode)) {
    return Response.json({ error: "Pick a valid mode." }, { status: 400, headers: PRIVATE_HEADERS });
  }
  if (direction !== undefined && !isDirection(direction)) {
    return Response.json({ error: "Pick a valid direction." }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const selectedMode: ModeId = requestedMode;
  const selectedDirection: Direction = isDirection(direction)
    ? direction
    : "parent-to-teen";

  // Broiler is a product gate in the UI. A real store should also verify
  // Pro on the server (PAYWALL_HOOK) before spending LLM tokens on Broiler.
  // Texts are processed in memory only. Do not log, store, or persist them.

  if (!isDemoMode()) {
    try {
      const result = await rewriteWithLlm(
        trimmed,
        selectedMode,
        selectedDirection,
      );
      if (!isEchoRewrite(trimmed, result.text) && !isWeakRewrite(trimmed, result.text)) {
        return Response.json(
          publicRewrite(trimmed, result, false, selectedMode, selectedDirection),
          { headers: PRIVATE_HEADERS },
        );
      }
    } catch {
      // Live model failed. Fall through to the local library.
    }
  }

  return Response.json(
    publicRewrite(
      trimmed,
      smartMatch(trimmed, selectedMode, selectedDirection),
      true,
      selectedMode,
      selectedDirection,
    ),
    { headers: PRIVATE_HEADERS },
  );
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
