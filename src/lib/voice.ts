import type { ModeId } from "./modes";

function contentHook(message: string): string {
  const words = message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !["that", "this", "they", "them", "with", "from", "have", "just"].includes(word));
  return words[words.length - 1] || words[0] || "point";
}

function cleanPlain(plain: string): string {
  return plain
    .replace(/^They are saying /i, "")
    .replace(/^They're saying /i, "")
    .replace(/^They are telling you this\.\s*/i, "")
    .replace(/\.$/, "")
    .trim();
}

const SLANG_LINES: Array<[RegExp, Record<ModeId, string>]> = [
  [/\bdelulu\b/i, {
    "full-send": "They think that idea is pure fantasy.",
    landit: "That idea is delusional.",
    lowkey: "pure fantasy.",
    broiler: "They're calling it delusional. Reality called and nobody picked up.",
  }],
  [/\bmid\b/i, {
    "full-send": "They think that was mediocre.",
    landit: "That was mediocre.",
    lowkey: "mediocre.",
    broiler: "They're calling it mid. The bar was on the floor and it still limboed under.",
  }],
  [/\bcooked\b/i, {
    "full-send": "They are in trouble, and they know it.",
    landit: "They are in trouble.",
    lowkey: "trouble on their end.",
    broiler: "They are cooked. The situation already sent the invoice.",
  }],
  [/\bcrashout\b/i, {
    "full-send": "They are about to freak out.",
    landit: "They need a minute before they freak out.",
    lowkey: "about to lose it.",
    broiler: "They are about to crash out. Somebody hide the group chat.",
  }],
  [/\bhappy birthday\b/i, {
    "full-send": "Happy birthday. Hope the day is actually fun.",
    landit: "Happy birthday.",
    lowkey: "birthday wishes.",
    broiler: "Happy birthday. The cake is not optional.",
  }],
  [/\bunspoken rizz\b/i, {
    "full-send": "Charm without saying a word.",
    landit: "Charm without saying anything.",
    lowkey: "quiet charm.",
    broiler: "Unspoken rizz. The charm showed up and never needed a microphone.",
  }],
  [/\bick\b/i, {
    "full-send": "They got an instant turn-off.",
    landit: "That was an instant turn-off.",
    lowkey: "instant turn-off.",
    broiler: "They got the ick. The vibe left the chat.",
  }],
  [/\bglazing\b/i, {
    "full-send": "They think someone is overpraising.",
    landit: "Someone is overpraising.",
    lowkey: "overpraising.",
    broiler: "They're calling out the glazing. The compliment already filed for overtime.",
  }],
  [/\bnpc\b/i, {
    "full-send": "They think someone is acting robotic.",
    landit: "Someone is acting robotic.",
    lowkey: "acting robotic.",
    broiler: "NPC behavior. The personality loaded, then froze.",
  }],
];

export function teenVoice(plain: string, message: string, mode: ModeId): string {
  for (const [pattern, lines] of SLANG_LINES) {
    if (pattern.test(message)) {
      if (/\bcooked\b/i.test(message) && !/\b(i'm|im|i am)\b/i.test(message)) break;
      if (/\bcrashout\b/i.test(message) && /\b(don't|dont|do not|never)\b/i.test(message)) {
        return mode === "broiler" ? "They want you not to freak out. Keep the volume down." : mode === "lowkey" ? "don't freak out." : "They are asking you not to freak out.";
      }
      if (/\bcrashout\b/i.test(message) && !/\b(i'm|im|i am|about to)\b/i.test(message)) break;
      return lines[mode];
    }
  }
  const clean = cleanPlain(plain);
  const hook = contentHook(message);
  const sentence = clean.charAt(0).toUpperCase() + clean.slice(1);
  if (mode === "landit") return `${sentence}.`;
  if (mode === "lowkey") {
    const short = sentence.replace(/^They /, "").replace(/^That /, "").replace(/^The /, "");
    return short.toLowerCase();
  }
  if (mode === "broiler") return `${sentence}. Dad caught the ${hook}.`;
  return `${sentence}. The point is ${hook}.`;
}

export function parentVoice(line: string, message: string, mode: ModeId): string {
  const body = line.replace(/[.!?]+$/, "").trim();
  const hook = contentHook(message);
  if (mode === "landit") return `${body}.`;
  if (mode === "lowkey") return `${body.toLowerCase()}, ${hook}`;
  if (mode === "broiler") return `${body}. The ${hook} comes first.`;
  return `${body}. Handle ${hook}.`;
}
